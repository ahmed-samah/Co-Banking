import React, { useMemo, useState } from 'react';
import { AccountingEntry } from '../../types';
import { 
    BanknotesIconOutline as BanknotesIcon, 
    ArrowTrendingUpIconOutline as ArrowTrendingUpIcon, 
    PresentationChartLineIconOutline as PresentationChartLineIcon, 
    XCircleIconOutline as XCircleIcon,
    CalendarIconOutline as CalendarIcon,
    ArrowPathIconOutline as ArrowPathIcon,
    PlusIconOutline as PlusIcon,
    ChartPieIconOutline as ChartPieIcon,
    GlobeAltIconOutline as GlobeAltIcon,
    ClockIconOutline as ClockIcon,
    ArrowRightCircleIconOutline as ArrowRightIcon
} from '../icons';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import EmptyState from '../shared/EmptyState';
import DrillDownModal from '../shared/DrillDownModal';

const KpiCard: React.FC<{ 
    title: string; 
    value: string; 
    subValue?: string;
    icon: React.ReactElement<{ className?: string }>; 
    color: 'blue' | 'green' | 'amber' | 'indigo' | 'rose' | 'emerald';
    onClick?: () => void;
}> = ({ title, value, subValue, icon, color, onClick }) => {
    const colorMap = {
        blue: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-100' },
        green: { bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100' },
        amber: { bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-100' },
        indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-100' },
        rose: { bg: 'bg-rose-50', text: 'text-rose-600', border: 'border-rose-100' },
        emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100' },
    };
    const currentColors = colorMap[color];

    return (
        <div 
            className={`bg-white p-6 rounded-[2rem] shadow-sm border ${currentColors.border} flex items-start gap-5 transition-all hover:shadow-xl hover:-translate-y-1 duration-300 ${onClick ? 'cursor-pointer group' : ''}`}
            onClick={onClick}
        >
            <div className={`p-4 rounded-2xl ${currentColors.bg} transition-colors group-hover:bg-opacity-80`}>
                {React.cloneElement(icon, { className: `h-7 w-7 ${currentColors.text}` })}
            </div>
            <div className="flex-1">
                <p className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">{title}</p>
                <p className="text-2xl font-black text-gray-900 tracking-tighter leading-none">{value}</p>
                {subValue && <p className="text-[10px] text-gray-500 mt-2 font-bold uppercase tracking-widest flex items-center gap-1.5 opacity-70">
                    <div className="w-1 h-1 rounded-full bg-gray-300"></div>
                    {subValue}
                </p>}
            </div>
        </div>
    );
};

const ChartCard: React.FC<{ title: string; children: React.ReactNode; className?: string; icon?: React.ReactNode }> = ({ title, children, className, icon }) => (
    <div className={`bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 ${className}`}>
        <div className="flex items-center gap-3 mb-8">
            <div className="w-1.5 h-6 bg-indigo-600 rounded-full"></div>
            {icon && <div className="text-indigo-500">{icon}</div>}
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em]">{title}</h3>
        </div>
        {children}
    </div>
);

const PALETTE = ['#4f46e5', '#10b981', '#f59e0b', '#3b82f6', '#ec4899', '#8b5cf6', '#64748b', '#ef4444'];

const formatCurrency = (value: number, currency = 'USD') => {
  const prefix = currency === 'MVR' ? 'MVR ' : `${currency} `;
  if (typeof value !== 'number' || isNaN(value)) return `${prefix}0.00`;
  if (Math.abs(value) >= 1e6) return `${prefix}${(value / 1e6).toFixed(2)}M`;
  return `${prefix}${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="p-4 bg-white/95 backdrop-blur-xl border border-gray-100 rounded-2xl shadow-2xl text-sm">
                <p className="font-black text-gray-800 mb-2 uppercase tracking-widest text-[10px] opacity-50">{label}</p>
                <p style={{ color: payload[0].fill || payload[0].color }} className="font-black text-lg tracking-tighter">
                    {`${formatCurrency(payload[0].value, payload[0].payload?.currency || 'USD')}`}
                </p>
            </div>
        );
    }
    return null;
};

const GrantOverview: React.FC<{ entries: AccountingEntry[] }> = ({ entries }) => {
    const [filter, setFilter] = useState<{ type: string | null, value: string | null }>({ type: null, value: null });
    const [isDrillDownOpen, setIsDrillDownOpen] = useState(false);
    const [drillDownEntries, setDrillDownEntries] = useState<AccountingEntry[]>([]);
    const [drillDownTitle, setDrillDownTitle] = useState("");

    const overviewData = useMemo(() => {
        const today = new Date();
        const todayString = today.toISOString().split('T')[0];
        const todayUTCStart = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));

        let baseEntries = entries.filter(e => {
            if (!e.maturityDate) return true;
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
                    if (!e.maturityDate) return false;
                    const maturityDate = new Date(e.maturityDate + 'T00:00:00Z');
                    const monthKey = maturityDate.toLocaleString('default', { month: 'short', year: '2-digit', timeZone: 'UTC' });
                    return monthKey === filter.value;
                });
            }
        }
        
        const currencies = [...new Set(baseEntries.map(e => e.currency || 'USD'))].sort();
        
        const currencyMetrics = currencies.map(currency => {
            const currencyEntries = baseEntries.filter(e => (e.currency || 'USD') === currency);
            const receivedToday = entries.filter(e => (e.currency || 'USD') === currency && e.valueDate === todayString);
            const expiringToday = entries.filter(e => (e.currency || 'USD') === currency && e.maturityDate === todayString);
            
            const totalPrincipal = currencyEntries.reduce((sum, e) => sum + e.amount, 0);
            const totalYieldGenerated = currencyEntries.reduce((sum, e) => sum + e.interestAmount, 0);
            const weightedYieldSum = currencyEntries.reduce((sum, e) => sum + (e.amount * e.intRate), 0);
            const avgRate = totalPrincipal > 0 ? (weightedYieldSum / totalPrincipal) : 0;
            
            const totalReceivedToday = receivedToday.reduce((sum, e) => sum + e.amount, 0);
            const totalExpiringToday = expiringToday.reduce((sum, e) => sum + e.amount, 0);
            
            return {
                currency,
                totalPrincipal,
                totalYieldGenerated,
                avgRate,
                receivedToday: { entries: receivedToday, total: totalReceivedToday, count: receivedToday.length },
                expiringToday: { entries: expiringToday, total: totalExpiringToday, count: expiringToday.length },
                netFlow: totalReceivedToday - totalExpiringToday
            };
        });

        const allReceivedTodayEntries = entries.filter(e => e.valueDate === todayString);
        const allExpiringTodayEntries = entries.filter(e => e.maturityDate === todayString);

        const donorMap: Record<string, number> = {};
        const currencyPieMap: Record<string, number> = {};
        const maturityMap: Record<string, number> = {};

        baseEntries.forEach(e => {
            const donor = e.counterParty || 'Unknown Donor';
            donorMap[donor] = (donorMap[donor] || 0) + e.amount;
            currencyPieMap[e.currency || 'USD'] = (currencyPieMap[e.currency || 'USD'] || 0) + e.amount;
            
            if (e.maturityDate) {
                const matDate = new Date(e.maturityDate + 'T00:00:00Z');
                const monthKey = `${matDate.getUTCFullYear()}-${String(matDate.getUTCMonth() + 1).padStart(2, '0')}`;
                maturityMap[monthKey] = (maturityMap[monthKey] || 0) + e.amount;
            }
        });

        const compositionByDonor = Object.entries(donorMap)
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
        const upcomingExpiries = monthAxis.map(m => ({ name: m.name, amount: maturityMap[m.key] || 0 }));

        const sevenDaysFromNow = new Date(todayUTCStart);
        sevenDaysFromNow.setUTCDate(sevenDaysFromNow.getUTCDate() + 7);
        const liquidityWindow = entries
            .filter(e => {
                if (!e.maturityDate) return false;
                const mDate = new Date(e.maturityDate + 'T00:00:00Z');
                return mDate >= todayUTCStart && mDate <= sevenDaysFromNow;
            })
            .sort((a,b) => new Date(a.maturityDate).getTime() - new Date(b.maturityDate).getTime());

        return {
            currencyMetrics,
            allReceivedTodayEntries,
            allExpiringTodayEntries,
            compositionByDonor, compositionByCurrency, upcomingExpiries,
            liquidityWindow,
            filteredEntries: baseEntries
        };
    }, [entries, filter]);

    const handleQuickDrillDown = (title: string, data: AccountingEntry[]) => {
        setDrillDownTitle(title);
        setDrillDownEntries(data);
        setIsDrillDownOpen(true);
    };

    const globalKPIs = useMemo(() => {
        const totalPrincipal = overviewData.currencyMetrics.reduce((sum, m) => sum + m.totalPrincipal, 0);
        const totalYield = overviewData.currencyMetrics.reduce((sum, m) => sum + m.totalYieldGenerated, 0);
        const weightedSum = overviewData.currencyMetrics.reduce((sum, m) => sum + (m.totalPrincipal * m.avgRate), 0);
        const avgYield = totalPrincipal > 0 ? weightedSum / totalPrincipal : 0;
        
        const receivedToday = overviewData.allReceivedTodayEntries.reduce((sum, e) => sum + e.amount, 0);
        const expiringToday = overviewData.allExpiringTodayEntries.reduce((sum, e) => sum + e.amount, 0);
        const netFlow = receivedToday - expiringToday;

        return { totalPrincipal, totalYield, avgYield, receivedToday, expiringToday, netFlow };
    }, [overviewData]);

    if (entries.length === 0) {
        return <EmptyState message="No Grant entries found. Register an agreement to begin." height="50vh" />;
    }

    return (
        <div className="space-y-12 pb-20 max-w-[1600px] mx-auto">
            <DrillDownModal 
                isOpen={isDrillDownOpen}
                onClose={() => setIsDrillDownOpen(false)}
                entries={drillDownEntries.length > 0 ? drillDownEntries : overviewData.filteredEntries}
                title={drillDownTitle || `Grant - ${filter?.type}: ${filter?.value}`}
            />
            
            {/* 1. Global KPI Matrix */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-6">
                <KpiCard title="Total Portfolio" value={formatCurrency(globalKPIs.totalPrincipal)} icon={<BanknotesIcon />} color="blue" />
                <KpiCard title="Yield Generated" value={formatCurrency(globalKPIs.totalYield)} icon={<ArrowTrendingUpIcon />} color="green" />
                <KpiCard title="Weighted Average" value={`${globalKPIs.avgYield.toFixed(2)}%`} icon={<PresentationChartLineIcon />} color="amber" />
                <KpiCard 
                    title="Received Today" 
                    value={formatCurrency(globalKPIs.receivedToday)} 
                    subValue={`${overviewData.allReceivedTodayEntries.length} Instructions`}
                    icon={<PlusIcon />} 
                    color="indigo"
                    onClick={() => handleQuickDrillDown("Grant Inflows Today", overviewData.allReceivedTodayEntries)}
                />
                <KpiCard 
                    title="Expiring Today" 
                    value={formatCurrency(globalKPIs.expiringToday)} 
                    subValue={`${overviewData.allExpiringTodayEntries.length} Expiries`}
                    icon={<CalendarIcon />} 
                    color="rose" 
                    onClick={() => handleQuickDrillDown("Grant Expiries Today", overviewData.allExpiringTodayEntries)}
                />
                <KpiCard 
                    title="Portfolio Velocity" 
                    value={(globalKPIs.netFlow >= 0 ? "+" : "") + formatCurrency(globalKPIs.netFlow)} 
                    subValue={globalKPIs.netFlow >= 0 ? "Expansion" : "Contraction"}
                    icon={<ArrowPathIcon />} 
                    color="emerald" 
                />
            </div>

            {filter.type && (
                <div className="p-4 bg-indigo-600 text-white rounded-[1.5rem] flex items-center justify-between shadow-2xl shadow-indigo-200">
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                            <ChartPieIcon className="h-5 w-5 opacity-70" />
                            <span className="text-sm font-black uppercase tracking-[0.2em]">Active Dataset: {filter.type} = {filter.value}</span>
                        </div>
                        <button 
                            onClick={() => handleQuickDrillDown(`Filtered Dataset: ${filter.type} - ${filter.value}`, overviewData.filteredEntries)} 
                            className="bg-white/20 hover:bg-white/30 px-4 py-1.5 rounded-xl text-xs font-black transition-all uppercase tracking-widest"
                        >
                            View Transcripts
                        </button>
                    </div>
                    <button onClick={() => setFilter({ type: null, value: null })} className="p-1 hover:bg-white/20 rounded-full transition-colors">
                        <XCircleIcon className="h-7 w-7"/>
                    </button>
                </div>
            )}

            {/* 2. Grant Performance Matrix */}
            <div className="bg-white rounded-[3rem] border border-gray-100 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.05)] overflow-hidden">
                <div className="bg-gray-50/50 px-10 py-8 border-b border-gray-100 flex items-center justify-between">
                    <div>
                        <h3 className="text-lg font-black text-gray-900 uppercase tracking-[0.3em]">Grant Performance Matrix</h3>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Multi-Currency Exposure & Donor Allocation Control</p>
                    </div>
                    <div className="hidden lg:flex gap-8 items-center bg-white px-6 py-3 rounded-2xl border border-gray-100 shadow-sm">
                        <span className="flex items-center gap-3 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">
                            <div className="w-2 h-2 bg-indigo-500 rounded-full"></div> Core Positions
                        </span>
                        <div className="w-px h-4 bg-gray-100"></div>
                        <span className="flex items-center gap-3 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">
                            <div className="w-2 h-2 bg-emerald-500 rounded-full"></div> Dynamics
                        </span>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full border-collapse">
                        <thead>
                            <tr className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
                                <th className="px-10 py-8 text-left font-black border-b border-gray-100">Currency</th>
                                <th colSpan={3} className="px-6 py-4 text-center border-b border-gray-100 bg-indigo-50/40 border-r border-gray-100/50">Donor Commitment</th>
                                <th colSpan={3} className="px-6 py-4 text-center border-b border-gray-100 bg-emerald-50/40">Portfolio Dynamics</th>
                            </tr>
                            <tr className="text-[9px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">
                                <th className="px-10 py-5 text-left font-black italic">Identifier</th>
                                <th className="px-6 py-5 text-right font-black bg-indigo-50/20">Principal Balance</th>
                                <th className="px-6 py-5 text-right font-black bg-indigo-50/20">Expected Yield</th>
                                <th className="px-6 py-5 text-center font-black bg-indigo-50/20 border-r border-gray-100/50">Avg Rate</th>
                                <th className="px-6 py-5 text-right font-black bg-emerald-50/20">Received Today</th>
                                <th className="px-6 py-5 text-right font-black bg-emerald-50/20">Expiring Today</th>
                                <th className="px-6 py-5 text-right font-black bg-emerald-50/20">Net Velocity</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {overviewData.currencyMetrics.map((metrics) => (
                                <tr key={metrics.currency} className="hover:bg-gray-50/50 transition-all duration-500 group border-l-8 border-transparent hover:border-indigo-600">
                                    <td className="px-10 py-12">
                                        <div className="flex items-center gap-6">
                                            <div className={`w-16 h-16 flex items-center justify-center rounded-[1.5rem] font-black text-base shadow-2xl transition-all duration-500 group-hover:scale-110 group-hover:-rotate-6 ${metrics.currency === 'USD' ? 'bg-indigo-600 text-white shadow-indigo-200' : 'bg-slate-800 text-white shadow-slate-200'}`}>
                                                {metrics.currency}
                                            </div>
                                            <div>
                                                <p className="text-sm font-black text-gray-900 tracking-tight uppercase">Segment {metrics.currency}</p>
                                                <p className="text-[9px] font-bold text-indigo-500 uppercase mt-1 tracking-[0.2em]">Donor Ledger</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-12 text-right bg-indigo-50/[0.03]">
                                        <p className="text-2xl font-black text-gray-900 tracking-tighter leading-none">
                                            {formatCurrency(metrics.totalPrincipal, metrics.currency).replace(metrics.currency + ' ', '')}
                                        </p>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase mt-3 tracking-tighter">Committed Principal</p>
                                    </td>
                                    <td className="px-6 py-12 text-right bg-indigo-50/[0.03]">
                                        <p className="text-2xl font-black text-emerald-600 tracking-tighter leading-none">
                                            {formatCurrency(metrics.totalYieldGenerated, metrics.currency).replace(metrics.currency + ' ', '')}
                                        </p>
                                        <p className="text-[10px] font-bold text-emerald-500/50 uppercase mt-3 tracking-tighter">Yield accrual</p>
                                    </td>
                                    <td className="px-6 py-12 text-center bg-indigo-50/[0.03] border-r border-gray-100/50">
                                        <div className="inline-flex flex-col items-center">
                                            <span className="px-4 py-2 bg-white text-indigo-700 text-base font-black rounded-2xl border border-indigo-100 shadow-xl shadow-indigo-900/5">
                                                {metrics.avgRate.toFixed(2)}%
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-12 text-right bg-emerald-50/[0.03]">
                                        <button 
                                            onClick={() => handleQuickDrillDown(`${metrics.currency} - New Grants Today`, metrics.receivedToday.entries)}
                                            className="text-right group-hover:bg-white transition-all inline-block p-4 rounded-2xl border border-transparent hover:border-emerald-100 hover:shadow-2xl hover:shadow-emerald-900/5 active:scale-95"
                                        >
                                            <p className="text-2xl font-black text-emerald-600 leading-none">
                                                {formatCurrency(metrics.receivedToday.total, metrics.currency).replace(metrics.currency + ' ', '')}
                                            </p>
                                            <p className="text-[10px] font-black text-emerald-400 uppercase mt-3 tracking-widest">{metrics.receivedToday.count} items</p>
                                        </button>
                                    </td>
                                    <td className="px-6 py-12 text-right bg-emerald-50/[0.03]">
                                        <button 
                                            onClick={() => handleQuickDrillDown(`${metrics.currency} - Grant Expiries Today`, metrics.expiringToday.entries)}
                                            className="text-right group-hover:bg-white transition-all inline-block p-4 rounded-2xl border border-transparent hover:border-rose-100 hover:shadow-2xl hover:shadow-rose-900/5 active:scale-95"
                                        >
                                            <p className="text-2xl font-black text-rose-600 leading-none">
                                                {formatCurrency(metrics.expiringToday.total, metrics.currency).replace(metrics.currency + ' ', '')}
                                            </p>
                                            <p className="text-[10px] font-black text-rose-400 uppercase mt-3 tracking-widest">{metrics.expiringToday.count} expiries</p>
                                        </button>
                                    </td>
                                    <td className="px-6 py-12 text-right bg-emerald-50/[0.03]">
                                        <div className={`inline-block p-4 rounded-2xl border transition-all duration-300 group-hover:shadow-2xl ${metrics.netFlow >= 0 ? 'bg-emerald-50/50 border-emerald-100' : 'bg-rose-50/50 border-rose-100'} shadow-sm`}>
                                            <p className={`text-2xl font-black ${metrics.netFlow >= 0 ? 'text-emerald-700' : 'text-rose-700'} leading-none tracking-tighter`}>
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

            {/* 3. Operations Center */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <ChartCard title="7-Day Grant Expiry Forecast" className="lg:col-span-2" icon={<ClockIcon className="h-5 w-5" />}>
                    {overviewData.liquidityWindow.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="min-w-full text-sm text-left">
                                <thead className="text-gray-400 border-b border-gray-50">
                                    <tr>
                                        {['Expiry Date', 'Grant Ref.', 'Donor Entity', 'Final Balance'].map(h => (
                                            <th key={h} className="px-6 py-4 font-black text-[10px] uppercase tracking-[0.2em]">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {overviewData.liquidityWindow.map(entry => (
                                        <tr key={entry.id} className="hover:bg-gray-50 transition-colors group">
                                            <td className="px-6 py-5 text-rose-600 font-black text-xs">{entry.maturityDate}</td>
                                            <td className="px-6 py-5 text-gray-500 font-bold text-xs">{entry.ref}</td>
                                            <td className="px-6 py-5 text-gray-800 font-medium text-xs">{entry.counterParty}</td>
                                            <td className="px-6 py-5 font-black text-right text-gray-900 text-sm">{formatCurrency(entry.amount, entry.currency)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                             <CalendarIcon className="h-16 w-16 mb-4 opacity-10" />
                             <p className="text-xs font-black uppercase tracking-widest italic">All current agreements are within stable operational windows.</p>
                        </div>
                    )}
                </ChartCard>

                <div className="space-y-6">
                    <ChartCard title="Operational Command" icon={<GlobeAltIcon className="h-5 w-5" />}>
                        <div className="space-y-4">
                            <button 
                                onClick={() => handleQuickDrillDown("Today's Grant Receipts", overviewData.allReceivedTodayEntries)}
                                className="w-full p-6 bg-indigo-50 border border-indigo-100 rounded-[2rem] flex items-center justify-between group hover:bg-indigo-600 transition-all shadow-sm hover:shadow-indigo-200"
                            >
                                <div className="text-left">
                                    <h4 className="text-xs font-black text-indigo-900 group-hover:text-white uppercase tracking-widest">Inflow Stream</h4>
                                    <p className="text-lg font-black text-indigo-700 group-hover:text-indigo-100 mt-1">{overviewData.allReceivedTodayEntries.length} Instructions</p>
                                </div>
                                <PlusIcon className="h-7 w-7 text-indigo-400 group-hover:text-white transition-all"/>
                            </button>
                            <button 
                                onClick={() => handleQuickDrillDown("Expiring Grant Agreements", overviewData.allExpiringTodayEntries)}
                                className="w-full p-6 bg-rose-50 border border-rose-100 rounded-[2rem] flex items-center justify-between group hover:bg-rose-600 transition-all shadow-sm hover:shadow-rose-200"
                            >
                                <div className="text-left">
                                    <h4 className="text-xs font-black text-rose-900 group-hover:text-white uppercase tracking-widest">Settlements</h4>
                                    <p className="text-lg font-black text-rose-700 group-hover:text-rose-100 mt-1">{overviewData.allExpiringTodayEntries.length} Instructions</p>
                                </div>
                                <CalendarIcon className="h-7 w-7 text-rose-400 group-hover:text-white transition-all"/>
                            </button>
                            <div className="p-6 bg-amber-50 border border-amber-100 rounded-[2rem] flex items-center justify-between shadow-sm">
                                <div className="text-left">
                                    <h4 className="text-xs font-black text-amber-900 uppercase tracking-widest">Pulse Check</h4>
                                    <p className="text-lg font-black text-amber-700 mt-1">Donor Sync</p>
                                    <p className="text-[10px] font-bold text-amber-600/70 uppercase mt-0.5 tracking-tighter">Status: Synchronized</p>
                                </div>
                                <ClockIcon className="h-7 w-7 text-amber-400"/>
                            </div>
                        </div>
                    </ChartCard>
                </div>
            </div>

            {/* 4. Strategic Analytics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <ChartCard title="Risk: Donor Dispersion" icon={<GlobeAltIcon className="h-5 w-5" />}>
                    {overviewData.compositionByDonor.length > 0 ? (
                        <div className="pt-4">
                            <ResponsiveContainer width="100%" height={260}>
                                <PieChart>
                                    <Pie data={overviewData.compositionByDonor} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={70} outerRadius={100} paddingAngle={8} onClick={(e) => setFilter({type: 'counterparty', value: e.name})} cursor="pointer">
                                        {overviewData.compositionByDonor.map((entry, index) => <Cell key={`cell-${index}`} fill={PALETTE[index % PALETTE.length]} className="hover:opacity-80 transition-opacity" />)}
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend iconSize={8} wrapperStyle={{fontSize: '10px', fontWeight: 900, paddingTop: '20px', textTransform: 'uppercase', letterSpacing: '1px'}} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (<EmptyState height="260px" />)}
                </ChartCard>

                <ChartCard title="Exposure: Currency Matrix" icon={<ChartPieIcon className="h-5 w-5" />}>
                    {overviewData.compositionByCurrency.length > 0 ? (
                        <div className="pt-4">
                            <ResponsiveContainer width="100%" height={260}>
                                <PieChart>
                                    <Pie data={overviewData.compositionByCurrency} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={70} outerRadius={100} paddingAngle={8} onClick={(e) => setFilter({type: 'currency', value: e.name})} cursor="pointer">
                                        {overviewData.compositionByCurrency.map((entry, index) => <Cell key={`cell-curr-${index}`} fill={PALETTE[(index + 3) % PALETTE.length]} className="hover:opacity-80 transition-opacity" />)}
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend iconSize={8} wrapperStyle={{fontSize: '10px', fontWeight: 900, paddingTop: '20px', textTransform: 'uppercase', letterSpacing: '1px'}} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (<EmptyState height="260px" />)}
                </ChartCard>

                <ChartCard title="Timeline: Expiry Ladder" icon={<CalendarIcon className="h-5 w-5" />}>
                    {overviewData.upcomingExpiries.length > 0 ? (
                        <div className="pt-4">
                            <ResponsiveContainer width="100%" height={260}>
                                <BarChart data={overviewData.upcomingExpiries} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                    <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 900, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                                    <YAxis tickFormatter={(val) => val >= 1e6 ? `${val/1e6}M` : `${val/1e3}K`} tick={{ fontSize: 10, fontWeight: 900, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Bar dataKey="amount" fill="#4f46e5" radius={[6, 6, 0, 0]} barSize={24} onClick={(data) => setFilter({type: 'maturityMonth', value: data.name})} cursor="pointer">
                                        {overviewData.upcomingExpiries.map((entry, index) => <Cell key={`cell-bar-${index}`} fill={entry.amount > 0 ? PALETTE[0] : '#f1f5f9'} />)}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (<EmptyState height="260px" />)}
                </ChartCard>
            </div>
        </div>
    );
};

export default GrantOverview;