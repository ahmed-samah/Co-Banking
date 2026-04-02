import React, { useState } from 'react';
import CounterpartiesManager from './settings/CounterpartiesManager';
import ChartOfAccountsManager from './settings/ChartOfAccountsManager';

const TABS = ['Counterparties', 'Chart of Accounts'];

const SettingsView: React.FC = () => {
    const [activeTab, setActiveTab] = useState('Counterparties');

    const renderContent = () => {
        switch (activeTab) {
            case 'Counterparties':
                return <CounterpartiesManager />;
            case 'Chart of Accounts':
                return <ChartOfAccountsManager />;
            default:
                return null;
        }
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Admin Settings</h2>
            <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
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
        </div>
    );
};

export default SettingsView;