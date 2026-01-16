import { motion } from 'framer-motion';
import { getAllAggregators, AggregatorConfig } from '@/utils/aggregatorConfigs';

interface AggregatorTabsProps {
  activeTab: string;
  onTabChange: (tabId: string) => void;
}

const AggregatorTabs = ({ activeTab, onTabChange }: AggregatorTabsProps) => {
  const aggregators = getAllAggregators();

  return (
    <div className="flex flex-wrap gap-3 justify-center">
      {aggregators.map((aggregator) => (
        <AggregatorTab
          key={aggregator.id}
          aggregator={aggregator}
          isActive={activeTab === aggregator.id}
          onClick={() => onTabChange(aggregator.id)}
        />
      ))}
    </div>
  );
};

interface AggregatorTabProps {
  aggregator: AggregatorConfig;
  isActive: boolean;
  onClick: () => void;
}

const AggregatorTab = ({ aggregator, isActive, onClick }: AggregatorTabProps) => {
  return (
    <motion.button
      onClick={onClick}
      className={`
        relative px-6 py-4 rounded-xl transition-all duration-300
        flex items-center gap-3 min-w-[160px]
        ${isActive 
          ? 'bg-card border-2 shadow-lg' 
          : 'bg-card/50 border border-border/50 hover:bg-card/80 hover:border-border'
        }
      `}
      style={{
        borderColor: isActive ? aggregator.color : undefined,
        boxShadow: isActive ? `0 0 30px ${aggregator.color}30` : undefined,
      }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <span className="text-2xl">{aggregator.icon}</span>
      <div className="text-left">
        <p 
          className="font-semibold"
          style={{ color: isActive ? aggregator.color : 'hsl(var(--foreground))' }}
        >
          {aggregator.name}
        </p>
        <p className="text-xs text-muted-foreground">
          {aggregator.supportedFormats.join(', ').toUpperCase()}
        </p>
      </div>
      {isActive && (
        <motion.div
          layoutId="activeIndicator"
          className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-12 h-1 rounded-full"
          style={{ backgroundColor: aggregator.color }}
        />
      )}
    </motion.button>
  );
};

export default AggregatorTabs;
