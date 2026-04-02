import React from 'react';
import { JournalEntry, LedgerAccount } from '../../types';

interface JournalEntryViewProps {
  journalEntries: JournalEntry[];
  accounts: LedgerAccount[];
}

const JournalEntryView: React.FC<JournalEntryViewProps> = ({ journalEntries, accounts }) => {
  const accountMap = new Map(accounts.map(acc => [acc.id, acc.accountName]));

  const groupedByTransaction = journalEntries.reduce((acc, je) => {
    if (!acc[je.transactionId]) {
      acc[je.transactionId] = [];
    }
    acc[je.transactionId].push(je);
    return acc;
  }, {} as Record<string, JournalEntry[]>);

  if (journalEntries.length === 0) {
    return (
      <div className="text-center py-10 text-gray-500">
        <h3 className="text-lg font-medium">No Journal Entries</h3>
        <p className="mt-1">There are no automated journal entries for this theme yet.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full bg-white">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Account</th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Debit</th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Credit</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
          </tr>
        </thead>
        <tbody className="bg-white">
          {Object.values(groupedByTransaction).map((entries, i) => (
            <React.Fragment key={i}>
              {Array.isArray(entries) && entries.map((je, j) => (
                <tr key={je.id} className={j === 0 ? 'border-t border-gray-300' : ''}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{j === 0 ? je.date : ''}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{accountMap.get(je.accountId) || 'Unknown Account'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">
                    {je.debit > 0 ? je.debit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : ''}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">
                    {je.credit > 0 ? je.credit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : ''}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{j === 0 ? je.description : ''}</td>
                </tr>
              ))}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default JournalEntryView;