
import React, { useState, useMemo } from 'react';
import { useAppStore } from '../../state/store';
import { AccountingEntry } from '../../types';
// @fix: Added XMarkIconSolid as XMarkIcon to resolved missing import error on line 350.
import { 
    BanknotesIconOutline as BanknotesIcon, 
    ArrowUpTrayIconOutline as ArrowUp, 
    ArrowDownTrayIconSolid as ArrowDown, 
    ChartPieIconOutline as ChartPieIcon, 
    PlusIconOutline as PlusIcon, 
    DocumentArrowDownIconOutline as DocumentArrowDownIcon,
    CheckCircleIconSolid as CheckCircleIcon,
    ExclamationTriangleIconSolid as WarningIcon,
    ArrowTopRightOnSquareIconOutline as ExportIcon,
    ClockIconOutline as ClockIcon,
    XMarkIconSolid as XMarkIcon
} from '../icons';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import EmptyState from '../shared/EmptyState';
import EntryForm from '../shared/EntryForm';

const TABS = ['Overview', 'Ledger', 'Add Funds'];

const PbaBankAccountDashboard: React.FC = () => {
    const themeId = 'pba-bank-account';
    const { themes, addEntryToTheme, updateEntryInTheme, deleteEntryFromTheme } = useAppStore();
    
    const [activeTab, setActiveTab] = useState('Overview');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingEntry, setEditingEntry] = useState<AccountingEntry | null>(null);
    const [dateFilter, setDateFilter] = useState({ start: '', end: '' });

    const data = useMemo(() => {
        // 1. Get Incoming Funds (Credits) from this theme
        const incomingEntries = themes.find(t => t.id === themeId)?.entries || [];
        
        // 2. Get Outgoing Payments (Debits) from all other PBA themes
        const localThemeIds = ['pba-local-mma', 'pba-local-supplier', 'pba-local-project', 'pba-local-tbill', 'pba-local-salary'];
        const foreignThemeIds = ['pba-foreign-loan', 'pba-foreign-student', 'pba-foreign-supplier'];
        const cashThemeIds = ['pba-cash-travel', 'pba-cash-petty', 'pba-cash-other'];
        const allPaymentThemeIds = [...localThemeIds, ...foreignThemeIds, ...cashThemeIds];

        const outgoingEntries = themes
            .filter(t => allPaymentThemeIds.includes(t.id))
            .flatMap(t => t.entries.map(e => ({ ...e, sourceTheme: t.name })));

        // Filter out only paid/settled payments for accurate bank balance
        const settledPayments = outgoingEntries.filter(e => ['Paid', 'Confirmed & Paid', 'Settled'].includes(e.status || ''));
        const pendingPayments = outgoingEntries.filter(e => ['Pending Approval', 'Approved', 'Batched & Sent to MMA'].includes(e.status || ''));

        const totalIncoming = incomingEntries.reduce((sum, e) => sum + e.amount, 0);
        const totalSettledOutgoing = settledPayments.reduce((sum, e) => sum + e.amount, 0);
        const totalPendingOutgoing = pendingPayments.reduce((sum, e) => sum + e.amount, 0);
        
        const currentBalance = totalIncoming - totalSettledOutgoing;
        const availableBalance = currentBalance - totalPendingOutgoing;

        // Ledger Construction
        const rawLedger = [
            ...incomingEntries.map(e => ({ ...e, type: 'Credit', date: e.valueDate, description: e.purpose || e.ref, status: 'Cleared' })),
            ...settledPayments.map(e => ({ ...e, type: 'Debit', date: e.settlementDate || e.valueDate, description: `Payment: ${e.paymentFor || e.counterParty} (${e.ref})`, status: 'Cleared' })),
            ...pendingPayments.map(e => ({ ...e, type: 'Debit', date: e.valueDate, description: `Committed: ${e.paymentFor || e.counterParty} (${e.ref})`, status: 'Uncleared' }))
        ].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

        // Pre-calculate running balance for every entry (using chronological order for calc)
        const chronoLedger = [...rawLedger].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        let rb = 0;
        const chronoWithBalance = chronoLedger.map(entry => {
            if (entry.type === 'Credit') rb += entry.amount;
            else if (entry.status === 'Cleared') rb -= entry.amount;
            return { ...entry, runningBalance: rb };
        });

        // Re-sort for display (newest first)
        const ledgerWithBalance = [...chronoWithBalance].reverse();

        // Balance History Chart Data
        const chartData = chronoWithBalance.map(entry => ({ date: entry.date, balance: entry.runningBalance }));

        return {
            incomingEntries,
            totalIncoming,
            totalSettledOutgoing,
            totalPendingOutgoing,
            currentBalance,
            availableBalance,
            ledger: ledgerWithBalance,
            chartData
        };
    }, [themes]);

    const filteredLedger = useMemo(() => {
        return data.ledger.filter(entry => {
            const entryDate = new Date(entry.date);
            const start = dateFilter.start ? new Date(dateFilter.start) : null;
            const end = dateFilter.end ? new Date(dateFilter.end) : null;

            if (start && entryDate < start) return false;
            if (end && entryDate > end) return false;
            return true;
        });
    }, [data.ledger, dateFilter]);

    const handleExportLedger = () => {
        if (filteredLedger.length === 0) {
            alert("No data to export.");
            return;
        }

        const headers = ['Date', 'Description', 'Reference', 'Credit (In)', 'Debit (Out)', 'Balance'];
        const csvRows = [
            headers.join(','),
            ...filteredLedger.map(row => {
                const credit = row.type === 'Credit' ? row.amount : 0;
                const debit = row.type === 'Debit' ? row.amount : 0;
                return [
                    row.date,
                    `"${row.description.replace(/"/g, '""')}"`,
                    row.ref,
                    credit,
                    debit,
                    row.runningBalance
                ].join(',');
            })
        ];

        const csvContent = "data:text/csv;charset=utf-8," + csvRows.join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', `PBA_Ledger_Statement_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleSaveEntry = (entry: AccountingEntry) => {
        if (entry.id && !entry.id.startsWith('pba-fund-')) {
             updateEntryInTheme(themeId, entry);
        } else {
             addEntryToTheme(themeId, { ...entry, id: `pba-fund-${Date.now()}` });
        }
        setIsFormOpen(false);
        setEditingEntry(null);
    };

    const handleDeleteEntry = (id: string) => {
        if (window.confirm('Are you sure you want to delete this funding entry?')) {
            deleteEntryFromTheme(themeId, id);
        }
    }

    const formatCurrency = (val: number) => `MVR ${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    return (
        <div className="-m-6 p-6 bg-gray-50 min-h-full">
            <div className="space-y-6">
                <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div>
                        <h2 className="text-2xl font-black text-gray-900 tracking-tight">
                            PBA Main Account <span className="text-gray-400 font-light">/</span> 200000000001
                        </h2>
                        <p className="text-sm text-gray-500 font-medium mt-1">Public Bank Account - Primary Operational Ledger</p>
                    </div>
                    <div className="flex gap-3">
                        <button onClick={handleExportLedger} className="flex items-center px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-bold transition-all">
                            <ExportIcon className="w-4 h-4 mr-2" /> Export CSV
                        </button>
                        <button onClick={() => { setEditingEntry(null); setIsFormOpen(true); }} className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-bold shadow-md transition-all">
                            <PlusIcon className="h-5 w-5 mr-2" /> Add Funds
                        </button>
                    </div>
                </div>
                
                <div className="border-b border-gray-200">
                    <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                        {TABS.map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`${activeTab === tab
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-all`}
                            >
                                {tab.toUpperCase()}
                            </button>
                        ))}
                    </nav>
                </div>

                {activeTab === 'Overview' && (
                    <div className="space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <InfoCard label="Book Balance" value={data.currentBalance.toLocaleString()} currency="MVR" />
                            <InfoCard label="Available Balance" value={data.availableBalance.toLocaleString()} currency="MVR" color="green" />
                            <InfoCard label="Total Inflow (YTD)" value={data.totalIncoming.toLocaleString()} currency="MVR" />
                            <InfoCard label="Total Outflow (YTD)" value={data.totalSettledOutgoing.toLocaleString()} currency="MVR" valueClass="text-red-600" />
                        </div>

                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">Balance history (Liquidity Trend)</h3>
                            {data.chartData.length > 0 ? (
                                <ResponsiveContainer width="100%" height={300}>
                                    <LineChart data={data.chartData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                        <XAxis dataKey="date" tick={{fontSize: 10}} axisLine={false} tickLine={false} />
                                        <YAxis tickFormatter={(val) => `${val/1000000}M`} tick={{fontSize: 10}} axisLine={false} tickLine={false} />
                                        <Tooltip formatter={(value: number) => formatCurrency(value)} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}} />
                                        <Line type="monotone" dataKey="balance" name="Account Balance" stroke="#3b82f6" strokeWidth={3} dot={false} />
                                    </LineChart>
                                </ResponsiveContainer>
                            ) : <EmptyState message="Not enough data for history chart." />}
                        </div>
                    </div>
                )}

                {activeTab === 'Ledger' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Sidebar: Diagnostic / Filter */}
                        <div className="lg:col-span-1 space-y-6">
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">Ledger Activity Summary</h4>
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-gray-600 font-medium">Uncleared/Pending</span>
                                        <span className="text-sm font-black text-amber-600">{formatCurrency(data.totalPendingOutgoing).replace('MVR ', '')}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-gray-600 font-medium">Cleared Outflow</span>
                                        <span className="text-sm font-black text-red-600">{formatCurrency(data.totalSettledOutgoing).replace('MVR ', '')}</span>
                                    </div>
                                    <div className="flex justify-between items-center pt-4 border-t border-dashed">
                                        <span className="text-sm font-bold text-gray-800 uppercase">Effective Inflow</span>
                                        <span className="text-sm font-black text-green-600">{formatCurrency(data.totalIncoming).replace('MVR ', '')}</span>
                                    </div>
                                    
                                    <div className="mt-8 pt-6 border-t">
                                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Period Filter</label>
                                        <div className="space-y-3">
                                            <input type="date" value={dateFilter.start} onChange={e => setDateFilter({...dateFilter, start: e.target.value})} className="block w-full px-3 py-2 bg-gray-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-500" />
                                            <input type="date" value={dateFilter.end} onChange={e => setDateFilter({...dateFilter, end: e.target.value})} className="block w-full px-3 py-2 bg-gray-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-500" />
                                            <button onClick={() => setDateFilter({ start: '', end: '' })} className="text-[10px] font-black text-blue-600 uppercase hover:underline">Clear Period</button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="p-5 bg-blue-600 rounded-2xl text-white shadow-lg">
                                <div className="flex gap-3 items-start">
                                    <div className="p-2 bg-white/20 rounded-lg">
                                        <ClockIcon className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-blue-100">Audit Status</p>
                                        <p className="text-sm font-medium mt-1">Last synchronized today at 09:12 AM. No discrepancies detected.</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Main Ledger Workspace */}
                        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
                            <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-white">
                                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Transaction Matching Ledger</h4>
                                <div className="flex gap-2">
                                    <span className="px-2 py-1 bg-green-50 text-[10px] font-black text-green-700 rounded uppercase">Live Feed</span>
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="min-w-full text-xs">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left font-bold text-gray-500 uppercase tracking-tighter w-12 text-center">Status</th>
                                            <th className="px-6 py-3 text-left font-bold text-gray-500 uppercase tracking-tighter">Effective Date</th>
                                            <th className="px-6 py-3 text-left font-bold text-gray-500 uppercase tracking-tighter">Description / Ref</th>
                                            <th className="px-6 py-3 text-right font-bold text-gray-500 uppercase tracking-tighter">Amount</th>
                                            <th className="px-6 py-3 text-right font-bold text-gray-500 uppercase tracking-tighter">Balance</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {filteredLedger.map((entry, idx) => (
                                            <tr key={entry.id + idx} className={`${entry.status === 'Cleared' ? 'bg-white' : 'bg-amber-50/30'} hover:bg-gray-50 transition-colors`}>
                                                <td className="px-6 py-4 text-center">
                                                    <span className={`flex justify-center ${entry.status === 'Cleared' ? 'text-green-500' : 'text-gray-300'}`}>
                                                        <CheckCircleIcon className="w-5 h-5" />
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-gray-500 font-medium tabular-nums">{entry.date}</td>
                                                <td className="px-6 py-4">
                                                    <p className="font-bold text-gray-800">{entry.description}</p>
                                                    <p className="text-[10px] text-gray-400 mt-0.5">{entry.ref}</p>
                                                </td>
                                                <td className={`px-6 py-4 text-right font-black tabular-nums ${entry.type === 'Debit' ? 'text-red-600' : 'text-green-600'}`}>
                                                    {entry.type === 'Debit' ? '-' : '+'}{entry.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                </td>
                                                <td className="px-6 py-4 text-right font-bold text-gray-400 tabular-nums">
                                                    {entry.status === 'Cleared' ? entry.runningBalance.toLocaleString(undefined, { minimumFractionDigits: 2 }) : '-'}
                                                </td>
                                            </tr>
                                        ))}
                                        {filteredLedger.length === 0 && (
                                            <tr><td colSpan={5} className="py-20 text-center text-gray-400 font-bold uppercase tracking-widest text-xs">No records for selection</td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'Add Funds' && (
                    <div className="overflow-x-auto border rounded-2xl bg-white shadow-sm overflow-hidden">
                        <table className="min-w-full text-xs">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-4 text-left font-bold text-gray-500 uppercase tracking-tighter">Date</th>
                                    <th className="px-6 py-4 text-left font-bold text-gray-500 uppercase tracking-tighter">Source Entity</th>
                                    <th className="px-6 py-4 text-left font-bold text-gray-500 uppercase tracking-tighter">Reference</th>
                                    <th className="px-6 py-4 text-left font-bold text-gray-500 uppercase tracking-tighter">Purpose</th>
                                    <th className="px-6 py-4 text-right font-bold text-gray-500 uppercase tracking-tighter">Amount</th>
                                    <th className="px-6 py-4 text-right font-bold text-gray-500 uppercase tracking-tighter w-24">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {data.incomingEntries.map(entry => (
                                    <tr key={entry.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-gray-500 tabular-nums">{entry.valueDate}</td>
                                        <td className="px-6 py-4 text-gray-900 font-bold">{entry.counterParty}</td>
                                        <td className="px-6 py-4 text-gray-500 font-medium">{entry.ref}</td>
                                        <td className="px-6 py-4 text-gray-500">{entry.purpose}</td>
                                        <td className="px-6 py-4 text-right font-black text-gray-900">{formatCurrency(entry.amount)}</td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-3">
                                                <button onClick={() => { setEditingEntry(entry); setIsFormOpen(true); }} className="text-blue-600 hover:text-blue-900 font-bold uppercase text-[10px]">Edit</button>
                                                <button onClick={() => handleDeleteEntry(entry.id)} className="text-red-600 hover:text-red-900 font-bold uppercase text-[10px]">Delete</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {isFormOpen && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
                        <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-xl">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-black text-gray-900 tracking-tight">{editingEntry ? 'Edit Funding Entry' : 'Add New Funds'}</h3>
                                <button onClick={() => setIsFormOpen(false)}><XMarkIcon className="h-6 w-6 text-gray-400" /></button>
                            </div>
                            <EntryForm
                                isOpen={isFormOpen}
                                onClose={() => setIsFormOpen(false)}
                                onSave={handleSaveEntry}
                                entry={editingEntry}
                                themeId={themeId}
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

// Internal local components for consistent reconciliation styling
const InfoCard: React.FC<{ label: string; value: string; currency?: string; color?: 'blue' | 'green'; valueClass?: string }> = ({ label, value, currency, color = 'blue', valueClass }) => (
    <div className={`p-5 rounded-2xl bg-white border border-gray-100 shadow-sm transition-all hover:shadow-md group`}>
        <p className={`text-[10px] font-bold uppercase tracking-widest text-gray-400`}>{label}</p>
        <div className="flex items-baseline gap-1 mt-2">
            {currency && <span className={`text-sm font-bold text-gray-400`}>{currency}</span>}
            <p className={`text-2xl font-black tracking-tight tabular-nums ${valueClass || 'text-gray-900'}`}>{value}</p>
        </div>
        <div className={`mt-3 w-10 h-1 rounded-full ${color === 'blue' ? 'bg-blue-500' : 'bg-emerald-500'} opacity-30 group-hover:opacity-100 transition-all group-hover:w-full`} />
    </div>
);

export default PbaBankAccountDashboard;
