import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { DataTable } from './components/DataTable';
import { Loader } from './components/Loader';
import { scrapeTableFromImage } from './services/geminiService';
import { exportToExcel } from './services/excelService';
import type { TableData } from './types';
import { fileToBase64 } from './utils/fileUtils';
import { ExcelIcon } from './components/icons/ExcelIcon';
import { SparklesIcon } from './components/icons/SparklesIcon';

interface ScrapedResult {
  fileName: string;
  data: TableData | null;
  error?: string;
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const App: React.FC = () => {
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [scrapedResults, setScrapedResults] = useState<ScrapedResult[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingText, setLoadingText] = useState<string>('Scraping...');
  const [error, setError] = useState<string | null>(null);

  const handleImageChange = (files: File[]) => {
    // Clean up old object URLs to prevent memory leaks
    imageUrls.forEach(URL.revokeObjectURL);

    setImageFiles(files);
    setScrapedResults(null);
    setError(null);
    if (files.length > 0) {
      const urls = files.map(file => URL.createObjectURL(file));
      setImageUrls(urls);
    } else {
      setImageUrls([]);
    }
  };

  const handleScrapeData = useCallback(async () => {
    if (imageFiles.length === 0) {
      setError('Please select one or more images first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setScrapedResults([]); // Reset to empty to show progressive results

    const totalFiles = imageFiles.length;
    const results: ScrapedResult[] = [];

    for (let i = 0; i < totalFiles; i++) {
      const file = imageFiles[i];
      setLoadingText(`Scraping ${i + 1} of ${totalFiles}: ${file.name}`);
      
      try {
        const { base64Data, mimeType } = await fileToBase64(file);
        const data = await scrapeTableFromImage(base64Data, mimeType);
        results.push({ fileName: file.name, data });
      } catch (err) {
        console.error(`Failed to scrape ${file.name}:`, err);
        const message = err instanceof Error ? err.message : 'An unknown error occurred during scraping.';
        results.push({ fileName: file.name, data: null, error: message });
      }
      
      setScrapedResults([...results]);

      // If it's not the last file, wait to avoid hitting rate limits.
      if (i < totalFiles - 1) {
        await sleep(4000); // 4-second delay respects a 15 RPM limit.
      }
    }
    
    setLoadingText('Scraping...'); // Reset text
    setIsLoading(false);
  }, [imageFiles]);

  const handleDownloadExcel = () => {
    if (scrapedResults) {
      const successfulSheets = scrapedResults
        .filter(result => result.data)
        .map(result => ({
          sheetName: result.fileName,
          data: result.data!,
        }));
      
      if (successfulSheets.length > 0) {
        exportToExcel(successfulSheets, 'scraped-data.xlsx');
      }
    }
  };

  const hasSuccessfulResults = scrapedResults?.some(r => r.data) ?? false;

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col font-sans">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-8 flex flex-col items-center">
        <div className="w-full max-w-4xl bg-gray-800/50 rounded-2xl shadow-2xl backdrop-blur-md border border-gray-700 p-6 md:p-8 space-y-6">
          <p className="text-center text-gray-400">
            Upload images of Power BI tables. Our AI will extract the data and convert it into a downloadable Excel file.
          </p>
          
          <ImageUploader onImageChange={handleImageChange} imageUrls={imageUrls} />

          {error && <div className="bg-red-900/50 text-red-300 border border-red-700 rounded-lg p-4 text-center">{error}</div>}

          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <button
              onClick={handleScrapeData}
              disabled={imageFiles.length === 0 || isLoading}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:text-gray-400 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-indigo-500 focus:ring-opacity-50"
            >
              <SparklesIcon className="w-5 h-5" />
              {isLoading ? 'Scraping...' : `Scrape ${imageFiles.length > 0 ? imageFiles.length : ''} Table(s)`}
            </button>
            {hasSuccessfulResults && (
              <button
                onClick={handleDownloadExcel}
                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-green-500 focus:ring-opacity-50"
              >
                <ExcelIcon className="w-5 h-5" />
                Download Excel
              </button>
            )}
          </div>
          
          {isLoading && <Loader text={loadingText} />}

          {scrapedResults && scrapedResults.length > 0 && (
            <div className="mt-8 w-full space-y-8">
              <h2 className="text-2xl font-bold text-center text-gray-200">Extraction Results</h2>
              {scrapedResults.map((result, index) => (
                <div key={index} className="bg-gray-800/30 p-4 rounded-lg border border-gray-700">
                  <h3 className="text-lg font-semibold text-cyan-400 mb-3 truncate" title={result.fileName}>
                    {result.fileName}
                  </h3>
                  {result.error && (
                    <div className="bg-red-900/50 text-red-300 border border-red-700 rounded-lg p-3 text-sm">
                      <strong>Error:</strong> {result.error}
                    </div>
                  )}
                  {result.data && <DataTable data={result.data} />}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <footer className="text-center p-4 text-gray-500 text-sm">
        <p>Powered by Gemini API</p>
      </footer>
    </div>
  );
};

export default App;