import React, { useMemo } from 'react';
import { AccountingEntry } from '../../types';
import { CheckCircleIconSolid as CheckCircleIcon } from '../icons';

interface MaturityCenterTabProps {
    entries: AccountingEntry[];
    onUpdateStatus: (entry: AccountingEntry, newStatus: string) => void;
}

const MaturityCenterTab: React.FC<MaturityCenterTabProps> = ({ entries, onUpdateStatus }) => {
    
    const { matured, maturingSoon } = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(today.getDate() + 30);

        const matured = entries.filter(e => e.status === 'Matured');
        const maturingSoon = entries.filter(e => {
            const matDate = new Date(e.maturityDate);
            return e.status === 'Active' && matDate >= today && matDate <= thirtyDaysFromNow;
        });

        return { matured, maturingSoon };
    }, [entries]);

    const MaturityTable: React.FC<{ title: string, data: AccountingEntry[] }> = ({ title, data }) => (
        <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">{title} ({data.length})</h3>
            <div className="overflow-x-auto border rounded-lg">
                <table className="min-w-full bg-white text-sm">
                    <thead className="bg-gray-50">
                        <tr>
                            {['Issuance ID', 'Investor', 'Maturity Date', 'Face Value (MVR)', 'Actions'].map(h => (
                                <th key={h} className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {data.length > 0 ? data.map(entry => (
                            <tr key={entry.id}>
                                <td className="px-4 py-2 font-medium">{entry.ref}</td>
                                <td className="px-4 py-2">{entry.counterParty}</td>
                                <td className="px-4 py-2 font-semibold text-red-600">{entry.maturityDate}</td>
                                <td className="px-4 py-2 text-right">{entry.amount.toLocaleString()}</td>
                                <td className="px-4 py-2">
                                    {entry.status === 'Matured' &&
                                        <button onClick={() => onUpdateStatus(entry, 'Settled')} className="flex items-center text-xs px-2 py-1 bg-green-600 text-white rounded hover:bg-green-700">
                                            <CheckCircleIcon className="h-4 w-4 mr-1" />
                                            Mark as Settled
                                        </button>
                                    }
                                </td>
                            </tr>
                        )) : (
                            <tr><td colSpan={5} className="text-center py-8 text-gray-500">No T-Bills in this category.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
    
    return (
        <div className="space-y-8">
            <MaturityTable title="Matured - Awaiting Settlement" data={matured} />
            <MaturityTable title="Maturing in Next 30 Days" data={maturingSoon} />
        </div>
    );
};

export default MaturityCenterTab;
