import React, { useState, useEffect } from 'react';
import { AccountingEntry } from '../../types';
import { useAppStore } from '../../state/store';
import { XMarkIconSolid as XMarkIcon } from '../icons';

interface PaymentInstructionFormProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (entry: AccountingEntry) => void;
    entry: AccountingEntry | null;
}

const PaymentInstructionForm: React.FC<PaymentInstructionFormProps> = ({ isOpen, onClose, onSave, entry }) => {
    const { chartOfAccounts, themes } = useAppStore();
    const fundingAccounts = chartOfAccounts.filter(acc => acc.accountName === 'BML MVR');
    const theme = themes.find(t => t.id === 'pba-local-mma');
    
    const getInitialData = () => {
        const entries = theme?.entries || [];
        const prefix = 'PAY-MMA-';
        const maxNum = entries.reduce((max, e) => {
            const num = parseInt(e.ref.replace(prefix, ''), 10);
            return num > max ? num : max;
        }, 0);
        const nextRef = `${prefix}${(maxNum + 1).toString().padStart(3, '0')}`;

        return {
            id: '',
            ref: nextRef,
            valueDate: new Date().toISOString().split('T')[0],
            paymentFor: 'License Fees',
            amount: 0,
            status: 'Draft',
            submittedBy: 'PBA Officer',
            accountName: 'BML MVR',
            currency: 'MVR',
            counterParty: 'MMA',
            remarks: '',
            // Filler data for AccountingEntry type
            itemNumber: nextRef,
            maturityDate: new Date().toISOString().split('T')[0],
            tenor: '0',
            intRate: 0,
            interestAmount: 0,
            ownership: '',
        };
    };

    const [formData, setFormData] = useState<Partial<AccountingEntry>>(entry || getInitialData());

    useEffect(() => {
        setFormData(entry || getInitialData());
    }, [entry, isOpen]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        const parsedValue = type === 'number' ? parseFloat(value) : value;
        setFormData(prev => ({ ...prev, [name]: parsedValue }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData as AccountingEntry);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-2xl" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">{entry ? 'Edit' : 'New'} Payment Instruction</h2>
                    <button onClick={onClose}><XMarkIcon className="h-6 w-6" /></button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Reference #</label>
                            <input type="text" value={formData.ref || ''} readOnly className="mt-1 block w-full border-gray-300 rounded-md shadow-sm bg-gray-100" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Submission Date</label>
                            <input type="date" name="valueDate" value={formData.valueDate || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Purpose of Payment</label>
                            <select name="paymentFor" value={formData.paymentFor || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required>
                                <option>License Fees</option>
                                <option>Service Charges</option>
                                <option>Settlements</option>
                                <option>Penalties</option>
                                <option>Other</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Amount (MVR)</label>
                            <input type="number" name="amount" value={formData.amount || 0} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">From Account</label>
                            <select name="accountName" value={formData.accountName || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required>
                               {fundingAccounts.map(acc => <option key={acc.id} value={acc.accountName}>{acc.accountName}</option>)}
                            </select>
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-700">Submitted By</label>
                            <input type="text" name="submittedBy" value={formData.submittedBy || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
                        </div>
                        <div className="md:col-span-2">
                             <label className="block text-sm font-medium text-gray-700">Remarks</label>
                             <textarea name="remarks" value={formData.remarks || ''} onChange={handleChange} rows={3} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"></textarea>
                        </div>
                    </div>
                    <div className="mt-8 flex justify-end space-x-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PaymentInstructionForm;