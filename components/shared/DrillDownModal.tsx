import React from 'react';
import { AccountingEntry } from '../../types';
import { XMarkIconSolid as XMarkIcon } from '../icons';

interface DrillDownModalProps {
  isOpen: boolean;
  onClose: () => void;
  entries: (AccountingEntry & { themeName?: string })[];
  title: string;
}

const DrillDownModal: React.FC<DrillDownModalProps> = ({ isOpen, onClose, entries, title }) => {
  if (!isOpen) return null;

  const formatCurrency = (value: number) => `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-bold text-gray-800">Data for: {title}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800">
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          <table className="min-w-full bg-white text-sm">
            <thead className="bg-gray-50 sticky top-0">
              <tr>
                {['Theme', 'Ref', 'Counterparty', 'Maturity', 'Currency', 'Amount'].map(header => (
                  <th key={header} className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{header}</th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {entries.length > 0 ? entries.map(entry => (
                <tr key={entry.id}>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-800">{entry.themeName}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-500">{entry.ref}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-500">{entry.counterParty}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-500">{entry.maturityDate}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-500">{entry.currency}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-500 text-right">{formatCurrency(entry.amount)}</td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-gray-500">No entries to display.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DrillDownModal;