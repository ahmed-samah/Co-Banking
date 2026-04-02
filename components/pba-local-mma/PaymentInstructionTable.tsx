import React from 'react';
import { AccountingEntry } from '../../types';
// FIX: Replaced non-existent outline icons with their solid counterparts or a suitable replacement.
import { PencilIconOutline as PencilIcon, TrashIconOutline as TrashIcon, CheckIconSolid as CheckIcon, XMarkIconSolid as XMarkIcon, ArrowUpTrayIconOutline as PaperAirplaneIcon } from '../icons';

interface PaymentInstructionTableProps {
    entries: AccountingEntry[];
    onEdit: (entry: AccountingEntry) => void;
    onDelete: (id: string) => void;
    onUpdateStatus: (entry: AccountingEntry, newStatus: string) => void;
}

const PaymentInstructionTable: React.FC<PaymentInstructionTableProps> = ({ entries, onEdit, onDelete, onUpdateStatus }) => {
    
    const getStatusClass = (status?: string) => {
        switch (status) {
            case 'Paid': return 'bg-green-100 text-green-800';
            case 'Approved': return 'bg-blue-100 text-blue-800';
            case 'Pending Approval': return 'bg-yellow-100 text-yellow-800';
            case 'Rejected': case 'Cancelled': return 'bg-red-100 text-red-800';
            case 'Draft': return 'bg-gray-100 text-gray-800';
            default: return '';
        }
    };
    
    const sortedEntries = [...entries].sort((a,b) => new Date(b.valueDate).getTime() - new Date(a.valueDate).getTime());

    return (
        <div className="overflow-x-auto border rounded-lg">
            <table className="min-w-full bg-white">
                <thead className="bg-gray-50">
                    <tr>
                        {['Ref #', 'Submission Date', 'Settlement Date', 'Purpose', 'Amount (MVR)', 'Status', 'Submitted By', 'Actions'].map(h => (
                            <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
                        ))}
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {sortedEntries.map(entry => (
                        <tr key={entry.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{entry.ref}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.valueDate}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.settlementDate || 'N/A'}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{entry.paymentFor}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-semibold text-right">{entry.amount.toLocaleString()}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClass(entry.status)}`}>
                                    {entry.status}
                                </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.submittedBy}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <div className="flex items-center gap-2">
                                    {entry.status === 'Draft' && (
                                        <>
                                            <button onClick={() => onUpdateStatus(entry, 'Pending Approval')} title="Submit" className="text-blue-600 hover:text-blue-900 p-1"><PaperAirplaneIcon className="h-5 w-5" /></button>
                                            <button onClick={() => onEdit(entry)} title="Edit" className="text-indigo-600 hover:text-indigo-900 p-1"><PencilIcon className="h-5 w-5" /></button>
                                        </>
                                    )}
                                    {entry.status === 'Pending Approval' && (
                                        <>
                                            <button onClick={() => onUpdateStatus(entry, 'Approved')} title="Approve" className="text-green-600 hover:text-green-900 p-1"><CheckIcon className="h-5 w-5" /></button>
                                            <button onClick={() => onUpdateStatus(entry, 'Rejected')} title="Reject" className="text-red-600 hover:text-red-900 p-1"><XMarkIcon className="h-5 w-5" /></button>
                                        </>
                                    )}
                                    {entry.status === 'Approved' && (
                                        <button onClick={() => onUpdateStatus(entry, 'Paid')} title="Mark as Paid" className="px-2 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700">Mark as Paid</button>
                                    )}
                                     {entry.status === 'Rejected' && (
                                        <button onClick={() => onEdit(entry)} title="Edit" className="text-indigo-600 hover:text-indigo-900 p-1"><PencilIcon className="h-5 w-5" /></button>
                                    )}
                                    <button onClick={() => onDelete(entry.id)} title="Delete" className="text-red-600 hover:text-red-900 p-1"><TrashIcon className="h-5 w-5" /></button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default PaymentInstructionTable;