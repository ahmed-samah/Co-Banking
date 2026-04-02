import React from 'react';
import { MoneyChangerApplication } from '../../../types';

interface ApplicationProgressBarProps {
    application: MoneyChangerApplication;
    stages: { name: string; isComplete: boolean }[];
}

const ApplicationProgressBar: React.FC<ApplicationProgressBarProps> = ({ application, stages }) => {
    const completedMilestones = stages.filter(stage => stage.isComplete).length;
    const progress = (completedMilestones / stages.length) * 100;
    return <div className="w-full bg-gray-200 rounded-full h-2.5"><div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${progress}%` }}></div></div>;
};

export default ApplicationProgressBar;
