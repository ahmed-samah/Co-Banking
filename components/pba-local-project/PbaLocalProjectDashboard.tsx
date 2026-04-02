import React, { useState } from 'react';
import { useAppStore } from '../../state/store';
import { AccountingEntry, Project } from '../../types';
import OverviewTab from './OverviewTab';
import ProjectDirectoryTab from './ProjectDirectoryTab';
import FundingPaymentsTab from './FundingPaymentsTab';
import ProjectLedgerTab from './ProjectLedgerTab';
import AccountingEntriesTab from './AccountingEntriesTab';
import ProjectTransactionForm from './ProjectTransactionForm';

const TABS = ['Projects Overview', 'Project Directory', 'Funding & Payments', 'Project Ledger', 'Accounting Entries'];

const PbaLocalProjectDashboard: React.FC = () => {
    const themeId = 'pba-local-project';
    const theme = useAppStore(state => state.themes.find(t => t.id === themeId));
    const addEntry = useAppStore(state => state.addEntryToTheme);
    const updateEntry = useAppStore(state => state.updateEntryInTheme);
    const deleteEntry = useAppStore(state => state.deleteEntryFromTheme);

    const [activeTab, setActiveTab] = useState('Projects Overview');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingTransaction, setEditingTransaction] = useState<AccountingEntry | null>(null);

    const handleOpenForm = (entry: AccountingEntry | null = null) => {
        setEditingTransaction(entry);
        setIsFormOpen(true);
    };

    const handleSaveTransaction = (entry: AccountingEntry) => {
        if (entry.id) {
            updateEntry(themeId, entry);
        } else {
            addEntry(themeId, { ...entry, id: `plp-${Date.now()}` });
        }
        setIsFormOpen(false);
        setEditingTransaction(null);
    };

    const handleDeleteTransaction = (id: string) => {
        if (window.confirm('Are you sure you want to delete this transaction?')) {
            deleteEntry(themeId, id);
        }
    };

    const handleUpdateStatus = (entry: AccountingEntry, newStatus: string) => {
        updateEntry(themeId, { ...entry, status: newStatus });
    };

    const renderContent = () => {
        if (!theme) return null;

        switch (activeTab) {
            case 'Projects Overview':
                return <OverviewTab projectTransactions={theme.entries} />;
            case 'Project Directory':
                return <ProjectDirectoryTab />;
            case 'Funding & Payments':
                return <FundingPaymentsTab 
                    transactions={theme.entries}
                    onNew={handleOpenForm}
                    onEdit={handleOpenForm}
                    onDelete={handleDeleteTransaction}
                    onUpdateStatus={handleUpdateStatus}
                />;
            case 'Project Ledger':
                return <ProjectLedgerTab projectTransactions={theme.entries} />;
            case 'Accounting Entries':
                return <AccountingEntriesTab />;
            default:
                return null;
        }
    };

     if (!theme) {
        return <div className="p-6 text-red-500">Theme 'Project Account Payments' not found.</div>;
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
                    <ProjectTransactionForm
                        isOpen={isFormOpen}
                        onClose={() => setIsFormOpen(false)}
                        onSave={handleSaveTransaction}
                        transaction={editingTransaction}
                    />
                )}
            </div>
        </div>
    );
};

export default PbaLocalProjectDashboard;