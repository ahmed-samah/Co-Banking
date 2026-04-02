import React from 'react';
import { AccountingEntry, AccountingTheme } from '../../types';
import { PlusIconOutline as PlusIcon, PencilIconOutline as PencilIcon, TrashIconOutline as TrashIcon } from '../icons';

interface TradeBlotterTabProps {
  theme: AccountingTheme;
  onAdd: () => void;
  onEdit: (trade: AccountingEntry) => void;
  onDelete: (id: string) => void;
  onCloseTrade: (trade: AccountingEntry) => void;
}

const TradeBlotterTab: React.FC<TradeBlotterTabProps> = ({ theme, onAdd, onEdit, onDelete, onCloseTrade }) => {
  const getStatusClass = (status?: string) => {
    if (status === 'OPEN') return 'bg-blue-100 text-blue-800';
    if (status === 'CLOSED') return 'bg-gray-200 text-gray-800';
    return '';
  };

  const getPnlClass = (pnl?: number) => {
    if (pnl === undefined) return 'text-gray-500';
    if (pnl > 0) return 'text-green-600';
    if (pnl < 0) return 'text-red-600';
    return 'text-gray-700';
  };

  return (
    <div>
      <div className="flex justify-end mb-4">
        <button onClick={onAdd} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
          <PlusIcon className="h-5 w-5 mr-2" />
          Add New Trade
        </button>
      </div>
      <div className="overflow-x-auto border rounded-lg">
        <table className="min-w-full bg-white">
          <thead className="bg-gray-50">
            <tr>
              {['Ref', 'Pair', 'Type', 'Size', 'Entry Price', 'Entry Date', 'Status', 'Exit Price', 'Exit Date', 'Realized P&L', 'Actions'].map(h => (
                <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {theme.entries.map(trade => (
              <tr key={trade.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{trade.ref}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{trade.currencyPair}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{trade.tradeType}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{trade.tradeSize?.toLocaleString()}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{trade.entryPrice}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{trade.valueDate}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClass(trade.status)}`}>
                    {trade.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{trade.exitPrice || '-'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{trade.status === 'CLOSED' ? trade.maturityDate : '-'}</td>
                <td className={`px-6 py-4 whitespace-nowrap text-sm font-semibold ${getPnlClass(trade.realizedPnl)}`}>
                  {trade.realizedPnl !== undefined ? trade.realizedPnl.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  {trade.status === 'OPEN' && (
                    <button onClick={() => onCloseTrade(trade)} className="px-3 py-1 text-sm bg-green-600 text-white rounded-md hover:bg-green-700 mr-2">
                      Close
                    </button>
                  )}
                  <button onClick={() => onEdit(trade)} className="text-indigo-600 hover:text-indigo-900 mr-2 p-1"><PencilIcon className="h-5 w-5" /></button>
                  <button onClick={() => onDelete(trade.id)} className="text-red-600 hover:text-red-900 p-1"><TrashIcon className="h-5 w-5" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TradeBlotterTab;
