import { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileSpreadsheet, X, FileText } from 'lucide-react';
import { parseFile } from '@/utils/fileParser';
import { RoyaltyData } from '@/types/royalty';

interface FileUploadProps {
  onDataLoaded: (data: RoyaltyData[]) => void;
  onError: (error: string) => void;
}

const FileUpload = ({ onDataLoaded, onError }: FileUploadProps) => {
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
      const data = await parseFile(file);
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
  }, []);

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
            ? 'border-primary bg-primary/10 scale-[1.02]' 
            : 'border-border hover:border-primary/50 hover:bg-muted/30'
          }
          ${isProcessing ? 'pointer-events-none opacity-70' : ''}
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !isProcessing && document.getElementById('file-input')?.click()}
      >
        <input
          id="file-input"
          type="file"
          accept=".csv,.tsv,.xlsx,.xls"
          onChange={handleFileSelect}
          className="hidden"
        />

        <div className="flex flex-col items-center gap-4">
          {isProcessing ? (
            <>
              <div className="w-16 h-16 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
              <p className="text-muted-foreground">Memproses file...</p>
            </>
          ) : fileName ? (
            <>
              <div className="flex items-center gap-3 px-4 py-2 bg-primary/10 rounded-lg">
                <FileSpreadsheet className="w-6 h-6 text-primary" />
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
                className={`
                  p-4 rounded-full transition-all duration-300
                  ${isDragging ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}
                `}
                animate={{ scale: isDragging ? 1.1 : 1 }}
              >
                <Upload className="w-8 h-8" />
              </motion.div>
              <div className="text-center">
                <p className="text-lg font-medium text-foreground">
                  Drop file laporan agregator di sini
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  atau klik untuk memilih file
                </p>
              </div>
              <div className="flex items-center gap-4 mt-2">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <FileText className="w-4 h-4" />
                  <span>CSV</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Excel (XLSX, XLS)</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <FileText className="w-4 h-4" />
                  <span>TSV</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default FileUpload;
