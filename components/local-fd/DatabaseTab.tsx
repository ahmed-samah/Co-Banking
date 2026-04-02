import React, { useState, useRef, useEffect, useMemo } from 'react';
import { AccountingEntry, AccountingTheme } from '../../types';
import { useAppStore } from '../../state/store';
import DataTable from '../shared/DataTable';
import { PlusIconOutline as PlusIcon, FolderOpenIconOutline as FolderOpenIcon, DocumentArrowDownIconOutline as DocumentArrowDownIcon, ArrowUpTrayIconOutline as ArrowUpTrayIcon } from '../icons';

interface DatabaseTabProps {
  theme: AccountingTheme;
  onAddEntry: () => void;
  onEditEntry: (entry: AccountingEntry) => void;
  onDeleteEntry: (id: string) => void;
  onRollover: (entry: AccountingEntry) => void;
}

const DatabaseTab: React.FC<DatabaseTabProps> = ({ theme, onAddEntry, onEditEntry, onDeleteEntry, onRollover }) => {
  const setEntriesForTheme = useAppStore(state => state.setEntriesForTheme);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [dbStatus, setDbStatus] = useState<'connected' | 'disconnected'>('disconnected');
  const [fileName, setFileName] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [counterpartyFilter, setCounterpartyFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState({ start: '', end: '' });

  const uniqueCounterparties = useMemo(() => [...new Set(theme.entries.map(e => e.counterParty))].sort(), [theme.entries]);


  useEffect(() => {
    if (theme.entries.length > 0) {
      setDbStatus('connected');
      if (!fileName) setFileName('Persisted local data');
    } else {
      setDbStatus('disconnected');
      setFileName(null);
    }
  }, [theme.entries, fileName]);

  const processedEntries = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return theme.entries.map(entry => {
      if (entry.status === 'Rollover') return entry;
      
      const maturityDate = new Date(entry.maturityDate + 'T00:00:00Z');
      let temporalStatus = 'Active';
      if (maturityDate < today) {
        temporalStatus = 'Matured';
      }

      return { ...entry, status: temporalStatus };
    }).sort((a,b) => new Date(b.valueDate).getTime() - new Date(a.valueDate).getTime());
  }, [theme.entries]);
  
  const filteredEntries = useMemo(() => {
    return processedEntries.filter(entry => {
      const searchMatch = !searchTerm || entry.ref.toLowerCase().includes(searchTerm.toLowerCase());
      const statusMatch = statusFilter === 'All' || entry.status === statusFilter;
      const counterpartyMatch = counterpartyFilter === 'All' || entry.counterParty === counterpartyFilter;
      const startDateMatch = !dateFilter.start || entry.maturityDate >= dateFilter.start;
      const endDateMatch = !dateFilter.end || entry.maturityDate <= dateFilter.end;
      return searchMatch && statusMatch && counterpartyMatch && startDateMatch && endDateMatch;
    });
  }, [processedEntries, searchTerm, statusFilter, counterpartyFilter, dateFilter]);

  const handleOpenFileClick = () => fileInputRef.current?.click();

  const handleFileSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result;
        if (typeof content === 'string') {
          const entries: AccountingEntry[] = JSON.parse(content);
          setEntriesForTheme(theme.id, entries);
          setFileName(file.name);
        }
      } catch (error) {
        console.error("Error parsing JSON file:", error);
        alert("Failed to read file. Please ensure it's a valid JSON database file.");
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const handleSaveFile = () => {
    const content = JSON.stringify(theme.entries, null, 2);
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName && fileName !== 'Persisted local data' ? fileName : `${theme.id}-database.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  return (
    <div>
        <input type="file" ref={fileInputRef} onChange={handleFileSelected} accept=".json,application/json" style={{ display: 'none' }} />
        <div className="flex justify-between items-center mb-4">
            <div>
                {fileName && <p className="text-sm text-gray-500 mt-1">File: <span className="font-medium text-gray-700">{fileName}</span></p>}
            </div>
            <div className="flex items-center gap-4">
                <button onClick={handleOpenFileClick} className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
                  <ArrowUpTrayIcon className="h-5 w-5 mr-2" />
                  Import
                </button>
                <button onClick={onAddEntry} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                  <PlusIcon className="h-5 w-5 mr-2" />
                  Add Entry
                </button>
                 <button onClick={handleSaveFile} disabled={dbStatus === 'disconnected'} className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400">
                  <DocumentArrowDownIcon className="h-5 w-5 mr-2" />
                  Export
                </button>
            </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 p-4 border rounded-lg bg-gray-50">
            <div className="md:col-span-2">
                <label htmlFor="searchRef" className="block text-sm font-medium text-gray-700">Search Ref #</label>
                <input type="text" id="searchRef" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="e.g. LFD-01" className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
            </div>
            <div>
                <label htmlFor="statusFilter" className="block text-sm font-medium text-gray-700">Status</label>
                <select id="statusFilter" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm">
                    <option>All</option><option>Active</option><option>Matured</option><option>Rollover</option>
                </select>
            </div>
            <div>
                <label htmlFor="counterpartyFilter" className="block text-sm font-medium text-gray-700">Counterparty</label>
                <select id="counterpartyFilter" value={counterpartyFilter} onChange={e => setCounterpartyFilter(e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm">
                    <option>All</option>
                    {uniqueCounterparties.map(cp => <option key={cp} value={cp}>{cp}</option>)}
                </select>
            </div>
            <div className="md:col-span-4 flex items-center gap-4">
                 <label className="block text-sm font-medium text-gray-700 whitespace-nowrap">Maturity Date Range:</label>
                 <input type="date" value={dateFilter.start} onChange={e => setDateFilter(prev => ({...prev, start: e.target.value}))} className="block w-full border-gray-300 rounded-md shadow-sm" />
                 <span>-</span>
                 <input type="date" value={dateFilter.end} onChange={e => setDateFilter(prev => ({...prev, end: e.target.value}))} className="block w-full border-gray-300 rounded-md shadow-sm" />
            </div>
        </div>


        {dbStatus === 'disconnected' ? (
             <div className="text-center py-10 border-2 border-dashed border-gray-300 rounded-lg">
                <FolderOpenIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-lg font-medium text-gray-900">No data loaded</h3>
                <p className="mt-1 text-sm text-gray-500">Import an existing database file or add a new entry to begin.</p>
                <div className="mt-6">
                    <button
                        onClick={handleOpenFileClick}
                        className="flex items-center mx-auto px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
                    >
                        Import Existing File
                    </button>
                </div>
            </div>
        ) : (
          <DataTable entries={filteredEntries} onEdit={onEditEntry} onDelete={onDeleteEntry} themeId={theme.id} onRollover={onRollover} />
        )}
    </div>
  );
};

export default DatabaseTab;