import React from 'react';
import { MoneyChangerApplication } from '../../../types';
import { CheckIconSolid as CheckIcon } from '../../icons';

interface ApplicantTimelineProps {
    application: MoneyChangerApplication;
}

const ApplicantTimeline: React.FC<ApplicantTimelineProps> = ({ application }) => {
    const stages = [
        { name: 'Submitted', date: application.submissionDate },
        { name: 'Fit & Proper', date: application.daApprovalDate },
        { name: 'Supervisor Approval', date: application.boardApprovalDate },
        { name: 'Licensed', date: application.licenseIssueDate },
        { name: 'Commenced', date: application.businessCommencementDate },
    ];
    
    let currentStageIndex = stages.findIndex(s => !s.date);
    if (currentStageIndex === -1) {
        currentStageIndex = stages.length;
    }

    const completedSegments = Math.max(0, currentStageIndex > 0 ? currentStageIndex - 1 : (stages.every(s => s.date) ? stages.length -1 : 0));
    const totalSegments = stages.length - 1;
    const progressPercentage = totalSegments > 0 ? (completedSegments / totalSegments) * 100 : (currentStageIndex > 0 ? 100 : 0);

    return (
        <div className="p-6 bg-white rounded-lg shadow-md mb-6 overflow-x-auto">
            <h3 className="text-lg font-semibold text-gray-800 mb-8">Application Progress</h3>
            <div className="relative flex justify-between min-w-[700px]">
                <div className="absolute top-4 left-0 w-full h-0.5 bg-gray-200" aria-hidden="true"></div>
                <div className="absolute top-4 left-0 h-0.5 bg-blue-600" style={{ width: `calc(${progressPercentage}% - 2rem)` }} aria-hidden="true"></div>
                
                {stages.map((stage, i) => {
                    const isCompleted = stage.date;
                    const isCurrent = i === currentStageIndex && i < stages.length;

                    return (
                        <div key={stage.name} className="relative z-10 flex flex-col items-center text-center w-32">
                            <div 
                                className={`flex items-center justify-center w-8 h-8 rounded-full border-2 bg-white ${isCompleted ? 'bg-blue-600 border-blue-600' : ''} ${isCurrent ? 'border-blue-600' : ''} ${!isCompleted && !isCurrent ? 'border-gray-300' : ''}`}
                            >
                                {isCompleted ? <CheckIcon className="w-5 h-5 text-white" /> : isCurrent ? <div className="w-3 h-3 rounded-full bg-blue-600 animate-pulse"></div> : <div className="w-3 h-3 rounded-full bg-gray-300"></div>}
                            </div>
                            <p className={`mt-3 font-semibold text-sm ${isCompleted || isCurrent ? 'text-gray-800' : 'text-gray-500'}`}>{stage.name}</p>
                            {stage.date && <p className="text-xs text-gray-500 mt-1">{new Date(stage.date + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}</p>}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ApplicantTimeline;