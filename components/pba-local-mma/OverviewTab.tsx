import React, { useMemo } from 'react';
import { AccountingEntry } from '../../types';
// FIX: Changed icon import from CheckCircleIconOutline to CheckCircleIconSolid.
import { BanknotesIconOutline as BanknotesIcon, ClockIconOutline as ClockIcon, CheckCircleIconSolid as CheckCircleIcon } from '../icons';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// @fix: Typed icon prop as React.ReactElement<{ className?: string }> to resolve cloneElement error on line 13.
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
const formatCurrency = (value: number) => `MVR ${value.toLocaleString()}`;

const OverviewTab: React.FC<{ entries: AccountingEntry[] }> = ({ entries }) => {
    const data = useMemo(() => {
        const totalPaidYTD = entries.filter(e => e.status === 'Paid').reduce((sum, e) => sum + e.amount, 0);
        const pendingApproval = entries.filter(e => e.status === 'Pending Approval').length;
        const readyForSettlement = entries.filter(e => e.status === 'Approved').length;
        
        const paymentsByPurpose = entries.reduce((acc, entry) => {
            const purpose = entry.paymentFor || 'Other';
            acc[purpose] = (acc[purpose] || 0) + entry.amount;
            return acc;
        }, {} as Record<string, number>);

        const paymentsByPurposeData = Object.entries(paymentsByPurpose).map(([name, value]) => ({ name, value }));

        const monthlyVolume = entries.filter(e => e.status === 'Paid' && e.settlementDate).reduce((acc, entry) => {
            const month = new Date(entry.settlementDate!).toLocaleString('default', { month: 'short', year: '2-digit' });
            acc[month] = (acc[month] || 0) + entry.amount;
            return acc;
        }, {} as Record<string, number>);

        const monthlyVolumeData = Object.entries(monthlyVolume).map(([name, value]) => ({ name, value }));

        return { totalPaidYTD, pendingApproval, readyForSettlement, paymentsByPurposeData, monthlyVolumeData };
    }, [entries]);

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <KpiCard title="Total Payments (YTD)" value={formatCurrency(data.totalPaidYTD)} icon={<BanknotesIcon />} color="blue" />
                <KpiCard title="Pending Approval" value={String(data.pendingApproval)} icon={<ClockIcon />} color="amber" />
                <KpiCard title="Ready for Settlement" value={String(data.readyForSettlement)} icon={<CheckCircleIcon />} color="green" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-2">
                    <ChartCard title="Payments by Purpose">
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie data={data.paymentsByPurposeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} fill="#8884d8">
                                    {data.paymentsByPurposeData.map((entry, index) => <Cell key={`cell-${index}`} fill={PALETTE[index % PALETTE.length]} />)}
                                </Pie>
                                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </ChartCard>
                </div>
                 <div className="lg:col-span-3">
                    <ChartCard title="Monthly Payment Volume">
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={data.monthlyVolumeData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis tickFormatter={(val) => `MVR ${val/1000}k`} />
                                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                                <Bar dataKey="value" fill="#3b82f6" />
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartCard>
                </div>
            </div>
        </div>
    );
};

export default OverviewTab;