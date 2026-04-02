import React, { useMemo } from 'react';
import { MoneyChangerApplication } from '../../../types';
import { EyeIconSolid as EyeIcon } from '../../icons';

const KANBAN_STAGES = { BACKLOG: 'Backlog', SUPERVISOR_APPROVAL: 'Supervisor Approval', LICENSING: 'Licensing', APPROVED: 'Approved', ARCHIVED: 'Archived' };

interface KanbanViewProps {
    applications: MoneyChangerApplication[];
    onUpdateStage: (id: number, stage: string) => void;
    onEdit: (app: MoneyChangerApplication) => void;
}

const KanbanView: React.FC<KanbanViewProps> = ({ applications, onUpdateStage, onEdit }) => {
    const getStageForApp = (app: MoneyChangerApplication) => {
        if (app.applicationStatus === 'Approved') return KANBAN_STAGES.APPROVED;
        if (app.applicationStatus === 'Rejected' || app.applicationStatus === 'Withdrawn') return KANBAN_STAGES.ARCHIVED;
        if (app.boardApprovalDate) return KANBAN_STAGES.LICENSING;
        if (app.daApprovalDate) return KANBAN_STAGES.SUPERVISOR_APPROVAL;
        return KANBAN_STAGES.BACKLOG;
    };
    
    const stageApps = useMemo(() => {
        const stages: Record<string, MoneyChangerApplication[]> = { [KANBAN_STAGES.BACKLOG]: [], [KANBAN_STAGES.SUPERVISOR_APPROVAL]: [], [KANBAN_STAGES.LICENSING]: [], [KANBAN_STAGES.APPROVED]: [], [KANBAN_STAGES.ARCHIVED]: [] };
        applications.forEach(app => stages[getStageForApp(app)].push(app));
        return stages;
    }, [applications]);

    const handleDragStart = (e: React.DragEvent, appId: number) => e.dataTransfer.setData("applicationId", appId.toString());
    const handleDragOver = (e: React.DragEvent) => e.preventDefault();
    const handleDrop = (e: React.DragEvent, targetStage: string) => onUpdateStage(parseInt(e.dataTransfer.getData("applicationId")), targetStage);
    
    return (
        <div className="flex gap-4 overflow-x-auto p-2 -m-2">
            {Object.entries(stageApps).map(([stageName, apps]: [string, MoneyChangerApplication[]]) => (
                <div key={stageName} className="w-72 bg-gray-100 rounded-lg flex-shrink-0" onDragOver={handleDragOver} onDrop={(e) => handleDrop(e, stageName)}>
                    <div className="p-4 font-semibold text-gray-700 border-b">{stageName} ({apps.length})</div>
                    <div className="p-2 space-y-2 h-[60vh] overflow-y-auto">
                        {apps.map(app => (
                            <div key={app.id} draggable onDragStart={(e) => handleDragStart(e, app.id)} className="bg-white p-3 rounded-md shadow cursor-grab active:cursor-grabbing">
                                <p className="font-semibold text-sm">{app.applicantName}</p>
                                <p className="text-xs text-gray-500">{app.mcRefNo}</p>
                                <div className="mt-2 flex justify-between items-center">
                                    <span className="text-xs text-gray-600">Assigned: {app.assignedTo || 'N/A'}</span>
                                    <button onClick={() => onEdit(app)} className="text-blue-600 hover:text-blue-800"><EyeIcon className="h-4 w-4"/></button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default KanbanView;