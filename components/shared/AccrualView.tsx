import React from 'react';
import { Accrual } from '../../types';

interface AccrualViewProps {
  accruals: Accrual[];
}

const AccrualView: React.FC<AccrualViewProps> = ({ accruals }) => {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full bg-white">
        <thead className="bg-gray-50">
          <tr>
            {['Ref', 'Month', 'Year', 'Accrued Amount', 'Valuation'].map(header => (
              <th key={header} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{header}</th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {accruals.length > 0 ? accruals.map((accrual, index) => (
            <tr key={index}>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{accrual.ref}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{accrual.month}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{accrual.year}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">{accrual.accruedAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">{accrual.valuation.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
            </tr>
          )) : (
            <tr>
              <td colSpan={5} className="text-center py-10 text-gray-500">No accrual data available.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default AccrualView;
