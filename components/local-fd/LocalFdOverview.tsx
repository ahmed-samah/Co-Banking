import React, { useMemo, useState } from 'react';
import { AccountingEntry } from '../../types';
import { BanknotesIconOutline as BanknotesIcon, ArrowTrendingUpIconOutline as ArrowTrendingUpIcon, PresentationChartLineIconOutline as PresentationChartLineIcon, EyeIconOutline as EyeIcon, XCircleIconOutline as XCircleIcon } from '../icons';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import EmptyState from '../shared/EmptyState';
import DrillDownModal from '../shared/DrillDownModal';

const KpiCard: React.FC<{ title: string; value: string; icon: React.ReactElement<{ className?: string }>; color: 'blue' | 'green' | 'amber' }> = ({ title, value, icon, color }) => {
    const colorMap = {
        blue: { bg: 'bg-blue-100', text: 'text-blue-600' },
        green: { bg: 'bg-green-100', text: 'text-green-600' },
        amber: { bg: 'bg-amber-100', text: 'text-amber-600' },
    };
    const currentColors = colorMap[color];

    return (
        <div className="bg-white p-6 rounded-lg shadow-md flex items-start gap-4 transition-all hover:shadow-xl hover:-translate-y-1 duration-300">
            <div className={`p-3 rounded-full ${currentColors.bg}`}>
                {React.cloneElement(icon, { className: `h-8 w-8 ${currentColors.text}` })}
            </div>
            <div>
                <p className="text-sm font-medium text-gray-500">{title}</p>
                <p className="text-3xl font-bold text-gray-800">{value}</p>
            </div>
        </div>
    );
};

const ChartCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">{title}</h3>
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
            <div className="p-2 bg-white/90 backdrop-blur-sm border border-gray-200 rounded-lg shadow-xl text-sm">
                <p className="font-bold text-gray-800">{label}</p>
                <p style={{ color: payload[0].fill }}>{`Amount: ${formatCurrency(payload[0].value)}`}</p>
            </div>
        );
    }
    return null;
};


const LocalFdOverview: React.FC<{ entries: AccountingEntry[] }> = ({ entries }) => {
    const [filter, setFilter] = useState<{ type: string | null, value: string | null }>({ type: null, value: null });
    const [isDrillDownOpen, setIsDrillDownOpen] = useState(false);

    const overviewData = useMemo(() => {
        const today = new Date();
        const todayUTCStart = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));

        let baseEntries = entries.filter(e => {
            if (!e.maturityDate) return false;
            return new Date(e.maturityDate + 'T00:00:00Z') >= todayUTCStart;
        });

        if (filter.type && filter.value) {
            if (filter.type === 'counterparty') {
                baseEntries = baseEntries.filter(e => e.counterParty === filter.value);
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
        const totalInterest = baseEntries.reduce((sum, e) => sum + e.interestAmount, 0);

        const weightedInterestSum = baseEntries.reduce((sum, e) => sum + (e.amount * e.intRate), 0);
        const avgRate = totalInvestment > 0 ? (weightedInterestSum / totalInvestment) : 0;
        
        const allActiveEntries = entries.filter(e => new Date(e.maturityDate + 'T00:00:00Z') >= todayUTCStart);
        const counterpartyData = allActiveEntries.reduce((acc, entry) => {
            acc[entry.counterParty] = (acc[entry.counterParty] || 0) + entry.amount;
            return acc;
        }, {} as Record<string, number>);
        // @fix: Explicitly cast sorting values to Number to prevent type errors in arithmetic operations.
        const compositionByCounterparty = Object.entries(counterpartyData).map(([name, value]) => ({ name, value })).sort((a,b) => Number(b.value) - Number(a.value));

        const maturityMap: { [key: string]: number } = {};
        allActiveEntries.forEach(entry => {
            if (entry.maturityDate) {
                const maturityDate = new Date(entry.maturityDate + 'T00:00:00Z');
                const monthKey = `${maturityDate.getUTCFullYear()}-${String(maturityDate.getUTCMonth() + 1).padStart(2, '0')}`;
                maturityMap[monthKey] = (maturityMap[monthKey] || 0) + entry.amount;
            }
        });
        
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
        
        const upcomingMaturities = monthAxis.map(monthInfo => ({
            name: monthInfo.name,
            amount: maturityMap[monthInfo.key] || 0,
        }));
        
        const oneMonthFromNow = new Date(todayUTCStart);
        oneMonthFromNow.setUTCDate(oneMonthFromNow.getUTCDate() + 30);
        const maturingSoon = baseEntries
            .filter(e => new Date(e.maturityDate + 'T00:00:00Z') <= oneMonthFromNow)
            .sort((a, b) => new Date(a.maturityDate).getTime() - new Date(b.maturityDate).getTime());

        return {
            totalInvestment, totalInterest, avgRate,
            compositionByCounterparty, upcomingMaturities,
            maturingSoon,
            filteredEntries: baseEntries
        };
    }, [entries, filter]);

    if (entries.length === 0) {
        return <EmptyState message="No Local FD entries to display. Add an entry to see the overview." height="50vh" />;
    }

    return (
        <div className="space-y-8">
            <DrillDownModal 
                isOpen={isDrillDownOpen}
                onClose={() => setIsDrillDownOpen(false)}
                entries={overviewData.filteredEntries}
                title={`Local FD - ${filter?.type}: ${filter?.value}`}
            />
            {filter.type && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm text-blue-800">Filtering by {filter.type}:</span>
                        <span className="px-3 py-1 bg-blue-600 text-white text-sm font-medium rounded-full">{filter.value}</span>
                        <button onClick={() => setIsDrillDownOpen(true)} className="flex items-center text-sm font-medium text-blue-700 hover:text-blue-900 ml-2"><EyeIcon className="h-5 w-5 mr-1"/>View Data</button>
                    </div>
                    <button onClick={() => setFilter({ type: null, value: null })} className="flex items-center text-sm font-medium text-red-600 hover:text-red-800"><XCircleIcon className="h-5 w-5 mr-1"/>Clear Filter</button>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <KpiCard title="Total Active Investment" value={formatCurrency(overviewData.totalInvestment)} icon={<BanknotesIcon />} color="blue" />
                <KpiCard title="Total Expected Interest" value={formatCurrency(overviewData.totalInterest)} icon={<ArrowTrendingUpIcon />} color="green" />
                <KpiCard title="Avg. Portfolio Rate" value={`${overviewData.avgRate.toFixed(2)}%`} icon={<PresentationChartLineIcon />} color="amber" />
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                <div className="lg:col-span-2">
                    <ChartCard title="Composition by Counterparty">
                         {overviewData.compositionByCounterparty.length > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie data={overviewData.compositionByCounterparty} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={2} onClick={(e) => setFilter({type: 'counterparty', value: e.name})} cursor="pointer">
                                        {overviewData.compositionByCounterparty.map((entry, index) => <Cell key={`cell-${index}`} fill={PALETTE[index % PALETTE.length]} className="transition-opacity hover:opacity-80" />)}
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend iconSize={10} />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (<EmptyState height="300px" />)}
                    </ChartCard>
                </div>
                <div className="lg:col-span-3">
                    <ChartCard title="Upcoming Maturities (Next 12 Months)">
                        {overviewData.upcomingMaturities.length > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={overviewData.upcomingMaturities} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                                    <YAxis tickFormatter={(val) => formatCurrency(val, '')} tick={{ fontSize: 12 }} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Bar dataKey="amount" name="Maturing Amount" onClick={(data) => setFilter({type: 'maturityMonth', value: data.name})} cursor="pointer">
                                        {overviewData.upcomingMaturities.map((entry, index) => <Cell key={`cell-${index}`} fill={PALETTE[1]} />)}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (<EmptyState height="300px" />)}
                    </ChartCard>
                </div>
            </div>

            <ChartCard title="Maturing within 30 Days">
                {overviewData.maturingSoon.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    {['Ref', 'Counterparty', 'Maturity Date', 'Amount'].map(h => (
                                        <th key={h} className={`px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider ${h === 'Amount' ? 'text-right' : ''}`}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {overviewData.maturingSoon.map(entry => (
                                    <tr key={entry.id}>
                                        <td className="px-4 py-2 font-medium text-gray-800">{entry.ref}</td>
                                        <td className="px-4 py-2 text-gray-600">{entry.counterParty}</td>
                                        <td className="px-4 py-2 text-red-600 font-medium">{entry.maturityDate}</td>
                                        <td className="px-4 py-2 text-right font-semibold text-gray-800">{formatCurrency(entry.amount)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p className="text-center text-gray-500 py-8">No FDs maturing in the next 30 days.</p>
                )}
            </ChartCard>
        </div>
    );
};

export default LocalFdOverview;