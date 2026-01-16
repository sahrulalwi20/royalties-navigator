import { motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { FilterState } from '@/types/royalty';

interface DataFiltersProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  platforms: string[];
}

const DataFilters = ({ filters, onFilterChange, platforms }: DataFiltersProps) => {
  const updateFilter = (key: keyof FilterState, value: any) => {
    onFilterChange({ ...filters, [key]: value });
  };

  const clearFilters = () => {
    onFilterChange({
      platform: 'all',
      dateRange: { from: undefined, to: undefined },
      searchQuery: '',
    });
  };

  const hasActiveFilters = filters.platform !== 'all' || filters.searchQuery;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="glass-card p-4"
    >
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Cari track, artis..."
            value={filters.searchQuery}
            onChange={(e) => updateFilter('searchQuery', e.target.value)}
            className="pl-10 bg-background/50 border-border/50 focus:border-primary"
          />
        </div>

        {/* Platform Select */}
        <Select
          value={filters.platform}
          onValueChange={(value) => updateFilter('platform', value)}
        >
          <SelectTrigger className="w-full md:w-[200px] bg-background/50 border-border/50">
            <SelectValue placeholder="Semua Platform" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Platform</SelectItem>
            {platforms.map((platform) => (
              <SelectItem key={platform} value={platform}>
                {platform}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Clear Filters */}
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="icon"
            onClick={clearFilters}
            className="text-muted-foreground hover:text-destructive"
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>
    </motion.div>
  );
};

export default DataFilters;
