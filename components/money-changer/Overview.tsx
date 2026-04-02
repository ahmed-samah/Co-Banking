import React from 'react';
import { MoneyChangerApplication } from '../../types';
import { ClockIconSolid as ClockIcon, ExclamationTriangleIconSolid as ExclamationTriangleIcon, CalendarDaysIconSolid as CalendarDaysIcon } from '../icons';

const CheckBadgeIcon = (props: React.SVGProps<SVGSVGElement>) => (<svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>);

interface OverviewProps {
    applications: MoneyChangerApplication[];
    onEdit: (app: MoneyChangerApplication) => void;
}

const Overview: React.FC<OverviewProps> = ({ applications, onEdit }) => {
    const pendingCount = applications.filter(a => a.applicationStatus === 'Pending').length;
    const activeLicenses = applications.filter(a => a.applicationStatus === 'Approved').length;
    const approvedThisYear = applications.filter(a => a.applicationStatus === 'Approved' && a.licenseIssueDate && new Date(a.licenseIssueDate).getFullYear() === new Date().getFullYear()).length;

    const pipeline = {
        'Stage 1: Fit & Proper': applications.filter(a => a.submissionDate && !a.daApprovalDate).length,
        'Stage 2-4: Business Plan & Supervisor': applications.filter(a => a.daApprovalDate && !a.boardApprovalDate).length,
        'Stage 5: Licensing': applications.filter(a => a.boardApprovalDate && !a.licenseIssueDate).length,
        'Stage 6: Commencement': applications.filter(a => a.licenseIssueDate && !a.businessCommencementDate).length,
    };
    
    const today = new Date();
    const staleDate = new Date();
    staleDate.setDate(today.getDate() - 15);

    const complianceData = {
        staleApps: applications.filter(a => 
            a.applicationStatus === 'Pending' && 
            new Date(a.submissionDate) < staleDate &&
            !a.boardApprovalDate
        ),
        expiringLicenses: applications.filter(a => {
            if (a.applicationStatus !== 'Approved' || !a.licenseIssueDate) return false;
            const expiryDate = new Date(a.licenseIssueDate);
            expiryDate.setFullYear(expiryDate.getFullYear() + 1);
            const daysUntilExpiry = (expiryDate.getTime() - today.getTime()) / (1000 * 3600 * 24);
            return daysUntilExpiry > 0 && daysUntilExpiry <= 90;
        }),
        feesOverdue: applications.filter(a => {
            const currentYear = today.getFullYear();
            const feeField = `annualFee${currentYear}` as keyof MoneyChangerApplication;
            return a.applicationStatus === 'Approved' && a[feeField] !== 'YES';
        })
    };

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 <div className="bg-white p-6 rounded-lg shadow-md flex items-center justify-between">
                    <div>
                        <p className="text-sm text-gray-500">Pending Applications</p>
                        <p className="text-3xl font-bold text-gray-800">{pendingCount}</p>
                    </div>
                    <div className="bg-yellow-100 p-3 rounded-full">
                        <ClockIcon className="h-6 w-6 text-yellow-600" />
                    </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md flex items-center justify-between">
                    <div>
                        <p className="text-sm text-gray-500">Active Licenses</p>
                        <p className="text-3xl font-bold text-gray-800">{activeLicenses}</p>
                    </div>
                     <div className="bg-green-100 p-3 rounded-full">
                        <CheckBadgeIcon className="h-6 w-6 text-green-600" />
                    </div>
                </div>
                 <div className="bg-white p-6 rounded-lg shadow-md flex items-center justify-between">
                    <div>
                        <p className="text-sm text-gray-500">Approved This Year</p>
                        <p className="text-3xl font-bold text-gray-800">{approvedThisYear}</p>
                    </div>
                    <div className="bg-blue-100 p-3 rounded-full">
                        <CalendarDaysIcon className="h-6 w-6 text-blue-600" />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Application Pipeline</h3>
                    <div className="flex space-x-4">
                        {Object.entries(pipeline).map(([stage, count]) => (
                            <div key={stage} className="flex-1 text-center p-4 bg-gray-50 rounded-lg">
                                <p className="text-2xl font-bold text-blue-600">{count}</p>
                                <p className="text-sm text-gray-600">{stage}</p>
                            </div>
                        ))}
                    </div>
                </div>
                 <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Compliance & Renewals</h3>
                    <div className="space-y-3">
                        <div className="flex items-start">
                            <ExclamationTriangleIcon className="h-5 w-5 text-red-500 mr-3 mt-0.5" />
                            <div>
                                <p className="font-semibold text-gray-700">{complianceData.feesOverdue.length} Annual Fees Overdue</p>
                                <p className="text-xs text-gray-500">Licensees who haven't paid this year's fee.</p>
                            </div>
                        </div>
                        <div className="flex items-start">
                            <CalendarDaysIcon className="h-5 w-5 text-yellow-500 mr-3 mt-0.5" />
                            <div>
                                <p className="font-semibold text-gray-700">{complianceData.expiringLicenses.length} Licenses Expiring Soon</p>
                                <p className="text-xs text-gray-500">Licenses due for renewal in the next 90 days.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {complianceData.staleApps.length > 0 && (
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-lg font-semibold text-red-600 mb-4 flex items-center">
                        <ExclamationTriangleIcon className="h-5 w-5 mr-2" />
                        Stale Applications Requiring Attention
                    </h3>
                    <div className="overflow-x-auto">
                        <table className="min-w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Applicant</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Ref No.</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Days Pending</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Assigned To</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {complianceData.staleApps.map(app => (
                                    <tr key={app.id}>
                                        <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{app.applicantName}</td>
                                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{app.mcRefNo}</td>
                                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{Math.floor((today.getTime() - new Date(app.submissionDate).getTime()) / (1000 * 3600 * 24))}</td>
                                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{app.assignedTo}</td>
                                        <td className="px-4 py-3 whitespace-nowrap text-sm">
                                            <button onClick={() => onEdit(app)} className="text-blue-600 hover:text-blue-800 font-medium">View Application</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Overview;