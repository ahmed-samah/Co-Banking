import React, { useMemo } from 'react';
import { AccountingEntry } from '../../types';
import { BanknotesIconOutline as BanknotesIcon, ArrowTrendingUpIconOutline as ArrowTrendingUpIcon, PresentationChartLineIconOutline as PresentationChartLineIcon } from '../icons';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import EmptyState from '../shared/EmptyState';

const KpiCard: React.FC<{ title: string; value: string; icon: React.ReactElement<{ className?: string }>; color: string }> = ({ title, value, icon, color }) => (
    <div className="bg-white p-6 rounded-lg shadow-md flex items-start gap-4 transition-all hover:shadow-xl hover:-translate-y-1 duration-300">
        <div className={`p-3 rounded-full bg-${color}-100`}>
            {React.cloneElement(icon, { className: `h-8 w-8 text-${color}-600` })}
        </div>
        <div>
            <p className="text-sm font-medium text-gray-500">{title}</p>
            <p className="text-3xl font-bold text-gray-800">{value}</p>
        </div>
    </div>
);

const ChartCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">{title}</h3>
        {children}
    </div>
);

const PALETTE = ['#3b82f6', '#10b981', '#f97316', '#8b5cf6', '#ec4899', '#f59e0b', '#64748b', '#ef4444'];
const formatCurrency = (value: number) => {
    if (Math.abs(value) >= 1e6) return `MVR ${(value / 1e6).toFixed(2)}M`;
    return `MVR ${value.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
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

const OverviewTab: React.FC<{ entries: AccountingEntry[] }> = ({ entries }) => {

    const overviewData = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const activeEntries = entries.filter(e => e.status === 'Active');

        const totalOutstanding = activeEntries.reduce((sum, e) => sum + e.amount, 0);

        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(today.getDate() + 30);
        const maturingSoonAmount = entries.filter(e => {
            const matDate = new Date(e.maturityDate);
            return e.status === 'Active' && matDate >= today && matDate <= thirtyDaysFromNow;
        }).reduce((sum, e) => sum + e.amount, 0);

        const weightedYieldSum = activeEntries.reduce((sum, e) => sum + (e.amount * e.intRate), 0);
        const avgYield = totalOutstanding > 0 ? (weightedYieldSum / totalOutstanding) : 0;
        
        const investorData = activeEntries.reduce((acc, entry) => {
            acc[entry.counterParty] = (acc[entry.counterParty] || 0) + entry.amount;
            return acc;
        }, {} as Record<string, number>);
        
        // @fix: Explicitly cast sorting values to Number to prevent type errors in arithmetic operations.
        const compositionByInvestor = Object.entries(investorData).map(([name, value]) => ({ name, value })).sort((a,b) => Number(b.value) - Number(a.value));

        const maturityMap: { [key: string]: number } = {};
        activeEntries.forEach(entry => {
            const maturityDate = new Date(entry.maturityDate);
            const monthKey = `${maturityDate.getFullYear()}-${String(maturityDate.getMonth() + 1).padStart(2, '0')}`;
            maturityMap[monthKey] = (maturityMap[monthKey] || 0) + entry.amount;
        });
        
        const sortedMaturityKeys = Object.keys(maturityMap).sort().slice(0, 12);
        const maturityLadder = sortedMaturityKeys.map(key => {
            const [year, month] = key.split('-');
            const date = new Date(Number(year), Number(month) - 1, 1);
            const displayName = date.toLocaleString('default', { month: 'short', year: 'numeric' });
            return { name: displayName, amount: maturityMap[key] };
        });

        return { totalOutstanding, maturingSoonAmount, avgYield, compositionByInvestor, maturityLadder };
    }, [entries]);

    if (entries.length === 0) {
        return <EmptyState message="No PBA T-BILL entries to display. Add an allotment to see the overview." height="50vh" />;
    }

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <KpiCard title="Total Outstanding Debt" value={formatCurrency(overviewData.totalOutstanding)} icon={<BanknotesIcon />} color="blue" />
                <KpiCard title="Maturing Next 30 Days" value={formatCurrency(overviewData.maturingSoonAmount)} icon={<PresentationChartLineIcon />} color="amber" />
                <KpiCard title="Weighted Avg. Yield" value={`${overviewData.avgYield.toFixed(3)}%`} icon={<ArrowTrendingUpIcon />} color="green" />
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                <div className="lg:col-span-2">
                    <ChartCard title="Investor Composition">
                         {overviewData.compositionByInvestor.length > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie data={overviewData.compositionByInvestor} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={2}>
                                        {overviewData.compositionByInvestor.map((entry, index) => <Cell key={`cell-${index}`} fill={PALETTE[index % PALETTE.length]} />)}
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend iconSize={10} />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (<EmptyState height="300px" />)}
                    </ChartCard>
                </div>
                <div className="lg:col-span-3">
                    <ChartCard title="Maturity Ladder">
                        {overviewData.maturityLadder.length > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={overviewData.maturityLadder} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                                    <YAxis tickFormatter={(val) => formatCurrency(val).replace('MVR ', '')} tick={{ fontSize: 12 }} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Bar dataKey="amount" name="Maturing Amount">
                                        {overviewData.maturityLadder.map((entry, index) => <Cell key={`cell-${index}`} fill={PALETTE[1]} />)}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (<EmptyState height="300px" />)}
                    </ChartCard>
                </div>
            </div>
        </div>
    );
};

export default OverviewTab;
