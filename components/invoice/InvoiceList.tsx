import React, { useState, useMemo } from 'react';
import { Invoice, InvoiceStatus } from '../../types';
import { MagnifyingGlassIconSolid as MagnifyingGlassIcon, PlusIconSolid as PlusIcon, EllipsisVerticalIconSolid as EllipsisVerticalIcon, ChevronUpIconSolid as ChevronUpIcon, ChevronDownIconSolid as ChevronDownIcon } from '../icons';
import ActionMenu from '../shared/ActionMenu';

interface InvoiceListProps {
    invoices: Invoice[];
    setInvoices: React.Dispatch<React.SetStateAction<Invoice[]>>;
    onNewInvoiceClick: () => void;
}

const InvoiceList: React.FC<InvoiceListProps> = ({ invoices, setInvoices, onNewInvoiceClick }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<InvoiceStatus | 'ALL'>('ALL');
    const [dateFilter, setDateFilter] = useState({ start: '', end: '' });
    const [sortConfig, setSortConfig] = useState<{ key: keyof Invoice | null; direction: 'ascending' | 'descending' }>({ key: 'issuedDate', direction: 'descending' });
    const [selectedRows, setSelectedRows] = useState<Set<number>>(new Set());
    const [openBulkMenu, setOpenBulkMenu] = useState(false);

    const filteredAndSortedInvoices = useMemo(() => {
        let filtered = [...invoices]
            .filter(invoice => {
                const searchMatch = searchTerm === '' ||
                    invoice.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase());
                const statusMatch = statusFilter === 'ALL' || invoice.status === statusFilter;
                const startDateMatch = dateFilter.start === '' || new Date(invoice.issuedDate) >= new Date(dateFilter.start);
                const endDateMatch = dateFilter.end === '' || new Date(invoice.issuedDate) <= new Date(dateFilter.end);
                return searchMatch && statusMatch && startDateMatch && endDateMatch;
            });

        if (sortConfig.key) {
            filtered.sort((a, b) => {
                const aValue = a[sortConfig.key!];
                const bValue = b[sortConfig.key!];
                if (aValue < bValue) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (aValue > bValue) return sortConfig.direction === 'ascending' ? 1 : -1;
                return 0;
            });
        }

        return filtered;
    }, [invoices, searchTerm, statusFilter, dateFilter, sortConfig]);

    const requestSort = (key: keyof Invoice) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedRows(new Set(filteredAndSortedInvoices.map(inv => inv.id)));
        } else {
            setSelectedRows(new Set());
        }
    };

    const handleSelectRow = (id: number) => {
        const newSelection = new Set(selectedRows);
        if (newSelection.has(id)) {
            newSelection.delete(id);
        } else {
            newSelection.add(id);
        }
        setSelectedRows(newSelection);
    };

    const handleBulkAction = (action: 'settled' | 'delete') => {
        if (action === 'delete') {
            if (!window.confirm(`Are you sure you want to delete ${selectedRows.size} invoices?`)) return;
            setInvoices(prev => prev.filter(inv => !selectedRows.has(inv.id)));
        } else if (action === 'settled') {
            setInvoices(prev => prev.map(inv => selectedRows.has(inv.id) ? { ...inv, status: 'SETTLED' } : inv));
        }
        setSelectedRows(new Set());
        setOpenBulkMenu(false);
    };
    
    const handleRowAction = (action: 'settled' | 'delete' | 'approve' | 'mark_pending', invoiceId: number) => {
        if (action === 'delete') {
            if (!window.confirm(`Are you sure you want to delete invoice?`)) return;
            setInvoices(prev => prev.filter(inv => inv.id !== invoiceId));
        } else if (action === 'settled') {
            setInvoices(prev => prev.map(inv => inv.id === invoiceId ? { ...inv, status: 'SETTLED' } : inv));
        } else if (action === 'approve') {
            setInvoices(prev => prev.map(inv => inv.id === invoiceId ? { ...inv, status: 'APPROVED' } : inv));
        } else if (action === 'mark_pending') {
            setInvoices(prev => prev.map(inv => inv.id === invoiceId ? { ...inv, status: 'PENDING PAYMENT' } : inv));
        }
    };

    const getStatusClass = (status: Invoice['status']) => {
        switch (status) {
            case 'SETTLED': return 'bg-green-100 text-green-800';
            case 'CANCELLED': return 'bg-red-100 text-red-800';
            case 'PENDING PAYMENT': return 'bg-yellow-100 text-yellow-800';
            case 'APPROVED': return 'bg-blue-100 text-blue-800';
            case 'SUBMITTED': return 'bg-purple-100 text-purple-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };
    
    const SortableHeader: React.FC<{ title: string; sortKey: keyof Invoice }> = ({ title, sortKey }) => (
        <th className="px-6 py-3 border-b-2 border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer" onClick={() => requestSort(sortKey)}>
            <div className="flex items-center">
                {title}
                {sortConfig.key === sortKey ? 
                    (sortConfig.direction === 'ascending' ? <ChevronUpIcon className="h-4 w-4 ml-1" /> : <ChevronDownIcon className="h-4 w-4 ml-1" />)
                    : <div className="h-4 w-4 ml-1"></div>
                }
            </div>
        </th>
    );

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">Invoice List</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                <div className="relative md:col-span-2">
                    <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input type="text" placeholder="Search customer or invoice #" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as any)} className="w-full border-gray-300 rounded-lg shadow-sm">
                    <option value="ALL">All Statuses</option>
                    <option value="SUBMITTED">Submitted</option>
                    <option value="APPROVED">Approved</option>
                    <option value="PENDING PAYMENT">Pending Payment</option>
                    <option value="SETTLED">Settled</option>
                    <option value="CANCELLED">Cancelled</option>
                </select>
                <div className="flex items-center gap-2">
                    <input type="date" value={dateFilter.start} onChange={e => setDateFilter({...dateFilter, start: e.target.value})} className="w-full border-gray-300 rounded-lg shadow-sm" />
                    <span className="text-gray-500">-</span>
                    <input type="date" value={dateFilter.end} onChange={e => setDateFilter({...dateFilter, end: e.target.value})} className="w-full border-gray-300 rounded-lg shadow-sm" />
                </div>
            </div>
             <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <button onClick={() => setOpenBulkMenu(!openBulkMenu)} disabled={selectedRows.size === 0} className="px-4 py-2 border rounded-lg shadow-sm disabled:opacity-50 disabled:cursor-not-allowed">
                            Bulk Actions ({selectedRows.size})
                        </button>
                        {openBulkMenu && (
                            <div className="absolute left-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10">
                                <button onClick={() => handleBulkAction('settled')} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Mark as Settled</button>
                                <button onClick={() => handleBulkAction('delete')} className="block w-full text-left px-4 py-2 text-sm text-red-700 hover:bg-red-100">Delete Selected</button>
                            </div>
                        )}
                    </div>
                </div>
                 <button onClick={onNewInvoiceClick} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                    <PlusIcon className="h-5 w-5 mr-2" />
                    NEW INVOICE
                </button>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full bg-white">
                    <thead>
                        <tr>
                            <th className="px-6 py-3 border-b-2 border-gray-200 bg-gray-50"><input type="checkbox" onChange={handleSelectAll} checked={filteredAndSortedInvoices.length > 0 && selectedRows.size === filteredAndSortedInvoices.length}/></th>
                            <th className="px-6 py-3 border-b-2 border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">#</th>
                            <th className="px-6 py-3 border-b-2 border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Customer Name</th>
                            <SortableHeader title="Issued Date" sortKey="issuedDate" />
                            <SortableHeader title="Due Date" sortKey="dueDate" />
                            <SortableHeader title="Amount" sortKey="amount" />
                            <th className="px-6 py-3 border-b-2 border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 border-b-2 border-gray-200 bg-gray-50"></th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {filteredAndSortedInvoices.map(invoice => {
                            const today = new Date(); today.setHours(0,0,0,0);
                            const dueDate = new Date(invoice.dueDate);
                            const isOverdue = invoice.status === 'PENDING PAYMENT' && dueDate < today;
                            const daysOverdue = isOverdue ? Math.floor((today.getTime() - dueDate.getTime()) / (1000 * 3600 * 24)) : 0;
                            
                            const actions = [];
                            if (invoice.status === 'SUBMITTED') {
                                actions.push({ label: 'Approve', onClick: () => handleRowAction('approve', invoice.id) });
                            }
                            if (invoice.status === 'APPROVED') {
                                actions.push({ label: 'Mark as Pending Payment', onClick: () => handleRowAction('mark_pending', invoice.id) });
                            }
                            if (invoice.status === 'PENDING PAYMENT') {
                                actions.push({ label: 'Mark as Settled', onClick: () => handleRowAction('settled', invoice.id) });
                            }
                            actions.push({ label: 'Delete', onClick: () => handleRowAction('delete', invoice.id), className: 'text-red-700 hover:bg-red-100' });
                            
                            return (
                                <tr key={invoice.id}>
                                    <td className="px-6 py-4"><input type="checkbox" checked={selectedRows.has(invoice.id)} onChange={() => handleSelectRow(invoice.id)}/></td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{invoice.invoiceNumber}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{invoice.customerName} {invoice.customerDetails}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{invoice.issuedDate}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {invoice.dueDate}
                                        {isOverdue && <span className="ml-2 text-xs font-bold text-red-600">({daysOverdue} days overdue)</span>}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">{invoice.currency === 'MVR' ? 'MVR' : '$'}{invoice.amount.toFixed(2)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClass(invoice.status)}`}>{invoice.status}</span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right relative">
                                        <ActionMenu actions={actions} />
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default InvoiceList;