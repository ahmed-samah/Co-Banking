import React, { useState, useEffect } from 'react';
import { XMarkIconSolid as XMarkIcon } from '../icons';

interface EntityFormModalProps {
    type: string;
    data: any;
    onClose: () => void;
    onSave: (data: any) => void;
}

const EntityFormModal: React.FC<EntityFormModalProps> = ({ type, data, onClose, onSave }) => {
    const [formData, setFormData] = useState(data || {});

    useEffect(() => {
        setFormData(data || {});
    }, [data, type]);
    
    const fields: { [key: string]: { name: string; label: string; type?: string }[] } = {
        'customer': [{ name: 'name', label: 'Name' }, { name: 'address', label: 'Address' }, { name: 'email', label: 'Email' }, { name: 'contactNo', label: 'Contact No.' }],
        'item': [{ name: 'name', label: 'Name' }, { name: 'rate', label: 'Rate', type: 'number' }],
        'account': [{ name: 'accountName', label: 'Account Name' }, { name: 'accountNumber', label: 'Account Number' }]
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'number' ? parseFloat(value) : value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">{data ? 'Edit' : 'New'} {type}</h2>
                    <button onClick={onClose}><XMarkIcon className="h-6 w-6" /></button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        {fields[type].map(field => (
                            <div key={field.name}>
                                <label className="block text-sm font-medium text-gray-700">{field.label}</label>
                                <input
                                    type={field.type || 'text'}
                                    name={field.name}
                                    value={formData[field.name] || ''}
                                    onChange={handleChange}
                                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                                    required
                                />
                            </div>
                        ))}
                    </div>
                    <div className="mt-6 flex justify-end space-x-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EntityFormModal;