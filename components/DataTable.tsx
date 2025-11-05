import React, { useState, useCallback } from 'react';
import type { TableData } from '../types';
import { CopyIcon } from './icons/CopyIcon';

interface DataTableProps {
  data: TableData;
}

export const DataTable: React.FC<DataTableProps> = ({ data }) => {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied'>('idle');

  const handleCopy = useCallback(async () => {
    if (!data || !navigator.clipboard) {
      alert('Clipboard API not available in your browser.');
      return;
    }

    const tsv = [
      data.headers.join('\t'),
      ...data.rows.map(row => row.join('\t'))
    ].join('\n');

    try {
      await navigator.clipboard.writeText(tsv);
      setCopyStatus('copied');
      setTimeout(() => setCopyStatus('idle'), 2000);
    } catch (err) {
      console.error('Failed to copy table:', err);
      alert('Failed to copy table to clipboard.');
    }
  }, [data]);


  return (
    <div className="relative w-full overflow-hidden rounded-lg border border-gray-700">
        <button
          onClick={handleCopy}
          className="absolute top-2 right-2 z-10 flex items-center gap-1.5 bg-gray-600/50 hover:bg-gray-500/80 backdrop-blur-sm text-gray-200 px-2 py-1 rounded-md text-xs transition-all"
          title="Copy table as TSV (Tab-Separated Values)"
        >
          <CopyIcon className="w-3.5 h-3.5" />
          {copyStatus === 'copied' ? 'Copied!' : 'Copy'}
        </button>
        <div className="w-full overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-300">
                <thead className="text-xs text-gray-300 uppercase bg-gray-700/50">
                    <tr>
                        <th scope="col" className="px-4 py-3 font-medium text-gray-400">#</th>
                        {data.headers.map((header, index) => (
                            <th key={index} scope="col" className="px-6 py-3 whitespace-nowrap">
                                {header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {data.rows.map((row, rowIndex) => (
                        <tr key={rowIndex} className="bg-gray-800/60 border-b border-gray-700 hover:bg-gray-700/60 transition-colors">
                            <td className="px-4 py-4 font-medium text-gray-500">{rowIndex + 1}</td>
                            {row.map((cell, cellIndex) => (
                                <td key={cellIndex} className="px-6 py-4 whitespace-nowrap">
                                    {cell}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
  );
};