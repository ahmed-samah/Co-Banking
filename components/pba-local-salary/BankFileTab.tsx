import React, { useMemo } from 'react';
import { useAppStore } from '../../state/store';
import { DocumentArrowDownIconOutline as DocumentArrowDownIcon, CheckCircleIconSolid as CheckCircleIcon } from '../icons';
import { Employee } from '../../types';

const BankFileTab: React.FC = () => {
    const { themes, setEntriesForTheme } = useAppStore();
    const salaryTheme = themes.find(t => t.id === 'pba-local-salary');

    const approvedBatches = useMemo(() => {
        const batches: Record<string, any[]> = {};
        const entries = salaryTheme?.entries || [];
        entries.forEach(entry => {
            if (entry.status === 'Approved' && entry.payrollMonth) {
                if (!batches[entry.payrollMonth]) {
                    batches[entry.payrollMonth] = [];
                }
                batches[entry.payrollMonth].push(entry);
            }
        });
        return Object.entries(batches).map(([month, entries]) => ({
            month,
            count: entries.length,
            total: entries.reduce((sum, e) => sum + e.amount, 0),
            entries
        }));
    }, [salaryTheme]);

    const generateBankFile = (batch: any) => {
        const employeeData = useAppStore.getState().employees;
        const employeeMap = new Map<string, Employee>(employeeData.map(e => [e.employeeId, e]));

        const headers = ['Beneficiary_Account_Number', 'Beneficiary_Name', 'Amount', 'Remarks'];
        const csvRows = [
            headers.join(','),
            ...batch.entries.map((p: any) => {
                const emp = p.employeeId ? employeeMap.get(p.employeeId) : undefined;
                return [
                    emp?.accountNumber || '',
                    emp?.name || '',
                    p.amount,
                    `Salary for ${batch.month}`
                ].join(',');
            })
        ];
        const csvContent = "data:text/csv;charset=utf-8," + csvRows.join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', `bank_salary_file_${batch.month}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };
    
    const markAsPaid = (month: string) => {
        if (!window.confirm(`Are you sure you want to mark the ${month} payroll as paid? This will post journal entries.`)) return;

        const updatedEntries = salaryTheme?.entries.map(e => 
            (e.payrollMonth === month && e.status === 'Approved') ? { ...e, status: 'Paid' } : e
        ) || [];
        
        setEntriesForTheme('pba-local-salary', updatedEntries);
        alert('Payroll batch marked as paid.');
    };

    return (
        <div>
            <h3 className="text-xl font-semibold mb-4">Approved Payroll Batches</h3>
            {approvedBatches.length > 0 ? (
                <div className="space-y-4">
                    {approvedBatches.map(batch => (
                        <div key={batch.month} className="p-4 border rounded-lg bg-white flex items-center justify-between">
                            <div>
                                <p className="font-bold text-lg">{batch.month}</p>
                                <p className="text-sm text-gray-600">{batch.count} employees - Total: {batch.total.toLocaleString('en-MV', { style: 'currency', currency: 'MVR' })}</p>
                            </div>
                            <div className="flex items-center gap-4">
                                <button onClick={() => generateBankFile(batch)} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                                    <DocumentArrowDownIcon className="h-5 w-5 mr-2" />
                                    Generate Bank File
                                </button>
                                 <button onClick={() => markAsPaid(batch.month)} className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">
                                    <CheckCircleIcon className="h-5 w-5 mr-2" />
                                    Mark as Paid
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <p className="text-center py-10 text-gray-500">No payroll batches are currently awaiting payment.</p>
            )}
        </div>
    );
};

export default BankFileTab;