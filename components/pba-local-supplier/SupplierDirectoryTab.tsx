import React, { useState } from 'react';
import { useAppStore } from '../../state/store';
import { Supplier } from '../../types';
import { PlusIconOutline as PlusIcon, PencilIconOutline as PencilIcon, TrashIconOutline as TrashIcon } from '../icons';
import SupplierForm from './SupplierForm';

const SupplierDirectoryTab: React.FC = () => {
    const { suppliers, deleteSupplier } = useAppStore();
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);

    const handleOpenForm = (supplier: Supplier | null = null) => {
        setEditingSupplier(supplier);
        setIsFormOpen(true);
    };

    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure you want to delete this supplier? This could affect existing payment instructions.')) {
            deleteSupplier(id);
        }
    };
    
    return (
        <div>
            <div className="flex justify-end mb-4">
                <button onClick={() => handleOpenForm()} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                    <PlusIcon className="h-5 w-5 mr-2" />
                    New Supplier
                </button>
            </div>
            <div className="overflow-x-auto border rounded-lg">
                <table className="min-w-full bg-white">
                    <thead className="bg-gray-50">
                        <tr>
                            {['Supplier Name', 'Category', 'Contact Person', 'Email', 'Bank', 'Account Number', 'Actions'].map(h => (
                                <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {suppliers.map(supplier => (
                            <tr key={supplier.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{supplier.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{supplier.category}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{supplier.contactPerson}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{supplier.email}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{supplier.bankName}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{supplier.accountNumber}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <button onClick={() => handleOpenForm(supplier)} className="text-indigo-600 hover:text-indigo-900 mr-4"><PencilIcon className="h-5 w-5" /></button>
                                    <button onClick={() => handleDelete(supplier.id)} className="text-red-600 hover:text-red-900"><TrashIcon className="h-5 w-5" /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
             {isFormOpen && (
                <SupplierForm
                    isOpen={isFormOpen}
                    onClose={() => setIsFormOpen(false)}
                    supplier={editingSupplier}
                />
            )}
        </div>
    );
};

export default SupplierDirectoryTab;