import { useState, useEffect, createContext, useContext, ReactNode } from 'react';

interface CurrencyContextType {
  exchangeRate: number;
  setExchangeRate: (rate: number) => void;
  lastUpdated: Date | null;
  isLoading: boolean;
  fetchLatestRate: () => Promise<void>;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

const DEFAULT_RATE = 16300; // Default fallback rate

export const CurrencyProvider = ({ children }: { children: ReactNode }) => {
  const [exchangeRate, setExchangeRate] = useState<number>(() => {
    const saved = localStorage.getItem('usd_idr_rate');
    return saved ? parseFloat(saved) : DEFAULT_RATE;
  });
  const [lastUpdated, setLastUpdated] = useState<Date | null>(() => {
    const saved = localStorage.getItem('usd_idr_rate_updated');
    return saved ? new Date(saved) : null;
  });
  const [isLoading, setIsLoading] = useState(false);

  const fetchLatestRate = async () => {
    setIsLoading(true);
    try {
      // Using free exchange rate API
      const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
      const data = await response.json();
      const rate = data.rates.IDR;
      
      if (rate) {
        setExchangeRate(rate);
        setLastUpdated(new Date());
        localStorage.setItem('usd_idr_rate', rate.toString());
        localStorage.setItem('usd_idr_rate_updated', new Date().toISOString());
      }
    } catch (error) {
      console.error('Failed to fetch exchange rate:', error);
      // Keep using the current rate
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch rate on first load if not updated recently (within 24 hours)
  useEffect(() => {
    const shouldFetch = !lastUpdated || 
      (new Date().getTime() - lastUpdated.getTime()) > 24 * 60 * 60 * 1000;
    
    if (shouldFetch) {
      fetchLatestRate();
    }
  }, []);

  const handleSetRate = (rate: number) => {
    setExchangeRate(rate);
    setLastUpdated(new Date());
    localStorage.setItem('usd_idr_rate', rate.toString());
    localStorage.setItem('usd_idr_rate_updated', new Date().toISOString());
  };

  return (
    <CurrencyContext.Provider 
      value={{ 
        exchangeRate, 
        setExchangeRate: handleSetRate, 
        lastUpdated, 
        isLoading,
        fetchLatestRate 
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within CurrencyProvider');
  }
  return context;
};

export const formatUSD = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  }).format(value);
};

export const formatIDR = (value: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

export const formatDualCurrency = (usdValue: number, exchangeRate: number): { usd: string; idr: string } => {
  const idrValue = usdValue * exchangeRate;
  return {
    usd: formatUSD(usdValue),
    idr: formatIDR(idrValue),
  };
};
