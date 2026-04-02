import React, { useState, useEffect } from 'react';
import { AccountingEntry, Supplier } from '../../types';
import { useAppStore } from '../../state/store';
import { XMarkIconSolid as XMarkIcon, ArrowUpTrayIconOutline as ArrowUpTrayIcon } from '../icons';

interface SupplierPaymentFormProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (entry: AccountingEntry) => void;
    entry: AccountingEntry | null;
}

const SupplierPaymentForm: React.FC<SupplierPaymentFormProps> = ({ isOpen, onClose, onSave, entry }) => {
    const { suppliers, themes } = useAppStore();
    const theme = themes.find(t => t.id === 'pba-local-supplier');
    
    const getInitialData = () => {
        const entries = theme?.entries || [];
        const prefix = 'PAY-SUP-';
        const maxNum = entries.reduce((max, e) => {
            const num = parseInt(e.ref.replace(prefix, ''), 10);
            return num > max ? num : max;
        }, 0);
        const nextRef = `${prefix}${(maxNum + 1).toString().padStart(3, '0')}`;

        return {
            ref: nextRef,
            status: 'Draft',
            valueDate: new Date().toISOString().split('T')[0],
            invoiceDate: new Date().toISOString().split('T')[0],
            dueDate: new Date(new Date().setDate(new Date().getDate() + 14)).toISOString().split('T')[0],
            currency: 'MVR',
            submittedBy: 'PBA Officer',
            // Filler data
            itemNumber: nextRef, maturityDate: '', tenor: '0', counterParty: '', intRate: 0, interestAmount: 0, ownership: '',
        };
    };

    const [formData, setFormData] = useState<Partial<AccountingEntry>>(entry || getInitialData());
    const [invoiceFileName, setInvoiceFileName] = useState<string | null>(null);

    useEffect(() => {
        setFormData(entry || getInitialData());
        setInvoiceFileName(entry?.invoiceUrl || null);
    }, [entry, isOpen]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        let finalValue: any = value;
        if (type === 'number') finalValue = parseFloat(value);
        if (name === 'supplierId') {
            const selectedSupplier = suppliers.find(s => s.id === value);
            setFormData(prev => ({ ...prev, supplierId: value, counterParty: selectedSupplier?.name || '', paymentCategory: selectedSupplier?.category || ''}));
        } else {
             setFormData(prev => ({ ...prev, [name]: finalValue }));
        }
    };
    
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setInvoiceFileName(file.name);
            // In a real app, you'd upload the file and get a URL
            setFormData(prev => ({...prev, invoiceUrl: `mock/path/${file.name}`}));
        }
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
                    <h2 className="text-2xl font-bold">{entry ? 'Edit' : 'New'} Supplier Payment</h2>
                    <button onClick={onClose}><XMarkIcon className="h-6 w-6" /></button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Supplier</label>
                            <select name="supplierId" value={formData.supplierId || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required>
                                <option value="">Select a supplier</option>
                                {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Amount (MVR)</label>
                            <input type="number" name="amount" value={formData.amount || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-700">Invoice #</label>
                            <input type="text" name="invoiceNumber" value={formData.invoiceNumber || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Invoice Date</label>
                            <input type="date" name="invoiceDate" value={formData.invoiceDate || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-700">Due Date</label>
                            <input type="date" name="dueDate" value={formData.dueDate || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-700">Upload Invoice (PDF)</label>
                            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                                <div className="space-y-1 text-center">
                                    <ArrowUpTrayIcon className="mx-auto h-12 w-12 text-gray-400" />
                                    <div className="flex text-sm text-gray-600">
                                        <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none">
                                            <span>Upload a file</span>
                                            <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept="application/pdf" />
                                        </label>
                                    </div>
                                    <p className="text-xs text-gray-500">{invoiceFileName || 'PDF up to 10MB'}</p>
                                </div>
                            </div>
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

export default SupplierPaymentForm;