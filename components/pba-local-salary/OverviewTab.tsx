import React, { useMemo } from 'react';
import { AccountingEntry } from '../../types';
// FIX: Replaced non-existent UsersIconOutline with UserCircleIconSolid.
import { BanknotesIconOutline as BanknotesIcon, UserCircleIconSolid as UsersIcon, DocumentArrowDownIconOutline as DocumentArrowDownIcon } from '../icons';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import EmptyState from '../shared/EmptyState';

const KpiCard: React.FC<{ title: string; value: string; icon: React.ReactElement }> = ({ title, value, icon }) => (
    <div className="bg-white p-6 rounded-lg shadow-md flex items-start gap-4">
        <div className="p-3 rounded-full bg-blue-100">{icon}</div>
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

const formatCurrency = (value: number) => {
    if (Math.abs(value) >= 1e6) return `MVR ${(value / 1e6).toFixed(2)}M`;
    return `MVR ${value.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
};

const PALETTE = ['#3b82f6', '#10b981', '#f97316'];

const OverviewTab: React.FC<{ salaryEntries: AccountingEntry[] }> = ({ salaryEntries }) => {
    const latestPayrollMonth = useMemo(() => {
        if (salaryEntries.length === 0) return null;
        return salaryEntries.reduce((latest, entry) => (entry.payrollMonth || '') > (latest || '') ? entry.payrollMonth : latest, '');
    }, [salaryEntries]);

    const data = useMemo(() => {
        const latestMonthEntries = salaryEntries.filter(e => e.payrollMonth === latestPayrollMonth);
        const totalSalaryExpense = latestMonthEntries.reduce((sum, e) => sum + (e.payrollDetails?.grossSalary || 0), 0);
        const netAmountPayable = latestMonthEntries.reduce((sum, e) => sum + (e.payrollDetails?.netSalary || 0), 0);
        const employeesPaid = latestMonthEntries.length;

        const monthlyTrend = salaryEntries.filter(e => e.status === 'Paid').reduce((acc, entry) => {
            if (!entry.payrollMonth) return acc;
            const monthName = new Date(entry.payrollMonth + '-02').toLocaleString('default', { month: 'short', year: '2-digit' });
            acc[monthName] = (acc[monthName] || 0) + (entry.payrollDetails?.grossSalary || 0);
            return acc;
        }, {} as Record<string, number>);

        const salaryTrendData = Object.entries(monthlyTrend).map(([name, value]) => ({ name, 'Salary Expense': value })).slice(-12);

        const costComposition = latestMonthEntries.reduce((acc, entry) => {
            if (!entry.payrollDetails) return acc;
            acc.basic += entry.payrollDetails.basicSalary;
            acc.allowances += entry.payrollDetails.allowances.reduce((sum, a) => sum + a.amount, 0);
            // Assuming employer pension contribution is same as employee's for this mock
            acc.pension += entry.payrollDetails.deductions.find(d => d.name.toLowerCase() === 'pension')?.amount || 0;
            return acc;
        }, { basic: 0, allowances: 0, pension: 0 });

        const costCompositionData = [
            { name: 'Basic Salary', value: costComposition.basic },
            { name: 'Allowances', value: costComposition.allowances },
            { name: 'Pension (Employer)', value: costComposition.pension },
        ].filter(d => d.value > 0);

        return { totalSalaryExpense, netAmountPayable, employeesPaid, salaryTrendData, costCompositionData };
    }, [salaryEntries, latestPayrollMonth]);

    if (!latestPayrollMonth) {
        return <EmptyState message="No payroll has been processed yet. Go to the 'Payroll Processing' tab to generate a payroll." height="50vh" />;
    }

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <KpiCard title={`Total Salary Expense (${latestPayrollMonth})`} value={formatCurrency(data.totalSalaryExpense)} icon={<BanknotesIcon className="h-8 w-8 text-blue-600" />} />
                <KpiCard title={`Net Amount Payable (${latestPayrollMonth})`} value={formatCurrency(data.netAmountPayable)} icon={<DocumentArrowDownIcon className="h-8 w-8 text-green-600" />} />
                <KpiCard title={`Employees Paid (${latestPayrollMonth})`} value={String(data.employeesPaid)} icon={<UsersIcon className="h-8 w-8 text-indigo-600" />} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-3">
                    <ChartCard title="Salary Expense Trend (Last 12 Months)">
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={data.salaryTrendData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                                <YAxis tickFormatter={(val) => `${val/1000}k`} />
                                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                                <Bar dataKey="Salary Expense" fill="#3b82f6" />
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartCard>
                </div>
                <div className="lg:col-span-2">
                     <ChartCard title={`Cost Composition (${latestPayrollMonth})`}>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie data={data.costCompositionData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={2}>
                                    {data.costCompositionData.map((entry, index) => <Cell key={`cell-${index}`} fill={PALETTE[index % PALETTE.length]} />)}
                                </Pie>
                                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                                <Legend iconSize={10} />
                            </PieChart>
                        </ResponsiveContainer>
                    </ChartCard>
                </div>
            </div>
        </div>
    );
};

export default OverviewTab;