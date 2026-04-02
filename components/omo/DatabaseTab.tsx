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
}

const DatabaseTab: React.FC<DatabaseTabProps> = ({ theme, onAddEntry, onEditEntry, onDeleteEntry }) => {
  const setEntriesForTheme = useAppStore(state => state.setEntriesForTheme);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [dbStatus, setDbStatus] = useState<'connected' | 'disconnected'>('disconnected');
  const [fileName, setFileName] = useState<string | null>(null);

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
    const todayString = today.toISOString().split('T')[0];

    return theme.entries.map(entry => {
        // Respect manually set statuses from the form that are valid for OMO
        const manualStatus = entry.status;
        if (manualStatus && theme.statuses?.includes(manualStatus)) {
            return entry;
        }

        let temporalStatus = 'Allotted';
        if (todayString > entry.maturityDate) {
            temporalStatus = 'Matured';
        }

        return {
            ...entry,
            status: temporalStatus,
        };
    });
  }, [theme.entries, theme.statuses]);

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
          <DataTable entries={processedEntries} onEdit={onEditEntry} onDelete={onDeleteEntry} themeId={theme.id} />
        )}
    </div>
  );
};

export default DatabaseTab;