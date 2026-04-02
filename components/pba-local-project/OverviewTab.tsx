import React, { useMemo } from 'react';
import { AccountingEntry, Project } from '../../types';
import { useAppStore } from '../../state/store';
// FIX: Changed icon import from ExclamationTriangleIconOutline to ExclamationTriangleIconSolid.
import { BanknotesIconOutline as BanknotesIcon, ChartPieIconOutline as ChartPieIcon, ExclamationTriangleIconSolid as ExclamationTriangleIcon } from '../icons';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// @fix: Typed icon prop as React.ReactElement<{ className?: string }> to resolve cloneElement error on line 14.
const KpiCard: React.FC<{ title: string; value: string; icon: React.ReactElement<{ className?: string }>; color: string }> = ({ title, value, icon, color }) => (
    <div className="bg-white p-6 rounded-lg shadow-md flex items-start gap-4">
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

const PALETTE = ['#3b82f6', '#10b981', '#f97316', '#8b5cf6', '#ec4899'];
const formatCurrency = (value: number, currency: string) => `${currency} ${value.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

const OverviewTab: React.FC<{ projectTransactions: AccountingEntry[] }> = ({ projectTransactions }) => {
    const projects = useAppStore(state => state.projects);

    const data = useMemo(() => {
        const activeProjects = projects.filter(p => p.status === 'Active');
        const projectMap = new Map(projects.map(p => [p.id, p]));

        const totalBudgetByCurrency = activeProjects.reduce((acc, proj) => {
            Object.entries(proj.budget).forEach(([currency, amount]) => {
                acc[currency] = (acc[currency] || 0) + amount;
            });
            return acc;
        }, {} as Record<string, number>);

        const totalDisbursedByCurrency = projectTransactions
            .filter(t => t.transactionType === 'Payment' && t.status === 'Paid')
            .reduce((acc, t) => {
                acc[t.currency] = (acc[t.currency] || 0) + t.amount;
                return acc;
            }, {} as Record<string, number>);

        const remainingBudgetByCurrency: Record<string, number> = {};
        Object.keys(totalBudgetByCurrency).forEach(currency => {
            remainingBudgetByCurrency[currency] = (totalBudgetByCurrency[currency] || 0) - (totalDisbursedByCurrency[currency] || 0);
        });

        const spendByProject = projectTransactions
            .filter(t => t.transactionType === 'Payment' && t.status === 'Paid')
            .reduce((acc, t) => {
                // FIX: Added explicit type casting to resolve 'unknown' type error.
                const projectName = (projectMap.get(t.projectId!) as Project)?.projectName || 'Unknown Project';
                acc[projectName] = (acc[projectName] || 0) + t.amount; // Simplified: assumes MVR for overview
                return acc;
            }, {} as Record<string, number>);
            
        // FIX: Explicitly cast values to Number to prevent type errors in arithmetic operations.
        const topProjectsBySpend = Object.entries(spendByProject).map(([name, value]) => ({ name, value })).sort((a,b) => Number(b.value) - Number(a.value)).slice(0, 5);

        const allocationByProject = activeProjects.map(p => ({
            name: p.projectName,
            value: p.budget.MVR || 0 // Simplified: assumes MVR for overview chart
        }));

        return { totalBudgetByCurrency, totalDisbursedByCurrency, remainingBudgetByCurrency, topProjectsBySpend, allocationByProject };
    }, [projects, projectTransactions]);

    const formatMultiCurrency = (record: Record<string, number>) => {
        return Object.entries(record).map(([curr, val]) => formatCurrency(val, curr)).join(' | ') || 'N/A';
    };

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <KpiCard title="Total Budget Allocated" value={formatMultiCurrency(data.totalBudgetByCurrency)} icon={<BanknotesIcon />} color="blue" />
                <KpiCard title="Total Funds Disbursed" value={formatMultiCurrency(data.totalDisbursedByCurrency)} icon={<ChartPieIcon />} color="green" />
                <KpiCard title="Total Remaining Budget" value={formatMultiCurrency(data.remainingBudgetByCurrency)} icon={<ExclamationTriangleIcon />} color="amber" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-3">
                    <ChartCard title="Top 5 Projects by Spend">
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={data.topProjectsBySpend} layout="vertical" margin={{ left: 100 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                <XAxis type="number" tickFormatter={(val) => `${val/1000}k`} />
                                <YAxis dataKey="name" type="category" width={150} tick={{ fontSize: 12 }}/>
                                <Tooltip formatter={(value: number) => formatCurrency(value, 'MVR')} />
                                <Bar dataKey="value" fill="#3b82f6" />
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartCard>
                </div>
                <div className="lg:col-span-2">
                    <ChartCard title="Portfolio Allocation by Project (MVR Budget)">
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie data={data.allocationByProject} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100}>
                                    {data.allocationByProject.map((entry, index) => <Cell key={`cell-${index}`} fill={PALETTE[index % PALETTE.length]} />)}
                                </Pie>
                                <Tooltip formatter={(value: number) => formatCurrency(value, 'MVR')} />
                                <Legend layout="vertical" align="right" verticalAlign="middle" iconSize={8} wrapperStyle={{fontSize: "12px"}}/>
                            </PieChart>
                        </ResponsiveContainer>
                    </ChartCard>
                </div>
            </div>
        </div>
    );
};

export default OverviewTab;