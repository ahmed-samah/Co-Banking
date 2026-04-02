import React, { useState, useMemo } from 'react';
import { MoneyChangerApplication, AuditLogEntry, User, Task } from '../types';
import { EyeIconSolid as EyeIcon, TableCellsIconSolid as TableCellsIcon, ChartPieIconSolid as ChartPieIcon, UserCircleIconSolid as UserCircleIcon } from './icons';
import Overview from './money-changer/Overview';
import Database from './money-changer/Database';
import Reports from './money-changer/Reports';
import ApplicantPortal from './money-changer/ApplicantPortal';
import ApplicationForm from './money-changer/ApplicationForm';
import { getInitialTasks, ALL_TASKS, initialDocuments } from './money-changer/data';

// Mock Data
const mockApplications: MoneyChangerApplication[] = [
  {
    id: 1,
    mcRefNo: 'MC/MB/25/1',
    mcNo: 'MC/MB/25/1',
    applicantName: 'UNIVERSAL ENTERPRISES',
    submissionDate: '2024-01-10',
    idNo: 'C-0123/2022',
    contactNo: '7778899',
    email: 'universal@email.com',
    policeReportDate: '2024-01-15', miraDate: '2024-01-15', courtDate: '2024-01-15', bmlDate: '2024-01-16', mibDate: '2024-01-16',
    depositAmount: 50000.00, daSubmissionDate: '2024-01-20', daApproved: 'YES', daApprovalDate: '2024-01-25', stage1Remarks: 'Cleared',
    businessPlanSubmittedDate: '2024-02-01', businessPlanApproved: 'YES', businessPlanApprovalDate: '2024-02-10', stage23Remarks: 'Ammendments made',
    submittedToBoardDate: '2024-02-15', boardApproved: 'YES', boardApprovalDate: '2024-02-20', stage4Remarks: '',
    licenseFeePaid: 'YES', licenseFeePaymentDate: '2024-03-01', depositPaid: 'YES', depositPaymentDate: '2024-03-01', agreementSigned: 'YES', agreementSignDate: '2024-03-05', licenseIssued: 'YES', licenseIssueDate: '2024-03-05', stage5Remarks: '',
    businessCommenced: 'YES', businessCommencementDate: '2024-04-01', stage6Remarks: '',
    annualFee2025: 'YES', annualFee2026: '',
    applicationStatus: 'Approved', overallRemarks: 'All stages completed. @Rushaha Ahmed please archive.',
    assignedTo: 'Mohamed Affaan',
    documents: initialDocuments.map(doc => ({...doc, status: 'Approved', fileName: `${doc.id}.pdf`, uploadDate: '2024-01-15' })),
    applicantUsername: 'universal',
    auditLog: [{ timestamp: new Date().toISOString(), user: 'System', action: 'Mock Data Initialized', details: 'Application created with mock data.' }],
    tasks: getInitialTasks().map(t => ({...t, completed: true}))
  },
   {
    id: 2,
    mcRefNo: 'MC/MB/25/2',
    mcNo: 'MC/MB/25/2',
    applicantName: 'CAPITAL TRADERS',
    submissionDate: '2025-08-05',
    idNo: 'C-0456/2023', contactNo: '7771122', email: 'capital@email.com',
    policeReportDate: '2025-08-10', miraDate: '2025-08-10', courtDate: '2025-08-11', bmlDate: '', mibDate: '',
    depositAmount: 50000.00, daSubmissionDate: '2025-08-20', daApproved: '', daApprovalDate: '', stage1Remarks: 'Pending BML/MIB reports',
    businessPlanSubmittedDate: '', businessPlanApproved: '', businessPlanApprovalDate: '', stage23Remarks: '',
    submittedToBoardDate: '', boardApproved: '', boardApprovalDate: '', stage4Remarks: '',
    licenseFeePaid: '', licenseFeePaymentDate: '', depositPaid: '', depositPaymentDate: '', agreementSigned: '', agreementSignDate: '', licenseIssued: '', licenseIssueDate: '', stage5Remarks: '',
    businessCommenced: '', businessCommencementDate: '', stage6Remarks: '',
    annualFee2025: '', annualFee2026: '',
    applicationStatus: 'Pending', overallRemarks: 'Awaiting documents from stage 1.',
    assignedTo: 'Rushaha Ahmed',
    documents: initialDocuments.map(doc => {
        if(['policeReport', 'miraClearance', 'courtReport'].includes(doc.id)){
            return {...doc, status: 'Pending Review', fileName: `${doc.id}.pdf`, uploadDate: '2025-08-10' }
        }
        if(doc.id === 'bmlReference'){
             return {...doc, status: 'Rejected', rejectionReason: 'Reference letter is outdated. Please provide a more recent one.' }
        }
        return doc;
    }),
    applicantUsername: 'capital',
    auditLog: [{ timestamp: new Date().toISOString(), user: 'System', action: 'Mock Data Initialized', details: 'Application created with mock data.' }],
    tasks: getInitialTasks().map(t => {
        if (t.stage === 1 && ['verifyPoliceReport', 'verifyMiraClearance', 'verifyCourtReport'].includes(t.id)) return {...t, completed: true };
        return t;
    })
  },
];

const TABS = ['Overview', 'Database', 'Reports', 'Applicant Portal'];

const KANBAN_STAGES = { BACKLOG: 'Backlog', SUPERVISOR_APPROVAL: 'Supervisor Approval', LICENSING: 'Licensing', APPROVED: 'Approved', ARCHIVED: 'Archived' };

const teamMembers = ['Mohamed Affaan', 'Rushaha Ahmed', 'Ishan Mohamed', 'Unassigned'];

const MoneyChangerDashboard: React.FC = () => {
    const [activeTab, setActiveTab] = useState('Overview');
    const [applications, setApplications] = useState<MoneyChangerApplication[]>(mockApplications);
    const [searchTerm, setSearchTerm] = useState('');
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalData, setModalData] = useState<MoneyChangerApplication | null>(null);

    const [registeredUsers, setRegisteredUsers] = useState<User[]>([
        { name: 'UNIVERSAL ENTERPRISES', username: 'universal', password: 'password123'},
        { name: 'sam', username: 'ss', password: 'ss'},
        { name: 'CAPITAL TRADERS', username: 'capital', password: 'password123'},
    ]);
    const [loggedInApplicant, setLoggedInApplicant] = useState<User | null>(null);
    const [reportFilters, setReportFilters] = useState<{status: string | null, submissionMonth: string | null}>({ status: null, submissionMonth: null });
    
    const filteredApplications = useMemo(() => {
        let filtered = applications;
        if (reportFilters.status) {
            filtered = filtered.filter(app => app.applicationStatus === reportFilters.status);
        }
        if (reportFilters.submissionMonth) {
            filtered = filtered.filter(app => app.submissionDate && app.submissionDate.startsWith(reportFilters.submissionMonth));
        }
        if (!searchTerm) return filtered;
        
        const lowercasedFilter = searchTerm.toLowerCase();
        return filtered.filter(app =>
          app.applicantName.toLowerCase().includes(lowercasedFilter) ||
          app.mcRefNo.toLowerCase().includes(lowercasedFilter) ||
          (app.assignedTo && app.assignedTo.toLowerCase().includes(lowercasedFilter))
        );
      }, [applications, searchTerm, reportFilters]);

    const openModal = (data: MoneyChangerApplication | null = null) => { setModalData(data); setIsModalOpen(true); };

    const handleSave = (savedData: Partial<MoneyChangerApplication>) => {
        setApplications(prev => {
            const user = loggedInApplicant?.name || 'System';
            const newAuditLog: AuditLogEntry[] = [];
            
            if (savedData.id) {
                const originalApp = prev.find(a => a.id === savedData.id);
                if (!originalApp) return prev; 
                
                const currentLog = originalApp.auditLog || [];
                newAuditLog.push(...currentLog);

                Object.keys(savedData).forEach(key => {
                    const typedKey = key as keyof MoneyChangerApplication;
                    if (['documents', 'auditLog', 'id', 'tasks'].includes(typedKey)) return;
                    
                    const originalValue = originalApp[typedKey];
                    const newValue = savedData[typedKey];

                    if (JSON.stringify(originalValue) !== JSON.stringify(newValue)) {
                        newAuditLog.push({
                            timestamp: new Date().toISOString(), user, action: 'Field Updated',
                            details: `Field '${typedKey}' changed from '${originalValue || 'empty'}' to '${newValue || 'empty'}'.`
                        });
                    }
                });
                
                savedData.documents?.forEach((newDoc, index) => {
                    const oldDoc = originalApp.documents?.[index];
                    if (oldDoc && oldDoc.status !== newDoc.status) {
                        newAuditLog.push({
                           timestamp: new Date().toISOString(), user, action: 'Document Status Update',
                           details: `Document '${newDoc.name}' status changed from '${oldDoc.status}' to '${newDoc.status}'.`
                       });
                   }
                   if (oldDoc && oldDoc.fileName !== newDoc.fileName) {
                       newAuditLog.push({
                           timestamp: new Date().toISOString(), user, action: 'Document Uploaded',
                           details: `New file '${newDoc.fileName}' uploaded for '${newDoc.name}'.`
                       });
                   }
                });

                const oldTasks = originalApp.tasks || [];
                const newTasks = savedData.tasks || [];
                newTasks.forEach(newTask => {
                    const oldTask = oldTasks.find(t => t.id === newTask.id);
                    if (oldTask && oldTask.completed !== newTask.completed) {
                        newAuditLog.push({
                            timestamp: new Date().toISOString(), user, action: 'Task Status Update',
                            details: `Task '${newTask.name}' marked as ${newTask.completed ? 'completed' : 'incomplete'}.`
                        });
                    }
                });

                if (savedData.boardApproved === 'NO') {
                    savedData.applicationStatus = 'Rejected';
                } else if (savedData.licenseIssueDate) {
                    savedData.applicationStatus = 'Approved';
                    // Ensure data consistency upon final approval
                    if (savedData.documents) {
                        savedData.documents.forEach(doc => {
                            if (doc.status !== 'Rejected') {
                               doc.status = 'Approved';
                            }
                        });
                    }
                    if (savedData.tasks) {
                        savedData.tasks.forEach(task => task.completed = true);
                    }
                }
                
                savedData.auditLog = newAuditLog;

                return prev.map(c => c.id === savedData.id ? (savedData as MoneyChangerApplication) : c);
            }
    
            // New Application Logic
            const lastAssignedApp = [...prev].reverse().find(app => app.assignedTo && teamMembers.includes(app.assignedTo!));
            const lastAssigneeIndex = lastAssignedApp ? teamMembers.indexOf(lastAssignedApp.assignedTo!) : -1;
            const nextAssignee = teamMembers[(lastAssigneeIndex + 1) % (teamMembers.length -1)];

            const year = new Date().getFullYear().toString().slice(-2);
            const prefix = `MC/MB/${year}/`;
            const maxSeq = prev
                .filter(app => app.mcRefNo.startsWith(prefix))
                .map(app => parseInt(app.mcRefNo.replace(prefix, ''), 10))
                .filter(num => !isNaN(num))
                .reduce((max, current) => (current > max ? current : max), 0);
            const newRefNo = `${prefix}${maxSeq + 1}`;

            const maxId = prev.reduce((max, app) => app.id > max ? app.id : max, 0);

            const newApplication: MoneyChangerApplication = {
                id: maxId + 1,
                mcRefNo: newRefNo, mcNo: newRefNo,
                applicantName: '', submissionDate: new Date().toISOString().split('T')[0], idNo: '', contactNo: '', email: '',
                policeReportDate: '', miraDate: '', courtDate: '', bmlDate: '', mibDate: '',
                depositAmount: 0, daSubmissionDate: '', daApproved: '', daApprovalDate: '', stage1Remarks: '',
                businessPlanSubmittedDate: '', businessPlanApproved: '', businessPlanApprovalDate: '', stage23Remarks: '',
                submittedToBoardDate: '', boardApproved: '', boardApprovalDate: '', stage4Remarks: '',
                licenseFeePaid: '', licenseFeePaymentDate: '', depositPaid: '', depositPaymentDate: '',
                agreementSigned: '', agreementSignDate: '', licenseIssued: '', licenseIssueDate: '', stage5Remarks: '',
                businessCommenced: '', businessCommencementDate: '', stage6Remarks: '',
                annualFee2025: '', annualFee2026: '',
                applicationStatus: 'Draft', overallRemarks: '',
                documents: JSON.parse(JSON.stringify(initialDocuments)),
                tasks: getInitialTasks(),
                ...savedData,
                assignedTo: savedData.assignedTo || nextAssignee,
                auditLog: [{ timestamp: new Date().toISOString(), user, action: 'Application Created', details: `Application created for ${savedData.applicantName}.` }]
            };
            
            if (loggedInApplicant && !newApplication.applicantUsername) {
                newApplication.applicantUsername = loggedInApplicant.username;
                newApplication.applicantName = loggedInApplicant.name;
            }
            
            return [newApplication, ...prev];
        });
        
        setIsModalOpen(false);
    };
    
    const handleDelete = (id: number) => {
        if (!window.confirm("Are you sure? This action cannot be undone.")) return;
        setApplications(prev => prev.filter(app => app.id !== id));
    };

    const handleUpdateApplicationStage = (appId: number, targetStage: string) => {
        setApplications(prev => prev.map(app => {
            if (app.id !== appId) return app;
            const today = new Date().toISOString().split('T')[0];
            const updatedApp = { ...app };
            switch(targetStage) {
                case KANBAN_STAGES.SUPERVISOR_APPROVAL: if (!updatedApp.daApprovalDate) updatedApp.daApprovalDate = today; break;
                case KANBAN_STAGES.LICENSING: if (!updatedApp.boardApprovalDate) updatedApp.boardApprovalDate = today; break;
                case KANBAN_STAGES.APPROVED: if (!updatedApp.licenseIssueDate) updatedApp.licenseIssueDate = today; updatedApp.applicationStatus = 'Approved'; break;
                case KANBAN_STAGES.ARCHIVED: updatedApp.applicationStatus = 'Withdrawn'; break;
                case KANBAN_STAGES.BACKLOG: updatedApp.daApprovalDate = ''; updatedApp.boardApprovalDate = ''; updatedApp.licenseIssueDate = ''; updatedApp.applicationStatus = 'Pending'; break;
            }
            return updatedApp;
        }));
    };
    
    const renderContent = () => {
        const handleStatusFilter = (status: string) => {
            setReportFilters({ status, submissionMonth: null });
            setActiveTab('Database');
        };
    
        const handleMonthFilter = (monthKey: string) => {
            setReportFilters({ status: null, submissionMonth: monthKey });
            setActiveTab('Database');
        };

        switch (activeTab) {
            case 'Overview': return <Overview applications={filteredApplications} onEdit={openModal}/>;
            case 'Database': return <Database applications={filteredApplications} onNewApplicationClick={() => openModal()} onEdit={(app) => openModal(app)} onDelete={handleDelete} onUpdateApplicationStage={handleUpdateApplicationStage} searchTerm={searchTerm} setSearchTerm={setSearchTerm} reportFilters={reportFilters} setReportFilters={setReportFilters} />;
            case 'Reports': return <Reports applications={filteredApplications} onStatusFilter={handleStatusFilter} onMonthFilter={handleMonthFilter} />;
            case 'Applicant Portal': return <ApplicantPortal 
                applications={applications} 
                setApplications={setApplications}
                onNewApplicationClick={() => openModal()}
                onEditApplication={(app) => openModal(app)}
                registeredUsers={registeredUsers}
                setRegisteredUsers={setRegisteredUsers}
                loggedInApplicant={loggedInApplicant}
                setLoggedInApplicant={setLoggedInApplicant}
                />;
            default: return null;
        }
    };

    return (
        <div className="-m-6 bg-gray-50 min-h-full">
            {isModalOpen && <ApplicationForm data={modalData} onClose={() => setIsModalOpen(false)} onSave={handleSave} loggedInApplicant={loggedInApplicant} teamMembers={teamMembers} />}
            <div className="bg-white shadow-sm"><nav className="flex space-x-8 px-6" aria-label="Tabs">{TABS.map(tab => (<button key={tab} onClick={() => setActiveTab(tab)} className={`${activeTab === tab ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}>{tab === 'Overview' && <EyeIcon className="h-5 w-5 mr-2" />}{tab === 'Database' && <TableCellsIcon className="h-5 w-5 mr-2" />}{tab === 'Reports' && <ChartPieIcon className="h-5 w-5 mr-2" />}{tab === 'Applicant Portal' && <UserCircleIcon className="h-5 w-5 mr-2" />}{tab.toUpperCase()}</button>))}</nav></div>
            <div className="p-6">{renderContent()}</div>
        </div>
    );
};

export default MoneyChangerDashboard;