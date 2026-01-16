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
      // LANDR specific columns based on actual report format
      'track': 'trackTitle',
      'primaryartists': 'artist',
      'featuredartists': 'featuredArtist',
      'store': 'store',
      'storeservice': 'platform',
      'countryofsaleorstream': 'country',
      'album': 'album',
      'upc': 'upc',
      'isrc': 'isrc',
      'quantityofsalesorstreams': 'streams',
      'grossearningsusd': 'grossRevenue',
      'netearningsusd': 'revenue',
      'share': 'percentage',
      'paymentdate': 'paymentDate',
      'startofreportingperiod': 'dateStart',
      'endofreportingperiod': 'date',
    },
  },
};

export const getAggregatorConfig = (id: string): AggregatorConfig | undefined => {
  return aggregatorConfigs[id];
};

export const getAllAggregators = (): AggregatorConfig[] => {
  return Object.values(aggregatorConfigs);
};
