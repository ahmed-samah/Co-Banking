import React, { useState, useEffect, useMemo } from 'react';
import { AccountingEntry } from '../../types';
import { useAppStore } from '../../state/store';
import { XMarkIconSolid as XMarkIcon } from '../icons';

interface FxTradeFormProps {
  isOpen: boolean;
  onClose: () => void;
  // @fix: Extended onSave type to include optional exit fields to resolve type errors on line 52.
  onSave: (data: Partial<AccountingEntry> & { exitPrice?: number; exitDate?: string }) => void;
  trade: AccountingEntry | null;
  mode: 'new' | 'edit' | 'close';
}

const FxTradeForm: React.FC<FxTradeFormProps> = ({ isOpen, onClose, onSave, trade, mode }) => {
  const { chartOfAccounts, themes } = useAppStore();
  const fundingAccounts = useMemo(() => chartOfAccounts.filter(acc => acc.subType === 'Nostro'), [chartOfAccounts]);
  const entries = useMemo(() => themes.find(t => t.id === 'fx-trade')?.entries || [], [themes]);
  
  const [formData, setFormData] = useState<Partial<AccountingEntry>>({});

  useEffect(() => {
    if (mode === 'new') {
      const prefix = 'FX-';
      const maxItemNumber = entries.reduce((max, current) => {
        const numPart = current.itemNumber.split('-').pop() || '0';
        const currentNum = parseInt(numPart, 10);
        return !isNaN(currentNum) && currentNum > max ? currentNum : max;
      }, 0);
      const nextItemNumber = `${prefix}${(maxItemNumber + 1).toString().padStart(2, '0')}`;

      setFormData({
        itemNumber: nextItemNumber,
        ref: nextItemNumber,
        valueDate: new Date().toISOString().split('T')[0],
        tradeType: 'BUY',
        status: 'OPEN',
      });
    } else {
      setFormData(trade || {});
    }
  }, [isOpen, trade, mode, entries]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const parsedValue = type === 'number' ? parseFloat(value) : value;
    setFormData(prev => ({ ...prev, [name]: parsedValue }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'close') {
      onSave({ exitPrice: formData.exitPrice, exitDate: formData.maturityDate });
    } else {
      onSave({ ...formData, id: trade?.id || `fx-${Date.now()}` });
    }
  };

  const realizedPnl = useMemo(() => {
    if (mode !== 'close' || !formData.entryPrice || !formData.tradeSize || !formData.exitPrice) return 0;
    const pnl = formData.tradeType === 'BUY'
      ? (formData.exitPrice - formData.entryPrice) * formData.tradeSize
      : (formData.entryPrice - formData.exitPrice) * formData.tradeSize;
    return Math.round(pnl * 100) / 100;
  }, [mode, formData]);
  
  const getPnlClass = (pnl: number) => {
    if (pnl > 0) return 'text-green-600';
    if (pnl < 0) return 'text-red-600';
    return 'text-gray-900';
  };

  if (!isOpen) return null;

  const renderTitle = () => {
    if (mode === 'new') return 'Open New FX Trade';
    if (mode === 'edit') return `Edit Trade ${trade?.ref}`;
    if (mode === 'close') return `Close Trade ${trade?.ref}`;
  };

  const isReadOnly = mode === 'close';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
      <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-2xl max-h-[95vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">{renderTitle()}</h2>
            <button onClick={onClose}><XMarkIcon className="h-6 w-6"/></button>
        </div>
        <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Ref</label>
                    <input type="text" value={formData.ref || ''} readOnly className="mt-1 block w-full border-gray-300 rounded-md shadow-sm bg-gray-100" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Currency Pair</label>
                    <input type="text" name="currencyPair" value={formData.currencyPair || ''} onChange={handleChange} readOnly={isReadOnly} className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm ${isReadOnly ? 'bg-gray-100' : ''}`} placeholder="e.g., XAU/USD" required />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Trade Type</label>
                    <select name="tradeType" value={formData.tradeType || 'BUY'} onChange={handleChange} disabled={isReadOnly} className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm ${isReadOnly ? 'bg-gray-100' : ''}`} required>
                        <option value="BUY">BUY</option>
                        <option value="SELL">SELL</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Trade Size / Volume</label>
                    <input type="number" name="tradeSize" value={formData.tradeSize || ''} onChange={handleChange} readOnly={isReadOnly} className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm ${isReadOnly ? 'bg-gray-100' : ''}`} required />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Entry Date</label>
                    <input type="date" name="valueDate" value={formData.valueDate || ''} onChange={handleChange} readOnly={isReadOnly} className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm ${isReadOnly ? 'bg-gray-100' : ''}`} required />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Entry Price</label>
                    <input type="number" step="any" name="entryPrice" value={formData.entryPrice || ''} onChange={handleChange} readOnly={isReadOnly} className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm ${isReadOnly ? 'bg-gray-100' : ''}`} required />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Funding/Settlement Account</label>
                    <select name="accountName" value={formData.accountName || ''} onChange={handleChange} disabled={isReadOnly} className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm ${isReadOnly ? 'bg-gray-100' : ''}`} required>
                        <option value="">Select an account</option>
                        {fundingAccounts.map(acc => <option key={acc.id} value={acc.accountName}>{acc.accountName}</option>)}
                    </select>
                </div>
                {mode === 'close' && (
                  <>
                    <hr className="md:col-span-2 my-2"/>
                     <div>
                        <label className="block text-sm font-medium text-gray-700">Exit Date</label>
                        <input type="date" name="maturityDate" value={formData.maturityDate || new Date().toISOString().split('T')[0]} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700">Exit Price</label>
                        <input type="number" step="any" name="exitPrice" value={formData.exitPrice || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
                    </div>
                     <div className="md:col-span-2 p-4 bg-gray-50 rounded-lg text-center">
                        <p className="text-sm font-medium text-gray-500">Realized P&L</p>
                        <p className={`text-3xl font-bold ${getPnlClass(realizedPnl)}`}>{realizedPnl.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</p>
                    </div>
                  </>
                )}
            </div>
            <div className="mt-8 flex justify-end space-x-4">
                <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                    {mode === 'close' ? 'Confirm & Close Trade' : 'Save'}
                </button>
            </div>
        </form>
      </div>
    </div>
  );
};

export default FxTradeForm;