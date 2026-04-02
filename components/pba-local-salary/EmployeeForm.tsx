import React, { useState, useEffect } from 'react';
import { Employee } from '../../types';
import { useAppStore } from '../../state/store';
import { XMarkIconSolid as XMarkIcon, PlusIconOutline as PlusIcon, TrashIconOutline as TrashIcon } from '../icons';

interface EmployeeFormProps {
    isOpen: boolean;
    onClose: () => void;
    employee: Employee | null;
}

const EmployeeForm: React.FC<EmployeeFormProps> = ({ isOpen, onClose, employee }) => {
    const { addEmployee, updateEmployee } = useAppStore();
    const [formData, setFormData] = useState<Omit<Employee, 'id'>>({
        employeeId: '', name: '', designation: '', bankName: 'BML', accountNumber: '',
        basicSalary: 0, allowances: [], deductions: []
    });

    useEffect(() => {
        if (employee) {
            setFormData(employee);
        } else {
            setFormData({
                employeeId: '', name: '', designation: '', bankName: 'BML', accountNumber: '',
                basicSalary: 0, allowances: [], deductions: []
            });
        }
    }, [employee, isOpen]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'number' ? parseFloat(value) || 0 : value }));
    };

    const handleDynamicChange = (type: 'allowances' | 'deductions', index: number, field: 'name' | 'amount', value: string) => {
        const list = [...formData[type]];
        list[index] = { ...list[index], [field]: field === 'amount' ? parseFloat(value) || 0 : value };
        setFormData(prev => ({ ...prev, [type]: list }));
    };

    const addDynamicField = (type: 'allowances' | 'deductions') => {
        setFormData(prev => ({ ...prev, [type]: [...prev[type], { name: '', amount: 0 }] }));
    };

    const removeDynamicField = (type: 'allowances' | 'deductions', index: number) => {
        setFormData(prev => ({ ...prev, [type]: prev[type].filter((_, i) => i !== index) }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (employee) {
            updateEmployee({ ...formData, id: employee.id });
        } else {
            addEmployee(formData);
        }
        onClose();
    };

    if (!isOpen) return null;

    const renderDynamicFields = (type: 'allowances' | 'deductions') => (
        <div className="space-y-2">
            {formData[type].map((item, index) => (
                <div key={index} className="flex items-center gap-2">
                    <input type="text" placeholder="Name" value={item.name} onChange={(e) => handleDynamicChange(type, index, 'name', e.target.value)} className="flex-1 block w-full border-gray-300 rounded-md shadow-sm" />
                    <input type="number" placeholder="Amount" value={item.amount} onChange={(e) => handleDynamicChange(type, index, 'amount', e.target.value)} className="block w-32 border-gray-300 rounded-md shadow-sm" />
                    <button type="button" onClick={() => removeDynamicField(type, index)} className="text-red-500 hover:text-red-700"><TrashIcon className="h-5 w-5" /></button>
                </div>
            ))}
            <button type="button" onClick={() => addDynamicField(type)} className="flex items-center text-sm text-blue-600 hover:text-blue-800">
                <PlusIcon className="h-4 w-4 mr-1" /> Add {type.slice(0, -1)}
            </button>
        </div>
    );

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">{employee ? 'Edit' : 'New'} Employee</h2>
                    <button onClick={onClose}><XMarkIcon className="h-6 w-6" /></button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="space-y-6">
                        <fieldset className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 border rounded-md">
                            <legend className="px-2 font-semibold">Basic Information</legend>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Employee ID</label>
                                <input type="text" name="employeeId" value={formData.employeeId} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Full Name</label>
                                <input type="text" name="name" value={formData.name} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Designation</label>
                                <input type="text" name="designation" value={formData.designation} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
                            </div>
                        </fieldset>

                        <fieldset className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 border rounded-md">
                            <legend className="px-2 font-semibold">Bank Details</legend>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Bank Name</label>
                                <input type="text" name="bankName" value={formData.bankName} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-700">Account Number</label>
                                <input type="text" name="accountNumber" value={formData.accountNumber} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
                            </div>
                        </fieldset>
                        
                         <fieldset className="grid grid-cols-1 gap-6 p-4 border rounded-md">
                            <legend className="px-2 font-semibold">Salary & Compensation</legend>
                             <div>
                                <label className="block text-sm font-medium text-gray-700">Basic Salary (MVR)</label>
                                <input type="number" name="basicSalary" value={formData.basicSalary} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Allowances</label>
                                {renderDynamicFields('allowances')}
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-700">Deductions</label>
                                {renderDynamicFields('deductions')}
                            </div>
                        </fieldset>
                    </div>
                    <div className="mt-8 flex justify-end space-x-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Save Employee</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EmployeeForm;