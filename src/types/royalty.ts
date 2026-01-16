export interface RoyaltyData {
  id: string;
  trackTitle: string;
  artist: string;
  platform: string;
  streams: number;
  revenue: number;
  date: string;
  country?: string;
  isrc?: string;
  album?: string;
  featuredArtist?: string;
  upc?: string;
}

export interface RoyaltySummary {
  totalStreams: number;
  totalRevenue: number;
  totalTracks: number;
  avgRevenuePerStream: number;
  topPlatform: string;
  topTrack: string;
}

export interface FilterState {
  platform: string;
  dateRange: { from: Date | undefined; to: Date | undefined };
  searchQuery: string;
}

export interface PlatformData {
  name: string;
  streams: number;
  revenue: number;
  color: string;
}
