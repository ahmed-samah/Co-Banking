import React, { useState } from 'react';
import { useAppStore } from '../../state/store';
import { AccountingEntry } from '../../types';
import OverviewTab from './OverviewTab';
import DatabaseTab from './DatabaseTab';
import AccountingEntriesTab from './AccountingEntriesTab';
import EntryForm from '../shared/EntryForm';
import MaturityCenterTab from './MaturityCenterTab';

const TABS = ['Overview', 'Issuance Database', 'Maturity Center', 'Accounting Entries'];

const PbaLocalTbillDashboard: React.FC = () => {
    const themeId = 'pba-local-tbill';
    const theme = useAppStore(state => state.themes.find(t => t.id === themeId));
    const addEntry = useAppStore(state => state.addEntryToTheme);
    const updateEntry = useAppStore(state => state.updateEntryInTheme);
    const deleteEntry = useAppStore(state => state.deleteEntryFromTheme);

    const [activeTab, setActiveTab] = useState('Overview');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingEntry, setEditingEntry] = useState<AccountingEntry | null>(null);

    const handleOpenForm = (entry: AccountingEntry | null = null) => {
        setEditingEntry(entry);
        setIsFormOpen(true);
    };

    const handleSave = (entry: AccountingEntry) => {
        if (entry.id && !entry.id.startsWith('pbatb-')) { // Check if it's an existing entry
            updateEntry(themeId, entry);
        } else {
            addEntry(themeId, { ...entry, id: `pbatb-${Date.now()}` });
        }
        setIsFormOpen(false);
        setEditingEntry(null);
    };

    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure you want to delete this T-Bill allotment?')) {
            deleteEntry(themeId, id);
        }
    };
    
    const handleUpdateStatus = (entry: AccountingEntry, newStatus: string) => {
        updateEntry(themeId, { ...entry, status: newStatus });
    };

    const renderContent = () => {
        if (!theme) return null;

        switch (activeTab) {
            case 'Overview':
                return <OverviewTab entries={theme.entries} />;
            case 'Issuance Database':
                return <DatabaseTab 
                    theme={theme}
                    onAddEntry={handleOpenForm}
                    onEditEntry={handleOpenForm}
                    onDeleteEntry={handleDelete}
                />;
            case 'Maturity Center':
                return <MaturityCenterTab entries={theme.entries} onUpdateStatus={handleUpdateStatus} />;
            case 'Accounting Entries':
                return <AccountingEntriesTab />;
            default:
                return null;
        }
    };

    if (!theme) {
        return <div className="p-6 text-red-500">Theme 'PBA TBILL' not found.</div>;
    }

    return (
        <div className="-m-6 p-6 bg-gray-50 min-h-full">
            <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">{theme.name}</h2>
                <div className="border-b border-gray-200">
                    <nav className="-mb-px flex space-x-8 overflow-x-auto" aria-label="Tabs">
                        {TABS.map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`${activeTab === tab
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
                    <EntryForm
                        isOpen={isFormOpen}
                        onClose={() => setIsFormOpen(false)}
                        onSave={handleSave}
                        entry={editingEntry}
                        themeId={themeId}
                    />
                )}
            </div>
        </div>
    );
};
export default PbaLocalTbillDashboard;
