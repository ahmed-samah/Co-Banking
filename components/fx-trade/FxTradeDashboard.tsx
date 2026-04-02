import React, { useState, useMemo } from 'react';
import { useAppStore } from '../../state/store';
import { AccountingEntry } from '../../types';
import FxTradeOverview from './FxTradeOverview';
import TradeBlotterTab from './TradeBlotterTab';
import JournalEntriesTab from './JournalEntriesTab';
import ValuationTab from './ValuationTab';
import FxTradeForm from './FxTradeForm';

const TABS = ['FX Overview', 'Trade Blotter', 'MTM Valuation', 'FX Journal Entries'];

const FxTradeDashboard: React.FC = () => {
  const themeId = 'fx-trade';
  const theme = useAppStore(state => state.themes.find(t => t.id === themeId));
  const addEntryToTheme = useAppStore(state => state.addEntryToTheme);
  const updateEntryInTheme = useAppStore(state => state.updateEntryInTheme);
  const deleteEntryFromTheme = useAppStore(state => state.deleteEntryFromTheme);
  const closeFxTrade = useAppStore(state => state.closeFxTrade);

  const [activeTab, setActiveTab] = useState('Trade Blotter');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'new' | 'edit' | 'close'>('new');
  const [selectedTrade, setSelectedTrade] = useState<AccountingEntry | null>(null);

  const openForm = (mode: 'new' | 'edit' | 'close', trade: AccountingEntry | null) => {
    setFormMode(mode);
    setSelectedTrade(trade);
    setIsFormOpen(true);
  };
  
  const handleSave = (data: Partial<AccountingEntry> & { exitPrice?: number; exitDate?: string }) => {
    if (formMode === 'close' && selectedTrade) {
      closeFxTrade(selectedTrade.id, data.exitPrice!, data.exitDate!);
    } else if (formMode === 'edit' && selectedTrade) {
      updateEntryInTheme(themeId, { ...selectedTrade, ...data } as AccountingEntry);
    } else { // new
      addEntryToTheme(themeId, data as AccountingEntry);
    }
    setIsFormOpen(false);
    setSelectedTrade(null);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this trade?')) {
      deleteEntryFromTheme(themeId, id);
    }
  };

  const renderContent = () => {
    if (!theme) return null;
    switch (activeTab) {
      case 'FX Overview':
        return <FxTradeOverview />;
      case 'Trade Blotter':
        return <TradeBlotterTab 
                  theme={theme} 
                  onAdd={() => openForm('new', null)} 
                  onEdit={(trade) => openForm('edit', trade)} 
                  onDelete={handleDelete}
                  onCloseTrade={(trade) => openForm('close', trade)}
                />;
      case 'MTM Valuation':
          return <ValuationTab />;
      case 'FX Journal Entries':
        return <JournalEntriesTab />;
      default:
        return null;
    }
  };

  if (!theme) {
    return <div className="p-6 text-red-500">Theme '{themeId}' not found.</div>;
  }

  return (
    <div className="-m-6 p-6 bg-gray-50 min-h-full">
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">{theme.name}</h2>
        <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8" aria-label="Tabs">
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
            <FxTradeForm
              isOpen={isFormOpen}
              onClose={() => setIsFormOpen(false)}
              onSave={handleSave}
              trade={selectedTrade}
              mode={formMode}
            />
        )}
    </div>
    </div>
  );
};

export default FxTradeDashboard;