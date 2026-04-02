import React, { useState, useRef } from 'react';
import { MoneyChangerApplication, DocumentUpload, User, Task, DocumentVersion } from '../../types';
import { XMarkIconSolid as XMarkIcon, CheckIconSolid as CheckIcon, EyeIconSolid as EyeIcon, ArchiveBoxIconSolid as ArchiveBoxIcon, ArrowUpOnSquareIconSolid as ArrowUpOnSquareIcon, CheckCircleIconSolid as CheckCircleIcon, XCircleIconSolid as XCircleIcon } from '../icons';
import HelpTooltip from './shared/HelpTooltip';
import ApprovalControls from './shared/ApprovalControls';
import EmailNotificationControls from './shared/EmailNotificationControls';
import TaskChecklist from './shared/TaskChecklist';
import { initialDocuments, teamMembers } from './data';

const formFields = {
    'Basic Details': [{ name: 'mcRefNo', label: 'MC. REF. NO.', type: 'text', help: 'The official reference number for the application, e.g., MC/BC/24/1.' }, { name: 'mcNo', label: 'MC No.', type: 'text' }, { name: 'applicantName', label: 'Applicant/Company Name', type: 'text', colSpan: 2, required: true }, { name: 'submissionDate', label: 'Submission Date', type: 'date', required: true }, { name: 'idNo', label: 'ID. No', type: 'text', required: true }, { name: 'contactNo', label: 'Contact No', type: 'text', required: true }, { name: 'email', label: 'Email', type: 'text', required: true }, { name: 'assignedTo', label: 'Assigned To', type: 'select', options: [] as string[] }],
    'Stage 1: Fit and Proper': [{ name: 'policeReportDate', label: 'Police Report Date', type: 'date', required: true }, { name: 'miraDate', label: 'MIRA Date', type: 'date', required: true }, { name: 'courtDate', label: 'Court Date', type: 'date', required: true }, { name: 'bmlDate', label: 'BML Date', type: 'date', required: true }, { name: 'mibDate', label: 'MIB Date', type: 'date', required: true }, { name: 'depositAmount', label: 'Deposit Amount', type: 'number', help: 'Initial security deposit amount required for the license.', required: true }, { name: 'daSubmissionDate', label: 'D/A Submission Date', type: 'date', required: true }, { name: 'daApproved', label: 'D/A Approved', type: 'select', options: ['', 'YES', 'NO'] }, { name: 'daApprovalDate', label: 'D/A Approval Date', type: 'date' }, { name: 'stage1Remarks', label: 'Remarks', type: 'textarea', colSpan: 2 }],
    'Stage 2-3: Business Plan': [{ name: 'businessPlanSubmittedDate', label: 'Submitted Date', type: 'date', required: true }, { name: 'businessPlanApproved', label: 'D/A Approved', type: 'select', options: ['', 'YES', 'NO'] }, { name: 'businessPlanApprovalDate', label: 'D/A Approval Date', type: 'date' }, { name: 'stage23Remarks', label: 'Remarks', type: 'textarea', colSpan: 2 }],
    'Stage 4: Supervisor Approval': [{ name: 'submittedToBoardDate', label: 'Submitted Date', type: 'date', required: true }, { name: 'boardApproved', label: 'Supervisor Approved', type: 'select', options: ['', 'YES', 'NO'] }, { name: 'boardApprovalDate', label: 'Supervisor Approval Date', type: 'date' }, { name: 'stage4Remarks', label: 'Remarks', type: 'textarea', colSpan: 2 }],
    'Stage 5: License & Agreement': [{ name: 'licenseFeePaid', label: 'License Fee Paid', type: 'select', options: ['', 'YES', 'NO'] }, { name: 'licenseFeePaymentDate', label: 'Payment Date', type: 'date' }, { name: 'depositPaid', label: 'Deposit Paid', type: 'select', options: ['', 'YES', 'NO'] }, { name: 'depositPaymentDate', label: 'Payment Date', type: 'date' }, { name: 'agreementSigned', label: 'Agreement Signed', type: 'select', options: ['', 'YES', 'NO'] }, { name: 'agreementSignDate', label: 'Sign Date', type: 'date' }, { name: 'licenseIssued', label: 'License Issued', type: 'select', options: ['', 'YES', 'NO'] }, { name: 'licenseIssueDate', label: 'Issue Date', type: 'date' }, { name: 'stage5Remarks', label: 'Remarks', type: 'textarea', colSpan: 2 }],
    'Stage 6: Commencement': [{ name: 'businessCommenced', label: 'Business Commenced', type: 'select', options: ['', 'YES', 'NO'] }, { name: 'businessCommencementDate', label: 'Commencement Date', type: 'date' }, { name: 'stage6Remarks', label: 'Remarks', type: 'textarea', colSpan: 2 }],
    'Stage 7: Annual Fee': [{ name: 'annualFee2025', label: '2025', type: 'select', options: ['', 'YES', 'NO'] }, { name: 'annualFee2026', label: '2026', type: 'select', options: ['', 'YES', 'NO'] }],
    'Final Status': [{ name: 'applicationStatus', label: 'Application Status', type: 'select', options: ['Pending', 'Approved', 'Rejected', 'Withdrawn', 'Draft'] }],
} as const;

const wizardSteps = [
    { title: 'Basic Details', fields: formFields['Basic Details'], stageNumber: 0 },
    { title: 'Fit & Proper', fields: formFields['Stage 1: Fit and Proper'], stageNumber: 1, approvalKey: 'daApproved', approvalDateKey: 'daApprovalDate' },
    { title: 'Business Plan', fields: formFields['Stage 2-3: Business Plan'], stageNumber: 2, approvalKey: 'businessPlanApproved', approvalDateKey: 'businessPlanApprovalDate' },
    { title: 'Supervisor Approval', fields: formFields['Stage 4: Supervisor Approval'], stageNumber: 4, approvalKey: 'boardApproved', approvalDateKey: 'boardApprovalDate' },
    { title: 'Licensing', fields: formFields['Stage 5: License & Agreement'], stageNumber: 5 },
    { title: 'Commencement', fields: formFields['Stage 6: Commencement'], stageNumber: 6 },
    { title: 'Annual Fees', fields: formFields['Stage 7: Annual Fee'], stageNumber: 7 },
    { title: 'Final Review', fields: formFields['Final Status'], isNotes: true, stageNumber: 8 },
] as const;


interface ApplicationFormProps {
    data: MoneyChangerApplication | null;
    onClose: () => void;
    onSave: (data: Partial<MoneyChangerApplication>) => void;
    loggedInApplicant: User | null;
    teamMembers: string[];
}

const ApplicationForm: React.FC<ApplicationFormProps> = ({ data, onClose, onSave, loggedInApplicant, teamMembers }) => {
    
    const [formData, setFormData] = useState<Partial<MoneyChangerApplication>>(() => {
        // FIX: Explicitly type `initial` to allow adding properties like `applicantName`.
        const initial: Partial<MoneyChangerApplication> = data || { documents: JSON.parse(JSON.stringify(initialDocuments)) };
        if (!data && loggedInApplicant) {
            initial.applicantName = loggedInApplicant.name;
        }
        return initial;
    });

    const [documents, setDocuments] = useState<DocumentUpload[]>(data?.documents || JSON.parse(JSON.stringify(initialDocuments || [])));
    const [tasks, setTasks] = useState<Task[]>(data?.tasks || []);
    const [currentStep, setCurrentStep] = useState(0);
    const [mentionQuery, setMentionQuery] = useState('');
    const [showMentions, setShowMentions] = useState(false);
    const remarksRef = useRef<HTMLTextAreaElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [previewingDoc, setPreviewingDoc] = useState<DocumentUpload | DocumentVersion | null>(null);
    const [validationError, setValidationError] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [uploadTargetDocId, setUploadTargetDocId] = useState<string | null>(null);

    const handleApproval = (approvalKey: string, approvalDateKey: string, status: 'YES' | 'NO' | '') => {
        setFormData(prev => ({
            ...prev,
            [approvalKey]: status,
            [approvalDateKey]: status === 'YES' ? new Date().toISOString().split('T')[0] : '',
        }));
    };
    
    const validateStep = (stepIndex: number) => {
        const step = wizardSteps[stepIndex];
        
        if (!('fields' in step)) return true;
        const fields = step.fields;
        if (!Array.isArray(fields)) return true;
        
        for (const field of fields) {
            if (field.required) {
                const value = formData[field.name as keyof typeof formData];
                if (value === '' || value === undefined || value === null) {
                    setValidationError(`Field "${field.label}" in the "${step.title}" section is required.`);
                    return false;
                }
            }
        }
        
        const stageDocs = documents.filter(doc => doc.stage === step.stageNumber);
        if (stageDocs.some(doc => doc.status === 'Missing' || doc.status === 'Rejected')) {
            setValidationError(`All documents in the "${step.title}" section must be uploaded and approved.`);
            return false;
        }

        const stageTasks = tasks.filter(task => task.stage === step.stageNumber);
        if (stageTasks.length > 0 && stageTasks.some(task => !task.completed)) {
            setValidationError(`All checklist items in the "${step.title}" section must be completed to proceed.`);
            return false;
        }

        setValidationError(null);
        return true;
    };

    const handleNext = () => {
        if (validateStep(currentStep)) {
            setCurrentStep(s => Math.min(wizardSteps.length - 1, s + 1));
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        const isNumber = (e.target as HTMLInputElement).type === 'number';
        setFormData(prev => ({ ...prev, [name]: isNumber ? parseFloat(value) || '' : value }));
        setValidationError(null);
        
        if (name === 'overallRemarks') {
            // FIX: Cast event target to HTMLTextAreaElement to access selectionStart.
            const target = e.target as HTMLTextAreaElement;
            const cursorPos = target.selectionStart;
            if (cursorPos === null) return;
            const textUpToCursor = value.substring(0, cursorPos);
            const mentionMatch = textUpToCursor.match(/@(\w*)$/);
            if (mentionMatch) {
                setShowMentions(true); setMentionQuery(mentionMatch[1].toLowerCase());
            } else { setShowMentions(false); }
        }
    };

    const handleMentionSelect = (name: string) => {
        const textarea = remarksRef.current;
        if (!textarea) return;
        const text = formData.overallRemarks || '';
        const cursorPos = textarea.selectionStart;
        if (cursorPos === null) return;
        const textUpToCursor = text.substring(0, cursorPos);
        const atIndex = textUpToCursor.lastIndexOf('@');
        const newText = text.substring(0, atIndex) + `@${name} ` + text.substring(cursorPos);
        setFormData(prev => ({...prev, overallRemarks: newText}));
        setShowMentions(false);
        textarea.focus();
    };

    const handleFinalSubmit = (e: React.FormEvent) => { 
        e.preventDefault(); 
        onSave({ ...formData, documents, tasks });
    };
    
    const handleSaveDraft = () => {
        onSave({ ...formData, documents, tasks, applicationStatus: 'Draft' });
    };

    const handleToggleTask = (taskId: string) => {
        const isCompleting = !tasks.find(t => t.id === taskId)?.completed;
        setTasks(currentTasks => currentTasks.map(task => task.id === taskId ? { ...task, completed: !task.completed } : task));

        const taskToDocMap: { [key: string]: string } = { verifyPoliceReport: 'policeReport', verifyMiraClearance: 'miraClearance', verifyCourtReport: 'courtReport', verifyBmlReference: 'bmlReference', verifyMibReference: 'mibReference', reviewBusinessPlan: 'businessPlan', verifyAgreement: 'agreement' };
        const docId = taskToDocMap[taskId];
        if (docId) {
            setDocuments(docs => docs.map(d => (d.id === docId) ? { ...d, status: isCompleting ? 'Approved' : 'Pending Review' } : d));
        }
    };

    const handleUploadButtonClick = (docId: string) => { setUploadTargetDocId(docId); fileInputRef.current?.click(); };
    
    const processFiles = (files: FileList) => {
        const process = (file: File, targetDocId: string) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const newVersion: DocumentVersion = { fileName: file.name, uploadDate: new Date().toISOString().split('T')[0], fileContent: e.target?.result as string, fileType: file.type };
                setDocuments(docs => docs.map(doc => doc.id === targetDocId ? { ...doc, status: 'Pending Review', rejectionReason: '', ...newVersion, history: [...(doc.history || []), { fileName: doc.fileName!, uploadDate: doc.uploadDate!, fileContent: doc.fileContent!, fileType: doc.fileType! }] } : doc));
            };
            reader.readAsDataURL(file);
        };
        if (uploadTargetDocId && files.length > 0) process(files[0], uploadTargetDocId);
        else Array.from(files).forEach(file => { const doc = documents.find(d => file.name.toLowerCase().includes(d.id.toLowerCase())); if (doc) process(file, doc.id); });
        setUploadTargetDocId(null);
    };

    const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => { if (e.target.files) processFiles(e.target.files); e.target.value = ''; };
    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); setIsDragging(false); if (e.dataTransfer.files) processFiles(e.dataTransfer.files); };
    const updateDocStatus = (docId: string, status: DocumentUpload['status']) => { let reason = ''; if (status === 'Rejected') { reason = prompt("Reason for rejection:") ?? ''; if (reason === null) return; } setDocuments(docs => docs.map(d => d.id === docId ? {...d, status, rejectionReason: reason} : d)); };
    
    const getStatusClass = (s: DocumentUpload['status']) => ({'Missing':'text-gray-500', 'Pending Review':'text-yellow-600', 'Approved':'text-green-600', 'Rejected':'text-red-600'})[s];
    const getStatusIcon = (s: DocumentUpload['status']) => ({'Missing':<EyeIcon className="h-5 w-5"/>, 'Pending Review':<EyeIcon className="h-5 w-5"/>, 'Approved':<CheckCircleIcon className="h-5 w-5"/>, 'Rejected':<XCircleIcon className="h-5 w-5"/>})[s];
    
    const inputClasses = "mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500";

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            {previewingDoc && <div className="fixed inset-0 bg-black bg-opacity-75 z-[60] flex justify-center items-center" onClick={() => setPreviewingDoc(null)}><div className="bg-white rounded-lg shadow-xl w-full max-w-4xl h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}><div className="p-4 border-b flex justify-between items-center"><h3 className="font-semibold">{previewingDoc.fileName}</h3><button onClick={() => setPreviewingDoc(null)}><XMarkIcon className="h-6 w-6" /></button></div><div className="flex-1 p-2">{previewingDoc.fileType?.startsWith('image/') ? <img src={previewingDoc.fileContent} alt="Preview" className="max-w-full max-h-full object-contain mx-auto" /> : previewingDoc.fileType === 'application/pdf' ? <iframe src={previewingDoc.fileContent} width="100%" height="100%" title={previewingDoc.fileName}></iframe> : <div className="p-10 text-center text-gray-600">Preview not available.</div>}</div></div></div>}
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-5xl max-h-[90vh] flex flex-col">
                <input type="file" ref={fileInputRef} onChange={handleFileSelected} style={{ display: 'none' }} multiple accept="image/*,application/pdf" />
                <div className="flex justify-between items-center mb-6"><h2 className="text-2xl font-bold text-gray-800">{data?.id ? 'Edit' : 'New'} Application: <span className="text-blue-600">{formData.applicantName}</span></h2><button onClick={onClose} className="text-gray-400 hover:text-gray-600"><XMarkIcon className="h-6 w-6" /></button></div>
                <div className="mb-6 px-4"><ol className="flex items-center w-full">{wizardSteps.map((step, i) => <li key={step.title} className={`flex w-full items-center ${i < wizardSteps.length -1 ? "after:content-[''] after:w-full after:h-1 after:border-b after:border-gray-200 after:border-1 after:inline-block" : ''} ${i <= currentStep ? 'text-blue-600 after:border-blue-200' : 'text-gray-500'}`}><button onClick={() => setCurrentStep(i)} className="flex flex-col items-center"><span className={`flex items-center justify-center w-8 h-8 rounded-full shrink-0 ${i <= currentStep ? 'bg-blue-100' : 'bg-gray-100'}`}>{i < currentStep ? <CheckIcon className="w-5 h-5 text-blue-600" /> : <span className="text-sm font-semibold">{i+1}</span>}</span><span className="text-xs text-center mt-2 w-20">{step.title.split(':')[0]}</span></button></li>)}</ol></div>
                <div className="flex-1 overflow-y-auto pr-4 -mr-4">
                    {validationError && <div className="p-3 mb-4 bg-red-100 border border-red-300 text-red-800 rounded-md">{validationError}</div>}
                    <form onSubmit={handleFinalSubmit} id="main-form" className="space-y-6">
                    {wizardSteps.map((step, i) => (
                        <div key={step.title} className={currentStep === i ? 'block' : 'hidden'}>
                            <fieldset><div className="flex justify-between items-center mb-4"><h3 className="text-2xl font-bold text-gray-800">{step.title}</h3>{'approvalKey' in step && step.approvalKey && <ApprovalControls approvalStatus={formData[step.approvalKey as keyof typeof formData] as any} onApprove={() => handleApproval(step.approvalKey as string, step.approvalDateKey as string, 'YES')} onReject={() => handleApproval(step.approvalKey as string, step.approvalDateKey as string, 'NO')} onReset={() => handleApproval(step.approvalKey as string, step.approvalDateKey as string, '')} />}</div>
                                <EmailNotificationControls step={step} formData={formData} />
                                {/* FIX: Cast value to prevent type error with array properties that are not rendered in this form. */}
                                {'isNotes' in step && step.isNotes && <div className="p-2 relative"><label className="block text-sm font-medium text-gray-700">Internal Notes (Overall Remarks)</label><textarea ref={remarksRef} name="overallRemarks" value={(formData.overallRemarks as string | number) || ''} onChange={handleChange} rows={5} className={inputClasses}></textarea>{showMentions && <div className="absolute bg-white border rounded shadow-lg mt-1 w-full z-10">{teamMembers.filter(m=>m.toLowerCase().includes(mentionQuery)).map(m=><div key={m} onClick={()=>handleMentionSelect(m)} className="p-2 hover:bg-gray-100 cursor-pointer">{m}</div>)}</div>}</div>}
                                {'fields' in step && Array.isArray(step.fields) && <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">{step.fields.map(field => {
                                  const isReadOnly = (field.name === 'mcRefNo' || field.name === 'mcNo') && !data?.id;
                                  return (
                                    <div key={field.name} className={field.colSpan === 2 ? 'md:col-span-2' : ''}>
                                        <div className="flex items-center"><label className="block text-sm font-medium text-gray-700">{field.label}</label>{field.help && <HelpTooltip text={field.help} />}</div>
                                        {field.type === 'select' ? <select name={field.name} value={(formData[field.name as keyof typeof formData] as string | number) || ''} onChange={handleChange} className={inputClasses}>
                                        {(field.name === 'assignedTo' ? teamMembers : ('options' in field ? field.options : [])).map(o => <option key={o} value={o}>{o || 'Select...'}</option>)}
                                        </select> 
                                        : field.type === 'textarea' ? <textarea name={field.name} value={(formData[field.name as keyof typeof formData] as string | number) || ''} onChange={handleChange} rows={2} className={inputClasses}></textarea> 
                                        : <input type={field.type || 'text'} name={field.name} value={(formData[field.name as keyof typeof formData] as string | number) || ''} onChange={!isReadOnly ? handleChange : undefined} readOnly={isReadOnly} placeholder={isReadOnly ? 'Auto-generated' : ''} className={`${inputClasses} ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : ''}`} />}
                                    </div>);
                                })}</div>}
                                <div className={`mt-6 border-t pt-4 p-4 rounded-lg transition-colors ${isDragging ? 'bg-blue-50 border-blue-400 border-2 border-dashed' : 'bg-white'}`} onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }} onDragLeave={() => setIsDragging(false)} onDrop={handleDrop}>
                                    <div className={`text-center text-gray-500 mb-4 ${isDragging ? 'pointer-events-none' : ''}`}><h3 className="text-lg font-medium text-gray-800 mb-2">Required Documents</h3><p className="text-sm">Drag & drop files, or use upload buttons.</p></div>
                                    <div className={`space-y-3 ${isDragging ? 'pointer-events-none' : ''}`}>
                                        {documents.filter(d => d.stage === step.stageNumber).map(doc => (
                                            <div key={doc.id} className="flex items-start justify-between p-3 rounded-md bg-gray-50 border">
                                                <div><div className={`flex items-center gap-2 font-medium ${getStatusClass(doc.status)}`}>{getStatusIcon(doc.status)} {doc.name}</div>{doc.fileName && <p className="text-xs text-gray-500 pl-7">{doc.fileName} ({doc.uploadDate})</p>}{doc.status === 'Rejected' && <p className="text-xs text-red-500 pl-7 font-semibold">Reason: {doc.rejectionReason}</p>}</div>
                                                <div className="flex items-center gap-2">{doc.fileContent && <button type="button" onClick={() => setPreviewingDoc(doc)}><EyeIcon className="h-5 w-5" /></button>}{doc.history?.length && <button type="button" onClick={() => setPreviewingDoc(doc.history[doc.history.length -1])}><ArchiveBoxIcon className="h-5 w-5" /></button>}{ (doc.status === 'Missing' || doc.status === 'Rejected') && <button type="button" onClick={() => handleUploadButtonClick(doc.id)}><ArrowUpOnSquareIcon className="h-5 w-5"/></button>}{doc.status === 'Pending Review' && <><button type="button" onClick={()=>updateDocStatus(doc.id, 'Approved')}><CheckCircleIcon className="h-5 w-5"/></button><button type="button" onClick={()=>updateDocStatus(doc.id, 'Rejected')}><XCircleIcon className="h-5 w-5"/></button></>}</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <TaskChecklist tasks={tasks.filter(t => t.stage === step.stageNumber)} onToggle={handleToggleTask} />
                            </fieldset>
                        </div>
                    ))}
                </form></div>
                <div className="mt-6 flex justify-between items-center border-t pt-4"><button type="button" onClick={() => setCurrentStep(s => Math.max(0, s-1))} disabled={currentStep === 0} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 disabled:opacity-50 font-medium">Previous</button><div className="flex items-center gap-2"><button type="button" onClick={onClose} className="px-4 py-2 bg-transparent text-red-600 rounded-md hover:bg-red-50 font-medium">Close</button><button type="button" onClick={handleSaveDraft} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 font-medium">Save Draft</button>{currentStep === wizardSteps.length - 1 ? <button type="submit" form="main-form" className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 shadow-sm font-semibold">Submit Application</button> : <button type="button" onClick={handleNext} className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-semibold">{currentStep === wizardSteps.length - 2 ? 'Review' : 'Next'}</button>}</div></div>
            </div>
        </div>
    );
};

export default ApplicationForm;