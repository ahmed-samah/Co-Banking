import React from 'react';
import { AccountingEntry, AccountingTheme } from '../../types';
import DataTable from '../shared/DataTable';
import { PlusIconOutline as PlusIcon } from '../icons';

interface DatabaseTabProps {
  theme: AccountingTheme;
  onAddEntry: () => void;
  onEditEntry: (entry: AccountingEntry) => void;
  onDeleteEntry: (id: string) => void;
}

const DatabaseTab: React.FC<DatabaseTabProps> = ({ theme, onAddEntry, onEditEntry, onDeleteEntry }) => {
  return (
    <div>
        <div className="flex justify-end items-center mb-4">
            <button onClick={onAddEntry} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                <PlusIcon className="h-5 w-5 mr-2" />
                Add Allotment
            </button>
        </div>
        <DataTable entries={theme.entries} onEdit={onEditEntry} onDelete={onDeleteEntry} themeId={theme.id} />
    </div>
  );
};

export default DatabaseTab;
