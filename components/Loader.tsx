import React from 'react';

interface LoaderProps {
  text?: string;
}

export const Loader: React.FC<LoaderProps> = ({ text = "AI is analyzing the table..." }) => {
  return (
    <div className="flex flex-col items-center justify-center space-y-3 my-4">
      <div className="w-12 h-12 border-4 border-t-indigo-400 border-gray-600 rounded-full animate-spin"></div>
      <p className="text-gray-400 text-center">{text}</p>
    </div>
  );
};