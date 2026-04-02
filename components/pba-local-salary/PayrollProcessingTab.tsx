import React, { useState } from 'react';
import { useAppStore } from '../../state/store';
import { AccountingEntry } from '../../types';

const PayrollProcessingTab: React.FC = () => {
    const { employees, themes, setEntriesForTheme } = useAppStore();
    const salaryTheme = themes.find(t => t.id === 'pba-local-salary');
    const [selectedMonth, setSelectedMonth] = useState(`${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`);

    const generatePayroll = () => {
        if (!window.confirm(`This will generate a new payroll for ${selectedMonth}. Existing draft entries for this month will be overwritten. Continue?`)) return;

        const newPayslips = employees.map(emp => {
            const totalAllowances = emp.allowances.reduce((sum, a) => sum + a.amount, 0);
            const totalDeductions = emp.deductions.reduce((sum, d) => sum + d.amount, 0);
            const grossSalary = emp.basicSalary + totalAllowances;
            const netSalary = grossSalary - totalDeductions;

            const payslip: AccountingEntry = {
                id: `PAYSLIP-${selectedMonth}-${emp.employeeId}`,
                ref: `PAYSLIP-${selectedMonth}-${emp.employeeId}`,
                itemNumber: emp.employeeId,
                employeeId: emp.employeeId,
                counterParty: emp.name,
                valueDate: new Date().toISOString().split('T')[0],
                maturityDate: '',
                payrollMonth: selectedMonth,
                amount: netSalary,
                currency: 'MVR',
                status: 'Draft',
                payrollDetails: {
                    basicSalary: emp.basicSalary,
                    allowances: emp.allowances,
                    deductions: emp.deductions,
                    grossSalary,
                    totalDeductions,
                    netSalary,
                },
                tenor: '', intRate: 0, interestAmount: 0, ownership: ''
            };
            return payslip;
        });

        const otherMonthEntries = salaryTheme?.entries.filter(e => e.payrollMonth !== selectedMonth) || [];
        setEntriesForTheme('pba-local-salary', [...otherMonthEntries, ...newPayslips]);
        alert(`Payroll generated for ${employees.length} employees for ${selectedMonth}.`);
    };
    
    const approveBatch = () => {
        if (!window.confirm('Are you sure you want to approve this batch? This will lock the entries for payment.')) return;
        
        const updatedEntries = salaryTheme?.entries.map(e => 
            (e.payrollMonth === selectedMonth && e.status === 'Draft') ? { ...e, status: 'Approved' } : e
        ) || [];
        
        setEntriesForTheme('pba-local-salary', updatedEntries);
        alert('Payroll batch approved.');
    };

    const currentMonthEntries = salaryTheme?.entries.filter(e => e.payrollMonth === selectedMonth) || [];
    const isBatchApproved = currentMonthEntries.length > 0 && currentMonthEntries.every(e => e.status !== 'Draft');

    return (
        <div>
            <div className="p-4 border rounded-lg bg-gray-50 flex items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-2">
                    <label htmlFor="payroll-month" className="font-medium">Select Payroll Month:</label>
                    <input type="month" id="payroll-month" value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)} className="border-gray-300 rounded-md shadow-sm" />
                </div>
                <div className="flex items-center gap-4">
                     <button onClick={generatePayroll} disabled={isBatchApproved} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400">
                        Generate Payroll
                    </button>
                    <button onClick={approveBatch} disabled={currentMonthEntries.length === 0 || isBatchApproved} className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400">
                        Approve Batch
                    </button>
                </div>
            </div>

            <div className="overflow-x-auto border rounded-lg">
                <table className="min-w-full bg-white text-sm">
                    <thead className="bg-gray-50">
                        <tr>
                            {['ID', 'Name', 'Gross Salary', 'Total Deductions', 'Net Salary', 'Status'].map(h => (
                                <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {currentMonthEntries.length > 0 ? currentMonthEntries.map(p => (
                            <tr key={p.id}>
                                <td className="px-6 py-4">{p.employeeId}</td>
                                <td className="px-6 py-4 font-medium">{p.counterParty}</td>
                                <td className="px-6 py-4 text-right">{p.payrollDetails?.grossSalary.toLocaleString()}</td>
                                <td className="px-6 py-4 text-right">{p.payrollDetails?.totalDeductions.toLocaleString()}</td>
                                <td className="px-6 py-4 text-right font-bold">{p.payrollDetails?.netSalary.toLocaleString()}</td>
                                <td className="px-6 py-4">{p.status}</td>
                            </tr>
                        )) : (
                            <tr><td colSpan={6} className="text-center py-10 text-gray-500">No payroll generated for {selectedMonth}.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default PayrollProcessingTab;