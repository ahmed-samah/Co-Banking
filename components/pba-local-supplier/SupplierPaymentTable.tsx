import React, { useMemo } from 'react';
import { AccountingEntry } from '../../types';
import { useAppStore } from '../../state/store';
// FIX: Replaced non-existent outline icons with their solid counterparts or a suitable replacement.
import { PencilIconOutline as PencilIcon, TrashIconOutline as TrashIcon, CheckIconSolid as CheckIcon, XMarkIconSolid as XMarkIcon, ArrowUpTrayIconOutline as PaperAirplaneIcon } from '../icons';

interface SupplierPaymentTableProps {
    entries: AccountingEntry[];
    onEdit: (entry: AccountingEntry) => void;
    onDelete: (id: string) => void;
    onUpdateStatus: (entry: AccountingEntry, newStatus: string) => void;
    selectedRows: Set<string>;
    setSelectedRows: React.Dispatch<React.SetStateAction<Set<string>>>;
}

const SupplierPaymentTable: React.FC<SupplierPaymentTableProps> = ({ entries, onEdit, onDelete, onUpdateStatus, selectedRows, setSelectedRows }) => {
    const suppliers = useAppStore(state => state.suppliers);
    const supplierMap = useMemo(() => new Map(suppliers.map(s => [s.id, s.name])), [suppliers]);

    const getStatusClass = (status?: string) => {
        switch (status) {
            case 'Confirmed & Paid': return 'bg-green-100 text-green-800';
            case 'Batched & Sent to MMA': return 'bg-indigo-100 text-indigo-800';
            case 'Approved': return 'bg-blue-100 text-blue-800';
            case 'Pending Approval': return 'bg-yellow-100 text-yellow-800';
            case 'Rejected': return 'bg-red-100 text-red-800';
            case 'Draft': return 'bg-gray-100 text-gray-800';
            default: return '';
        }
    };
    
    const handleSelectRow = (id: string) => {
        const newSelection = new Set(selectedRows);
        if (newSelection.has(id)) newSelection.delete(id);
        else newSelection.add(id);
        setSelectedRows(newSelection);
    };

    const sortedEntries = [...entries].sort((a,b) => new Date(b.valueDate).getTime() - new Date(a.valueDate).getTime());

    return (
        <div className="overflow-x-auto border rounded-lg">
            <table className="min-w-full bg-white">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="p-4"><input type="checkbox" disabled /></th>
                        {['Supplier', 'Invoice #', 'Invoice Date', 'Due Date', 'Amount (MVR)', 'Status', 'Batch ID', 'Actions'].map(h => (
                            <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
                        ))}
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {sortedEntries.map(entry => (
                        <tr key={entry.id} className={selectedRows.has(entry.id) ? 'bg-blue-50' : ''}>
                            <td className="p-4"><input type="checkbox" checked={selectedRows.has(entry.id)} onChange={() => handleSelectRow(entry.id)} disabled={entry.status !== 'Approved'} /></td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                {/* @fix: Explicitly cast supplierMap.get result to string to resolve unknown type error on line 56. */}
                                {(supplierMap.get(entry.supplierId || '') as string) || 'Unknown'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.invoiceNumber}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.invoiceDate}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.dueDate}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-semibold text-right">{entry.amount.toLocaleString()}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClass(entry.status)}`}>
                                    {entry.status}
                                </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.batchId || 'N/A'}</td>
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
                                    {entry.status === 'Batched & Sent to MMA' && (
                                        <button onClick={() => onUpdateStatus(entry, 'Confirmed & Paid')} title="Mark as Paid" className="px-2 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700">Confirm Payment</button>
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

export default SupplierPaymentTable;