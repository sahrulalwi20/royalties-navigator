import { motion } from 'framer-motion';
import { useCurrency, formatDualCurrency } from '@/contexts/CurrencyContext';
import { formatNumber } from '@/utils/royaltyCalculations';

interface TopTracksProps {
  tracks: { trackTitle: string; artist: string; streams: number; revenue: number }[];
}

const TopTracks = ({ tracks }: TopTracksProps) => {
  const { exchangeRate } = useCurrency();

  if (!tracks.length) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="glass-card p-6"
    >
      <h3 className="text-lg font-semibold text-foreground mb-4">Top 10 Tracks</h3>
      <div className="space-y-3">
        {tracks.map((track, index) => {
          const dualCurrency = formatDualCurrency(track.revenue, exchangeRate);
          return (
            <motion.div
              key={`${track.trackTitle}-${track.artist}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className="flex items-center gap-4 p-3 rounded-lg bg-background/30 hover:bg-muted/30 transition-colors"
            >
              <div className={`
                w-8 h-8 flex items-center justify-center rounded-full text-sm font-bold
                ${index < 3 
                  ? 'bg-primary/20 text-primary' 
                  : 'bg-muted text-muted-foreground'}
              `}>
                {index + 1}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground truncate">{track.trackTitle}</p>
                <p className="text-sm text-muted-foreground truncate">{track.artist}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-primary">{dualCurrency.usd}</p>
                <p className="text-xs text-muted-foreground">{dualCurrency.idr}</p>
                <p className="text-xs text-muted-foreground">{formatNumber(track.streams)} streams</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};

export default TopTracks;
