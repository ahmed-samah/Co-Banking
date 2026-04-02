import React, { useMemo } from 'react';
import { useAppStore } from '../../state/store';
import { BanknotesIconOutline as BanknotesIcon, ArrowTrendingUpIconOutline as ArrowTrendingUpIcon, FolderOpenIconOutline as FolderOpenIcon } from '../icons';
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
  if (typeof value !== 'number' || isNaN(value)) return `$0.00`;
  return `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="p-2 bg-white/90 backdrop-blur-sm border border-gray-200 rounded-lg shadow-xl text-sm">
                <p className="font-bold text-gray-800">{label}</p>
                {payload.map((p: any, index: number) => (
                    <p key={index} style={{ color: p.color || p.fill }}>
                        {`${p.name}: ${p.dataKey === 'pnl' ? formatCurrency(p.value) : p.value}`}
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

// @fix: Defined interface for overview data to resolve 'unknown' type errors during JSX rendering when accessing calculated properties.
interface OverviewData {
    totalRealizedPnl: number;
    openPositions: number;
    winRate: number;
    pnlByPairData: { name: string; pnl: number }[];
    tradeCountByPairData: { name: string; value: number }[];
    statusData: { name: string; value: number }[];
}

const FxTradeOverview: React.FC = () => {
    const entries = useAppStore(state => state.themes.find(t => t.id === 'fx-trade')?.entries) || [];

    const overviewData = useMemo<OverviewData>(() => {
        const closedTrades = entries.filter(e => e.status === 'CLOSED');
        const openTrades = entries.filter(e => e.status === 'OPEN');

        const totalRealizedPnl = closedTrades.reduce((sum, trade) => sum + (trade.realizedPnl || 0), 0);
        const profitableTrades = closedTrades.filter(t => (t.realizedPnl || 0) > 0).length;
        const winRate = closedTrades.length > 0 ? (profitableTrades / closedTrades.length) * 100 : 0;

        // @fix: Use type assertion on the initial value of reduce to avoid generic call site type arguments which was causing errors in some environments.
        const pnlByPair = closedTrades.reduce((acc, trade) => {
            const pair = trade.currencyPair || 'Unknown';
            acc[pair] = (acc[pair] || 0) + (trade.realizedPnl || 0);
            return acc;
        }, {} as Record<string, number>);

        // @fix: Explicitly type pnlByPairData and its sort operation to match OverviewData and avoid 'unknown' errors.
        const pnlByPairData = Object.entries(pnlByPair)
            .map(([name, pnl]): { name: string; pnl: number } => ({ name, pnl: Number(pnl) }))
            .sort((a, b) => b.pnl - a.pnl);

        // @fix: Use type assertion on the initial value of reduce to avoid generic call site type arguments.
        const tradeCountByPair = entries.reduce((acc, trade) => {
            const pair = trade.currencyPair || 'Unknown';
            acc[pair] = (acc[pair] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        // @fix: Explicitly type tradeCountByPairData and its sort operation to match OverviewData and avoid 'unknown' errors.
        const tradeCountByPairData = Object.entries(tradeCountByPair)
            .map(([name, value]): { name: string; value: number } => ({ name, value: Number(value) }))
            .sort((a, b) => b.value - a.value);

        const statusData = [
            { name: 'Open', value: openTrades.length },
            { name: 'Closed', value: closedTrades.length },
        ].filter(d => d.value > 0);

        return {
            totalRealizedPnl,
            openPositions: openTrades.length,
            winRate,
            pnlByPairData,
            tradeCountByPairData,
            statusData
        };
    }, [entries]);

    if (entries.length === 0) {
        return <EmptyState message="No FX Trade data available. Add a trade to see the overview." height="60vh" />;
    }

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* @fix: Explicitly use typed property from overviewData to resolve comparison errors. */}
                <KpiCard title="Total Realized P&L" value={formatCurrency(overviewData.totalRealizedPnl)} icon={<BanknotesIcon />} color={overviewData.totalRealizedPnl >= 0 ? 'green' : 'red'} />
                <KpiCard title="Open Positions" value={overviewData.openPositions.toString()} icon={<FolderOpenIcon />} color="blue" />
                <KpiCard title="Win Rate" value={`${overviewData.winRate.toFixed(1)}%`} icon={<ArrowTrendingUpIcon />} color="amber" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                <div className="lg:col-span-2">
                    <ChartCard title="Trade Status">
                        {overviewData.statusData.length > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie data={overviewData.statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} labelLine={false} label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}>
                                        <Cell fill={PALETTE[0]} />
                                        <Cell fill={PALETTE[6]} />
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (<EmptyState height="300px" />)}
                    </ChartCard>
                </div>
                <div className="lg:col-span-3">
                    <ChartCard title="Trade Volume by Currency Pair">
                         {overviewData.tradeCountByPairData.length > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie data={overviewData.tradeCountByPairData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={2}>
                                        {overviewData.tradeCountByPairData.map((entry, index) => <Cell key={`cell-${index}`} fill={PALETTE[index % PALETTE.length]} />)}
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend iconSize={10} />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (<EmptyState height="300px" />)}
                    </ChartCard>
                </div>
            </div>

            <ChartCard title="Realized P&L by Currency Pair">
                {overviewData.pnlByPairData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={overviewData.pnlByPairData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                            <YAxis tickFormatter={(val) => formatCurrency(val)} tick={{ fontSize: 12 }} />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend />
                            <Bar dataKey="pnl" name="P&L">
                                {overviewData.pnlByPairData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.pnl >= 0 ? PALETTE[1] : PALETTE[7]} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                ) : (<EmptyState height="300px" message="No closed trades with realized P&L yet." />)}
            </ChartCard>
        </div>
    );
};

export default FxTradeOverview;