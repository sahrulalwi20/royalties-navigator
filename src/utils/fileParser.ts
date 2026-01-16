import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { RoyaltyData } from '@/types/royalty';

const generateId = () => Math.random().toString(36).substr(2, 9);

const normalizeColumnName = (col: string): string => {
  const normalized = col.toLowerCase().trim().replace(/[^a-z0-9]/g, '');
  
  const mappings: Record<string, string> = {
    'title': 'trackTitle',
    'tracktitle': 'trackTitle',
    'trackname': 'trackTitle',
    'songname': 'trackTitle',
    'song': 'trackTitle',
    'track': 'trackTitle',
    'artist': 'artist',
    'artistname': 'artist',
    'performer': 'artist',
    'platform': 'platform',
    'store': 'platform',
    'dsp': 'platform',
    'service': 'platform',
    'streams': 'streams',
    'plays': 'streams',
    'quantity': 'streams',
    'units': 'streams',
    'revenue': 'revenue',
    'earnings': 'revenue',
    'royalty': 'revenue',
    'royalties': 'revenue',
    'amount': 'revenue',
    'netrevenue': 'revenue',
    'date': 'date',
    'reportdate': 'date',
    'salesdate': 'date',
    'period': 'date',
    'country': 'country',
    'territory': 'country',
    'region': 'country',
    'isrc': 'isrc',
  };
  
  return mappings[normalized] || normalized;
};

const parseValue = (value: any, field: string): any => {
  if (value === null || value === undefined || value === '') {
    if (field === 'streams' || field === 'revenue') return 0;
    return '';
  }
  
  if (field === 'streams') {
    const num = parseFloat(String(value).replace(/[^0-9.-]/g, ''));
    return isNaN(num) ? 0 : Math.round(num);
  }
  
  if (field === 'revenue') {
    const num = parseFloat(String(value).replace(/[^0-9.-]/g, ''));
    return isNaN(num) ? 0 : num;
  }
  
  return String(value).trim();
};

export const parseCSV = (file: File): Promise<RoyaltyData[]> => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const data = processRawData(results.data);
          resolve(data);
        } catch (error) {
          reject(error);
        }
      },
      error: (error) => reject(error),
    });
  });
};

export const parseTSV = (file: File): Promise<RoyaltyData[]> => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      delimiter: '\t',
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const data = processRawData(results.data);
          resolve(data);
        } catch (error) {
          reject(error);
        }
      },
      error: (error) => reject(error),
    });
  });
};

export const parseExcel = (file: File): Promise<RoyaltyData[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        
        const royaltyData = processRawData(jsonData);
        resolve(royaltyData);
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsBinaryString(file);
  });
};

const processRawData = (rawData: any[]): RoyaltyData[] => {
  if (!rawData.length) return [];
  
  const columnMap: Record<string, string> = {};
  const firstRow = rawData[0];
  
  Object.keys(firstRow).forEach((col) => {
    const normalized = normalizeColumnName(col);
    columnMap[col] = normalized;
  });
  
  return rawData.map((row) => {
    const processed: Partial<RoyaltyData> = { id: generateId() };
    
    Object.entries(row).forEach(([key, value]) => {
      const normalizedKey = columnMap[key];
      if (normalizedKey) {
        (processed as any)[normalizedKey] = parseValue(value, normalizedKey);
      }
    });
    
    // Ensure required fields have default values
    return {
      id: processed.id || generateId(),
      trackTitle: processed.trackTitle || 'Unknown Track',
      artist: processed.artist || 'Unknown Artist',
      platform: processed.platform || 'Unknown Platform',
      streams: processed.streams || 0,
      revenue: processed.revenue || 0,
      date: processed.date || new Date().toISOString().split('T')[0],
      country: processed.country,
      isrc: processed.isrc,
    } as RoyaltyData;
  });
};

export const parseFile = async (file: File): Promise<RoyaltyData[]> => {
  const extension = file.name.split('.').pop()?.toLowerCase();
  
  switch (extension) {
    case 'csv':
      return parseCSV(file);
    case 'tsv':
      return parseTSV(file);
    case 'xlsx':
    case 'xls':
      return parseExcel(file);
    default:
      throw new Error(`Unsupported file format: ${extension}`);
  }
};
