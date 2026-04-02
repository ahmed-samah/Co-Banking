import React, { useMemo } from 'react';
import { AccountingEntry, Supplier } from '../../types';
// FIX: Changed icon imports to use existing icons. Replaced semantically incorrect CheckCircleIcon with ExclamationTriangleIcon.
import { BanknotesIconOutline as BanknotesIcon, ClockIconOutline as ClockIcon, ExclamationTriangleIconSolid as ExclamationTriangleIcon, ArrowUpTrayIconOutline as PaperAirplaneIcon } from '../icons';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useAppStore } from '../../state/store';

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
const formatCurrency = (value: number) => `MVR ${value.toLocaleString()}`;

const OverviewTab: React.FC<{ entries: AccountingEntry[] }> = ({ entries }) => {
    const suppliers = useAppStore(state => state.suppliers);
    const supplierMap = useMemo(() => new Map(suppliers.map(s => [s.id, s])), [suppliers]);

    const data = useMemo(() => {
        const today = new Date();
        const totalPayables = entries.filter(e => e.status === 'Approved').reduce((sum, e) => sum + e.amount, 0);
        const pendingApproval = entries.filter(e => e.status === 'Pending Approval').length;
        const batched = entries.filter(e => e.status === 'Batched & Sent to MMA').length;
        const overdue = entries.filter(e => e.status !== 'Confirmed & Paid' && e.dueDate && new Date(e.dueDate) < today).reduce((sum, e) => sum + e.amount, 0);

        const topSuppliers = entries.filter(e => e.status === 'Confirmed & Paid').reduce((acc, entry) => {
            // @fix: Explicitly cast supplierMap.get result to Supplier to resolve unknown type error on line 42.
            const supplierName = (supplierMap.get(entry.supplierId || '') as Supplier)?.name || 'Unknown';
            acc[supplierName] = (acc[supplierName] || 0) + entry.amount;
            return acc;
        }, {} as Record<string, number>);
        
        // @fix: Explicitly cast values to Number to prevent type errors in arithmetic operations.
        const topSuppliersData = Object.entries(topSuppliers).map(([name, value]) => ({ name, value })).sort((a,b) => Number(b.value) - Number(a.value)).slice(0, 5);

        const paymentsByCategory = entries.filter(e => e.status === 'Confirmed & Paid').reduce((acc, entry) => {
            // @fix: Explicitly cast supplierMap.get result to Supplier to resolve unknown type error on line 51.
            const category = (supplierMap.get(entry.supplierId || '') as Supplier)?.category || 'Other';
            acc[category] = (acc[category] || 0) + entry.amount;
            return acc;
        }, {} as Record<string, number>);

        const paymentsByCategoryData = Object.entries(paymentsByCategory).map(([name, value]) => ({ name, value }));

        return { totalPayables, pendingApproval, batched, overdue, topSuppliersData, paymentsByCategoryData };
    }, [entries, supplierMap]);

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <KpiCard title="Total Payables (Outstanding)" value={formatCurrency(data.totalPayables)} icon={<BanknotesIcon />} color="blue" />
                <KpiCard title="Pending Internal Approval" value={String(data.pendingApproval)} icon={<ClockIcon />} color="amber" />
                <KpiCard title="Batched & Sent to MMA" value={String(data.batched)} icon={<PaperAirplaneIcon />} color="indigo" />
                <KpiCard title="Overdue Invoices" value={formatCurrency(data.overdue)} icon={<ExclamationTriangleIcon />} color="red" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-3">
                    <ChartCard title="Top 5 Suppliers by Volume (YTD)">
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={data.topSuppliersData} layout="vertical" margin={{ left: 50 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                <XAxis type="number" tickFormatter={(val) => `${val/1000}k`} />
                                <YAxis dataKey="name" type="category" width={120} />
                                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                                <Bar dataKey="value" fill="#3b82f6" />
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartCard>
                </div>
                <div className="lg:col-span-2">
                    <ChartCard title="Payments by Category">
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie data={data.paymentsByCategoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100}>
                                    {data.paymentsByCategoryData.map((entry, index) => <Cell key={`cell-${index}`} fill={PALETTE[index % PALETTE.length]} />)}
                                </Pie>
                                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </ChartCard>
                </div>
            </div>
        </div>
    );
};

export default OverviewTab;