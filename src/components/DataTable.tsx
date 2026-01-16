import { motion } from 'framer-motion';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { RoyaltyData } from '@/types/royalty';
import { useCurrency, formatDualCurrency } from '@/contexts/CurrencyContext';
import { formatNumber } from '@/utils/royaltyCalculations';
import { ScrollArea } from '@/components/ui/scroll-area';
import { formatCountryWithCode } from '@/utils/countryNames';

interface DataTableProps {
  data: RoyaltyData[];
}

const DataTable = ({ data }: DataTableProps) => {
  const { exchangeRate } = useCurrency();

  if (!data.length) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="glass-card overflow-hidden"
    >
      <div className="p-4 border-b border-border/50">
        <h3 className="text-lg font-semibold text-foreground">
          Data Detail ({data.length.toLocaleString()} entri)
        </h3>
      </div>
      <ScrollArea className="h-[400px]">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border/50">
              <TableHead className="text-muted-foreground font-medium">Track</TableHead>
              <TableHead className="text-muted-foreground font-medium">Artis</TableHead>
              <TableHead className="text-muted-foreground font-medium">Platform</TableHead>
              <TableHead className="text-muted-foreground font-medium">Negara</TableHead>
              <TableHead className="text-muted-foreground font-medium text-right">Streams</TableHead>
              <TableHead className="text-muted-foreground font-medium text-right">Revenue (USD)</TableHead>
              <TableHead className="text-muted-foreground font-medium text-right">Revenue (IDR)</TableHead>
              <TableHead className="text-muted-foreground font-medium">Tanggal</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.slice(0, 100).map((row) => {
              const dualCurrency = formatDualCurrency(row.revenue, exchangeRate);
              return (
                <TableRow 
                  key={row.id} 
                  className="border-border/30 hover:bg-muted/30 transition-colors"
                >
                  <TableCell className="font-medium text-foreground max-w-[200px] truncate">
                    {row.trackTitle}
                  </TableCell>
                  <TableCell className="text-muted-foreground max-w-[150px] truncate">
                    {row.artist}
                  </TableCell>
                  <TableCell>
                    <span className="px-2 py-1 text-xs rounded-full bg-primary/10 text-primary">
                      {row.platform}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {row.country ? formatCountryWithCode(row.country) : '-'}
                  </TableCell>
                  <TableCell className="text-right text-foreground">
                    {formatNumber(row.streams)}
                  </TableCell>
                  <TableCell className="text-right font-medium text-primary">
                    {dualCurrency.usd}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    {dualCurrency.idr}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {row.date}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        {data.length > 100 && (
          <div className="p-4 text-center text-sm text-muted-foreground border-t border-border/50">
            Menampilkan 100 dari {data.length.toLocaleString()} entri
          </div>
        )}
      </ScrollArea>
    </motion.div>
  );
};

export default DataTable;
