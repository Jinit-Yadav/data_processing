'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Upload, Download } from 'lucide-react';

interface ProcessedData {
  data: any[];
  fileName: string;
}

export function ExcelProcessor() {
  const [loading, setLoading] = useState(false);
  const [processedData, setProcessedData] = useState<ProcessedData | null>(null);
  const [error, setError] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError('');
    setFileName(file.name);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/process-excel', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to process file');
      }

      const result = await response.json();
      setProcessedData({
        data: result.data,
        fileName: result.fileName,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!processedData) return;

    try {
      const response = await fetch('/api/download-excel', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          data: processedData.data,
          fileName: processedData.fileName,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to download file');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `processed_${processedData.fileName}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to download file');
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-6 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">Excel Data Processor</h1>
        <p className="text-muted-foreground">
          Upload an Excel file to remove the Relative Name column and sort by School/College
        </p>
      </div>

      <div className="border-2 border-dashed border-border rounded-lg p-8 hover:border-primary transition-colors">
        <label className="cursor-pointer flex flex-col items-center justify-center gap-4">
          <Upload className="w-12 h-12 text-muted-foreground" />
          <div className="text-center">
            <p className="font-semibold text-foreground">Click to upload or drag and drop</p>
            <p className="text-sm text-muted-foreground">Excel files (.xlsx, .xls)</p>
          </div>
          <input
            type="file"
            accept=".xlsx,.xls"
            onChange={handleFileUpload}
            disabled={loading}
            className="hidden"
          />
        </label>
      </div>

      {error && (
        <div className="p-4 bg-destructive/10 border border-destructive text-destructive rounded-lg">
          {error}
        </div>
      )}

      {loading && (
        <div className="p-4 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg">
          Processing file...
        </div>
      )}

      {processedData && (
        <div className="space-y-4">
          <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-lg">
            ✓ File processed successfully! {processedData.data.length} records found.
          </div>

          <div className="overflow-x-auto border rounded-lg">
            <table className="w-full text-sm">
              <thead className="bg-muted border-b">
                <tr>
                  {processedData.data[0] &&
                    Object.keys(processedData.data[0]).map((key) => (
                      <th key={key} className="px-4 py-2 text-left font-semibold">
                        {key}
                      </th>
                    ))}
                </tr>
              </thead>
              <tbody>
                {processedData.data.slice(0, 10).map((row, idx) => (
                  <tr key={idx} className="border-b hover:bg-muted/50">
                    {Object.values(row).map((value, idx) => (
                      <td key={idx} className="px-4 py-2">
                        {String(value)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {processedData.data.length > 10 && (
            <p className="text-sm text-muted-foreground">
              Showing 10 of {processedData.data.length} records
            </p>
          )}

          <Button
            onClick={handleDownload}
            className="w-full gap-2"
            size="lg"
          >
            <Download className="w-4 h-4" />
            Download Processed File
          </Button>
        </div>
      )}
    </div>
  );
}
