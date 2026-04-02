import React, { useState } from 'react';
import { AccountingEntry } from '../../types';
// FIX: Replaced non-existent outline icon with its solid counterpart or a suitable replacement.
import { PlusIconOutline as PlusIcon, ArrowUpTrayIconOutline as PaperAirplaneIcon } from '../icons';
import SupplierPaymentTable from './SupplierPaymentTable';

interface DatabaseTabProps {
    entries: AccountingEntry[];
    onNew: () => void;
    onEdit: (entry: AccountingEntry) => void;
    onDelete: (id: string) => void;
    onUpdateStatus: (entry: AccountingEntry, newStatus: string) => void;
    onBatchSend: (selectedIds: Set<string>) => void;
}

const DatabaseTab: React.FC<DatabaseTabProps> = (props) => {
    const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());

    const approvedAndUnbatchedIds = props.entries
        .filter(e => e.status === 'Approved')
        .map(e => e.id);

    const isBatchable = selectedRows.size > 0 && 
                        [...selectedRows].every(id => approvedAndUnbatchedIds.includes(id));

    const handleBatch = () => {
        if (!window.confirm(`Are you sure you want to create a batch and send ${selectedRows.size} payment(s) to MMA?`)) return;
        props.onBatchSend(selectedRows);
        setSelectedRows(new Set());
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-4">
                    <button onClick={handleBatch} disabled={!isBatchable} className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:bg-gray-400">
                        <PaperAirplaneIcon className="h-5 w-5 mr-2" />
                        Create Batch & Send to MMA ({selectedRows.size})
                    </button>
                </div>
                <button onClick={props.onNew} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                    <PlusIcon className="h-5 w-5 mr-2" />
                    New Payment
                </button>
            </div>
            <SupplierPaymentTable
                {...props}
                selectedRows={selectedRows}
                setSelectedRows={setSelectedRows}
            />
        </div>
    );
};

export default DatabaseTab;