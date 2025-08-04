// src/components/UI/LoadingSpinner.jsx
import React from 'react';
import { Star } from 'lucide-react';

const LoadingSpinner = ({ size = 'default', message = 'Načítám...' }) => {
  const sizeClasses = {
    small: 'w-4 h-4',
    default: 'w-8 h-8',
    large: 'w-12 h-12'
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[200px] space-y-4">
      <div className="relative">
        <div className={`${sizeClasses[size]} animate-spin`}>
          <Star className="w-full h-full text-primary-600" />
        </div>
        <div className="absolute inset-0 animate-pulse">
          <Star className={`${sizeClasses[size]} text-primary-300`} />
        </div>
      </div>
      {message && (
        <p className="text-gray-600 text-sm animate-pulse">{message}</p>
      )}
    </div>
  );
};

export default LoadingSpinner;