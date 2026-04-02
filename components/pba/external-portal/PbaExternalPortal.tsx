
import React, { useState } from 'react';
import { useAppStore } from '../../../state/store';
import { 
    CloudArrowUpIcon, 
    DocumentCheckIcon, 
    ClockIcon, 
    CurrencyDollarIcon,
    ArrowRightOnRectangleIcon,
    PlusIcon,
    CheckCircleIcon
} from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';

// Mock Agencies
const AGENCIES = ['Ministry of Finance', 'Ministry of Education', 'Ministry of Health'];

const PbaExternalPortal: React.FC = () => {
    const [view, setView] = useState<'login' | 'dashboard' | 'new-payment' | 'success'>('login');
    const [selectedAgency, setSelectedAgency] = useState(AGENCIES[0]);
    const { addEntryToTheme, themes } = useAppStore();

    // Form State
    const [formData, setFormData] = useState({
        payee: '',
        accountNumber: '',
        bank: 'BML',
        amount: '',
        currency: 'MVR',
        invoiceRef: '',
        purpose: ''
    });

    const handleLogin = () => setView('dashboard');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        // SIMULATE DATA FLOW: Injecting into the main app's store
        const newEntry = {
            id: `ext-${Date.now()}`,
            itemNumber: `REQ-${Math.floor(Math.random() * 10000)}`,
            ref: `EXT-${Date.now().toString().slice(-6)}`,
            valueDate: new Date().toISOString().split('T')[0],
            maturityDate: new Date().toISOString().split('T')[0], // Filler
            tenor: '0',
            counterParty: formData.payee, // Supplier Name
            currency: formData.currency,
            amount: parseFloat(formData.amount),
            intRate: 0,
            interestAmount: 0,
            ownership: selectedAgency,
            status: 'Pending Approval', // Initial status flowing into MMA
            supplierId: 'external-supplier', // Mock ID
            paymentFor: formData.purpose,
            submittedBy: 'External Portal User',
            invoiceNumber: formData.invoiceRef,
            invoiceDate: new Date().toISOString().split('T')[0],
            paymentCategory: 'Professional Services'
        };

        // Add to 'pba-local-supplier' theme in the main app
        addEntryToTheme('pba-local-supplier', newEntry);
        
        setView('success');
    };

    const resetForm = () => {
        setFormData({ payee: '', accountNumber: '', bank: 'BML', amount: '', currency: 'MVR', invoiceRef: '', purpose: '' });
        setView('dashboard');
    };

    // calculate stats based on the main store data for this "agency"
    const mySubmissions = themes.find(t => t.id === 'pba-local-supplier')?.entries.filter(e => e.submittedBy === 'External Portal User' || e.ownership === selectedAgency) || [];
    const pendingCount = mySubmissions.filter(e => e.status === 'Pending Approval').length;
    const paidCount = mySubmissions.filter(e => e.status.includes('Paid')).length;

    // --- VIEWS ---

    if (view === 'login') {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
                <div className="sm:mx-auto sm:w-full sm:max-w-md">
                    <div className="mx-auto h-16 w-16 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                        <CloudArrowUpIcon className="h-10 w-10 text-white" />
                    </div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900">MOF Payment Portal</h2>
                    <p className="mt-2 text-center text-sm text-slate-600">Secure Gateway for Government Agencies</p>
                </div>

                <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                    <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-700">Select Agency</label>
                                <select 
                                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                                    value={selectedAgency}
                                    onChange={(e) => setSelectedAgency(e.target.value)}
                                >
                                    {AGENCIES.map(a => <option key={a} value={a}>{a}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700">Password</label>
                                <input type="password" value="password" readOnly className="mt-1 appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
                            </div>
                            <div>
                                <button onClick={handleLogin} className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                                    Sign in to Portal
                                </button>
                            </div>
                        </div>
                        <div className="mt-6">
                            <div className="relative">
                                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-300" /></div>
                                <div className="relative flex justify-center text-sm"><span className="px-2 bg-white text-gray-500">Authorized Personnel Only</span></div>
                            </div>
                        </div>
                    </div>
                    <div className="text-center mt-4">
                        <Link to="/" className="text-sm text-blue-600 hover:underline">← Back to MMA Internal System</Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            {/* Header */}
            <header className="bg-white shadow">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
                    <div className="flex items-center">
                        <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center mr-3">
                            <CloudArrowUpIcon className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <h1 className="text-lg font-bold text-slate-900 leading-tight">MOF Payment Portal</h1>
                            <p className="text-xs text-slate-500">{selectedAgency}</p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-4">
                        <span className="text-sm text-slate-600">User: Ahmed (Finance Officer)</span>
                        <button onClick={() => setView('login')} className="text-slate-400 hover:text-slate-600">
                            <ArrowRightOnRectangleIcon className="h-6 w-6" />
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {view === 'dashboard' && (
                    <div className="space-y-8">
                        {/* KPI Cards */}
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                            <div className="bg-white overflow-hidden shadow rounded-lg px-4 py-5 sm:p-6 flex items-center">
                                <div className="p-3 rounded-md bg-blue-500 text-white mr-4"><CurrencyDollarIcon className="h-6 w-6"/></div>
                                <div>
                                    <dt className="text-sm font-medium text-gray-500 truncate">Available Budget</dt>
                                    <dd className="mt-1 text-3xl font-semibold text-gray-900">MVR 12.5M</dd>
                                </div>
                            </div>
                            <div className="bg-white overflow-hidden shadow rounded-lg px-4 py-5 sm:p-6 flex items-center">
                                <div className="p-3 rounded-md bg-yellow-500 text-white mr-4"><ClockIcon className="h-6 w-6"/></div>
                                <div>
                                    <dt className="text-sm font-medium text-gray-500 truncate">Pending Approval</dt>
                                    <dd className="mt-1 text-3xl font-semibold text-gray-900">{pendingCount}</dd>
                                </div>
                            </div>
                            <div className="bg-white overflow-hidden shadow rounded-lg px-4 py-5 sm:p-6 flex items-center">
                                <div className="p-3 rounded-md bg-green-500 text-white mr-4"><DocumentCheckIcon className="h-6 w-6"/></div>
                                <div>
                                    <dt className="text-sm font-medium text-gray-500 truncate">Payments Processed</dt>
                                    <dd className="mt-1 text-3xl font-semibold text-gray-900">{paidCount}</dd>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <button onClick={() => setView('new-payment')} className="group relative block w-full border-2 border-gray-300 border-dashed rounded-lg p-12 text-center hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 bg-white hover:bg-gray-50 transition-colors">
                                <PlusIcon className="mx-auto h-12 w-12 text-gray-400 group-hover:text-blue-500" />
                                <span className="mt-2 block text-sm font-medium text-gray-900">Submit New Payment Request</span>
                            </button>
                            <button className="group relative block w-full border-2 border-gray-300 border-dashed rounded-lg p-12 text-center hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 bg-white hover:bg-gray-50 transition-colors">
                                <DocumentCheckIcon className="mx-auto h-12 w-12 text-gray-400 group-hover:text-green-500" />
                                <span className="mt-2 block text-sm font-medium text-gray-900">Bulk Upload (CSV/SAP)</span>
                            </button>
                        </div>

                        {/* Recent Table */}
                        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                            <div className="px-4 py-5 sm:px-6">
                                <h3 className="text-lg leading-6 font-medium text-gray-900">Recent Submissions</h3>
                            </div>
                            <div className="border-t border-gray-200">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            {['Reference', 'Payee', 'Date', 'Amount', 'Status'].map(h => (
                                                <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {mySubmissions.slice(0, 5).map((e) => (
                                            <tr key={e.id}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600 font-medium">{e.ref}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{e.counterParty}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{e.valueDate}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">MVR {e.amount.toLocaleString()}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${e.status === 'Paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                                        {e.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                        {mySubmissions.length === 0 && <tr><td colSpan={5} className="px-6 py-10 text-center text-gray-500">No submissions yet.</td></tr>}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {view === 'new-payment' && (
                    <div className="bg-white shadow sm:rounded-lg max-w-3xl mx-auto">
                        <div className="px-4 py-5 border-b border-gray-200 sm:px-6 flex justify-between items-center">
                            <h3 className="text-lg leading-6 font-medium text-gray-900">New Payment Request</h3>
                            <button onClick={() => setView('dashboard')} className="text-sm text-gray-500 hover:text-gray-700">Cancel</button>
                        </div>
                        <div className="px-4 py-5 sm:p-6">
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                                    <div className="sm:col-span-3">
                                        <label className="block text-sm font-medium text-gray-700">Payee / Vendor Name</label>
                                        <input type="text" required value={formData.payee} onChange={e => setFormData({...formData, payee: e.target.value})} className="mt-1 focus:ring-blue-500 focus:border-blue-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md" />
                                    </div>
                                    <div className="sm:col-span-3">
                                        <label className="block text-sm font-medium text-gray-700">Invoice Ref</label>
                                        <input type="text" required value={formData.invoiceRef} onChange={e => setFormData({...formData, invoiceRef: e.target.value})} className="mt-1 focus:ring-blue-500 focus:border-blue-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md" />
                                    </div>
                                    <div className="sm:col-span-3">
                                        <label className="block text-sm font-medium text-gray-700">Amount</label>
                                        <div className="mt-1 relative rounded-md shadow-sm">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <span className="text-gray-500 sm:text-sm">MVR</span>
                                            </div>
                                            <input type="number" required value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-12 sm:text-sm border-gray-300 rounded-md" placeholder="0.00" />
                                        </div>
                                    </div>
                                    <div className="sm:col-span-3">
                                        <label className="block text-sm font-medium text-gray-700">Beneficiary Bank</label>
                                        <select className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                                            <option>Bank of Maldives</option>
                                            <option>Maldives Islamic Bank</option>
                                            <option>State Bank of India</option>
                                        </select>
                                    </div>
                                    <div className="sm:col-span-6">
                                        <label className="block text-sm font-medium text-gray-700">Beneficiary Account Number</label>
                                        <input type="text" required value={formData.accountNumber} onChange={e => setFormData({...formData, accountNumber: e.target.value})} className="mt-1 focus:ring-blue-500 focus:border-blue-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md" />
                                    </div>
                                    <div className="sm:col-span-6">
                                        <label className="block text-sm font-medium text-gray-700">Purpose / Description</label>
                                        <textarea rows={3} required value={formData.purpose} onChange={e => setFormData({...formData, purpose: e.target.value})} className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"></textarea>
                                    </div>
                                    <div className="sm:col-span-6">
                                        <label className="block text-sm font-medium text-gray-700">Supporting Documents</label>
                                        <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                                            <div className="space-y-1 text-center">
                                                <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                                <div className="flex text-sm text-gray-600">
                                                    <label className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none"><span>Upload a file</span></label>
                                                    <p className="pl-1">or drag and drop</p>
                                                </div>
                                                <p className="text-xs text-gray-500">PDF, PNG, JPG up to 10MB</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="pt-5">
                                    <div className="flex justify-end">
                                        <button type="button" onClick={() => setView('dashboard')} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">Cancel</button>
                                        <button type="submit" className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">Submit Request</button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {view === 'success' && (
                    <div className="bg-white p-8 rounded-lg shadow-lg text-center max-w-lg mx-auto mt-20">
                        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-6">
                            <CheckCircleIcon className="h-10 w-10 text-green-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Request Submitted Successfully!</h2>
                        <p className="text-gray-500 mb-8">Your payment request has been securely transmitted to the MMA Core Banking System for verification and processing.</p>
                        <button onClick={resetForm} className="w-full inline-flex justify-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Submit Another</button>
                        <button onClick={() => setView('dashboard')} className="w-full mt-3 inline-flex justify-center px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50">Back to Dashboard</button>
                    </div>
                )}
            </main>
        </div>
    );
};

export default PbaExternalPortal;
