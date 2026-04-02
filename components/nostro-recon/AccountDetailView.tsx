import React, { useState, useMemo } from 'react';
import { NostroAccountBalance } from '../../types';
import { useAppStore } from '../../state/store';
import { 
    CheckCircleIconSolid as CheckCircleIcon, 
    ExclamationTriangleIconSolid as WarningIcon, 
    ArrowTopRightOnSquareIconOutline as ExportIcon 
} from '../icons';

interface AccountDetailViewProps {
  account: NostroAccountBalance;
}

// Mock items for statement only simulation
const MOCK_STATEMENT_ONLY = [
    { id: 'stmt1', date: '2025-10-14', desc: 'Bank Maintenance Fee', amount: 45.50, type: 'DR', status: 'Uncleared', source: 'Bank' },
];

const AccountDetailView: React.FC<AccountDetailViewProps> = ({ account }) => {
  const { generalLedger } = useAppStore();

  // 1. Dynamic Ledger Construction from Global State
  const ledgerTransactions = useMemo(() => {
    // Fetch real journal entries from the general ledger
    const glEntries = generalLedger
        .filter(je => je.accountId === account.accountNo)
        .map(je => ({
            id: je.id,
            date: je.date,
            desc: je.description,
            amount: je.debit || je.credit,
            type: je.debit > 0 ? 'DR' : 'CR',
            status: 'Uncleared',
            source: 'GL'
        }));

    // Re-incorporate requested manual unshift if it's not already in GL (Simulation override)
    if (account.accountNo === '110301' && !glEntries.some(e => e.amount === 15000000)) {
        glEntries.unshift({ 
            id: 'tx-fed-gl-15m', 
            date: '2025-10-15', 
            desc: 'Internal Portfolio Allotment (LFD)', 
            amount: 15000000.00, 
            type: 'CR', 
            status: 'Uncleared', 
            source: 'GL' 
        });
    }

    // Merge with statement items (mocked for this account view)
    return [...glEntries, ...MOCK_STATEMENT_ONLY].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [generalLedger, account.accountNo]);

  const [transactions, setTransactions] = useState(ledgerTransactions);

  const toggleStatus = (id: string) => {
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, status: t.status === 'Cleared' ? 'Uncleared' : 'Cleared' } : t));
  };

  const formatCurrency = (val: number) => val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div>
          <h3 className="text-2xl font-black text-gray-900 tracking-tight">
            {account.bank} <span className="text-gray-400 font-light">/</span> {account.accountNo}
          </h3>
          <p className="text-sm text-gray-500 font-medium mt-1">{account.details}</p>
        </div>
        <div className="flex gap-3">
             <button className="flex items-center px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-bold transition-all">
                <ExportIcon className="w-4 h-4 mr-2" /> Export Statement
            </button>
            <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-bold shadow-md transition-all">
                Confirm Reconciliation
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <InfoCard label="Bank Statement Balance" value={formatCurrency(account.closingBalance)} currency={account.currency} />
        <InfoCard label="Internal Ledger (GL)" value={formatCurrency(account.glBalance)} currency={account.currency} />
        <InfoCard label="Unreconciled Variance" value={formatCurrency(account.variance)} 
            valueClass={account.variance === 0 ? 'text-green-600' : 'text-red-600'} 
            highlight />
        <InfoCard label="System Sync" value="Verified Today" subtext="No latency detected" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Reconciling Items Summary */}
        <div className="lg:col-span-1 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-6">Reconciling Analysis</h4>
            <div className="space-y-5">
                <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 font-medium">Bank-Only Records</span>
                    <span className="text-sm font-black text-red-600">MVR 45.50</span>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 font-medium">GL-Only Records</span>
                    <span className="text-sm font-black text-amber-600">MVR {formatCurrency(transactions.filter(t => t.source === 'GL' && t.status === 'Uncleared').reduce((s, t) => s + t.amount, 0))}</span>
                </div>
                <div className="flex justify-between items-center pt-5 border-t border-dashed border-gray-100">
                    <span className="text-xs font-black text-gray-800 uppercase tracking-widest">Net Variance</span>
                    <span className="text-lg font-black text-gray-900">MVR {formatCurrency(account.variance)}</span>
                </div>
                <div className="mt-6 p-4 bg-blue-50/50 rounded-xl border border-blue-100">
                    <div className="flex gap-3">
                        <WarningIcon className="w-5 h-5 text-blue-600 shrink-0" />
                        <p className="text-[11px] text-blue-800 font-medium leading-relaxed">
                            A variance of <span className="font-bold">MVR {formatCurrency(account.variance)}</span> exists. Use the ledger to match internal records against statement activity.
                        </p>
                    </div>
                </div>
            </div>
        </div>

        {/* Transaction Ledger */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
                <h4 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Transaction Matching Ledger</h4>
                <div className="flex gap-3">
                    <span className="px-2 py-1 bg-emerald-50 text-[9px] font-black text-emerald-700 rounded-lg uppercase border border-emerald-100">{transactions.filter(t => t.status === 'Cleared').length} Matched</span>
                    <span className="px-2 py-1 bg-rose-50 text-[9px] font-black text-rose-700 rounded-lg uppercase border border-rose-100">{transactions.filter(t => t.status !== 'Cleared').length} Unmatched</span>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full text-xs">
                    <thead className="bg-white">
                        <tr>
                            <th className="px-6 py-4 text-left font-black text-gray-400 uppercase tracking-widest w-12">Match</th>
                            <th className="px-6 py-4 text-left font-black text-gray-400 uppercase tracking-widest">Date</th>
                            <th className="px-6 py-4 text-left font-black text-gray-400 uppercase tracking-widest">Description</th>
                            <th className="px-6 py-4 text-right font-black text-gray-400 uppercase tracking-widest">Amount</th>
                            <th className="px-6 py-4 text-center font-black text-gray-400 uppercase tracking-widest">Src</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {transactions.map(t => (
                            <tr key={t.id} className={`${t.status === 'Cleared' ? 'bg-white' : 'bg-rose-50/[0.15]'} hover:bg-gray-50/50 transition-colors`}>
                                <td className="px-6 py-5">
                                    <button 
                                        onClick={() => toggleStatus(t.id)}
                                        className={`p-1.5 rounded-lg transition-all ${t.status === 'Cleared' ? 'text-emerald-600 bg-emerald-50' : 'text-gray-300 bg-gray-100 hover:text-rose-400'}`}
                                    >
                                        <CheckCircleIcon className="w-5 h-5" />
                                    </button>
                                </td>
                                <td className="px-6 py-5 text-gray-500 font-bold tabular-nums">{t.date}</td>
                                <td className="px-6 py-5">
                                    <p className="font-black text-gray-800 text-[11px] uppercase tracking-tight">{t.desc}</p>
                                    <p className="text-[9px] font-bold text-gray-400 uppercase mt-0.5 tracking-tighter">REF: {t.id.slice(0, 10)}</p>
                                </td>
                                <td className={`px-6 py-5 text-right font-black text-sm tabular-nums ${t.type === 'DR' ? 'text-rose-600' : 'text-emerald-600'}`}>
                                    {t.type === 'DR' ? '-' : '+'}{formatCurrency(t.amount)}
                                </td>
                                <td className="px-6 py-5 text-center">
                                    <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase shadow-sm ${t.source === 'GL' ? 'bg-blue-600 text-white' : t.source === 'Bank' ? 'bg-emerald-600 text-white' : 'bg-gray-800 text-white'}`}>{t.source}</span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
      </div>
    </div>
  );
};

const InfoCard: React.FC<{ label: string; value: string; currency?: string; highlight?: boolean; valueClass?: string; subtext?: string; color?: string }> = ({ label, value, currency, highlight, valueClass, subtext }) => (
  <div className={`p-6 rounded-[1.5rem] transition-all duration-300 ${highlight ? 'bg-blue-600 shadow-xl shadow-blue-900/20' : 'bg-white border border-gray-100 shadow-sm hover:shadow-md'}`}>
    <p className={`text-[10px] font-black uppercase tracking-[0.2em] ${highlight ? 'text-blue-100' : 'text-gray-400'}`}>{label}</p>
    <div className="flex items-baseline gap-1.5 mt-3">
        {currency && <span className={`text-xs font-black ${highlight ? 'text-blue-200' : 'text-gray-400'}`}>{currency}</span>}
        <p className={`text-2xl font-black tracking-tighter tabular-nums ${highlight ? 'text-white' : valueClass || 'text-gray-900'}`}>{value}</p>
    </div>
    {subtext && <p className="text-[10px] font-bold text-gray-400 mt-2 uppercase tracking-widest">{subtext}</p>}
  </div>
);

export default AccountDetailView;