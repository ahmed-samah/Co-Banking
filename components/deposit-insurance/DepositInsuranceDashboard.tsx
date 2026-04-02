
import React, { useState, useMemo } from 'react';
import { useAppStore } from '../../state/store';
import { AccountingEntry } from '../../types';
import EntryForm from '../shared/EntryForm';
import DatabaseTab from './DatabaseTab';
import AccrualsTab from './AccrualsTab';
import EntriesTab from './EntriesTab';
// import ValuationTab from './ValuationTab';

const DepositInsuranceDashboard: React.FC = () => {
  const themeId = 'deposit-insurance';

  const theme = useAppStore(state => state.themes.find(t => t.id === themeId));
  const addEntryToTheme = useAppStore(state => state.addEntryToTheme);
  const updateEntryInTheme = useAppStore(state => state.updateEntryInTheme);
  const deleteEntryFromTheme = useAppStore(state => state.deleteEntryFromTheme);

  const [activeTab, setActiveTab] = useState('database');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<AccountingEntry | null>(null);

  const visibleTabs = useMemo(() => {
    const allTabs = ['Database', 'Accruals', 'Valuation', 'Entries'];
    // This theme does not have a valuation view.
    const themesWithoutValuation = [themeId]; 
    if (themesWithoutValuation.includes(themeId)) {
      return allTabs.filter(tab => tab !== 'Valuation');
    }
    return allTabs;
  }, []);
  
  const handleSaveEntry = (entry: AccountingEntry) => {
    if (editingEntry) {
      updateEntryInTheme(themeId, entry);
    } else {
      addEntryToTheme(themeId, entry);
    }
    setIsFormOpen(false);
    setEditingEntry(null);
  };
  
  const handleDeleteEntry = (entryId: string) => {
    if (window.confirm('Are you sure you want to delete this entry?')) {
      deleteEntryFromTheme(themeId, entryId);
    }
  };
  
  const handleEditEntry = (entry: AccountingEntry) => {
    setEditingEntry(entry);
    setIsFormOpen(true);
  };

  const handleAddEntry = () => {
    setEditingEntry(null);
    setIsFormOpen(true);
  };

  const renderContent = () => {
    if (!theme) return null;

    switch (activeTab) {
      case 'database':
        return <DatabaseTab 
                  theme={theme} 
                  onAddEntry={handleAddEntry}
                  onEditEntry={handleEditEntry}
                  onDeleteEntry={handleDeleteEntry}
                />;
      case 'accruals':
        return <AccrualsTab entries={theme.entries} />;
      case 'entries':
        return <EntriesTab />;
      // case 'valuation':
      //   return <ValuationTab entries={theme.entries} />;
      default:
        return null;
    }
  };

  if (!theme) {
    return <div className="p-6 text-red-500">Theme 'Deposit Insurance' not found.</div>;
  }

  return (
    <div className="-m-6 p-6 bg-gray-50 min-h-full">
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">{theme.name}</h2>
        <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8" aria-label="Tabs">
            {visibleTabs.map(tab => (
                <button
                key={tab}
                onClick={() => setActiveTab(tab.toLowerCase())}
                className={`${activeTab === tab.toLowerCase()
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                >
                {tab}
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
              onClose={() => { setIsFormOpen(false); setEditingEntry(null); }}
              onSave={handleSaveEntry}
              entry={editingEntry}
              themeId={theme.id}
            />
        )}
    </div>
    </div>
  );
};
export default DepositInsuranceDashboard;
