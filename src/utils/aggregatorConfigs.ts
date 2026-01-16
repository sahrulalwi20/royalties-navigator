export interface AggregatorConfig {
  id: string;
  name: string;
  description: string;
  color: string;
  icon: string;
  supportedFormats: string[];
  columnMappings: Record<string, string>;
}

export const aggregatorConfigs: Record<string, AggregatorConfig> = {
  distrokid: {
    id: 'distrokid',
    name: 'DistroKid',
    description: 'Upload laporan TSV/CSV dari DistroKid',
    color: '#1DB954',
    icon: '🎵',
    supportedFormats: ['.tsv', '.csv'],
    columnMappings: {
      // DistroKid specific columns
      'title': 'trackTitle',
      'artist': 'artist',
      'store': 'platform',
      'quantity': 'streams',
      'earningsusd': 'revenue',
      'earnings': 'revenue',
      'reportingdate': 'date',
      'salemonth': 'date',
      'countryofsale': 'country',
      'isrc': 'isrc',
      'upc': 'upc',
      'teampercentage': 'percentage',
    },
  },
  landr: {
    id: 'landr',
    name: 'LANDR',
    description: 'Upload laporan CSV/Excel dari LANDR Distribution',
    color: '#FF6B35',
    icon: '🎸',
    supportedFormats: ['.csv', '.xlsx'],
    columnMappings: {
      // LANDR specific columns
      'trackname': 'trackTitle',
      'tracktitle': 'trackTitle',
      'releasetitle': 'trackTitle',
      'artistname': 'artist',
      'artist': 'artist',
      'storename': 'platform',
      'store': 'platform',
      'dsp': 'platform',
      'streams': 'streams',
      'plays': 'streams',
      'units': 'streams',
      'revenue': 'revenue',
      'royalties': 'revenue',
      'netrevenue': 'revenue',
      'earnings': 'revenue',
      'reportdate': 'date',
      'period': 'date',
      'saledate': 'date',
      'territory': 'country',
      'country': 'country',
      'isrc': 'isrc',
    },
  },
  soundon: {
    id: 'soundon',
    name: 'SoundOn',
    description: 'Upload laporan CSV/Excel dari SoundOn (TikTok)',
    color: '#00F2EA',
    icon: '🎤',
    supportedFormats: ['.csv', '.xlsx'],
    columnMappings: {
      // SoundOn specific columns (TikTok's distributor)
      'songname': 'trackTitle',
      'tracktitle': 'trackTitle',
      'title': 'trackTitle',
      'trackname': 'trackTitle',
      'artistname': 'artist',
      'artist': 'artist',
      'platform': 'platform',
      'channel': 'platform',
      'store': 'platform',
      'playcount': 'streams',
      'streams': 'streams',
      'plays': 'streams',
      'views': 'streams',
      'income': 'revenue',
      'revenue': 'revenue',
      'earnings': 'revenue',
      'estimatedrevenue': 'revenue',
      'date': 'date',
      'month': 'date',
      'period': 'date',
      'region': 'country',
      'country': 'country',
      'territory': 'country',
      'isrc': 'isrc',
    },
  },
};

export const getAggregatorConfig = (id: string): AggregatorConfig | undefined => {
  return aggregatorConfigs[id];
};

export const getAllAggregators = (): AggregatorConfig[] => {
  return Object.values(aggregatorConfigs);
};
