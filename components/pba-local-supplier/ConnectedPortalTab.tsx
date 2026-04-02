import React, { useState, useMemo } from 'react';
import { AccountingEntry, Supplier } from '../../types';
import { useAppStore } from '../../state/store';
import { BanknotesIconOutline as BanknotesIcon, ClockIconOutline as ClockIcon, DocumentArrowDownIconOutline as DocumentArrowDownIcon } from '../icons';

// @fix: Typed icon prop as React.ReactElement<{ className?: string }> to resolve cloneElement error on line 11.
const KpiCard: React.FC<{ title: string; value: string; icon: React.ReactElement<{ className?: string }> }> = ({ title, value, icon }) => (
    <div className="bg-white p-6 rounded-lg shadow-md flex items-start gap-4">
        <div className="p-3 rounded-full bg-blue-100">
            {React.cloneElement(icon, { className: 'h-8 w-8 text-blue-600' })}
        </div>
        <div>
            <p className="text-sm font-medium text-gray-500">{title}</p>
            <p className="text-3xl font-bold text-gray-800">{value}</p>
        </div>
    </div>
);

const formatCurrency = (value: number) => `MVR ${value.toLocaleString()}`;

const ConnectedPortalTab: React.FC<{ entries: AccountingEntry[] }> = ({ entries }) => {
    const { suppliers } = useAppStore();
    const [selectedSupplierId, setSelectedSupplierId] = useState<string | null>(suppliers[0]?.id || null);

    const supplierData = useMemo(() => {
        if (!selectedSupplierId) return { totalPaid: 0, awaitingPayment: 0, invoices: [] };

        const supplierEntries = entries.filter(e => e.supplierId === selectedSupplierId);
        const totalPaid = supplierEntries.filter(e => e.status === 'Confirmed & Paid').reduce((sum, e) => sum + e.amount, 0);
        const awaitingPayment = supplierEntries.filter(e => e.status !== 'Confirmed & Paid' && e.status !== 'Draft' && e.status !== 'Rejected').length;
        
        return { totalPaid, awaitingPayment, invoices: supplierEntries };
    }, [selectedSupplierId, entries]);

    const handleDownloadStatement = () => {
        const paidEntries = supplierData.invoices.filter(e => e.status === 'Confirmed & Paid');
        if (paidEntries.length === 0) { alert('No paid transactions to export.'); return; }
        
        const headers = ['Settlement Date', 'Invoice #', 'Amount (MVR)', 'Batch ID'];
        const csvRows = [headers.join(','), ...paidEntries.map(e => [e.settlementDate, e.invoiceNumber, e.amount, e.batchId].join(','))];
        const csvContent = "data:text/csv;charset=utf-8," + csvRows.join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', `payment_statement_${selectedSupplierId}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };
    
    const getStatusClass = (status?: string) => {
        switch (status) {
            case 'Confirmed & Paid': return 'bg-green-100 text-green-800';
            case 'Batched & Sent to MMA': return 'bg-indigo-100 text-indigo-800';
            case 'Approved': return 'bg-blue-100 text-blue-800';
            case 'Pending Approval': return 'bg-yellow-100 text-yellow-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };


    return (
        <div className="p-4 bg-gray-100 rounded-lg">
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Supplier Portal View</h3>
            <p className="text-sm text-gray-600 mb-6">This simulates the portal view for a selected supplier.</p>
            
            <div className="mb-6 max-w-sm">
                <label className="block text-sm font-medium text-gray-700">Select Supplier to View Portal</label>
                <select value={selectedSupplierId || ''} onChange={e => setSelectedSupplierId(e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm">
                    {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
            </div>

            {selectedSupplierId && (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                        <KpiCard title="Total Paid (YTD)" value={formatCurrency(supplierData.totalPaid)} icon={<BanknotesIcon />} />
                        <KpiCard title="Invoices Awaiting Payment" value={String(supplierData.awaitingPayment)} icon={<ClockIcon />} />
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow-md">
                        <div className="flex justify-between items-center mb-4">
                            <h4 className="text-xl font-semibold">Your Invoices</h4>
                            <button onClick={handleDownloadStatement} className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">
                                <DocumentArrowDownIcon className="h-5 w-5 mr-2" />
                                Download Statement
                            </button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full text-sm">
                                <thead className="bg-gray-50">
                                    <tr>
                                        {['Invoice #', 'Invoice Date', 'Due Date', 'Amount', 'Status'].map(h => 
                                        <th key={h} className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{h}</th>)}
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {supplierData.invoices.map(entry => (
                                        <tr key={entry.id}>
                                            <td className="px-4 py-2 font-medium">{entry.invoiceNumber}</td>
                                            <td className="px-4 py-2">{entry.invoiceDate}</td>
                                            <td className="px-4 py-2">{entry.dueDate}</td>
                                            <td className="px-4 py-2 text-right">{formatCurrency(entry.amount)}</td>
                                            <td className="px-4 py-2">
                                                <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClass(entry.status)}`}>
                                                    {entry.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default ConnectedPortalTab;