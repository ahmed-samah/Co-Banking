import React from 'react';
import { CheckCircleIconSolid as CheckCircleIcon, XCircleIconSolid as XCircleIcon, CheckIconSolid as CheckIcon, XMarkIconSolid as XMarkIcon } from '../../icons';

interface ApprovalControlsProps {
    approvalStatus: string | undefined;
    onApprove: () => void;
    onReject: () => void;
    onReset: () => void;
}

const ApprovalControls: React.FC<ApprovalControlsProps> = ({ approvalStatus, onApprove, onReject, onReset }) => {
    if (approvalStatus === 'YES') {
        return (
            <div className="flex items-center gap-2">
                <span className="flex items-center text-green-600 font-semibold"><CheckCircleIcon className="h-6 w-6 mr-1" /> Approved</span>
                <button type="button" onClick={onReset} className="text-xs text-gray-500 hover:underline">(reset)</button>
            </div>
        );
    }
    if (approvalStatus === 'NO') {
        return (
            <div className="flex items-center gap-2">
                <span className="flex items-center text-red-600 font-semibold"><XCircleIcon className="h-6 w-6 mr-1" /> Rejected</span>
                <button type="button" onClick={onReset} className="text-xs text-gray-500 hover:underline">(reset)</button>
            </div>
        );
    }
    return (
        <div className="flex items-center gap-2">
            <button type="button" onClick={onApprove} className="px-3 py-1 bg-green-500 text-white rounded-md hover:bg-green-600 text-sm font-semibold flex items-center gap-1"><CheckIcon className="h-4 w-4" /> Approve</button>
            <button type="button" onClick={onReject} className="px-3 py-1 bg-red-500 text-white rounded-md hover:bg-red-600 text-sm font-semibold flex items-center gap-1"><XMarkIcon className="h-4 w-4" /> Reject</button>
        </div>
    );
};

export default ApprovalControls;