import { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileSpreadsheet, X, FileText } from 'lucide-react';
import { parseFile } from '@/utils/fileParser';
import { RoyaltyData } from '@/types/royalty';
import { AggregatorConfig } from '@/utils/aggregatorConfigs';

interface FileUploadProps {
  onDataLoaded: (data: RoyaltyData[]) => void;
  onError: (error: string) => void;
  aggregatorConfig: AggregatorConfig;
}

const FileUpload = ({ onDataLoaded, onError, aggregatorConfig }: FileUploadProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const processFile = async (file: File) => {
    setIsProcessing(true);
    setFileName(file.name);
    
    try {
      const data = await parseFile(file, aggregatorConfig);
      onDataLoaded(data);
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Gagal memproses file');
      setFileName(null);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      processFile(file);
    }
  }, [aggregatorConfig]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const clearFile = () => {
    setFileName(null);
    onDataLoaded([]);
  };

  const acceptedFormats = aggregatorConfig.supportedFormats.join(',');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full"
    >
      <div
        className={`
          relative border-2 border-dashed rounded-xl p-8 transition-all duration-300 cursor-pointer
          ${isDragging 
            ? 'scale-[1.02]' 
            : 'hover:border-opacity-70 hover:bg-muted/30'
          }
          ${isProcessing ? 'pointer-events-none opacity-70' : ''}
        `}
        style={{
          borderColor: isDragging ? aggregatorConfig.color : 'hsl(var(--border))',
          backgroundColor: isDragging ? `${aggregatorConfig.color}15` : undefined,
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !isProcessing && document.getElementById('file-input')?.click()}
      >
        <input
          id="file-input"
          type="file"
          accept={acceptedFormats}
          onChange={handleFileSelect}
          className="hidden"
        />

        <div className="flex flex-col items-center gap-4">
          {isProcessing ? (
            <>
              <div 
                className="w-16 h-16 rounded-full border-4 border-opacity-30 animate-spin"
                style={{ 
                  borderColor: `${aggregatorConfig.color}30`,
                  borderTopColor: aggregatorConfig.color,
                }}
              />
              <p className="text-muted-foreground">Memproses file {aggregatorConfig.name}...</p>
            </>
          ) : fileName ? (
            <>
              <div 
                className="flex items-center gap-3 px-4 py-2 rounded-lg"
                style={{ backgroundColor: `${aggregatorConfig.color}20` }}
              >
                <FileSpreadsheet className="w-6 h-6" style={{ color: aggregatorConfig.color }} />
                <span className="text-foreground font-medium">{fileName}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    clearFile();
                  }}
                  className="p-1 hover:bg-destructive/20 rounded-full transition-colors"
                >
                  <X className="w-4 h-4 text-destructive" />
                </button>
              </div>
              <p className="text-sm text-muted-foreground">Klik untuk mengganti file</p>
            </>
          ) : (
            <>
              <motion.div
                className="p-4 rounded-full transition-all duration-300"
                style={{ 
                  backgroundColor: isDragging ? aggregatorConfig.color : 'hsl(var(--muted))',
                  color: isDragging ? 'white' : 'hsl(var(--muted-foreground))',
                }}
                animate={{ scale: isDragging ? 1.1 : 1 }}
              >
                <Upload className="w-8 h-8" />
              </motion.div>
              <div className="text-center">
                <p className="text-lg font-medium text-foreground">
                  Drop file laporan <span style={{ color: aggregatorConfig.color }}>{aggregatorConfig.name}</span> di sini
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  atau klik untuk memilih file
                </p>
              </div>
              <div className="flex items-center gap-4 mt-2">
                {aggregatorConfig.supportedFormats.map((format) => (
                  <div key={format} className="flex items-center gap-2 text-xs text-muted-foreground">
                    {format === '.tsv' || format === '.csv' ? (
                      <FileText className="w-4 h-4" />
                    ) : (
                      <FileSpreadsheet className="w-4 h-4" />
                    )}
                    <span>{format.toUpperCase().replace('.', '')}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default FileUpload;
