import React from 'react';
import { AccountingEntry } from '../../types';
import { PlusIconOutline as PlusIcon } from '../icons';
import PaymentInstructionTable from './PaymentInstructionTable';

interface DatabaseTabProps {
    entries: AccountingEntry[];
    onNew: () => void;
    onEdit: (entry: AccountingEntry) => void;
    onDelete: (id: string) => void;
    onUpdateStatus: (entry: AccountingEntry, newStatus: string) => void;
}

const DatabaseTab: React.FC<DatabaseTabProps> = ({ entries, onNew, onEdit, onDelete, onUpdateStatus }) => {
    return (
        <div>
            <div className="flex justify-end mb-4">
                <button onClick={onNew} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                    <PlusIcon className="h-5 w-5 mr-2" />
                    New Payment Instruction
                </button>
            </div>
            <PaymentInstructionTable
                entries={entries}
                onEdit={onEdit}
                onDelete={onDelete}
                onUpdateStatus={onUpdateStatus}
            />
        </div>
    );
};

export default DatabaseTab;