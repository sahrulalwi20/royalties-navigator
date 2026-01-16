import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { RoyaltyData } from '@/types/royalty';
import { AggregatorConfig } from './aggregatorConfigs';

const generateId = () => Math.random().toString(36).substr(2, 9);

const normalizeColumnName = (col: string): string => {
  return col.toLowerCase().trim().replace(/[^a-z0-9]/g, '');
};

const parseValue = (value: any, field: string): any => {
  if (value === null || value === undefined || value === '') {
    if (field === 'streams' || field === 'revenue' || field === 'grossRevenue') return 0;
    return '';
  }
  
  if (field === 'streams') {
    const num = parseFloat(String(value).replace(/[^0-9.-]/g, ''));
    return isNaN(num) ? 0 : Math.round(num);
  }
  
  if (field === 'revenue' || field === 'grossRevenue') {
    const num = parseFloat(String(value).replace(/[^0-9.-]/g, ''));
    return isNaN(num) ? 0 : num;
  }
  
  return String(value).trim();
};

export const parseCSV = (file: File, config: AggregatorConfig): Promise<RoyaltyData[]> => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const data = processRawData(results.data, config);
          resolve(data);
        } catch (error) {
          reject(error);
        }
      },
      error: (error) => reject(error),
    });
  });
};

export const parseTSV = (file: File, config: AggregatorConfig): Promise<RoyaltyData[]> => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      delimiter: '\t',
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const data = processRawData(results.data, config);
          resolve(data);
        } catch (error) {
          reject(error);
        }
      },
      error: (error) => reject(error),
    });
  });
};

export const parseExcel = (file: File, config: AggregatorConfig): Promise<RoyaltyData[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        
        const royaltyData = processRawData(jsonData, config);
        resolve(royaltyData);
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsBinaryString(file);
  });
};

const processRawData = (rawData: any[], config: AggregatorConfig): RoyaltyData[] => {
  if (!rawData.length) return [];
  
  const columnMap: Record<string, string> = {};
  const firstRow = rawData[0];
  
  // Map columns based on aggregator config
  Object.keys(firstRow).forEach((col) => {
    const normalized = normalizeColumnName(col);
    const mappedField = config.columnMappings[normalized];
    if (mappedField) {
      columnMap[col] = mappedField;
    }
  });
  
  return rawData.map((row) => {
    const processed: Record<string, any> = { id: generateId() };
    
    Object.entries(row).forEach(([key, value]) => {
      const normalizedKey = columnMap[key];
      if (normalizedKey) {
        processed[normalizedKey] = parseValue(value, normalizedKey);
      }
    });
    
    // Handle platform naming - prefer storeservice/platform over store
    let platformName = processed.platform || processed.storeService || processed.store || config.name;
    
    // Clean up platform name (e.g., "ITunes" -> "iTunes")
    if (platformName === 'ITunes') platformName = 'iTunes';
    
    // Ensure required fields have default values
    return {
      id: processed.id || generateId(),
      trackTitle: processed.trackTitle || 'Unknown Track',
      artist: processed.artist || 'Unknown Artist',
      platform: platformName,
      streams: processed.streams || 0,
      revenue: processed.revenue || 0,
      date: processed.date || processed.paymentDate || new Date().toISOString().split('T')[0],
      country: processed.country,
      isrc: processed.isrc,
      album: processed.album,
      featuredArtist: processed.featuredArtist,
    } as RoyaltyData;
  });
};

export const parseFile = async (file: File, config: AggregatorConfig): Promise<RoyaltyData[]> => {
  const extension = file.name.split('.').pop()?.toLowerCase();
  
  switch (extension) {
    case 'csv':
      return parseCSV(file, config);
    case 'tsv':
      return parseTSV(file, config);
    case 'xlsx':
    case 'xls':
      return parseExcel(file, config);
    default:
      throw new Error(`Format file tidak didukung: ${extension}`);
  }
};
