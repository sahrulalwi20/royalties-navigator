import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Music, Disc3 } from 'lucide-react';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import FileUpload from '@/components/FileUpload';
import SummaryCards from '@/components/SummaryCards';
import DataFilters from '@/components/DataFilters';
import RevenueCharts from '@/components/RevenueCharts';
import DataTable from '@/components/DataTable';
import TopTracks from '@/components/TopTracks';
import AggregatorTabs from '@/components/AggregatorTabs';
import CurrencySettings from '@/components/CurrencySettings';
import { RoyaltyData, FilterState } from '@/types/royalty';
import { getAggregatorConfig } from '@/utils/aggregatorConfigs';
import {
  calculateSummary,
  getPlatformData,
  getMonthlyTrend,
  getTopTracks,
} from '@/utils/royaltyCalculations';

const Index = () => {
  const [activeAggregator, setActiveAggregator] = useState('distrokid');
  const [dataByAggregator, setDataByAggregator] = useState<Record<string, RoyaltyData[]>>({
    distrokid: [],
    landr: [],
    soundon: [],
  });
  const [filters, setFilters] = useState<FilterState>({
    platform: 'all',
    month: 'all',
    country: 'all',
    searchQuery: '',
  });

  const currentConfig = getAggregatorConfig(activeAggregator);
  const rawData = dataByAggregator[activeAggregator] || [];

  // Get unique platforms for filter dropdown
  const platforms = useMemo(() => {
    const uniquePlatforms = [...new Set(rawData.map((d) => d.platform))];
    return uniquePlatforms.sort();
  }, [rawData]);

  // Get unique months for filter dropdown
  const months = useMemo(() => {
    const uniqueMonths = [...new Set(rawData.map((d) => {
      // Extract YYYY-MM from date string
      if (d.date) {
        const match = d.date.match(/^(\d{4})-(\d{2})/);
        if (match) return `${match[1]}-${match[2]}`;
      }
      return null;
    }).filter(Boolean))] as string[];
    return uniqueMonths.sort().reverse(); // Most recent first
  }, [rawData]);

  // Get unique countries for filter dropdown
  const countries = useMemo(() => {
    const uniqueCountries = [...new Set(rawData.map((d) => d.country).filter(Boolean))] as string[];
    return uniqueCountries.sort();
  }, [rawData]);

  // Apply filters to data
  const filteredData = useMemo(() => {
    return rawData.filter((item) => {
      // Platform filter
      if (filters.platform !== 'all' && item.platform !== filters.platform) {
        return false;
      }

      // Month filter
      if (filters.month !== 'all' && item.date) {
        const itemMonth = item.date.substring(0, 7); // Get YYYY-MM
        if (itemMonth !== filters.month) {
          return false;
        }
      }

      // Country filter
      if (filters.country !== 'all' && item.country !== filters.country) {
        return false;
      }

      // Search filter
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase();
        const matchesTrack = item.trackTitle.toLowerCase().includes(query);
        const matchesArtist = item.artist.toLowerCase().includes(query);
        if (!matchesTrack && !matchesArtist) {
          return false;
        }
      }

      return true;
    });
  }, [rawData, filters]);

  // Calculate derived data
  const summary = useMemo(() => calculateSummary(filteredData), [filteredData]);
  const platformData = useMemo(() => getPlatformData(filteredData), [filteredData]);
  const monthlyTrend = useMemo(() => getMonthlyTrend(filteredData), [filteredData]);
  const topTracks = useMemo(() => getTopTracks(filteredData), [filteredData]);

  const handleDataLoaded = (data: RoyaltyData[]) => {
    setDataByAggregator((prev) => ({
      ...prev,
      [activeAggregator]: data,
    }));
    if (data.length > 0) {
      toast.success(`Berhasil memuat ${data.length.toLocaleString()} entri data dari ${currentConfig?.name}`);
    }
  };

  const handleError = (error: string) => {
    toast.error(error);
  };

  const handleTabChange = (tabId: string) => {
    setActiveAggregator(tabId);
    // Reset filters when switching tabs
    setFilters({
      platform: 'all',
      month: 'all',
      country: 'all',
      searchQuery: '',
    });
  };

  if (!currentConfig) return null;

  return (
    <div className="min-h-screen bg-background">
      <Toaster position="top-right" />
      
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <motion.div
                initial={{ rotate: 0 }}
                animate={{ rotate: 360 }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                className="p-2 rounded-xl bg-primary/20"
              >
                <Disc3 className="w-6 h-6 text-primary" />
              </motion.div>
              <div>
                <h1 className="text-xl font-bold gradient-text">RoyaltyCalc</h1>
                <p className="text-xs text-muted-foreground">Kalkulator Royalti Musik</p>
              </div>
            </div>
            
            {/* Currency Settings */}
            <CurrencySettings />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Aggregator Tabs */}
        <section>
          <AggregatorTabs 
            activeTab={activeAggregator} 
            onTabChange={handleTabChange} 
          />
        </section>

        {/* Upload Section - Animated based on active aggregator */}
        <AnimatePresence mode="wait">
          <motion.section
            key={activeAggregator}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <FileUpload 
              onDataLoaded={handleDataLoaded} 
              onError={handleError}
              aggregatorConfig={currentConfig}
            />
          </motion.section>
        </AnimatePresence>

        {rawData.length > 0 && (
          <AnimatePresence mode="wait">
            <motion.div
              key={`content-${activeAggregator}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              {/* Filters */}
              <section>
                <DataFilters
                  filters={filters}
                  onFilterChange={setFilters}
                  platforms={platforms}
                  months={months}
                  countries={countries}
                />
              </section>

              {/* Summary Cards */}
              <section>
                <SummaryCards summary={summary} />
              </section>

              {/* Charts */}
              <section>
                <RevenueCharts platformData={platformData} monthlyTrend={monthlyTrend} />
              </section>

              {/* Top Tracks & Data Table */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1">
                  <TopTracks tracks={topTracks} />
                </div>
                <div className="lg:col-span-2">
                  <DataTable data={filteredData} />
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        )}

        {/* Empty State */}
        {rawData.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-center py-16"
          >
            <div 
              className="inline-flex p-6 rounded-full mb-6"
              style={{ backgroundColor: `${currentConfig.color}20` }}
            >
              <Music className="w-12 h-12" style={{ color: currentConfig.color }} />
            </div>
            <h2 className="text-2xl font-semibold text-foreground mb-2">
              Upload Laporan {currentConfig.name}
            </h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              {currentConfig.description} untuk melihat analisis revenue dan streaming Anda.
            </p>
          </motion.div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 mt-16">
        <div className="container mx-auto px-4 py-6">
          <p className="text-center text-sm text-muted-foreground">
            RoyaltyCalc - Kalkulator Royalti Musik DSP Agregator
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
