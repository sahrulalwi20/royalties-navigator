import { motion } from 'framer-motion';
import { TrendingUp, Music2, DollarSign, BarChart3, Star, Radio } from 'lucide-react';
import { RoyaltySummary } from '@/types/royalty';
import { useCurrency, formatDualCurrency } from '@/contexts/CurrencyContext';
import { formatNumber } from '@/utils/royaltyCalculations';

interface StatCardProps {
  title: string;
  value: string | number;
  subValue?: string;
  subtitle?: string;
  icon: React.ReactNode;
  delay?: number;
  highlight?: boolean;
}

const StatCard = ({ title, value, subValue, subtitle, icon, delay = 0, highlight }: StatCardProps) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay }}
    className={`stat-card ${highlight ? 'glow-effect border-primary/40' : ''}`}
  >
    <div className="flex items-start justify-between">
      <div className="space-y-1">
        <p className="text-sm text-muted-foreground uppercase tracking-wide">{title}</p>
        <p className={`text-xl font-bold ${highlight ? 'gradient-text' : 'text-foreground'}`}>
          {value}
        </p>
        {subValue && (
          <p className="text-sm font-medium text-muted-foreground">{subValue}</p>
        )}
        {subtitle && (
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        )}
      </div>
      <div className={`p-3 rounded-xl ${highlight ? 'bg-primary/20' : 'bg-muted'}`}>
        {icon}
      </div>
    </div>
  </motion.div>
);

interface SummaryCardsProps {
  summary: RoyaltySummary;
}

const SummaryCards = ({ summary }: SummaryCardsProps) => {
  const { exchangeRate } = useCurrency();
  const dualRevenue = formatDualCurrency(summary.totalRevenue, exchangeRate);
  const dualAvg = formatDualCurrency(summary.avgRevenuePerStream, exchangeRate);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      <StatCard
        title="Total Revenue"
        value={dualRevenue.usd}
        subValue={dualRevenue.idr}
        icon={<DollarSign className="w-5 h-5 text-primary" />}
        delay={0}
        highlight
      />
      <StatCard
        title="Total Streams"
        value={formatNumber(summary.totalStreams)}
        icon={<BarChart3 className="w-5 h-5 text-info" />}
        delay={0.1}
      />
      <StatCard
        title="Total Tracks"
        value={summary.totalTracks.toLocaleString()}
        icon={<Music2 className="w-5 h-5 text-warning" />}
        delay={0.2}
      />
      <StatCard
        title="Avg/Stream"
        value={dualAvg.usd}
        subValue={dualAvg.idr}
        icon={<TrendingUp className="w-5 h-5 text-success" />}
        delay={0.3}
      />
      <StatCard
        title="Top Platform"
        value={summary.topPlatform}
        icon={<Radio className="w-5 h-5 text-primary" />}
        delay={0.4}
      />
      <StatCard
        title="Top Track"
        value={summary.topTrack.length > 15 ? `${summary.topTrack.substring(0, 15)}...` : summary.topTrack}
        subtitle={summary.topTrack.length > 15 ? summary.topTrack : undefined}
        icon={<Star className="w-5 h-5 text-warning" />}
        delay={0.5}
      />
    </div>
  );
};

export default SummaryCards;
