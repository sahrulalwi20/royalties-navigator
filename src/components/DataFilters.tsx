import { motion } from 'framer-motion';
import { Search, X, Calendar, Globe, Radio } from 'lucide-react';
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
import { formatCountryWithCode, getCountryName } from '@/utils/countryNames';

interface DataFiltersProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  platforms: string[];
  months: string[];
  countries: string[];
}

const DataFilters = ({ filters, onFilterChange, platforms, months, countries }: DataFiltersProps) => {
  const updateFilter = (key: keyof FilterState, value: any) => {
    onFilterChange({ ...filters, [key]: value });
  };

  const clearFilters = () => {
    onFilterChange({
      platform: 'all',
      month: 'all',
      country: 'all',
      searchQuery: '',
    });
  };

  const hasActiveFilters = 
    filters.platform !== 'all' || 
    filters.month !== 'all' || 
    filters.country !== 'all' || 
    filters.searchQuery;

  // Format month for display (e.g., "2025-10" -> "Oktober 2025")
  const formatMonth = (monthStr: string) => {
    if (monthStr === 'all') return 'Semua Bulan';
    try {
      const [year, month] = monthStr.split('-');
      const date = new Date(parseInt(year), parseInt(month) - 1);
      return date.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    } catch {
      return monthStr;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="glass-card p-4"
    >
      <div className="flex flex-col gap-4">
        {/* First Row - Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Cari track, artis..."
            value={filters.searchQuery}
            onChange={(e) => updateFilter('searchQuery', e.target.value)}
            className="pl-10 bg-background/50 border-border/50 focus:border-primary"
          />
        </div>

        {/* Second Row - Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Platform Select */}
          <div className="flex items-center gap-2 flex-1">
            <Radio className="w-4 h-4 text-muted-foreground shrink-0" />
            <Select
              value={filters.platform}
              onValueChange={(value) => updateFilter('platform', value)}
            >
              <SelectTrigger className="w-full bg-background/50 border-border/50">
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
          </div>

          {/* Month Select */}
          <div className="flex items-center gap-2 flex-1">
            <Calendar className="w-4 h-4 text-muted-foreground shrink-0" />
            <Select
              value={filters.month}
              onValueChange={(value) => updateFilter('month', value)}
            >
              <SelectTrigger className="w-full bg-background/50 border-border/50">
                <SelectValue placeholder="Semua Bulan" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Bulan</SelectItem>
                {months.map((month) => (
                  <SelectItem key={month} value={month}>
                    {formatMonth(month)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Country Select */}
          <div className="flex items-center gap-2 flex-1">
            <Globe className="w-4 h-4 text-muted-foreground shrink-0" />
            <Select
              value={filters.country}
              onValueChange={(value) => updateFilter('country', value)}
            >
              <SelectTrigger className="w-full bg-background/50 border-border/50">
                <SelectValue placeholder="Semua Negara">
                  {filters.country === 'all' ? 'Semua Negara' : formatCountryWithCode(filters.country)}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="max-h-[300px]">
                <SelectItem value="all">Semua Negara</SelectItem>
                {countries.map((country) => (
                  <SelectItem key={country} value={country}>
                    {formatCountryWithCode(country)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Clear Filters */}
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="icon"
              onClick={clearFilters}
              className="text-muted-foreground hover:text-destructive shrink-0"
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>

        {/* Active Filters Summary */}
        {hasActiveFilters && (
          <div className="flex flex-wrap gap-2">
            {filters.platform !== 'all' && (
              <span className="px-2 py-1 text-xs rounded-full bg-primary/10 text-primary">
                Platform: {filters.platform}
              </span>
            )}
            {filters.month !== 'all' && (
              <span className="px-2 py-1 text-xs rounded-full bg-info/10 text-info">
                Bulan: {formatMonth(filters.month)}
              </span>
            )}
            {filters.country !== 'all' && (
              <span className="px-2 py-1 text-xs rounded-full bg-warning/10 text-warning">
                Negara: {formatCountryWithCode(filters.country)}
              </span>
            )}
            {filters.searchQuery && (
              <span className="px-2 py-1 text-xs rounded-full bg-muted text-muted-foreground">
                Pencarian: "{filters.searchQuery}"
              </span>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default DataFilters;
