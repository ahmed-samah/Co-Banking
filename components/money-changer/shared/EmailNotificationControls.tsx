import React from 'react';
import { MoneyChangerApplication } from '../../../types';
import { EnvelopeIconSolid as EnvelopeIcon } from '../../icons';

interface EmailNotificationControlsProps {
    step: { title: string };
    formData: Partial<MoneyChangerApplication>;
}

const EmailNotificationControls: React.FC<EmailNotificationControlsProps> = ({ step, formData }) => {
    if (!formData.email) {
        return null; // Don't show if no email
    }

    const sendEmail = (subject: string, body: string) => {
        alert(`Email Sent!\n\nTo: ${formData.email}\nSubject: ${subject}\n\n${body}`);
    };

    const handleApprovalNotify = () => {
        const subject = `Update on your application: ${step.title} Approved`;
        const body = `Dear ${formData.applicantName},\n\nWe are pleased to inform you that your application has been approved for the "${step.title}" stage.\n\nRegards,\nAccounting App Team`;
        sendEmail(subject, body);
    };
    
    const handleRejectionNotify = () => {
         const subject = `Update on your application: ${step.title} Needs Attention`;
         const body = `Dear ${formData.applicantName},\n\nRegarding the "${step.title}" stage of your application, there are items that need your attention. Please check the remarks in the portal for more details.\n\nRegards,\nAccounting App Team`;
         sendEmail(subject, body);
    };

    const handleInfoRequest = () => {
        const customMessage = prompt("Please enter the information you are requesting from the applicant:", "We require additional documentation for this stage.");
        if (customMessage) {
            const subject = `Information Request for your Application`;
            const body = `Dear ${formData.applicantName},\n\nWe require more information for the "${step.title}" stage of your application:\n\n"${customMessage}"\n\nPlease log in to the applicant portal to provide the requested information.\n\nRegards,\nAccounting App Team`;
            sendEmail(subject, body);
        }
    };

    const approvalStatus = ('approvalKey' in step && step.approvalKey) ? formData[step.approvalKey as keyof typeof formData] : null;

    return (
        <div className="my-4 p-3 bg-gray-50 rounded-md border flex items-center justify-between flex-wrap gap-2">
            <p className="text-sm font-medium text-gray-700 flex items-center"><EnvelopeIcon className="h-5 w-5 mr-2 text-gray-500"/>Email Applicant</p>
            <div className="flex items-center gap-2">
                {approvalStatus === 'YES' && <button type="button" onClick={handleApprovalNotify} className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200">Notify of Approval</button>}
                {approvalStatus === 'NO' && <button type="button" onClick={handleRejectionNotify} className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200">Notify of Rejection</button>}
                <button type="button" onClick={handleInfoRequest} className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200">Request Information</button>
            </div>
        </div>
    );
};

export default EmailNotificationControls;