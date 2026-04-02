import React, { useMemo } from 'react';
import { AccountingEntry } from '../../types';
// FIX: Changed icon import from CheckCircleIconOutline to CheckCircleIconSolid.
import { BanknotesIconOutline as BanknotesIcon, ClockIconOutline as ClockIcon, CheckCircleIconSolid as CheckCircleIcon, DocumentArrowDownIconOutline as DocumentArrowDownIcon } from '../icons';

// @fix: Typed icon prop as React.ReactElement<{ className?: string }> to resolve cloneElement error on line 12.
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

const formatCurrency = (value: number) => `MVR ${value.toLocaleString()}`;

const ConnectedPortalTab: React.FC<{ entries: AccountingEntry[] }> = ({ entries }) => {
    const data = useMemo(() => {
        const processed = entries.filter(e => e.status === 'Paid').length;
        const pending = entries.filter(e => e.status === 'Approved' || e.status === 'Pending Approval').length;
        const totalReceived = entries.filter(e => e.status === 'Paid').reduce((sum, e) => sum + e.amount, 0);

        return { processed, pending, totalReceived };
    }, [entries]);

    const handleDownloadStatement = () => {
        const paidEntries = entries.filter(e => e.status === 'Paid');
        if (paidEntries.length === 0) {
            alert('No paid transactions to export.');
            return;
        }
        
        const headers = ['Settlement Date', 'Reference', 'Purpose', 'Amount (MVR)'];
        const csvRows = [
            headers.join(','),
            ...paidEntries.map(e => [
                e.settlementDate,
                e.ref,
                e.paymentFor,
                e.amount
            ].join(','))
        ];
        
        const csvContent = "data:text/csv;charset=utf-8," + csvRows.join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', 'MMA_Payment_Statement.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="p-4 bg-gray-100 rounded-lg">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">MMA Portal View</h3>
            <p className="text-sm text-gray-600 mb-6">This is a simulated view of what the MMA would see in their connected portal.</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <KpiCard title="Total Payments Received" value={formatCurrency(data.totalReceived)} icon={<BanknotesIcon />} color="blue" />
                <KpiCard title="Payments Processed" value={String(data.processed)} icon={<CheckCircleIcon />} color="green" />
                <KpiCard title="Pending Payments" value={String(data.pending)} icon={<ClockIcon />} color="amber" />
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="flex justify-between items-center mb-4">
                    <h4 className="text-xl font-semibold">Transaction History</h4>
                    <button onClick={handleDownloadStatement} className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">
                        <DocumentArrowDownIcon className="h-5 w-5 mr-2" />
                        Download Statement
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                        <thead className="bg-gray-50">
                            <tr>
                                {['Settlement Date', 'Reference', 'Purpose', 'Amount'].map(h => 
                                <th key={h} className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{h}</th>)}
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {entries.filter(e => e.status === 'Paid').map(entry => (
                                <tr key={entry.id}>
                                    <td className="px-4 py-2">{entry.settlementDate}</td>
                                    <td className="px-4 py-2 font-medium">{entry.ref}</td>
                                    <td className="px-4 py-2">{entry.paymentFor}</td>
                                    <td className="px-4 py-2 text-right">{formatCurrency(entry.amount)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ConnectedPortalTab;