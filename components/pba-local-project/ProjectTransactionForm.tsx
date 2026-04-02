import React, { useState, useEffect, useMemo } from 'react';
import { AccountingEntry } from '../../types';
import { useAppStore } from '../../state/store';
import { XMarkIconSolid as XMarkIcon } from '../icons';

interface ProjectTransactionFormProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (entry: AccountingEntry) => void;
    transaction: AccountingEntry | null;
}

const ProjectTransactionForm: React.FC<ProjectTransactionFormProps> = ({ isOpen, onClose, onSave, transaction }) => {
    const { projects, themes, chartOfAccounts } = useAppStore();
    const fundingAccounts = chartOfAccounts.filter(acc => acc.subType === 'Nostro');
    const projectTransactions = themes.find(t => t.id === 'pba-local-project')?.entries || [];

    const getInitialData = () => {
        const prefix = 'TRN-PROJ-';
        const maxNum = projectTransactions.reduce((max, e) => {
            const num = parseInt(e.ref.replace(prefix, ''), 10);
            return num > max ? num : max;
        }, 0);
        const nextRef = `${prefix}${(maxNum + 1).toString().padStart(3, '0')}`;
        return {
            ref: nextRef, status: 'Draft', valueDate: new Date().toISOString().split('T')[0],
            transactionType: 'Payment' as 'Payment' | 'Funding',
            itemNumber: nextRef, maturityDate: new Date().toISOString().split('T')[0], tenor: '0', intRate: 0, interestAmount: 0, ownership: '',
        };
    };

    const [formData, setFormData] = useState<Partial<AccountingEntry>>(transaction || getInitialData());
    const [balanceError, setBalanceError] = useState<string | null>(null);

    useEffect(() => {
        setFormData(transaction || getInitialData());
    }, [transaction, isOpen]);
    
    const remainingBalance = useMemo(() => {
        if (!formData.projectId || !formData.currency || formData.transactionType !== 'Payment') return null;

        const project = projects.find(p => p.id === formData.projectId);
        if (!project) return 0;
        
        const budget = project.budget[formData.currency] || 0;
        const funding = projectTransactions
            .filter(t => t.projectId === formData.projectId && t.currency === formData.currency && t.transactionType === 'Funding' && t.status === 'Paid')
            .reduce((sum, t) => sum + t.amount, 0);
        const spent = projectTransactions
            .filter(t => t.projectId === formData.projectId && t.currency === formData.currency && t.transactionType === 'Payment' && t.status === 'Paid' && t.id !== formData.id)
            .reduce((sum, t) => sum + t.amount, 0);

        return budget + funding - spent;
    }, [formData.projectId, formData.currency, formData.transactionType, projects, projectTransactions, formData.id]);
    
    useEffect(() => {
        if (formData.transactionType === 'Payment' && remainingBalance !== null && formData.amount && formData.amount > remainingBalance) {
            setBalanceError(`Amount exceeds available balance of ${formData.currency} ${remainingBalance.toLocaleString()}`);
        } else {
            setBalanceError(null);
        }
    }, [formData.amount, remainingBalance, formData.transactionType, formData.currency]);


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'number' ? parseFloat(value) : value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (balanceError) {
            alert(balanceError);
            return;
        }
        onSave(formData as AccountingEntry);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-2xl" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">{transaction ? 'Edit' : 'New'} Project Transaction</h2>
                    <button onClick={onClose}><XMarkIcon className="h-6 w-6" /></button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Transaction Type</label>
                            <select name="transactionType" value={formData.transactionType || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required>
                                <option value="Payment">Payment</option>
                                <option value="Funding">Funding</option>
                            </select>
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-700">Project</label>
                            <select name="projectId" value={formData.projectId || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required>
                                <option value="">Select a project</option>
                                {projects.filter(p=> p.status === 'Active').map(p => <option key={p.id} value={p.id}>{p.projectName}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Currency</label>
                            <select name="currency" value={formData.currency || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required>
                                {Object.keys(projects.find(p=>p.id === formData.projectId)?.budget || {}).map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-700">Amount</label>
                            <input type="number" name="amount" value={formData.amount || ''} onChange={handleChange} className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm ${balanceError ? 'border-red-500' : ''}`} required />
                            {balanceError && <p className="text-xs text-red-600 mt-1">{balanceError}</p>}
                        </div>
                        {formData.transactionType === 'Payment' ? (
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Beneficiary</label>
                                <input type="text" name="counterParty" value={formData.counterParty || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
                            </div>
                        ) : (
                             <div>
                                <label className="block text-sm font-medium text-gray-700">Funding Source Account</label>
                                <select name="accountName" value={formData.accountName || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required>
                                    <option value="">Select an account</option>
                                    {fundingAccounts.map(acc => <option key={acc.id} value={acc.accountName}>{acc.accountName}</option>)}
                                </select>
                            </div>
                        )}
                         <div>
                            <label className="block text-sm font-medium text-gray-700">Date</label>
                            <input type="date" name="valueDate" value={formData.valueDate || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
                        </div>
                         <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700">Purpose / Description</label>
                            <textarea name="purpose" value={formData.purpose || ''} onChange={handleChange} rows={3} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"></textarea>
                        </div>
                    </div>
                    <div className="mt-8 flex justify-end space-x-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700" disabled={!!balanceError}>Save Transaction</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ProjectTransactionForm;