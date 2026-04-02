import React, { useMemo, useState } from 'react';
import { AccountingEntry } from '../../types';
import { 
    BanknotesIconOutline as BanknotesIcon, 
    ArrowTrendingUpIconOutline as ArrowTrendingUpIcon, 
    PresentationChartLineIconOutline as PresentationChartLineIcon, 
    EyeIconOutline as EyeIcon, 
    XCircleIconOutline as XCircleIcon,
    CalendarIconOutline as CalendarIcon,
    ArrowPathIconOutline as ArrowPathIcon,
    ArrowRightCircleIconOutline as ArrowRightIcon,
    PlusIconOutline as PlusIcon,
    ChartPieIconOutline as ChartPieIcon
} from '../icons';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import EmptyState from '../shared/EmptyState';
import DrillDownModal from '../shared/DrillDownModal';

const ChartCard: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className }) => (
    <div className={`bg-white p-6 rounded-3xl shadow-sm border border-gray-100 ${className}`}>
        <h3 className="text-sm font-black text-gray-700 mb-6 uppercase tracking-widest border-b border-gray-50 pb-2">{title}</h3>
        {children}
    </div>
);

const PALETTE = ['#3b82f6', '#10b981', '#f97316', '#8b5cf6', '#ec4899', '#f59e0b', '#64748b', '#ef4444'];

const formatCurrency = (value: number, currency = 'MVR') => {
  const prefix = currency === 'MVR' ? 'MVR ' : `${currency} `;
  if (typeof value !== 'number' || isNaN(value)) return `${prefix}0.00`;
  if (Math.abs(value) >= 1e6) return `${prefix}${(value / 1e6).toFixed(2)}M`;
  return `${prefix}${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="p-3 bg-white/95 backdrop-blur-sm border border-gray-200 rounded-lg shadow-xl text-sm">
                <p className="font-bold text-gray-800 mb-1">{label}</p>
                <p style={{ color: payload[0].fill || payload[0].color }} className="font-medium">
                    {`${payload[0].name || 'Value'}: ${formatCurrency(payload[0].value, payload[0].payload?.currency || 'MVR')}`}
                </p>
            </div>
        );
    }
    return null;
};

const TermDepositOverview: React.FC<{ entries: AccountingEntry[] }> = ({ entries }) => {
    const [filter, setFilter] = useState<{ type: string | null, value: string | null }>({ type: null, value: null });
    const [isDrillDownOpen, setIsDrillDownOpen] = useState(false);
    const [drillDownEntries, setDrillDownEntries] = useState<AccountingEntry[]>([]);
    const [drillDownTitle, setDrillDownTitle] = useState("");

    const overviewData = useMemo(() => {
        const today = new Date();
        const todayString = today.toISOString().split('T')[0];
        const todayUTCStart = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));

        // --- 1. Portfolio Base Filter ---
        let baseEntries = entries.filter(e => {
            if (!e.maturityDate) return false;
            return new Date(e.maturityDate + 'T00:00:00Z') >= todayUTCStart;
        });

        if (filter.type && filter.value) {
            if (filter.type === 'counterparty') {
                baseEntries = baseEntries.filter(e => (e.counterParty || 'Unknown') === filter.value);
            }
            if (filter.type === 'currency') {
                baseEntries = baseEntries.filter(e => e.currency === filter.value);
            }
            if (filter.type === 'maturityMonth') {
                baseEntries = baseEntries.filter(e => {
                    const maturityDate = new Date(e.maturityDate + 'T00:00:00Z');
                    const monthKey = maturityDate.toLocaleString('default', { month: 'short', year: '2-digit', timeZone: 'UTC' });
                    return monthKey === filter.value;
                });
            }
        }
        
        // --- 2. Multi-Currency Aggregate Logic ---
        const currencies = [...new Set(baseEntries.map(e => e.currency || 'MVR'))].sort();
        
        const currencyMetrics = currencies.map(currency => {
            const currencyEntries = baseEntries.filter(e => (e.currency || 'MVR') === currency);
            const investedToday = entries.filter(e => (e.currency || 'MVR') === currency && e.valueDate === todayString);
            const maturingToday = entries.filter(e => (e.currency || 'MVR') === currency && e.maturityDate === todayString);
            
            const totalInvestment = currencyEntries.reduce((sum, e) => sum + e.amount, 0);
            const totalInterest = currencyEntries.reduce((sum, e) => sum + e.interestAmount, 0);
            const weightedInterestSum = currencyEntries.reduce((sum, e) => sum + (e.amount * e.intRate), 0);
            const avgRate = totalInvestment > 0 ? (weightedInterestSum / totalInvestment) : 0;
            
            const totalInvestedToday = investedToday.reduce((sum, e) => sum + e.amount, 0);
            const totalMaturedToday = maturingToday.reduce((sum, e) => sum + e.amount, 0);
            
            return {
                currency,
                totalInvestment,
                totalInterest,
                avgRate,
                investedToday: { entries: investedToday, total: totalInvestedToday, count: investedToday.length },
                maturingToday: { entries: maturingToday, total: totalMaturedToday, count: maturingToday.length },
                netFlow: totalInvestedToday - totalMaturedToday
            };
        });

        const allInvestedTodayEntries = entries.filter(e => e.valueDate === todayString);
        const allMaturingTodayEntries = entries.filter(e => e.maturityDate === todayString);

        // --- 3. Visual Breakdown Logic ---
        const counterpartyMap: Record<string, number> = {};
        const currencyPieMap: Record<string, number> = {};
        const maturityMap: Record<string, number> = {};

        entries.filter(e => new Date(e.maturityDate + 'T00:00:00Z') >= todayUTCStart).forEach(e => {
            const cp = e.counterParty || 'Unknown';
            counterpartyMap[cp] = (counterpartyMap[cp] || 0) + e.amount;
            currencyPieMap[e.currency || 'MVR'] = (currencyPieMap[e.currency || 'MVR'] || 0) + e.amount;
            
            const matDate = new Date(e.maturityDate + 'T00:00:00Z');
            const monthKey = `${matDate.getUTCFullYear()}-${String(matDate.getUTCMonth() + 1).padStart(2, '0')}`;
            maturityMap[monthKey] = (maturityMap[monthKey] || 0) + e.amount;
        });

        const compositionByCounterparty = Object.entries(counterpartyMap)
            .map(([name, value]) => ({ name, value }))
            .sort((a,b) => Number(b.value) - Number(a.value));

        const compositionByCurrency = Object.entries(currencyPieMap)
            .map(([name, value]) => ({ name, value }))
            .sort((a,b) => Number(b.value) - Number(a.value));

        const monthAxis: { key: string, name: string }[] = [];
        const d = new Date(todayUTCStart);
        d.setUTCDate(1);
        for (let i = 0; i < 12; i++) {
            monthAxis.push({
                key: `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`,
                name: d.toLocaleString('default', { month: 'short', year: '2-digit', timeZone: 'UTC' }),
            });
            d.setUTCMonth(d.getUTCMonth() + 1);
        }
        const upcomingMaturities = monthAxis.map(m => ({ name: m.name, amount: maturityMap[m.key] || 0 }));

        const sevenDaysFromNow = new Date(todayUTCStart);
        sevenDaysFromNow.setUTCDate(sevenDaysFromNow.getUTCDate() + 7);
        const liquidityWindow = entries
            .filter(e => {
                const mDate = new Date(e.maturityDate + 'T00:00:00Z');
                return mDate >= todayUTCStart && mDate <= sevenDaysFromNow;
            })
            .sort((a,b) => new Date(a.maturityDate).getTime() - new Date(b.maturityDate).getTime());

        return {
            currencyMetrics,
            allInvestedTodayEntries,
            allMaturingTodayEntries,
            compositionByCounterparty, compositionByCurrency, upcomingMaturities,
            liquidityWindow,
            filteredEntries: baseEntries
        };
    }, [entries, filter]);

    const handleQuickDrillDown = (title: string, data: AccountingEntry[]) => {
        setDrillDownTitle(title);
        setDrillDownEntries(data);
        setIsDrillDownOpen(true);
    };

    if (entries.length === 0) {
        return <EmptyState message="No Term Deposit entries to display. Add an entry to begin." height="50vh" />;
    }

    return (
        <div className="space-y-8">
            <DrillDownModal 
                isOpen={isDrillDownOpen}
                onClose={() => setIsDrillDownOpen(false)}
                entries={drillDownEntries.length > 0 ? drillDownEntries : overviewData.filteredEntries}
                title={drillDownTitle || `Term Deposit - ${filter?.type}: ${filter?.value}`}
            />
            
            {filter.type && (
                <div className="p-3 bg-blue-600 text-white rounded-lg flex items-center justify-between shadow-md">
                    <div className="flex items-center gap-4">
                        <span className="text-sm font-bold uppercase tracking-tight">ACTIVE FILTER: {filter.type} = {filter.value}</span>
                        <button 
                            onClick={() => handleQuickDrillDown(`Filtered: ${filter.type} - ${filter.value}`, overviewData.filteredEntries)} 
                            className="bg-white/20 hover:bg-white/30 px-3 py-1 rounded text-xs font-bold transition-colors"
                        >
                            VIEW DATA
                        </button>
                    </div>
                    <button onClick={() => setFilter({ type: null, value: null })} className="p-1 hover:bg-white/20 rounded-full transition-colors">
                        <XCircleIcon className="h-6 w-6"/>
                    </button>
                </div>
            )}

            {/* Section 1: Portfolio Performance Matrix (Elevated Financial Design) */}
            <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-2xl shadow-blue-900/5 overflow-hidden">
                <div className="bg-gray-50/80 px-10 py-6 border-b border-gray-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="h-2 w-2 bg-blue-500 rounded-full animate-pulse"></div>
                        <h3 className="text-sm font-black text-gray-800 uppercase tracking-[0.3em]">Portfolio Performance Matrix</h3>
                    </div>
                    <div className="hidden sm:flex gap-6 items-center">
                        <span className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                            <div className="w-1.5 h-1.5 bg-blue-400/40 rounded-full"></div> Core Positions
                        </span>
                        <span className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                            <div className="w-1.5 h-1.5 bg-indigo-400/40 rounded-full"></div> Daily Flows
                        </span>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full border-collapse">
                        <thead>
                            <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                <th className="px-10 py-6 text-left font-black border-b border-gray-100">Currency</th>
                                <th colSpan={3} className="px-6 py-3 text-center border-b border-gray-100 bg-blue-50/30 border-r border-gray-100/50">Portfolio Position</th>
                                <th colSpan={3} className="px-6 py-3 text-center border-b border-gray-100 bg-indigo-50/30">Liquidity Dynamics</th>
                            </tr>
                            <tr className="text-[9px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">
                                <th className="px-10 py-4 text-left font-black">Segment</th>
                                <th className="px-6 py-4 text-right font-black bg-blue-50/10">Gross Principal</th>
                                <th className="px-6 py-4 text-right font-black bg-blue-50/10">Expected Interest</th>
                                <th className="px-6 py-4 text-center font-black bg-blue-50/10 border-r border-gray-100/50">Avg Yield</th>
                                <th className="px-6 py-4 text-right font-black bg-indigo-50/10">Placed Today</th>
                                <th className="px-6 py-4 text-right font-black bg-indigo-50/10">Maturing Today</th>
                                <th className="px-6 py-4 text-right font-black bg-indigo-50/10">Net Movement</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {overviewData.currencyMetrics.map((metrics) => (
                                <tr key={metrics.currency} className="hover:bg-gray-50/50 transition-all duration-500 group">
                                    <td className="px-10 py-10">
                                        <div className="flex items-center gap-5">
                                            <div className={`w-14 h-14 flex items-center justify-center rounded-[1.25rem] font-black text-sm shadow-xl ${metrics.currency === 'MVR' ? 'bg-blue-600 text-white shadow-blue-200' : 'bg-slate-800 text-white shadow-slate-200'}`}>
                                                {metrics.currency}
                                            </div>
                                            <div>
                                                <p className="text-xs font-black text-gray-900 tracking-tight uppercase">Segment {metrics.currency}</p>
                                                <p className="text-[9px] font-bold text-blue-500 uppercase mt-1 tracking-widest">Active Ledger</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-10 text-right bg-blue-50/5">
                                        <p className="text-lg font-black text-gray-900 tracking-tighter leading-none">
                                            {formatCurrency(metrics.totalInvestment, metrics.currency).replace(metrics.currency + ' ', '')}
                                        </p>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase mt-2 tracking-tighter">Principal</p>
                                    </td>
                                    <td className="px-6 py-10 text-right bg-blue-50/5">
                                        <p className="text-lg font-black text-emerald-600 tracking-tighter leading-none">
                                            {formatCurrency(metrics.totalInterest, metrics.currency).replace(metrics.currency + ' ', '')}
                                        </p>
                                        <p className="text-[10px] font-bold text-emerald-500/50 uppercase mt-2 tracking-tighter">Profit accrual</p>
                                    </td>
                                    <td className="px-6 py-10 text-center bg-blue-50/5 border-r border-gray-100/50">
                                        <div className="inline-flex flex-col items-center">
                                            <span className="px-3 py-1.5 bg-white text-blue-700 text-sm font-black rounded-xl border border-blue-100 shadow-sm shadow-blue-900/5">
                                                {metrics.avgRate.toFixed(2)}%
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-10 text-right bg-indigo-50/5">
                                        <button 
                                            onClick={() => handleQuickDrillDown(`${metrics.currency} - New Placements Today`, metrics.investedToday.entries)}
                                            className="text-right group-hover:bg-white transition-all inline-block p-4 rounded-2xl border border-transparent hover:border-indigo-100 hover:shadow-lg hover:shadow-indigo-900/5"
                                        >
                                            <p className="text-lg font-black text-indigo-600 leading-none">
                                                {formatCurrency(metrics.investedToday.total, metrics.currency).replace(metrics.currency + ' ', '')}
                                            </p>
                                            <p className="text-[9px] font-black text-indigo-400 uppercase mt-2 tracking-widest">{metrics.investedToday.count} items</p>
                                        </button>
                                    </td>
                                    <td className="px-6 py-10 text-right bg-indigo-50/5">
                                        <button 
                                            onClick={() => handleQuickDrillDown(`${metrics.currency} - Maturities Today`, metrics.maturingToday.entries)}
                                            className="text-right group-hover:bg-white transition-all inline-block p-4 rounded-2xl border border-transparent hover:border-rose-100 hover:shadow-lg hover:shadow-rose-900/5"
                                        >
                                            <p className="text-lg font-black text-rose-600 leading-none">
                                                {formatCurrency(metrics.maturingToday.total, metrics.currency).replace(metrics.currency + ' ', '')}
                                            </p>
                                            <p className="text-[9px] font-black text-rose-400 uppercase mt-2 tracking-widest">{metrics.maturingToday.count} items</p>
                                        </button>
                                    </td>
                                    <td className="px-6 py-10 text-right bg-indigo-50/5">
                                        <div className={`inline-block p-4 rounded-2xl border ${metrics.netFlow >= 0 ? 'bg-emerald-50 border-emerald-100 shadow-emerald-900/5' : 'bg-rose-50 border-rose-100 shadow-rose-900/5'} shadow-sm`}>
                                            <p className={`text-lg font-black ${metrics.netFlow >= 0 ? 'text-emerald-700' : 'text-rose-700'} leading-none tracking-tighter`}>
                                                {metrics.netFlow >= 0 ? '+' : ''}{formatCurrency(metrics.netFlow, metrics.currency).replace(metrics.currency + ' ', '')}
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Section 2: Operations Center (Liquidity and Shortcuts) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-4">
                <ChartCard title="7-Day Liquidity Forecast (Combined)" className="lg:col-span-2">
                    {overviewData.liquidityWindow.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="min-w-full text-sm text-left">
                                <thead className="text-gray-400 border-b border-gray-50">
                                    <tr>
                                        {['Maturity Date', 'Reference', 'Counterparty', 'Amount'].map(h => (
                                            <th key={h} className="px-4 py-3 font-semibold text-[10px] uppercase tracking-wider">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {overviewData.liquidityWindow.map(entry => (
                                        <tr key={entry.id} className="hover:bg-gray-50 transition-colors group">
                                            <td className="px-4 py-4 text-rose-600 font-bold">{entry.maturityDate}</td>
                                            <td className="px-4 py-4 text-gray-500 font-medium">{entry.ref}</td>
                                            <td className="px-4 py-4 text-gray-700">{entry.counterParty}</td>
                                            <td className="px-4 py-4 font-bold text-right text-gray-900">{formatCurrency(entry.amount, entry.currency)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                             <CalendarIcon className="h-10 w-10 mb-2 opacity-20" />
                             <p className="text-sm italic">No significant settlements in the next 7 days.</p>
                        </div>
                    )}
                </ChartCard>

                <div className="space-y-6">
                    <ChartCard title="Operational Shortcuts">
                        <div className="space-y-3">
                            <button 
                                onClick={() => handleQuickDrillDown("Today's Total Placements", overviewData.allInvestedTodayEntries)}
                                className="w-full p-4 bg-indigo-50 border border-indigo-100 rounded-2xl flex items-center justify-between group hover:bg-indigo-100 transition-all shadow-sm"
                            >
                                <div className="text-left">
                                    <h4 className="text-sm font-black text-indigo-900 uppercase tracking-tight">Today's Placements</h4>
                                    <p className="text-xs text-indigo-700 mt-0.5">{overviewData.allInvestedTodayEntries.length} instructions processed</p>
                                </div>
                                <ArrowRightIcon className="h-5 w-5 text-indigo-400 group-hover:translate-x-1 transition-transform"/>
                            </button>
                            <button 
                                onClick={() => handleQuickDrillDown("Today's Total Settlements", overviewData.allMaturingTodayEntries)}
                                className="w-full p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center justify-between group hover:bg-rose-100 transition-all shadow-sm"
                            >
                                <div className="text-left">
                                    <h4 className="text-sm font-black text-rose-900 uppercase tracking-tight">Today's Settlements</h4>
                                    <p className="text-xs text-rose-700 mt-0.5">{overviewData.allMaturingTodayEntries.length} maturing instructions</p>
                                </div>
                                <ArrowRightIcon className="h-5 w-5 text-rose-400 group-hover:translate-x-1 transition-transform"/>
                            </button>
                            <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl flex items-center justify-between shadow-sm">
                                <div className="text-left">
                                    <h4 className="text-sm font-black text-amber-900 uppercase tracking-tight">System Status</h4>
                                    <p className="text-xs text-amber-700 mt-0.5">Connected | {overviewData.filteredEntries.length} TD items</p>
                                </div>
                                <PresentationChartLineIcon className="h-5 w-5 text-amber-400"/>
                            </div>
                        </div>
                    </ChartCard>
                </div>
            </div>

            {/* Section 3: Strategic Analytics (Charts) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <ChartCard title="Risk: Counterparty">
                    {overviewData.compositionByCounterparty.length > 0 ? (
                        <ResponsiveContainer width="100%" height={260}>
                            <PieChart>
                                <Pie data={overviewData.compositionByCounterparty} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} onClick={(e) => setFilter({type: 'counterparty', value: e.name})} cursor="pointer">
                                    {overviewData.compositionByCounterparty.map((entry, index) => <Cell key={`cell-${index}`} fill={PALETTE[index % PALETTE.length]} className="hover:opacity-80 transition-opacity" />)}
                                </Pie>
                                <Tooltip content={<CustomTooltip />} />
                                <Legend iconSize={8} wrapperStyle={{fontSize: '10px', paddingTop: '10px'}} />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (<EmptyState height="260px" />)}
                </ChartCard>

                <ChartCard title="Exposure: Currency Breakdown">
                    {overviewData.compositionByCurrency.length > 0 ? (
                        <ResponsiveContainer width="100%" height={260}>
                            <PieChart>
                                <Pie data={overviewData.compositionByCurrency} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} onClick={(e) => setFilter({type: 'currency', value: e.name})} cursor="pointer">
                                    {overviewData.compositionByCurrency.map((entry, index) => <Cell key={`cell-curr-${index}`} fill={PALETTE[(index + 3) % PALETTE.length]} className="hover:opacity-80 transition-opacity" />)}
                                </Pie>
                                <Tooltip content={<CustomTooltip />} />
                                <Legend iconSize={8} wrapperStyle={{fontSize: '10px', paddingTop: '10px'}} />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (<EmptyState height="260px" />)}
                </ChartCard>

                <ChartCard title="Timeline: Maturity Ladder">
                    {overviewData.upcomingMaturities.length > 0 ? (
                        <ResponsiveContainer width="100%" height={260}>
                            <BarChart data={overviewData.upcomingMaturities} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 500 }} axisLine={false} tickLine={false} />
                                <YAxis tickFormatter={(val) => val >= 1e6 ? `${val/1e6}M` : `${val/1e3}K`} tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                                <Tooltip content={<CustomTooltip />} />
                                <Bar dataKey="amount" fill="#3b82f6" radius={[4, 4, 0, 0]} onClick={(data) => setFilter({type: 'maturityMonth', value: data.name})} cursor="pointer">
                                    {overviewData.upcomingMaturities.map((entry, index) => <Cell key={`cell-bar-${index}`} fill={entry.amount > 0 ? PALETTE[0] : '#e5e7eb'} />)}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (<EmptyState height="260px" />)}
                </ChartCard>
            </div>
        </div>
    );
};

export default TermDepositOverview;