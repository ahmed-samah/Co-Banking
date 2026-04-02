import React, { useState } from 'react';
import { MoneyChangerApplication } from '../../types';
import { MagnifyingGlassIconSolid as MagnifyingGlassIcon, PlusIconSolid as PlusIcon, TableCellsIconSolid as TableCellsIcon, ViewColumnsIconSolid as ViewColumnsIcon, XCircleIconSolid as XCircleIcon } from '../icons';
import TableView from './views/Table';
import KanbanView from './views/Kanban';

interface DatabaseProps {
    applications: MoneyChangerApplication[];
    onNewApplicationClick: () => void;
    onEdit: (app: MoneyChangerApplication) => void;
    onDelete: (id: number) => void;
    onUpdateApplicationStage: (id: number, stage: string) => void;
    searchTerm: string;
    setSearchTerm: (term: string) => void;
    reportFilters: any;
    setReportFilters: (filters: any) => void;
}

const Database: React.FC<DatabaseProps> = ({ applications, onNewApplicationClick, onEdit, onDelete, onUpdateApplicationStage, searchTerm, setSearchTerm, reportFilters, setReportFilters }) => {
    const [viewMode, setViewMode] = useState('table');
    const applicationStages = (app: MoneyChangerApplication) => [
        { name: 'Submitted', isComplete: !!app.submissionDate },
        { name: 'Fit & Proper', isComplete: !!app.daApprovalDate },
        { name: 'Supervisor Approval', isComplete: !!app.boardApprovalDate },
        { name: 'Licensed', isComplete: !!app.licenseIssueDate },
        { name: 'Commenced', isComplete: !!app.businessCommencementDate },
    ];

    const activeFilters = [
        reportFilters.status && `Status: ${reportFilters.status}`,
        reportFilters.submissionMonth && `Month: ${new Date(reportFilters.submissionMonth + '-02').toLocaleString('default', { month: 'long', year: 'numeric' })}`
    ].filter(Boolean);


    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">MC Applications Database</h2>
                <div className="flex items-center gap-4">
                    <div className="flex items-center bg-gray-100 p-1 rounded-lg">
                        <button onClick={() => setViewMode('table')} className={`p-2 rounded-md ${viewMode === 'table' ? 'bg-white shadow' : ''}`}><TableCellsIcon className="h-5 w-5" /></button>
                        <button onClick={() => setViewMode('kanban')} className={`p-2 rounded-md ${viewMode === 'kanban' ? 'bg-white shadow' : ''}`}><ViewColumnsIcon className="h-5 w-5" /></button>
                    </div>
                    <button onClick={onNewApplicationClick} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"><PlusIcon className="h-5 w-5 mr-2" />NEW APPLICATION</button>
                </div>
            </div>
             <div className="mb-4">
                <div className="relative max-w-sm">
                    <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input 
                        type="text" 
                        placeholder="Search by name, reference, assignee..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
                    />
                </div>
            </div>
             {activeFilters.length > 0 && (
                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between">
                    <div>
                        <span className="font-semibold text-sm text-blue-800">Active Filters: </span>
                        <span className="text-sm text-blue-700">{activeFilters.join(' | ')}</span>
                    </div>
                    <button 
                        onClick={() => setReportFilters({ status: null, submissionMonth: null })}
                        className="flex items-center text-sm font-medium text-red-600 hover:text-red-800"
                    >
                        <XCircleIcon className="h-4 w-4 mr-1"/>
                        Clear Filters
                    </button>
                </div>
            )}
            {viewMode === 'table' ? <TableView applications={applications} onEdit={onEdit} onDelete={onDelete} stagesGetter={applicationStages} /> : <KanbanView applications={applications} onUpdateStage={onUpdateApplicationStage} onEdit={onEdit} />}
        </div>
    );
};

export default Database;