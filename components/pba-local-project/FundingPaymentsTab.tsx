import React from 'react';
import { AccountingEntry } from '../../types';
import { PlusIconOutline as PlusIcon } from '../icons';
import ProjectTransactionTable from './ProjectTransactionTable';

interface FundingPaymentsTabProps {
    transactions: AccountingEntry[];
    onNew: () => void;
    onEdit: (entry: AccountingEntry) => void;
    onDelete: (id: string) => void;
    onUpdateStatus: (entry: AccountingEntry, newStatus: string) => void;
}

const FundingPaymentsTab: React.FC<FundingPaymentsTabProps> = (props) => {

    return (
        <div>
            <div className="flex justify-end mb-4">
                <button onClick={props.onNew} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                    <PlusIcon className="h-5 w-5 mr-2" />
                    New Transaction
                </button>
            </div>
            <ProjectTransactionTable {...props} />
        </div>
    );
};

export default FundingPaymentsTab;