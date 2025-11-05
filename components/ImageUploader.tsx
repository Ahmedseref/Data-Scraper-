import React, { useCallback, useState } from 'react';
import { UploadIcon } from './icons/UploadIcon';

interface ImageUploaderProps {
  onImageChange: (files: File[]) => void;
  imageUrls: string[];
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageChange, imageUrls }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragEnter = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onImageChange(Array.from(e.dataTransfer.files));
    }
  }, [onImageChange]);
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onImageChange(Array.from(e.target.files));
    }
  };

  return (
    <div className="w-full">
      <label
        htmlFor="image-upload"
        className={`flex justify-center items-center w-full h-64 px-4 transition-all duration-300 bg-gray-900/50 border-2 border-dashed rounded-lg cursor-pointer hover:border-indigo-400 ${
          isDragging ? 'border-indigo-400' : 'border-gray-600'
        }`}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        {imageUrls.length > 0 ? (
          <div className="flex items-center w-full h-full p-2 overflow-x-auto space-x-4">
            {imageUrls.map((url, index) => (
                <img 
                    key={index} 
                    src={url} 
                    alt={`Preview ${index + 1}`} 
                    className="object-contain h-full rounded-md flex-shrink-0" 
                />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
            <UploadIcon className="w-10 h-10 mb-3 text-gray-400" />
            <p className="mb-2 text-sm text-gray-400">
              <span className="font-semibold text-indigo-400">Click to upload</span> or drag and drop
            </p>
            <p className="text-xs text-gray-500">PNG, JPG, or GIF (multiple files allowed)</p>
          </div>
        )}
        <input id="image-upload" type="file" className="hidden" accept="image/*" multiple onChange={handleFileChange} />
      </label>
      {imageUrls.length > 0 && (
         <p className="text-xs text-gray-500 text-center mt-2">
            {imageUrls.length} image(s) selected. Click or drag again to replace.
         </p>
      )}
    </div>
  );
};