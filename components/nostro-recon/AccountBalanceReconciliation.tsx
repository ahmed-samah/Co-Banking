
import React from 'react';
import { NostroAccountBalance } from '../../types';
import { 
    CheckCircleIconSolid as CheckCircleIcon, 
    ExclamationTriangleIconSolid as WarningIcon, 
    ClockIconOutline as ClockIcon 
} from '../icons';

interface AccountBalanceReconciliationProps {
  balances: NostroAccountBalance[];
}

const AccountBalanceReconciliation: React.FC<AccountBalanceReconciliationProps> = ({ balances }) => {
  const headers = [
    { label: 'Account no', align: 'text-left' },
    { label: 'Currency', align: 'text-left' },
    { label: 'Bank', align: 'text-left' },
    { label: 'Opening', align: 'text-right' },
    { label: 'Receipts', align: 'text-right' },
    { label: 'Payments', align: 'text-right' },
    { label: 'Closing (Bank)', align: 'text-right' },
    { label: 'GL Balance', align: 'text-right' },
    { label: 'Variance', align: 'text-right' },
    { label: 'Status', align: 'text-center' },
    { label: 'Health', align: 'text-center' }
  ];

  const getStatusBadge = (variance: number) => {
    if (Math.abs(variance) === 0) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-50 text-emerald-700 uppercase border border-emerald-100">
          <CheckCircleIcon className="w-3 h-3 mr-1" /> Reconciled
        </span>
      );
    } else if (Math.abs(variance) < 1000) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-50 text-amber-700 uppercase border border-amber-100">
          <ClockIcon className="w-3 h-3 mr-1" /> Minor
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-50 text-rose-700 uppercase border border-rose-100">
        <WarningIcon className="w-3 h-3 mr-1" /> Action
      </span>
    );
  };

  const getHealthScore = (balance: NostroAccountBalance) => {
    if (balance.glBalance === 0) return 100;
    const score = Math.max(0, 100 - (Math.abs(balance.variance) / Math.abs(balance.glBalance)) * 100);
    return Math.round(score);
  };

  return (
    <div className="overflow-hidden bg-white rounded-2xl shadow-sm border border-slate-200">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-100 table-fixed">
          <thead className="bg-slate-50">
            <tr>
              {headers.map((h, i) => (
                <th 
                  key={h.label} 
                  className={`px-3 py-3 ${h.align} text-[10px] font-black text-slate-400 uppercase tracking-widest border-r border-slate-100 last:border-r-0`}
                  style={{ width: i === 0 ? '120px' : i === 1 ? '70px' : i === 2 ? '130px' : 'auto' }}
                >
                  {h.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {balances.map(balance => {
              const health = getHealthScore(balance);
              const hasVariance = Math.abs(balance.variance) > 0;
              
              return (
                <tr key={balance.accountNo} className="hover:bg-blue-50/30 transition-colors group cursor-pointer">
                  {/* Account No */}
                  <td className="px-3 py-3 whitespace-nowrap">
                    <span className="text-xs font-black text-slate-800 tabular-nums">{balance.accountNo}</span>
                  </td>
                  
                  {/* Currency */}
                  <td className="px-3 py-3 whitespace-nowrap">
                    <span className="px-1.5 py-0.5 bg-slate-100 rounded text-[10px] font-bold text-slate-600">{balance.currency}</span>
                  </td>

                  {/* Bank */}
                  <td className="px-3 py-3 whitespace-nowrap">
                    <span className="text-xs font-bold text-slate-500 truncate block">{balance.bank}</span>
                  </td>

                  {/* Opening */}
                  <td className="px-3 py-3 whitespace-nowrap text-right tabular-nums text-xs text-slate-600">
                    {balance.openingBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>

                  {/* Receipts */}
                  <td className="px-3 py-3 whitespace-nowrap text-right tabular-nums text-xs text-emerald-600 font-bold">
                    {balance.receipts > 0 ? `+${balance.receipts.toLocaleString(undefined, { minimumFractionDigits: 2 })}` : '-'}
                  </td>

                  {/* Payments */}
                  <td className="px-3 py-3 whitespace-nowrap text-right tabular-nums text-xs text-rose-500 font-bold">
                    {balance.payments > 0 ? `-${balance.payments.toLocaleString(undefined, { minimumFractionDigits: 2 })}` : '-'}
                  </td>

                  {/* Closing (Bank) */}
                  <td className="px-3 py-3 whitespace-nowrap text-right tabular-nums text-xs font-black text-slate-900">
                    {balance.closingBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>

                  {/* GL Balance */}
                  <td className="px-3 py-3 whitespace-nowrap text-right tabular-nums text-xs font-black text-blue-600">
                    {balance.glBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>

                  {/* Variance */}
                  <td className={`px-3 py-3 whitespace-nowrap text-right tabular-nums text-xs font-black ${hasVariance ? 'text-rose-600 bg-rose-50/40' : 'text-emerald-600'}`}>
                    {balance.variance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>

                  {/* Status */}
                  <td className="px-3 py-3 whitespace-nowrap text-center">
                    {getStatusBadge(balance.variance)}
                  </td>

                  {/* Health */}
                  <td className="px-3 py-3 whitespace-nowrap">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-12 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-1000 ${health > 95 ? 'bg-emerald-500' : health > 80 ? 'bg-amber-500' : 'bg-rose-500'}`}
                          style={{ width: `${health}%` }}
                        />
                      </div>
                      <span className="text-[9px] font-black text-slate-400">{health}%</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {balances.length === 0 && (
        <div className="py-12 text-center text-slate-400 font-bold uppercase tracking-widest text-xs bg-slate-50/50">
          No records found for reconciliation
        </div>
      )}
      <div className="bg-slate-50 px-6 py-3 border-t border-slate-100 flex justify-between items-center">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Rows: {balances.length}</p>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter italic">Last Refreshed: {new Date().toLocaleTimeString()}</p>
      </div>
    </div>
  );
};

export default AccountBalanceReconciliation;
