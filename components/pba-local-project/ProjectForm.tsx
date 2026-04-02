import React, { useState, useEffect } from 'react';
import { Project } from '../../types';
import { useAppStore } from '../../state/store';
import { XMarkIconSolid as XMarkIcon, PlusIconOutline as PlusIcon, TrashIconOutline as TrashIcon } from '../icons';

interface ProjectFormProps {
    isOpen: boolean;
    onClose: () => void;
    project: Project | null;
}

const ProjectForm: React.FC<ProjectFormProps> = ({ isOpen, onClose, project }) => {
    const { addProject, updateProject } = useAppStore();
    const [formData, setFormData] = useState<Omit<Project, 'id'>>({
        projectCode: '', projectName: '', projectManager: '', startDate: '', endDate: '', status: 'Active', budget: { MVR: 0, USD: 0 }
    });

    useEffect(() => {
        if (project) {
            setFormData(project);
        }
    }, [project]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleBudgetChange = (currency: string, amount: string) => {
        setFormData(prev => ({
            ...prev,
            budget: {
                ...prev.budget,
                [currency]: parseFloat(amount) || 0
            }
        }));
    };
    
    const handleAddCurrency = () => {
        const newCurrency = prompt("Enter new currency code (e.g., EUR):");
        if (newCurrency && !formData.budget.hasOwnProperty(newCurrency.toUpperCase())) {
            handleBudgetChange(newCurrency.toUpperCase(), '0');
        }
    };
    
    const handleRemoveCurrency = (currency: string) => {
        if (currency === 'MVR' || currency === 'USD') return; // Don't remove default currencies
        const newBudget = { ...formData.budget };
        delete newBudget[currency];
        setFormData(prev => ({ ...prev, budget: newBudget }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (project) {
            updateProject({ ...formData, id: project.id });
        } else {
            addProject(formData);
        }
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-2xl" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">{project ? 'Edit' : 'New'} Project</h2>
                    <button onClick={onClose}><XMarkIcon className="h-6 w-6" /></button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Project Code</label>
                            <input type="text" name="projectCode" value={formData.projectCode} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Project Name</label>
                            <input type="text" name="projectName" value={formData.projectName} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Project Manager</label>
                            <input type="text" name="projectManager" value={formData.projectManager} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Status</label>
                            <select name="status" value={formData.status} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required>
                                <option>Active</option><option>On Hold</option><option>Completed</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Start Date</label>
                            <input type="date" name="startDate" value={formData.startDate} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">End Date</label>
                            <input type="date" name="endDate" value={formData.endDate} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
                        </div>
                        
                        <div className="md:col-span-2 mt-4 p-4 border rounded-md">
                            <h4 className="text-lg font-medium text-gray-800 mb-2">Project Budget</h4>
                             <div className="space-y-4">
                                {Object.entries(formData.budget).map(([currency, amount]) => (
                                    <div key={currency} className="flex items-center gap-3">
                                        <label className="w-16 text-sm font-medium text-gray-700">{currency}</label>
                                        <input type="number" value={amount} onChange={(e) => handleBudgetChange(currency, e.target.value)} className="flex-1 block w-full border-gray-300 rounded-md shadow-sm" />
                                        {(currency !== 'MVR' && currency !== 'USD') && 
                                            <button type="button" onClick={() => handleRemoveCurrency(currency)} className="text-red-500 hover:text-red-700"><TrashIcon className="h-5 w-5"/></button>}
                                    </div>
                                ))}
                             </div>
                            <button type="button" onClick={handleAddCurrency} className="mt-4 flex items-center text-sm font-medium text-blue-600 hover:text-blue-800">
                                <PlusIcon className="h-4 w-4 mr-1" /> Add Currency
                            </button>
                        </div>
                    </div>
                    <div className="mt-8 flex justify-end space-x-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Save Project</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ProjectForm;