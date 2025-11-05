import type { TableData } from '../types';

// The 'XLSX' variable is globally available from the CDN script in index.html
declare var XLSX: any;

interface ExcelSheetData {
  sheetName: string;
  data: TableData;
}

const sanitizeSheetName = (name: string): string => {
  // Sheet names cannot contain: \ / ? * [ ]
  let sanitized = name.replace(/[\\/?*[\]]/g, '');
  // Sheet names cannot be longer than 31 characters
  if (sanitized.length > 31) {
    const extensionIndex = sanitized.lastIndexOf('.');
    if (extensionIndex > 0 && extensionIndex > sanitized.length - 6) { // check for common extensions
        const namePart = sanitized.substring(0, extensionIndex);
        const extPart = sanitized.substring(extensionIndex);
        const availableLength = 31 - extPart.length;
        sanitized = namePart.substring(0, availableLength) + extPart;
    } else {
        sanitized = sanitized.substring(0, 31);
    }
  }
  return sanitized;
};


export const exportToExcel = (sheets: ExcelSheetData[], fileName: string) => {
  if (typeof XLSX === 'undefined') {
    console.error('XLSX library is not loaded. Make sure the CDN link is in index.html');
    alert('Could not generate Excel file. Library not found.');
    return;
  }
  
  const workbook = XLSX.utils.book_new();
  
  sheets.forEach((sheetInfo, index) => {
    const worksheetData = [sheetInfo.data.headers, ...sheetInfo.data.rows];
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    let safeSheetName = sanitizeSheetName(sheetInfo.sheetName);
    
    // Ensure sheet names are unique
    const originalName = safeSheetName;
    let counter = 1;
    while(workbook.SheetNames.includes(safeSheetName)) {
      const suffix = `_(${counter++})`;
      const availableLength = 31 - suffix.length;
      safeSheetName = originalName.substring(0, availableLength) + suffix;
    }

    XLSX.utils.book_append_sheet(workbook, worksheet, safeSheetName);
  });

  if(workbook.SheetNames.length > 0) {
    XLSX.writeFile(workbook, fileName);
  }
};