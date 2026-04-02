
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
    PlusIconOutline as PlusIcon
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
        blue: { bg: 'bg-blue-100', text: 'text-blue-600' },
        green: { bg: 'bg-green-100', text: 'text-green-600' },
        amber: { bg: 'bg-amber-100', text: 'text-amber-600' },
        indigo: { bg: 'bg-indigo-100', text: 'text-indigo-600' },
        rose: { bg: 'bg-rose-100', text: 'text-rose-600' },
        emerald: { bg: 'bg-emerald-100', text: 'text-emerald-600' },
    };
    const currentColors = colorMap[color];

    return (
        <div 
            className={`bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-start gap-4 transition-all hover:shadow-md hover:-translate-y-0.5 duration-200 ${onClick ? 'cursor-pointer hover:border-blue-200' : ''}`}
            onClick={onClick}
        >
            <div className={`p-3 rounded-lg ${currentColors.bg}`}>
                {React.cloneElement(icon, { className: `h-6 w-6 ${currentColors.text}` })}
            </div>
            <div className="flex-1">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{title}</p>
                <p className="text-xl font-bold text-gray-800 mt-0.5">{value}</p>
                {subValue && <p className="text-xs text-gray-500 mt-1 font-medium">{subValue}</p>}
            </div>
        </div>
    );
};

const ChartCard: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className }) => (
    <div className={`bg-white p-6 rounded-xl shadow-sm border border-gray-100 ${className}`}>
        <h3 className="text-sm font-bold text-gray-700 mb-6 uppercase tracking-widest border-b border-gray-50 pb-2">{title}</h3>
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
                    {`${payload[0].name || 'Value'}: ${formatCurrency(payload[0].value)}`}
                </p>
            </div>
        );
    }
    return null;
};

const GiaOverview: React.FC<{ entries: AccountingEntry[] }> = ({ entries }) => {
    const [filter, setFilter] = useState<{ type: string | null, value: string | null }>({ type: null, value: null });
    const [isDrillDownOpen, setIsDrillDownOpen] = useState(false);
    const [drillDownEntries, setDrillDownEntries] = useState<AccountingEntry[]>([]);
    const [drillDownTitle, setDrillDownTitle] = useState("");

    const overviewData = useMemo(() => {
        const today = new Date();
        const todayString = today.toISOString().split('T')[0];
        const todayUTCStart = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));

        // --- 1. Portfolio Logic ---
        let baseEntries = entries.filter(e => {
            if (!e.maturityDate) return false;
            return new Date(e.maturityDate + 'T00:00:00Z') >= todayUTCStart;
        });

        if (filter.type && filter.value) {
            if (filter.type === 'customer') {
                baseEntries = baseEntries.filter(e => e.counterParty === filter.value);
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
        
        const totalInvestment = baseEntries.reduce((sum, e) => sum + e.amount, 0);
        const totalProfit = baseEntries.reduce((sum, e) => sum + e.interestAmount, 0);

        // Effective Yield calculation
        let weightedYieldSum = 0;
        let totalInvestmentForAvg = 0;
        baseEntries.forEach(e => {
            const tenorInDays = parseFloat(e.tenor);
            if (!isNaN(tenorInDays) && tenorInDays > 0 && e.amount > 0) {
                const effectiveAnnualRate = (e.interestAmount / e.amount) * (365 / tenorInDays);
                weightedYieldSum += e.amount * effectiveAnnualRate;
                totalInvestmentForAvg += e.amount;
            }
        });
        const avgYield = totalInvestmentForAvg > 0 ? (weightedYieldSum / totalInvestmentForAvg) * 100 : 0;
        
        // --- 2. Today's Activity ---
        const investedTodayEntries = entries.filter(e => e.valueDate === todayString);
        const maturingTodayEntries = entries.filter(e => e.maturityDate === todayString);
        const totalInvestedToday = investedTodayEntries.reduce((sum, e) => sum + e.amount, 0);
        const totalMaturedToday = maturingTodayEntries.reduce((sum, e) => sum + e.amount, 0);

        // --- 3. Breakdown Logic ---
        const customerMap: Record<string, number> = {};
        const currencyMap: Record<string, number> = {};
        const maturityMap: Record<string, number> = {};

        entries.filter(e => new Date(e.maturityDate + 'T00:00:00Z') >= todayUTCStart).forEach(e => {
            const customer = e.counterParty || 'Unknown';
            customerMap[customer] = (customerMap[customer] || 0) + e.amount;
            currencyMap[e.currency || 'MVR'] = (currencyMap[e.currency || 'MVR'] || 0) + e.amount;
            
            const matDate = new Date(e.maturityDate + 'T00:00:00Z');
            const monthKey = `${matDate.getUTCFullYear()}-${String(matDate.getUTCMonth() + 1).padStart(2, '0')}`;
            maturityMap[monthKey] = (maturityMap[monthKey] || 0) + e.amount;
        });

        const compositionByCustomer = Object.entries(customerMap)
            .map(([name, value]) => ({ name, value }))
            .sort((a,b) => Number(b.value) - Number(a.value));

        const compositionByCurrency = Object.entries(currencyMap)
            .map(([name, value]) => ({ name, value }))
            .sort((a,b) => Number(b.value) - Number(a.value));

        // Maturity Ladder (12 months)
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

        // 7-Day Liquidity Window
        const sevenDaysFromNow = new Date(todayUTCStart);
        sevenDaysFromNow.setUTCDate(sevenDaysFromNow.getUTCDate() + 7);
        const liquidityWindow = entries
            .filter(e => {
                const mDate = new Date(e.maturityDate + 'T00:00:00Z');
                return mDate >= todayUTCStart && mDate <= sevenDaysFromNow;
            })
            .sort((a,b) => new Date(a.maturityDate).getTime() - new Date(b.maturityDate).getTime());

        return {
            totalInvestment, totalProfit, avgYield,
            investedToday: { entries: investedTodayEntries, total: totalInvestedToday, count: investedTodayEntries.length },
            maturingToday: { entries: maturingTodayEntries, total: totalMaturedToday, count: maturingTodayEntries.length },
            netFlow: totalInvestedToday - totalMaturedToday,
            compositionByCustomer, compositionByCurrency, upcomingMaturities,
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
        return <EmptyState message="No GIA entries to display. Add an entry to see the overview." height="50vh" />;
    }

    return (
        <div className="space-y-6">
            <DrillDownModal 
                isOpen={isDrillDownOpen}
                onClose={() => setIsDrillDownOpen(false)}
                entries={drillDownEntries.length > 0 ? drillDownEntries : overviewData.filteredEntries}
                title={drillDownTitle || `GIA - ${filter?.type}: ${filter?.value}`}
            />
            
            {filter.type && (
                <div className="p-3 bg-blue-600 text-white rounded-lg flex items-center justify-between shadow-md">
                    <div className="flex items-center gap-4">
                        <span className="text-sm font-bold">ACTIVE FILTER: {filter.type.toUpperCase()} = {filter.value}</span>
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

            {/* Section 1: Top Level Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <KpiCard title="Total GIA Portfolio" value={formatCurrency(overviewData.totalInvestment)} icon={<BanknotesIcon />} color="blue" />
                    <KpiCard title="Exp. GIA Profit" value={formatCurrency(overviewData.totalProfit)} icon={<ArrowTrendingUpIcon />} color="green" />
                    <KpiCard title="Avg. Portfolio Yield" value={`${overviewData.avgYield.toFixed(2)}%`} icon={<PresentationChartLineIcon />} color="amber" />
                </div>
                <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <KpiCard 
                        title="Opened Today" 
                        value={formatCurrency(overviewData.investedToday.total)} 
                        subValue={`${overviewData.investedToday.count} Accounts`}
                        icon={<PlusIcon className="h-6 w-6" />} 
                        color="indigo"
                        onClick={() => handleQuickDrillDown("New Accounts Today", overviewData.investedToday.entries)}
                    />
                    <KpiCard 
                        title="Maturing Today" 
                        value={formatCurrency(overviewData.maturingToday.total)} 
                        subValue={`${overviewData.maturingToday.count} Settlements`}
                        icon={<CalendarIcon className="h-6 w-6" />} 
                        color="rose" 
                        onClick={() => handleQuickDrillDown("Maturities Today", overviewData.maturingToday.entries)}
                    />
                    <KpiCard 
                        title="Net Daily Flow" 
                        value={formatCurrency(overviewData.netFlow)} 
                        subValue={overviewData.netFlow >= 0 ? "Expansion" : "Contraction"}
                        icon={<ArrowPathIcon className="h-6 w-6" />} 
                        color="emerald" 
                    />
                </div>
            </div>

            {/* Section 2: Operations Center (Liquidity and Actions) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <ChartCard title="GIA 7-Day Liquidity Forecast" className="lg:col-span-2">
                    {overviewData.liquidityWindow.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="min-w-full text-sm text-left">
                                <thead className="text-gray-400 border-b border-gray-50">
                                    <tr>
                                        {['Maturity Date', 'Account No.', 'Customer', 'Amount'].map(h => (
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
                             <p className="text-sm italic">No significant maturities in the next 7 days.</p>
                        </div>
                    )}
                </ChartCard>

                <div className="space-y-6">
                    <ChartCard title="Operational Shortcuts">
                        <div className="space-y-3">
                            <button 
                                onClick={() => handleQuickDrillDown("Invested Today", overviewData.investedToday.entries)}
                                className="w-full p-4 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-between group hover:bg-indigo-100 transition-all"
                            >
                                <div className="text-left">
                                    <h4 className="text-sm font-bold text-indigo-900 uppercase tracking-tight">Today's Placements</h4>
                                    <p className="text-xs text-indigo-700 mt-0.5">{overviewData.investedToday.count} pending verification</p>
                                </div>
                                <ArrowRightIcon className="h-5 w-5 text-indigo-400 group-hover:translate-x-1 transition-transform"/>
                            </button>
                            <button 
                                onClick={() => handleQuickDrillDown("Maturing Today", overviewData.maturingToday.entries)}
                                className="w-full p-4 bg-rose-50 border border-rose-100 rounded-xl flex items-center justify-between group hover:bg-rose-100 transition-all"
                            >
                                <div className="text-left">
                                    <h4 className="text-sm font-bold text-rose-900 uppercase tracking-tight">Pending Settlements</h4>
                                    <p className="text-xs text-rose-700 mt-0.5">{overviewData.maturingToday.count} due for liquidation</p>
                                </div>
                                <ArrowRightIcon className="h-5 w-5 text-rose-400 group-hover:translate-x-1 transition-transform"/>
                            </button>
                            <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl flex items-center justify-between">
                                <div className="text-left">
                                    <h4 className="text-sm font-bold text-amber-900 uppercase tracking-tight">Portfolio Health</h4>
                                    <p className="text-xs text-amber-700 mt-0.5">Yield: {overviewData.avgYield.toFixed(2)}% | {overviewData.filteredEntries.length} items</p>
                                </div>
                                <PresentationChartLineIcon className="h-5 w-5 text-amber-400"/>
                            </div>
                        </div>
                    </ChartCard>
                </div>
            </div>

            {/* Section 3: Strategic Analytics (Charts) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <ChartCard title="Risk: Customer Breakdown">
                    {overviewData.compositionByCustomer.length > 0 ? (
                        <ResponsiveContainer width="100%" height={260}>
                            <PieChart>
                                <Pie data={overviewData.compositionByCustomer} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} onClick={(e) => setFilter({type: 'customer', value: e.name})} cursor="pointer">
                                    {overviewData.compositionByCustomer.map((entry, index) => <Cell key={`cell-${index}`} fill={PALETTE[index % PALETTE.length]} className="hover:opacity-80 transition-opacity" />)}
                                </Pie>
                                <Tooltip content={<CustomTooltip />} />
                                <Legend iconSize={8} wrapperStyle={{fontSize: '10px', paddingTop: '10px'}} />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (<EmptyState height="260px" />)}
                </ChartCard>

                <ChartCard title="Exposure: Currency">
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

export default GiaOverview;
