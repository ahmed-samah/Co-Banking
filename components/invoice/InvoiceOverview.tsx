import React, { useState, useMemo } from 'react';
import { Invoice, Account, InvoiceStatus } from '../../types';
import { BanknotesIconSolid as BanknotesIcon, ClockIconSolid as ClockIcon, ExclamationTriangleIconSolid as ExclamationTriangleIcon } from '../icons';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface InvoiceOverviewProps {
    invoices: Invoice[];
    accounts: Account[];
}

// FIX: Changed icon type to React.ReactElement to allow cloning with props.
// @fix: Explicitly type icon prop to accept className to resolve cloneElement type error.
const KpiCard: React.FC<{ title: string; value: string; subValue: string; icon: React.ReactElement<{ className?: string }>; color: string }> = ({ title, value, subValue, icon, color }) => (
    <div className="bg-white p-4 rounded-lg shadow-sm flex items-start gap-4">
        <div className={`p-3 rounded-full bg-${color}-100`}>
            {React.cloneElement(icon, { className: `h-6 w-6 text-${color}-600`})}
        </div>
        <div>
            <p className="text-sm text-gray-500">{title}</p>
            <p className="text-2xl font-bold text-gray-800">{value}</p>
            <p className="text-sm text-gray-600">{subValue}</p>
        </div>
    </div>
);

const ChartCard: React.FC<{ title: string; children: React.ReactNode; controls?: React.ReactNode }> = ({ title, children, controls }) => (
    <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-between items-start mb-4">
            <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
            {controls}
        </div>
        {children}
    </div>
);


const InvoiceOverview: React.FC<InvoiceOverviewProps> = ({ invoices, accounts }) => {
    const [incomeTimeFilter, setIncomeTimeFilter] = useState('Last 6 Months');
    const [chartCurrency, setChartCurrency] = useState<'USD' | 'MVR'>('USD');

    const formatByCurrency = (value: number, currency: 'USD' | 'MVR') => {
        const symbol = currency === 'USD' ? '$' : 'MVR ';
        return `${symbol}${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    const {
        totalOutstanding,
        overdueAmount,
        settledThisMonth,
        statusData,
        monthlyIncomeData,
        overdueInvoices,
        incomeByAccountData,
    } = useMemo(() => {
        const today = new Date();
        const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        today.setHours(0,0,0,0);
        
        // --- KPI Calculations (unfiltered) ---
        let totalOutstanding = { USD: 0, MVR: 0 };
        let overdueAmount = { USD: 0, MVR: 0 };
        let settledThisMonth = { USD: 0, MVR: 0 };
        const allOverdueInvoices: Invoice[] = [];

        invoices.forEach(inv => {
            const currency = inv.currency || 'USD';
            const issuedDate = new Date(inv.issuedDate);
            const dueDate = new Date(inv.dueDate);

            if (inv.status === 'PENDING PAYMENT') {
                totalOutstanding[currency] += inv.amount;
                if (dueDate < today) {
                    overdueAmount[currency] += inv.amount;
                    allOverdueInvoices.push(inv);
                }
            }
            if (inv.status === 'SETTLED' && issuedDate >= firstDayOfMonth) {
                settledThisMonth[currency] += inv.amount;
            }
        });
        
        // --- Chart Data Calculations (filtered by chartCurrency) ---
        const chartInvoices = invoices.filter(inv => inv.currency === chartCurrency);

        const statusCounts: Record<InvoiceStatus, { value: number, amount: number }> = {
            'PENDING PAYMENT': { value: 0, amount: 0 },
            'SETTLED': { value: 0, amount: 0 },
            'CANCELLED': { value: 0, amount: 0 },
            'SUBMITTED': { value: 0, amount: 0 },
            'APPROVED': { value: 0, amount: 0 },
        };
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(today.getMonth() - 6);
        const monthlyIncome: Record<string, number> = {};

        chartInvoices.forEach(inv => {
            const issuedDate = new Date(inv.issuedDate);
            if(statusCounts[inv.status]) {
                statusCounts[inv.status].value += 1;
                statusCounts[inv.status].amount += inv.amount;
            }

            if (inv.status === 'SETTLED' && issuedDate >= sixMonthsAgo) {
                const monthKey = issuedDate.toLocaleString('default', { month: 'short', year: '2-digit' });
                monthlyIncome[monthKey] = (monthlyIncome[monthKey] || 0) + inv.amount;
            }
        });

        const statusData = (Object.keys(statusCounts) as InvoiceStatus[]).map((name) => ({ name, value: statusCounts[name].amount })).filter(d => d.value > 0);
        
        const monthOrder = Array.from({ length: 6 }, (_, i) => {
            const d = new Date();
            d.setMonth(today.getMonth() - i);
            return d.toLocaleString('default', { month: 'short', year: '2-digit' });
        }).reverse();

        const monthlyIncomeData = monthOrder.map(monthKey => ({
            name: monthKey,
            income: monthlyIncome[monthKey] || 0,
        }));
        
        let timeFilterStartDate: Date;
        switch (incomeTimeFilter) {
            case 'This Month': timeFilterStartDate = new Date(today.getFullYear(), today.getMonth(), 1); break;
            case 'Last 6 Months': timeFilterStartDate = new Date(); timeFilterStartDate.setMonth(today.getMonth() - 6); break;
            default: timeFilterStartDate = new Date(0); break;
        }

        const accountMap = new Map(accounts.map(acc => [acc.id, acc.accountName]));
        const incomeByAccount: Record<string, number> = {};
        chartInvoices
            .filter(inv => inv.status === 'SETTLED' && new Date(inv.issuedDate) >= timeFilterStartDate)
            .forEach(inv => {
                const accountNameLookup = inv.accountId !== undefined ? accountMap.get(inv.accountId) : undefined;
                const accountName: string = String(accountNameLookup || 'Uncategorized');
                incomeByAccount[accountName] = (incomeByAccount[accountName] || 0) + inv.amount;
            });
            
        const incomeByAccountData = Object.entries(incomeByAccount)
            .map(([name, value]) => ({ name, value }))
            .sort((a,b) => b.value - a.value);

        return {
            totalOutstanding,
            overdueAmount,
            settledThisMonth,
            statusData,
            monthlyIncomeData,
            overdueInvoices: allOverdueInvoices.sort((a,b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()),
            incomeByAccountData,
        };
    }, [invoices, accounts, chartCurrency, incomeTimeFilter]);
    
    const STATUS_COLORS = {'PENDING PAYMENT': '#f59e0b', 'SETTLED': '#16a34a', 'CANCELLED': '#dc2626', 'APPROVED': '#3b82f6', 'SUBMITTED': '#8b5cf6'};

    const ChartControls = (
        <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-500">Currency:</span>
            <div className="flex items-center bg-gray-100 p-1 rounded-lg">
                <button onClick={() => setChartCurrency('USD')} className={`px-3 py-1 text-sm rounded-md ${chartCurrency === 'USD' ? 'bg-white shadow' : ''}`}>USD</button>
                <button onClick={() => setChartCurrency('MVR')} className={`px-3 py-1 text-sm rounded-md ${chartCurrency === 'MVR' ? 'bg-white shadow' : ''}`}>MVR</button>
            </div>
        </div>
    );
    
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <KpiCard title="Total Outstanding" value={formatByCurrency(totalOutstanding.USD, 'USD')} subValue={formatByCurrency(totalOutstanding.MVR, 'MVR')} icon={<BanknotesIcon />} color="blue" />
                <KpiCard title="Total Overdue" value={formatByCurrency(overdueAmount.USD, 'USD')} subValue={formatByCurrency(overdueAmount.MVR, 'MVR')} icon={<ExclamationTriangleIcon />} color="red" />
                {/* @fix: Corrected typo in function name from formatBycurrency to formatByCurrency. */}
                <KpiCard title="Settled This Month" value={formatByCurrency(settledThisMonth.USD, 'USD')} subValue={formatByCurrency(settledThisMonth.MVR, 'MVR')} icon={<ClockIcon />} color="green" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-2">
                    <ChartCard title="Invoice Status" controls={ChartControls}>
                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} fill="#8884d8">
                                    {statusData.map((entry, index) => <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.name as keyof typeof STATUS_COLORS]} />)}
                                </Pie>
                                <Tooltip formatter={(value: number) => formatByCurrency(value, chartCurrency)} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </ChartCard>
                </div>
                <div className="lg:col-span-3">
                    <ChartCard title="Monthly Settled Income" controls={ChartControls}>
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={monthlyIncomeData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" fontSize={12} />
                                <YAxis tickFormatter={(value: number) => value > 1000 ? `${value/1000}k` : `${value}`} fontSize={12} />
                                <Tooltip formatter={(value: number) => formatByCurrency(value, chartCurrency)} />
                                <Bar dataKey="income" fill="#3b82f6" />
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartCard>
                </div>
            </div>
            
            {overdueInvoices.length > 0 && (
                <ChartCard title="Overdue Invoices">
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    {['Invoice #', 'Customer', 'Due Date', 'Days Overdue', 'Amount'].map(h => <th key={h} className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{h}</th>)}
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {overdueInvoices.slice(0, 5).map(inv => {
                                    const daysOverdue = Math.floor((new Date().getTime() - new Date(inv.dueDate).getTime()) / (1000 * 3600 * 24));
                                    return (
                                        <tr key={inv.id}>
                                            <td className="px-4 py-2 font-medium">{inv.invoiceNumber}</td>
                                            <td className="px-4 py-2">{inv.customerName}</td>
                                            <td className="px-4 py-2">{inv.dueDate}</td>
                                            <td className="px-4 py-2"><span className="font-semibold text-red-600">{daysOverdue}</span></td>
                                            <td className="px-4 py-2 text-right">{formatByCurrency(inv.amount, inv.currency)}</td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                </ChartCard>
            )}

            <ChartCard title={`Income by Account (${incomeTimeFilter})`} controls={
                 <select value={incomeTimeFilter} onChange={e => setIncomeTimeFilter(e.target.value)} className="text-sm border-gray-300 rounded-md shadow-sm">
                    <option>This Month</option>
                    <option>Last 6 Months</option>
                    <option>All Time</option>
                 </select>
            }>
                 <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={incomeByAccountData} layout="vertical" margin={{ left: 100 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" tickFormatter={(value: number) => value > 1000 ? `${value/1000}k` : `${value}`} />
                        <YAxis dataKey="name" type="category" width={150} fontSize={12} />
                        <Tooltip formatter={(value: number) => formatByCurrency(value, chartCurrency)} />
                        <Bar dataKey="value" fill="#10b981" />
                    </BarChart>
                </ResponsiveContainer>
            </ChartCard>
        </div>
    );
};

export default InvoiceOverview;