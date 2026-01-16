import { useState } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, DollarSign, Settings2 } from 'lucide-react';
import { useCurrency } from '@/contexts/CurrencyContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

const CurrencySettings = () => {
  const { exchangeRate, setExchangeRate, lastUpdated, isLoading, fetchLatestRate } = useCurrency();
  const [manualRate, setManualRate] = useState(exchangeRate.toString());

  const handleManualUpdate = () => {
    const rate = parseFloat(manualRate);
    if (!isNaN(rate) && rate > 0) {
      setExchangeRate(rate);
    }
  };

  const formatLastUpdated = () => {
    if (!lastUpdated) return 'Belum pernah diupdate';
    const now = new Date();
    const diff = now.getTime() - lastUpdated.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) return `${hours} jam ${minutes} menit lalu`;
    if (minutes > 0) return `${minutes} menit lalu`;
    return 'Baru saja';
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button 
          variant="ghost" 
          size="sm" 
          className="gap-2 text-muted-foreground hover:text-foreground"
        >
          <DollarSign className="w-4 h-4" />
          <span className="text-sm font-medium">
            1 USD = Rp {exchangeRate.toLocaleString('id-ID')}
          </span>
          <Settings2 className="w-3 h-3" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-4" align="end">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-foreground">Kurs USD ke IDR</h4>
            <Button
              variant="ghost"
              size="icon"
              onClick={fetchLatestRate}
              disabled={isLoading}
              className="h-8 w-8"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
          
          <div className="p-3 rounded-lg bg-muted/50">
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold text-primary">
                Rp {exchangeRate.toLocaleString('id-ID')}
              </span>
              <span className="text-xs text-muted-foreground">/ 1 USD</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Update: {formatLastUpdated()}
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">
              Set kurs manual:
            </label>
            <div className="flex gap-2">
              <Input
                type="number"
                value={manualRate}
                onChange={(e) => setManualRate(e.target.value)}
                placeholder="16300"
                className="flex-1"
              />
              <Button onClick={handleManualUpdate} size="sm">
                Set
              </Button>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            Kurs otomatis diupdate dari exchangerate-api.com setiap 24 jam.
          </p>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default CurrencySettings;
