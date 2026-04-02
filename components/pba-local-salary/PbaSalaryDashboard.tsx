import React, { useState } from 'react';
import { useAppStore } from '../../state/store';
import { Employee, AccountingEntry } from '../../types';
import OverviewTab from './OverviewTab';
import EmployeeMasterTab from './EmployeeMasterTab';
import PayrollProcessingTab from './PayrollProcessingTab';
import BankFileTab from './BankFileTab';
import AccountingEntriesTab from './AccountingEntriesTab';
import EmployeeForm from './EmployeeForm';

const TABS = ['Overview', 'Employee Master', 'Payroll Processing', 'Bank File & Payment', 'Accounting Entries'];

const PbaSalaryDashboard: React.FC = () => {
    const themeId = 'pba-local-salary';
    const theme = useAppStore(state => state.themes.find(t => t.id === themeId));
    
    const [activeTab, setActiveTab] = useState('Overview');
    const [isEmployeeFormOpen, setIsEmployeeFormOpen] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

    const handleOpenEmployeeForm = (employee: Employee | null = null) => {
        setEditingEmployee(employee);
        setIsEmployeeFormOpen(true);
    };

    const handleCloseEmployeeForm = () => {
        setEditingEmployee(null);
        setIsEmployeeFormOpen(false);
    };

    const renderContent = () => {
        if (!theme) return null;

        switch (activeTab) {
            case 'Overview':
                return <OverviewTab salaryEntries={theme.entries} />;
            case 'Employee Master':
                return <EmployeeMasterTab onNewEmployee={handleOpenEmployeeForm} onEditEmployee={handleOpenEmployeeForm} />;
            case 'Payroll Processing':
                return <PayrollProcessingTab />;
            case 'Bank File & Payment':
                return <BankFileTab />;
            case 'Accounting Entries':
                return <AccountingEntriesTab />;
            default:
                return null;
        }
    };

    if (!theme) {
        return <div className="p-6 text-red-500">Theme '{theme.name}' not found.</div>;
    }

    return (
        <div className="-m-6 p-6 bg-gray-50 min-h-full">
            <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">{theme.name}</h2>
                <div className="border-b border-gray-200">
                    <nav className="-mb-px flex space-x-8 overflow-x-auto" aria-label="Tabs">
                        {TABS.map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`${activeTab === tab
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                            >
                                {tab}
                            </button>
                        ))}
                    </nav>
                </div>
                <div className="mt-6">
                    {renderContent()}
                </div>
                {isEmployeeFormOpen && (
                    <EmployeeForm
                        isOpen={isEmployeeFormOpen}
                        onClose={handleCloseEmployeeForm}
                        employee={editingEmployee}
                    />
                )}
            </div>
        </div>
    );
};

export default PbaSalaryDashboard;