import React from 'react';
import { useAppStore } from '../../state/store';
import { Employee } from '../../types';
import { PlusIconOutline as PlusIcon, PencilIconOutline as PencilIcon, TrashIconOutline as TrashIcon } from '../icons';

interface EmployeeMasterTabProps {
    onNewEmployee: () => void;
    onEditEmployee: (employee: Employee) => void;
}

const EmployeeMasterTab: React.FC<EmployeeMasterTabProps> = ({ onNewEmployee, onEditEmployee }) => {
    const { employees, deleteEmployee } = useAppStore();

    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure you want to delete this employee? This cannot be undone.')) {
            deleteEmployee(id);
        }
    };

    return (
        <div>
            <div className="flex justify-end mb-4">
                <button onClick={onNewEmployee} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                    <PlusIcon className="h-5 w-5 mr-2" />
                    New Employee
                </button>
            </div>
            <div className="overflow-x-auto border rounded-lg">
                <table className="min-w-full bg-white text-sm">
                    <thead className="bg-gray-50">
                        <tr>
                            {['ID', 'Name', 'Designation', 'Basic Salary (MVR)', 'Bank', 'Account Number', 'Actions'].map(h => (
                                <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {employees.map(emp => (
                            <tr key={emp.id}>
                                <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{emp.employeeId}</td>
                                <td className="px-6 py-4 whitespace-nowrap">{emp.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-gray-500">{emp.designation}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-right font-semibold">{emp.basicSalary.toLocaleString()}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-gray-500">{emp.bankName}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-gray-500">{emp.accountNumber}</td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center gap-4">
                                        <button onClick={() => onEditEmployee(emp)} className="text-indigo-600 hover:text-indigo-900"><PencilIcon className="h-5 w-5" /></button>
                                        <button onClick={() => handleDelete(emp.id)} className="text-red-600 hover:text-red-900"><TrashIcon className="h-5 w-5" /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default EmployeeMasterTab;