
import React, { useState } from 'react';
import { useAppStore } from '../../state/store';
import { AccountingEntry } from '../../types';
import EntryForm from '../shared/EntryForm';
import DatabaseTab from './DatabaseTab';
import AccrualsTab from './AccrualsTab';
import EntriesTab from './EntriesTab';
import LocalFdOverview from './LocalFdOverview';

const TABS = [
    { id: 'local fd overview', name: 'Local FD Overview' },
    { id: 'local fd data base', name: 'Local FD Data Base' },
    { id: 'local fd accrual', name: 'Local FD accrual' },
    { id: 'local fd entries', name: 'Local FD entries' }
];

const LocalFdDashboard: React.FC = () => {
  const themeId = 'local-fd';

  const theme = useAppStore(state => state.themes.find(t => t.id === themeId));
  const addEntryToTheme = useAppStore(state => state.addEntryToTheme);
  const updateEntryInTheme = useAppStore(state => state.updateEntryInTheme);
  const deleteEntryFromTheme = useAppStore(state => state.deleteEntryFromTheme);

  const [activeTab, setActiveTab] = useState(TABS[0].id);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<AccountingEntry | null>(null);
  const [rolloverSourceEntry, setRolloverSourceEntry] = useState<AccountingEntry | null>(null);

  const handleSaveEntry = (entry: AccountingEntry) => {
    if (editingEntry && editingEntry.id) {
      updateEntryInTheme(themeId, entry);
    } else {
      const newEntry = { ...entry, id: entry.id || `lfd-${Date.now()}`};
      addEntryToTheme(themeId, newEntry);
      if (rolloverSourceEntry) {
        updateEntryInTheme(themeId, { ...rolloverSourceEntry, status: 'Rollover' });
      }
    }
    setIsFormOpen(false);
    setEditingEntry(null);
    setRolloverSourceEntry(null);
  };
  
  const handleDeleteEntry = (entryId: string) => {
    if (window.confirm('Are you sure you want to delete this entry?')) {
      deleteEntryFromTheme(themeId, entryId);
    }
  };
  
  const handleEditEntry = (entry: AccountingEntry) => {
    setEditingEntry(entry);
    setRolloverSourceEntry(null);
    setIsFormOpen(true);
  };

  const handleAddEntry = () => {
    setEditingEntry(null);
    setRolloverSourceEntry(null);
    setIsFormOpen(true);
  };

  const handleRollover = (originalEntry: AccountingEntry) => {
    setRolloverSourceEntry(originalEntry);
    
    // @ts-ignore - Deleting id from a partial is fine for this pre-population logic
    const newEntryData: Partial<AccountingEntry> = {
      ...originalEntry,
      valueDate: originalEntry.maturityDate,
      maturityDate: '',
      status: 'Active',
      ref: '', // Will be auto-generated
      itemNumber: '', // Will be auto-generated
      newRef: originalEntry.ref,
    };
    delete newEntryData.id;

    setEditingEntry(newEntryData as AccountingEntry);
    setIsFormOpen(true);
  };

  const renderContent = () => {
    if (!theme) return null;

    switch (activeTab) {
      case 'local fd overview':
        return <LocalFdOverview entries={theme.entries} />;
      case 'local fd data base':
        return <DatabaseTab 
                  theme={theme} 
                  onAddEntry={handleAddEntry}
                  onEditEntry={handleEditEntry}
                  onDeleteEntry={handleDeleteEntry}
                  onRollover={handleRollover}
                />;
      case 'local fd accrual':
        return <AccrualsTab entries={theme.entries} />;
      case 'local fd entries':
        return <EntriesTab />;
      default:
        return null;
    }
  };

  if (!theme) {
    return <div className="p-6 text-red-500">Theme 'Local FD' not found.</div>;
  }

  return (
    <div className="-m-6 p-6 bg-gray-50 min-h-full">
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">{theme.name}</h2>
        <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8" aria-label="Tabs">
            {TABS.map(tab => (
                <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`${activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                >
                {tab.name}
                </button>
            ))}
            </nav>
        </div>
        
        <div className="mt-6">
            {renderContent()}
        </div>

        {isFormOpen && (
            // @fix: Removed unsupported 'entries' prop as it is managed by the store internally in EntryForm.
            <EntryForm
              isOpen={isFormOpen}
              onClose={() => { setIsFormOpen(false); setEditingEntry(null); setRolloverSourceEntry(null); }}
              onSave={handleSaveEntry}
              entry={editingEntry}
              themeId={theme.id}
            />
        )}
    </div>
    </div>
  );
};
export default LocalFdDashboard;
