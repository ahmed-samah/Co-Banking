import React from 'react';
import { ChartPieIconOutline as ChartPieIcon } from '../icons';

interface EmptyStateProps {
  message?: string;
  height?: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({ message = "No data available to display.", height = "300px" }) => {
  return (
    <div style={{height: height}} className="flex flex-col items-center justify-center text-center text-gray-500">
      <ChartPieIcon className="h-12 w-12 text-gray-400 mb-2" />
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
};

export default EmptyState;