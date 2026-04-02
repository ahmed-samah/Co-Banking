import { DocumentUpload, Task } from '../../types';

export const initialDocuments: DocumentUpload[] = [
    { id: 'policeReport', name: 'Police Report', status: 'Missing', stage: 1 },
    { id: 'miraClearance', name: 'MIRA Clearance', status: 'Missing', stage: 1 },
    { id: 'courtReport', name: 'Court Report', status: 'Missing', stage: 1 },
    { id: 'bmlReference', name: 'BML Reference', status: 'Missing', stage: 1 },
    { id: 'mibReference', name: 'MIB Reference', status: 'Missing', stage: 1 },
    { id: 'businessPlan', name: 'Business Plan', status: 'Missing', stage: 2 },
    { id: 'agreement', name: 'Signed Agreement', status: 'Missing', stage: 5 },
];

export const teamMembers = ['Mohamed Affaan', 'Rushaha Ahmed', 'Ishan Mohamed', 'Unassigned'];

export const ALL_TASKS: Omit<Task, 'completed'>[] = [
    // Stage 1
    { id: 'verifyPoliceReport', name: 'Verify Police Report', stage: 1 },
    { id: 'verifyMiraClearance', name: 'Verify MIRA Clearance', stage: 1 },
    { id: 'verifyCourtReport', name: 'Verify Court Report', stage: 1 },
    { id: 'verifyBmlReference', name: 'Verify BML Reference', stage: 1 },
    { id: 'verifyMibReference', name: 'Verify MIB Reference', stage: 1 },
    // Stage 2
    { id: 'reviewBusinessPlan', name: 'Review Business Plan for completeness', stage: 2 },
    { id: 'assessFinancials', name: 'Assess Financial Projections', stage: 2 },
    // Stage 4
    { id: 'prepareBoardPaper', name: 'Prepare Board Paper', stage: 4 },
    { id: 'submitToBoard', name: 'Submit to Board', stage: 4 },
    { id: 'recordBoardDecision', name: 'Record Board Decision', stage: 4 },
    // Stage 5
    { id: 'confirmLicenseFee', name: 'Confirm License Fee Payment', stage: 5 },
    { id: 'confirmDeposit', name: 'Confirm Deposit Payment', stage: 5 },
    { id: 'verifyAgreement', name: 'Verify Signed Agreement', stage: 5 },
    { id: 'issueLicense', name: 'Issue License Certificate', stage: 5 },
    // Stage 6
    { id: 'receiveCommencement', name: 'Receive Commencement Notification', stage: 6 },
    { id: 'updateStatusActive', name: 'Update Status to Active in system', stage: 6 },
];

export const getInitialTasks = (): Task[] => 
    ALL_TASKS.map(task => ({ ...task, completed: false }));
