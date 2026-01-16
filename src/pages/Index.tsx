import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Music, Disc3 } from 'lucide-react';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import FileUpload from '@/components/FileUpload';
import SummaryCards from '@/components/SummaryCards';
import DataFilters from '@/components/DataFilters';
import RevenueCharts from '@/components/RevenueCharts';
import DataTable from '@/components/DataTable';
import TopTracks from '@/components/TopTracks';
import { RoyaltyData, FilterState } from '@/types/royalty';
import {
  calculateSummary,
  getPlatformData,
  getMonthlyTrend,
  getTopTracks,
} from '@/utils/royaltyCalculations';

const Index = () => {
  const [rawData, setRawData] = useState<RoyaltyData[]>([]);
  const [filters, setFilters] = useState<FilterState>({
    platform: 'all',
    dateRange: { from: undefined, to: undefined },
    searchQuery: '',
  });

  // Get unique platforms for filter dropdown
  const platforms = useMemo(() => {
    const uniquePlatforms = [...new Set(rawData.map((d) => d.platform))];
    return uniquePlatforms.sort();
  }, [rawData]);

  // Apply filters to data
  const filteredData = useMemo(() => {
    return rawData.filter((item) => {
      // Platform filter
      if (filters.platform !== 'all' && item.platform !== filters.platform) {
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
    setRawData(data);
    if (data.length > 0) {
      toast.success(`Berhasil memuat ${data.length.toLocaleString()} entri data`);
    }
  };

  const handleError = (error: string) => {
    toast.error(error);
  };

  return (
    <div className="min-h-screen bg-background">
      <Toaster position="top-right" />
      
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-4">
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
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Upload Section */}
        <section>
          <FileUpload onDataLoaded={handleDataLoaded} onError={handleError} />
        </section>

        {rawData.length > 0 && (
          <>
            {/* Filters */}
            <section>
              <DataFilters
                filters={filters}
                onFilterChange={setFilters}
                platforms={platforms}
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
          </>
        )}

        {/* Empty State */}
        {rawData.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-center py-16"
          >
            <div className="inline-flex p-6 rounded-full bg-muted/50 mb-6">
              <Music className="w-12 h-12 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-semibold text-foreground mb-2">
              Mulai Analisis Royalti
            </h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              Upload file laporan dari agregator musik Anda (DistroKid, TuneCore, CD Baby, dll) 
              untuk melihat analisis revenue dan streaming.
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
