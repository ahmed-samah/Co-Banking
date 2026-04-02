import React, { useState, useMemo } from 'react';
import { useAppStore } from '../../state/store';
import { AccountingEntry, Supplier } from '../../types';
import OverviewTab from './OverviewTab';
import DatabaseTab from './DatabaseTab';
import SupplierDirectoryTab from './SupplierDirectoryTab';
import AccountingEntriesTab from './AccountingEntriesTab';
import ConnectedPortalTab from './ConnectedPortalTab';
import SupplierPaymentForm from './SupplierPaymentForm';
import SupplierForm from './SupplierForm';

const TABS = ['Overview', 'Database', 'Supplier Directory', 'Accounting Entries', 'Supplier Portal'];

const PbaLocalSupplierDashboard: React.FC = () => {
    const themeId = 'pba-local-supplier';
    const theme = useAppStore(state => state.themes.find(t => t.id === themeId));
    const addEntry = useAppStore(state => state.addEntryToTheme);
    const updateEntry = useAppStore(state => state.updateEntryInTheme);
    const deleteEntry = useAppStore(state => state.deleteEntryFromTheme);

    const [activeTab, setActiveTab] = useState('Overview');
    const [isPaymentFormOpen, setIsPaymentFormOpen] = useState(false);
    const [editingPayment, setEditingPayment] = useState<AccountingEntry | null>(null);

    const [isSupplierFormOpen, setIsSupplierFormOpen] = useState(false);
    const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
    

    const handleOpenPaymentForm = (entry: AccountingEntry | null = null) => {
        setEditingPayment(entry);
        setIsPaymentFormOpen(true);
    };

    const handleSavePayment = (entry: AccountingEntry) => {
        if (entry.id) {
            updateEntry(themeId, entry);
        } else {
            addEntry(themeId, { ...entry, id: `pls-${Date.now()}` });
        }
        setIsPaymentFormOpen(false);
        setEditingPayment(null);
    };

    const handleDeletePayment = (id: string) => {
        if (window.confirm('Are you sure you want to delete this payment instruction?')) {
            deleteEntry(themeId, id);
        }
    };
    
    const handleUpdatePaymentStatus = (entry: AccountingEntry, newStatus: string) => {
        let updatedEntry = { ...entry, status: newStatus };
        if (newStatus === 'Confirmed & Paid' && !updatedEntry.settlementDate) {
            updatedEntry.settlementDate = new Date().toISOString().split('T')[0];
        }
        updateEntry(themeId, updatedEntry);
    };

    const handleBatchSend = (selectedIds: Set<string>) => {
        if (selectedIds.size === 0) return;
        const batchId = `B-${Date.now()}`;
        theme?.entries.forEach(entry => {
            if (selectedIds.has(entry.id)) {
                updateEntry(themeId, { ...entry, status: 'Batched & Sent to MMA', batchId });
            }
        });
    };

    const renderContent = () => {
        if (!theme) return null;

        switch (activeTab) {
            case 'Overview':
                return <OverviewTab entries={theme.entries} />;
            case 'Database':
                return <DatabaseTab 
                    entries={theme.entries}
                    onNew={handleOpenPaymentForm}
                    onEdit={handleOpenPaymentForm}
                    onDelete={handleDeletePayment}
                    onUpdateStatus={handleUpdatePaymentStatus}
                    onBatchSend={handleBatchSend}
                />;
            case 'Supplier Directory':
                return <SupplierDirectoryTab />;
            case 'Accounting Entries':
                return <AccountingEntriesTab />;
            case 'Supplier Portal':
                return <ConnectedPortalTab entries={theme.entries} />;
            default:
                return null;
        }
    };

    if (!theme) {
        return <div className="p-6 text-red-500">Theme 'Payments to Suppliers' not found.</div>;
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
                {isPaymentFormOpen && (
                    <SupplierPaymentForm
                        isOpen={isPaymentFormOpen}
                        onClose={() => setIsPaymentFormOpen(false)}
                        onSave={handleSavePayment}
                        entry={editingPayment}
                    />
                )}
            </div>
        </div>
    );
};

export default PbaLocalSupplierDashboard;