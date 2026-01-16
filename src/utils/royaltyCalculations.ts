import { RoyaltyData, RoyaltySummary, PlatformData } from '@/types/royalty';

const PLATFORM_COLORS: Record<string, string> = {
  'Spotify': '#1DB954',
  'Apple Music': '#FA243C',
  'Amazon Music': '#FF9900',
  'YouTube Music': '#FF0000',
  'Deezer': '#00C7F2',
  'Tidal': '#000000',
  'Pandora': '#005483',
  'SoundCloud': '#FF5500',
  'TikTok': '#00F2EA',
  'Instagram': '#E4405F',
  'Facebook': '#1877F2',
  'default': '#6366F1',
};

export const calculateSummary = (data: RoyaltyData[]): RoyaltySummary => {
  if (!data.length) {
    return {
      totalStreams: 0,
      totalRevenue: 0,
      totalTracks: 0,
      avgRevenuePerStream: 0,
      topPlatform: '-',
      topTrack: '-',
    };
  }

  const totalStreams = data.reduce((sum, item) => sum + item.streams, 0);
  const totalRevenue = data.reduce((sum, item) => sum + item.revenue, 0);
  
  const uniqueTracks = new Set(data.map((item) => item.trackTitle.toLowerCase()));
  
  const platformRevenue = data.reduce((acc, item) => {
    acc[item.platform] = (acc[item.platform] || 0) + item.revenue;
    return acc;
  }, {} as Record<string, number>);
  
  const trackStreams = data.reduce((acc, item) => {
    acc[item.trackTitle] = (acc[item.trackTitle] || 0) + item.streams;
    return acc;
  }, {} as Record<string, number>);
  
  const topPlatform = Object.entries(platformRevenue).sort((a, b) => b[1] - a[1])[0]?.[0] || '-';
  const topTrack = Object.entries(trackStreams).sort((a, b) => b[1] - a[1])[0]?.[0] || '-';
  
  return {
    totalStreams,
    totalRevenue,
    totalTracks: uniqueTracks.size,
    avgRevenuePerStream: totalStreams > 0 ? totalRevenue / totalStreams : 0,
    topPlatform,
    topTrack,
  };
};

export const getPlatformData = (data: RoyaltyData[]): PlatformData[] => {
  const platformMap = data.reduce((acc, item) => {
    if (!acc[item.platform]) {
      acc[item.platform] = { streams: 0, revenue: 0 };
    }
    acc[item.platform].streams += item.streams;
    acc[item.platform].revenue += item.revenue;
    return acc;
  }, {} as Record<string, { streams: number; revenue: number }>);
  
  return Object.entries(platformMap)
    .map(([name, { streams, revenue }]) => ({
      name,
      streams,
      revenue,
      color: PLATFORM_COLORS[name] || PLATFORM_COLORS.default,
    }))
    .sort((a, b) => b.revenue - a.revenue);
};

export const getMonthlyTrend = (data: RoyaltyData[]) => {
  const monthlyMap = data.reduce((acc, item) => {
    const month = item.date?.substring(0, 7) || 'Unknown';
    if (!acc[month]) {
      acc[month] = { streams: 0, revenue: 0 };
    }
    acc[month].streams += item.streams;
    acc[month].revenue += item.revenue;
    return acc;
  }, {} as Record<string, { streams: number; revenue: number }>);
  
  return Object.entries(monthlyMap)
    .map(([month, data]) => ({
      month,
      ...data,
    }))
    .sort((a, b) => a.month.localeCompare(b.month));
};

export const getTopTracks = (data: RoyaltyData[], limit = 10) => {
  const trackMap = data.reduce((acc, item) => {
    const key = `${item.trackTitle}|${item.artist}`;
    if (!acc[key]) {
      acc[key] = {
        trackTitle: item.trackTitle,
        artist: item.artist,
        streams: 0,
        revenue: 0,
      };
    }
    acc[key].streams += item.streams;
    acc[key].revenue += item.revenue;
    return acc;
  }, {} as Record<string, { trackTitle: string; artist: string; streams: number; revenue: number }>);
  
  return Object.values(trackMap)
    .sort((a, b) => b.streams - a.streams)
    .slice(0, limit);
};

export const formatCurrency = (value: number): string => {
  // Auto-detect: if value is very small (< 1), assume USD
  // DistroKid reports earnings in USD with small decimal values
  if (value < 100) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    }).format(value);
  }
  
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

export const formatNumber = (value: number): string => {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`;
  }
  return value.toLocaleString('id-ID');
};
