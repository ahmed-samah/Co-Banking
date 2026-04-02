import React, { useState, useMemo, useEffect, useRef } from 'react';
import { MoneyChangerApplication, DocumentUpload, User } from '../../types';
import { 
    PlusIconSolid as PlusIcon, XMarkIconSolid as XMarkIcon, ArrowRightOnRectangleIconSolid as ArrowRightOnRectangleIcon, CheckIconSolid as CheckIcon, PencilIconSolid as PencilIcon, EnvelopeIconSolid as EnvelopeIcon, DocumentDuplicateIconSolid as DocumentDuplicateIcon, ArchiveBoxIconSolid as ArchiveBoxIcon, DocumentTextIconSolid as DocumentTextIcon, BanknotesIconSolid as BanknotesIcon, PhoneIconSolid as PhoneIcon, CameraIconSolid as CameraIcon, UserCircleIconSolid as UserCircleIcon, ArrowUpOnSquareIconSolid as ArrowUpOnSquareIcon,
    QuestionMarkCircleIconSolid as QuestionMarkCircleIcon, ClockIconSolid as ClockIcon, CheckCircleIconSolid as CheckCircleIcon, XCircleIconSolid as XCircleIcon
} from '../icons';
import ApplicantTimeline from './shared/ApplicantTimeline';
import ApplicationProgressBar from './shared/ApplicationProgressBar';
import EditProfileModal from './shared/EditProfileModal';

interface ApplicantPortalProps {
    applications: MoneyChangerApplication[];
    setApplications: React.Dispatch<React.SetStateAction<MoneyChangerApplication[]>>;
    onNewApplicationClick: () => void;
    onEditApplication: (app: MoneyChangerApplication) => void;
    registeredUsers: User[];
    setRegisteredUsers: React.Dispatch<React.SetStateAction<User[]>>;
    loggedInApplicant: User | null;
    setLoggedInApplicant: React.Dispatch<React.SetStateAction<User | null>>;
}

const ApplicantPortal: React.FC<ApplicantPortalProps> = ({ applications, setApplications, onNewApplicationClick, onEditApplication, registeredUsers, setRegisteredUsers, loggedInApplicant, setLoggedInApplicant }) => {
    const [isRegistering, setIsRegistering] = useState(false);
    const [authData, setAuthData] = useState({ username: '', password: '', name: '' });
    const [error, setError] = useState('');
    const [selectedPortalAppId, setSelectedPortalAppId] = useState<number | null>(null);
    const docUploadRef = useRef<HTMLInputElement>(null);
    const avatarUploadRef = useRef<HTMLInputElement>(null);
    const [docIdToUpload, setDocIdToUpload] = useState<string | null>(null);
    const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

    const myApplications = useMemo(() => {
        if (!loggedInApplicant) return [];
        return applications.filter(app => app.applicantUsername === loggedInApplicant.username);
    }, [applications, loggedInApplicant]);
    
    useEffect(() => {
      if (myApplications.length > 0 && selectedPortalAppId === null) {
        setSelectedPortalAppId(myApplications[0].id);
      }
      if (selectedPortalAppId && !myApplications.some(app => app.id === selectedPortalAppId)) {
        setSelectedPortalAppId(myApplications.length > 0 ? myApplications[0].id : null);
      }
    }, [myApplications, selectedPortalAppId]);

    const selectedApplication = useMemo(() => {
        if (!selectedPortalAppId) return null;
        return myApplications.find(app => app.id === selectedPortalAppId);
    }, [selectedPortalAppId, myApplications]);
    
    const userContactInfo = useMemo(() => {
        if (myApplications.length === 0) return { email: 'N/A', contactNo: 'N/A' };
        const sortedApps = [...myApplications].sort((a,b) => new Date(b.submissionDate).getTime() - new Date(a.submissionDate).getTime());
        return { email: sortedApps[0].email, contactNo: sortedApps[0].contactNo };
    }, [myApplications]);

    const handleAuthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setAuthData({ ...authData, [e.target.name]: e.target.value });
        setError('');
    };

    const handleRegister = (e: React.FormEvent) => {
        e.preventDefault();
        if (registeredUsers.some(u => u.username === authData.username)) {
            setError('Username already exists.'); return;
        }
        if (!authData.username || !authData.password || !authData.name) {
            setError('All fields are required.'); return;
        }
        const newUser: User = { username: authData.username, password: authData.password, name: authData.name };
        setRegisteredUsers([...registeredUsers, newUser]);
        setLoggedInApplicant(newUser);
        setAuthData({ username: '', password: '', name: '' });
    };

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        const user = registeredUsers.find(u => u.username === authData.username && u.password === authData.password);
        if (user) {
            setLoggedInApplicant(user);
            setAuthData({ username: '', password: '', name: '' });
        } else {
            setError('Invalid username or password.');
        }
    };
    
    const handleLogout = () => {
        setLoggedInApplicant(null);
        setSelectedPortalAppId(null);
    };

    const handleFileSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file && docIdToUpload && selectedPortalAppId) {
            const reader = new FileReader();
            reader.onload = (e) => {
                setApplications(prevApps => prevApps.map(app => {
                    if (app.id !== selectedPortalAppId) return app;
                    const updatedDocs = app.documents?.map(doc => 
                        doc.id === docIdToUpload 
                        // FIX: Explicitly cast status to satisfy the stricter type required by setApplications.
                        ? { ...doc, status: 'Pending Review' as DocumentUpload['status'], fileName: file.name, uploadDate: new Date().toISOString().split('T')[0], rejectionReason: '', fileContent: e.target?.result as string, fileType: file.type } 
                        : doc
                    ) ?? [];
                    return { ...app, documents: updatedDocs };
                }));
                alert(`File "${file.name}" uploaded successfully. It is now pending review.`);
            };
            reader.readAsDataURL(file);
        }
        setDocIdToUpload(null);
        if (event.target) event.target.value = '';
    };

    const handleAvatarSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file && loggedInApplicant) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const avatarDataUrl = e.target?.result as string;
                const updatedUser = { ...loggedInApplicant, avatar: avatarDataUrl };
                setRegisteredUsers(users => users.map(u => u.username === loggedInApplicant.username ? updatedUser : u));
                setLoggedInApplicant(updatedUser);
            };
            reader.readAsDataURL(file);
        }
        if (event.target) event.target.value = '';
    };

    const handleUploadClick = (docId: string) => {
        setDocIdToUpload(docId);
        docUploadRef.current?.click();
    };

    const handleSaveProfile = (updatedUser: User) => {
        const originalUsername = loggedInApplicant?.username;
        if (!originalUsername) return;

        setRegisteredUsers(users => users.map(u => u.username === originalUsername ? {...u, ...updatedUser} : u));
        setLoggedInApplicant(prev => prev ? {...prev, ...updatedUser} : null);
        
        if (originalUsername !== updatedUser.username) {
            setApplications(apps => apps.map(app => 
                app.applicantUsername === originalUsername ? { ...app, applicantUsername: updatedUser.username } : app
            ));
        }
        setIsProfileModalOpen(false);
    };

    const getStatusTextClass = (s: DocumentUpload['status']) => ({'Missing':'text-gray-500', 'Pending Review':'text-yellow-600', 'Approved':'text-green-600', 'Rejected':'text-red-600'})[s];
    const getStatusBGClass = (s: DocumentUpload['status']) => ({'Missing':'bg-gray-100', 'Pending Review':'bg-yellow-100', 'Approved':'bg-green-100', 'Rejected':'bg-red-100'})[s];
    const getChecklistIcon = (s: DocumentUpload['status']) => {
        const classes = "h-6 w-6 " + getStatusTextClass(s);
        return ({'Missing':<QuestionMarkCircleIcon className={classes}/>, 'Pending Review':<ClockIcon className={classes}/>, 'Approved':<CheckCircleIcon className={classes}/>, 'Rejected':<XCircleIcon className={classes}/>})[s];
    };
    const getAppStatusClass = (status: MoneyChangerApplication['applicationStatus']) => {
        switch (status) {
            case 'Approved': return 'bg-green-100 text-green-800';
            case 'Rejected': case 'Withdrawn': return 'bg-red-100 text-red-800';
            case 'Pending': return 'bg-yellow-100 text-yellow-800';
            case 'Draft': return 'bg-gray-100 text-gray-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };
    const appStages = (app: MoneyChangerApplication) => [
        { name: 'Submitted', isComplete: !!app.submissionDate },
        { name: 'Fit & Proper', isComplete: !!app.daApprovalDate },
        { name: 'Supervisor Approval', isComplete: !!app.boardApprovalDate },
        { name: 'Licensed', isComplete: !!app.licenseIssueDate },
        { name: 'Commenced', isComplete: !!app.businessCommencementDate },
    ];


    if (!loggedInApplicant) {
        return (
            <div className="bg-white p-6 rounded-lg shadow-md max-w-md mx-auto">
                <h2 className="text-xl font-semibold text-center mb-4">{isRegistering ? 'Register New Account' : 'Applicant Login'}</h2>
                <form onSubmit={isRegistering ? handleRegister : handleLogin} className="space-y-4">
                    {isRegistering && (
                         <div><label className="block text-sm font-medium text-gray-700">Full Name / Company Name</label><input type="text" name="name" value={authData.name} onChange={handleAuthChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required /></div>
                    )}
                    <div><label className="block text-sm font-medium text-gray-700">Username</label><input type="text" name="username" value={authData.username} onChange={handleAuthChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required /></div>
                    <div><label className="block text-sm font-medium text-gray-700">Password</label><input type="password" name="password" value={authData.password} onChange={handleAuthChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required /></div>
                    {error && <p className="text-sm text-red-600">{error}</p>}
                    <button type="submit" className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">{isRegistering ? 'Register' : 'Login'}</button>
                </form>
                <p className="text-center text-sm mt-4">
                    {isRegistering ? 'Already have an account?' : "Don't have an account?"}
                    <button onClick={() => { setIsRegistering(!isRegistering); setError(''); }} className="ml-1 font-medium text-blue-600 hover:text-blue-500">
                        {isRegistering ? 'Login' : 'Register'}
                    </button>
                </p>
            </div>
        );
    }
    
    const stats = {
        totalApplications: myApplications.length,
        activeLicenses: myApplications.filter(a => a.applicationStatus === 'Approved').length,
        pendingSubmissions: myApplications.filter(a => a.applicationStatus === 'Pending').length,
    }
    const applicantStatus = stats.activeLicenses > 0 ? 'License Holder' : 'Applicant';

    return (
      <div className="bg-gray-50 -m-6 p-6 min-h-[calc(100vh-120px)]">
            {isProfileModalOpen && <EditProfileModal user={loggedInApplicant} onClose={() => setIsProfileModalOpen(false)} onSave={handleSaveProfile} users={registeredUsers} />}
            <input type="file" ref={docUploadRef} onChange={handleFileSelected} style={{ display: 'none' }} accept="image/*,application/pdf" />
            <input type="file" ref={avatarUploadRef} onChange={handleAvatarSelected} style={{ display: 'none' }} accept="image/*" />
            
            <header className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">My Portal</h2>
                    <p className="text-sm text-gray-600">Welcome back, {loggedInApplicant.name}</p>
                </div>
                <button onClick={handleLogout} className="flex items-center text-sm font-medium text-gray-600 hover:text-gray-900"><ArrowRightOnRectangleIcon className="h-5 w-5 mr-2" />Logout</button>
            </header>
            
            <main className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                <aside className="lg:col-span-1">
                    <div className="bg-white p-6 rounded-lg shadow-md text-center sticky top-6">
                        <div className="relative w-32 h-32 mx-auto mb-4 group">
                            {loggedInApplicant.avatar ? (
                                <img src={loggedInApplicant.avatar} alt="Profile" className="w-full h-full rounded-full object-cover"/>
                            ) : (
                                <div className="w-full h-full rounded-full bg-gray-200 flex items-center justify-center">
                                    <UserCircleIcon className="h-24 w-24 text-gray-400"/>
                                </div>
                            )}
                            <button onClick={() => avatarUploadRef.current?.click()} className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                                <CameraIcon className="h-8 w-8 text-white"/>
                            </button>
                        </div>
                        <h3 className="text-xl font-bold text-gray-900">{loggedInApplicant.name}</h3>
                        <p className="text-sm text-gray-500">@{loggedInApplicant.username}</p>
                        <span className={`mt-3 inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${applicantStatus === 'License Holder' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                            {applicantStatus}
                        </span>

                        <div className="text-left mt-6 pt-6 border-t space-y-4">
                             <div className="flex items-center gap-3">
                                <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                                <span className="text-sm text-gray-700">{userContactInfo.email}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <PhoneIcon className="h-5 w-5 text-gray-400" />
                                <span className="text-sm text-gray-700">{userContactInfo.contactNo}</span>
                            </div>
                        </div>

                        <button onClick={() => setIsProfileModalOpen(true)} className="mt-6 w-full flex items-center justify-center px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 font-medium">
                            <PencilIcon className="h-4 w-4 mr-2" /> Edit Profile
                        </button>
                    </div>
                </aside>

                <div className="lg:col-span-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                         <div className="bg-white p-4 rounded-lg shadow-sm flex items-center gap-4"><div className="p-3 bg-blue-100 rounded-full"><DocumentDuplicateIcon className="h-6 w-6 text-blue-600"/></div><div><p className="text-sm text-gray-500">Total Applications</p><p className="text-2xl font-bold text-gray-900">{stats.totalApplications}</p></div></div>
                         <div className="bg-white p-4 rounded-lg shadow-sm flex items-center gap-4"><div className="p-3 bg-green-100 rounded-full"><CheckCircleIcon className="h-6 w-6 text-green-600"/></div><div><p className="text-sm text-gray-500">Active Licenses</p><p className="text-2xl font-bold text-gray-900">{stats.activeLicenses}</p></div></div>
                         <div className="bg-white p-4 rounded-lg shadow-sm flex items-center gap-4"><div className="p-3 bg-yellow-100 rounded-full"><ClockIcon className="h-6 w-6 text-yellow-600"/></div><div><p className="text-sm text-gray-500">Pending</p><p className="text-2xl font-bold text-gray-900">{stats.pendingSubmissions}</p></div></div>
                    </div>

                    {myApplications.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-lg shadow-md">
                            <BanknotesIcon className="mx-auto h-12 w-12 text-gray-400" />
                            <h3 className="mt-2 text-lg font-medium text-gray-900">Start your application</h3>
                            <p className="mt-1 text-sm text-gray-500">You have no applications yet. Get started by creating a new one.</p>
                            <div className="mt-6">
                                <button onClick={onNewApplicationClick} className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 shadow-sm">
                                    <PlusIcon className="h-5 w-5 mr-2" />
                                    Start Your First Application
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <div className="lg:col-span-1 space-y-4">
                                <h3 className="text-lg font-semibold text-gray-800">Your Applications</h3>
                                {myApplications.map(app => {
                                    const isDraft = app.applicationStatus === 'Draft';
                                    const handleClick = () => isDraft ? onEditApplication(app) : setSelectedPortalAppId(app.id);

                                    return (
                                        <button 
                                            key={app.id} 
                                            onClick={handleClick} 
                                            className={`w-full text-left p-4 rounded-lg shadow-sm border-2 transition-all duration-200 ${selectedPortalAppId === app.id ? 'bg-white border-blue-500 shadow-lg' : 'bg-white hover:bg-gray-50 border-transparent hover:border-blue-300'}`}
                                        >
                                            <div className="flex justify-between items-start">
                                                <p className="font-semibold text-gray-800">{app.applicantName}</p>
                                                <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${getAppStatusClass(app.applicationStatus)}`}>{app.applicationStatus}</span>
                                            </div>
                                            <p className="text-sm text-gray-500 mt-1">{app.mcRefNo || '(Draft Application)'}</p>
                                            <div className="mt-3">
                                                <ApplicationProgressBar application={app} stages={appStages(app)} />
                                            </div>
                                            {isDraft && <div className="mt-3 text-right text-sm font-semibold text-blue-600">Continue Application &rarr;</div>}
                                        </button>
                                    );
                                })}
                                <button onClick={onNewApplicationClick} className="w-full mt-4 flex items-center justify-center px-4 py-2 bg-white text-blue-600 border-2 border-dashed border-gray-300 rounded-md hover:border-blue-500 hover:text-blue-700 transition-colors duration-200">
                                <PlusIcon className="h-5 w-5 mr-2" />Apply for New License
                                </button>
                            </div>
                            <div className="lg:col-span-2">
                                {!selectedApplication ? (
                                    <div className="text-center py-20 bg-white rounded-lg shadow-md h-full flex flex-col justify-center items-center">
                                        <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
                                        <h3 className="mt-2 text-lg font-medium text-gray-900">Select an Application</h3>
                                        <p className="mt-1 text-sm text-gray-500">Choose an application from the left to view its details.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        <ApplicantTimeline application={selectedApplication} />
                                        <div className="bg-white rounded-lg shadow-md p-6">
                                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Document Checklist</h3>
                                            <div className="space-y-4">
                                                {selectedApplication.documents?.map(doc => (
                                                    <div key={doc.id} className="border rounded-lg p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                                        <div className="flex items-center gap-4">
                                                            <div className={`flex-shrink-0 p-2 rounded-full ${getStatusBGClass(doc.status)}`}>{getChecklistIcon(doc.status)}</div>
                                                            <div>
                                                                <p className="font-semibold text-gray-800">{doc.name}</p>
                                                                <p className={`text-sm font-medium ${getStatusTextClass(doc.status)}`}>{doc.status === 'Approved' ? 'Reviewed' : doc.status}</p>
                                                                {doc.status === 'Rejected' && <p className="text-xs text-red-600 mt-1"><span className="font-semibold">Reason:</span> {doc.rejectionReason}</p>}
                                                            </div>
                                                        </div>
                                                        <div className="sm:ml-4 flex-shrink-0">
                                                            {(doc.status === 'Missing' || doc.status === 'Rejected') && (
                                                                <button onClick={() => handleUploadClick(doc.id)} className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700">
                                                                <ArrowUpOnSquareIcon className="h-4 w-4 mr-2" />{doc.status === 'Missing' ? 'Upload' : 'Re-upload'}
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default ApplicantPortal;