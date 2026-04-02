import React from 'react';
import { MoneyChangerApplication } from '../../../types';
import ActionMenu from '../../shared/ActionMenu';
import ApplicationProgressBar from '../shared/ApplicationProgressBar';

interface TableViewProps {
    applications: MoneyChangerApplication[];
    onEdit: (app: MoneyChangerApplication) => void;
    onDelete: (id: number) => void;
    stagesGetter: (app: MoneyChangerApplication) => any[];
}

const TableView: React.FC<TableViewProps> = ({ applications, onEdit, onDelete, stagesGetter }) => {
    const getStatusClass = (status: MoneyChangerApplication['applicationStatus']) => {
        switch (status) {
            case 'Approved': return 'bg-green-100 text-green-800';
            case 'Rejected': case 'Withdrawn': return 'bg-red-100 text-red-800';
            case 'Pending': return 'bg-yellow-100 text-yellow-800';
            case 'Draft': return 'bg-gray-100 text-gray-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };
    return (
        <div className="overflow-x-auto">
            <table className="min-w-full bg-white border-collapse">
                <thead className="bg-gray-50 align-top">
                    <tr className="bg-gray-100 text-xs font-bold text-gray-600 uppercase">
                         <th rowSpan={2} className="p-2 text-center border align-middle">#</th>
                         <th rowSpan={2} className="p-2 text-center border align-middle min-w-[200px]">Applicant</th>
                         <th rowSpan={2} className="p-2 text-center border align-middle">Assigned To</th>
                         <th rowSpan={2} className="p-2 text-center border align-middle min-w-[150px]">Progress</th>
                         <th rowSpan={2} className="p-2 text-center border align-middle">Status</th>
                         <th colSpan={3} className="p-2 text-center border">Key Dates</th>
                         <th rowSpan={2} className="p-2 text-center border align-middle">Actions</th>
                    </tr>
                    <tr className="bg-gray-50 text-xs font-medium text-gray-500 uppercase tracking-wider">
                        <th className="p-2 text-left border">Submitted</th>
                        <th className="p-2 text-left border">Supervisor Approved</th>
                        <th className="p-2 text-left border">License Issued</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {applications.map((app, index) => (
                        <tr key={app.id} className="text-sm text-gray-700 hover:bg-gray-50">
                            <td className="p-2 border text-center">{index + 1}</td>
                            <td className="p-2 border"><div className="font-semibold">{app.applicantName}</div><div className="text-xs text-gray-500">{app.mcRefNo}</div></td>
                            <td className="p-2 border">{app.assignedTo || 'Unassigned'}</td>
                            <td className="p-2 border align-middle"><ApplicationProgressBar application={app} stages={stagesGetter(app)} /></td>
                            <td className="p-2 border text-center"><span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusClass(app.applicationStatus)}`}>{app.applicationStatus}</span></td>
                            <td className="p-2 border">{app.submissionDate}</td>
                            <td className="p-2 border">{app.boardApprovalDate}</td>
                            <td className="p-2 border">{app.licenseIssueDate}</td>
                            <td className="p-2 border text-center">
                                <ActionMenu actions={[
                                    { label: 'View/Edit Details', onClick: () => onEdit(app) },
                                    { label: 'Delete', onClick: () => onDelete(app.id), className: 'text-red-700 hover:bg-red-100' }
                                ]}/>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default TableView;
