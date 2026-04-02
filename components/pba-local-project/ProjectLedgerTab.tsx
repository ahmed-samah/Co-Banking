import React, { useState, useMemo } from 'react';
import { AccountingEntry } from '../../types';
import { useAppStore } from '../../state/store';
import { DocumentArrowDownIconOutline as DocumentArrowDownIcon } from '../icons';

const formatCurrency = (value: number, currency: string) => `${currency} ${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const ProjectLedgerTab: React.FC<{ projectTransactions: AccountingEntry[] }> = ({ projectTransactions }) => {
    const { projects } = useAppStore();
    const [selectedProjectId, setSelectedProjectId] = useState<string | null>(projects[0]?.id || null);

    const projectData = useMemo(() => {
        if (!selectedProjectId) return null;

        const project = projects.find(p => p.id === selectedProjectId);
        if (!project) return null;

        const transactions = projectTransactions.filter(t => t.projectId === selectedProjectId).sort((a,b) => new Date(a.valueDate).getTime() - new Date(b.valueDate).getTime());

        const balances: { [currency: string]: { budget: number, spent: number, remaining: number } } = {};
        
        Object.entries(project.budget).forEach(([currency, budget]) => {
            // FIX: Explicitly cast budget to number to satisfy the type.
            balances[currency] = { budget: budget as number, spent: 0, remaining: budget as number };
        });

        const transactionHistory: (AccountingEntry & { runningBalance: number })[] = [];
        let runningBalanceByCurrency: { [key: string]: number } = {};

        transactions.forEach(t => {
            const currency = t.currency;
            if (balances[currency] === undefined) {
                 balances[currency] = { budget: 0, spent: 0, remaining: 0 };
            }
            if (runningBalanceByCurrency[currency] === undefined) {
                runningBalanceByCurrency[currency] = 0;
            }

            if (t.transactionType === 'Funding' && t.status === 'Paid') {
                runningBalanceByCurrency[currency] += t.amount;
            } else if (t.transactionType === 'Payment' && t.status === 'Paid') {
                runningBalanceByCurrency[currency] -= t.amount;
                balances[currency].spent += t.amount;
            }
            
            transactionHistory.push({ ...t, runningBalance: runningBalanceByCurrency[currency] });
        });

        Object.keys(balances).forEach(currency => {
             balances[currency].remaining = balances[currency].budget + (runningBalanceByCurrency[currency] || 0) - balances[currency].spent;
        });

        return { project, balances, transactionHistory };

    }, [selectedProjectId, projects, projectTransactions]);

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <div className="max-w-xs">
                    <label className="block text-sm font-medium text-gray-700">Select Project</label>
                    <select value={selectedProjectId || ''} onChange={e => setSelectedProjectId(e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm">
                        {projects.map(p => <option key={p.id} value={p.id}>{p.projectCode} - {p.projectName}</option>)}
                    </select>
                </div>
                 <button className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400" disabled={!projectData}>
                    <DocumentArrowDownIcon className="h-5 w-5 mr-2" />
                    Download Project Report (PDF)
                </button>
            </div>

            {!projectData ? (
                <p>Select a project to view its ledger.</p>
            ) : (
                <div className="space-y-6">
                    <div className="p-4 bg-gray-50 rounded-lg border">
                        <h3 className="font-bold text-lg mb-2">{projectData.project.projectName}</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {Object.entries(projectData.balances).map(([currency, data]) => (
                            <div key={currency}>
                                <h4 className="font-semibold text-gray-800">{currency} Balance</h4>
                                {/* FIX: Cast data to any to access properties when type is inferred as unknown. */}
                                <p className="text-xs text-gray-500">Budget: {formatCurrency((data as any).budget, '')}</p>
                                <p className="text-xs text-gray-500">Spent: {formatCurrency((data as any).spent, '')}</p>
                                <p className="text-sm font-bold text-blue-700 mt-1">Remaining: {formatCurrency((data as any).remaining, '')}</p>
                            </div>
                        ))}
                        </div>
                    </div>

                     <div className="overflow-x-auto border rounded-lg">
                        <table className="min-w-full bg-white text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    {['Date', 'Type', 'Description', 'Debit', 'Credit', 'Running Balance'].map(h => 
                                    <th key={h} className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{h}</th>)}
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {projectData.transactionHistory.map(t => (
                                    <tr key={t.id}>
                                        <td className="px-4 py-2 whitespace-nowrap">{t.valueDate}</td>
                                        <td className="px-4 py-2 whitespace-nowrap">{t.transactionType}</td>
                                        <td className="px-4 py-2">{t.purpose || t.counterParty}</td>
                                        <td className="px-4 py-2 text-right text-red-600">
                                            {t.transactionType === 'Payment' ? formatCurrency(t.amount, t.currency) : ''}
                                        </td>
                                        <td className="px-4 py-2 text-right text-green-600">
                                            {t.transactionType === 'Funding' ? formatCurrency(t.amount, t.currency) : ''}
                                        </td>
                                        <td className="px-4 py-2 text-right font-semibold">
                                            {formatCurrency(t.runningBalance, t.currency)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProjectLedgerTab;