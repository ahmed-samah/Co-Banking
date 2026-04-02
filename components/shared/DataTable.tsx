import React, { useMemo } from 'react';
import { AccountingEntry } from '../../types';
import { PencilIconOutline as PencilIcon, TrashIconOutline as TrashIcon, ArrowPathIconOutline as ArrowPathIcon } from '../icons';

interface DataTableProps {
  entries: AccountingEntry[];
  onEdit: (entry: AccountingEntry) => void;
  onDelete: (id: string) => void;
  themeId: string;
  onRollover?: (entry: AccountingEntry) => void;
}

const DataTable: React.FC<DataTableProps> = ({ entries, onEdit, onDelete, themeId, onRollover }) => {
  const isGia = themeId === 'gia';
  const isLocalFd = themeId === 'local-fd';
  const isFd = themeId === 'fd';
  const isTbill = themeId === 'tbill';
  const isFis = themeId === 'fis';
  const isSdr = themeId === 'sdr';
  const isWakalahDeposit = themeId === 'wakalah-deposit';
  const isTermDeposit = themeId === 'term-deposit';
  const isOmo = themeId === 'omo';
  const isPrepaid = themeId === 'prepaid';
  const isPbaTbill = themeId === 'pba-local-tbill';

  const todayString = useMemo(() => new Date().toISOString().split('T')[0], []);

  const headers = isGia
    ? ['Account Number', 'Currency', 'Customer', 'Tenure', 'Deposit Amount', 'Profit', 'Total Amount', 'Actions']
    : isPrepaid
    ? ['Beneficiary', 'Cost Center', 'Prepaid Amount', 'Rate (Per month)', 'Face Value', 'Interest', 'Tenure', 'Repayment', 'Total Amount', 'Actions']
    : isOmo
    ? ['TRN.', 'Series No.', 'Participant Name', 'RRP No.', 'No.of.Days', 'Issue Date', 'Maturity Date', 'Alloted Amount (MVR)', 'Interest Rate (%)', 'Interest Amount (MVR)', 'Allotement + Interest', 'Collateral Security Name', 'STATUS', 'Actions']
    : isLocalFd
    ? ['No.', 'Ref', 'Status', 'New REF', 'Value Date', 'Maturity Date', 'Tenor', 'Counter Party', 'Currency', 'Account Name', 'Amount', 'Int Rate', 'Interest', 'Total Amount', 'Ownership', 'Actions']
    : isWakalahDeposit || isTermDeposit
    ? ['No.', 'Ref', 'Status', 'Value Date', 'Maturity Date', 'Tenor', 'Counter Party', 'Currency', 'Account Name', 'Amount', 'Int Rate', 'Interest', 'Total Amount', 'Ownership', 'Actions']
    : isFd || isTbill || isFis || isSdr
    ? ['No.', 'Ref', 'Status', 'Trade Date', 'Value Date', 'Maturity Date', 'Tenor', 'Counter Party', 'Currency', 'Account Name', 'Amount', 'Int Rate', 'Interest', 'Total Amount', 'Ownership', 'Actions']
    : isPbaTbill
    ? ['Issuance ID', 'Investor', 'Issue Date', 'Maturity Date', 'Tenor', 'Face Value (MVR)', 'Yield (%)', 'Discount (MVR)', 'Proceeds (MVR)', 'Status', 'Actions']
    : ['No.', 'Ref', 'Trade Date', 'Value Date', 'Maturity Date', 'Tenor', 'Counter Party', 'Currency', 'Account Name', 'Amount', 'Int Rate', 'Interest', 'Total Amount', 'Ownership', 'Actions'];

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full bg-white">
        <thead className="bg-gray-50">
          <tr>
            {headers.map(header => (
              <th key={header} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{header}</th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {entries.length > 0 ? entries.map(entry => {
            const isMaturingToday = (themeId === 'local-fd' || themeId === 'fd' || themeId === 'wakalah-deposit' || themeId === 'tbill' || themeId === 'omo' || themeId === 'term-deposit') && entry.maturityDate === todayString;
            return (
              <tr key={entry.id} className={isMaturingToday ? 'bg-yellow-100' : ''}>
                { isGia ? (
                  <>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{entry.ref}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.currency}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.counterParty}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.tenor}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">{entry.amount.toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">{entry.interestAmount.toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-semibold text-right">{(entry.amount + entry.interestAmount).toLocaleString()}</td>
                  </>
                ) : isPrepaid ? (
                  <>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{entry.beneficiary}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.costCenter}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">{entry.amount.toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">{entry.intRate.toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">{entry.faceValue?.toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">{entry.interestAmount.toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.tenor}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">{entry.repayment?.toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-semibold text-right">{(entry.amount + entry.interestAmount).toLocaleString()}</td>
                  </>
                ) : isOmo ? (
                  <>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{entry.itemNumber}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.seriesNo}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.participantName}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.rrpNo}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.tenor}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.valueDate}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.maturityDate}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">{entry.amount.toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">{entry.intRate.toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">{entry.interestAmount.toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">{(entry.amount + entry.interestAmount).toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.collateralSecurityName}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.status}</td>
                  </>
                ) : isPbaTbill ? (
                  <>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{entry.ref}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.counterParty}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.valueDate}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.maturityDate}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.tenor}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">{entry.amount.toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">{entry.intRate.toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">{entry.interestAmount.toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900 text-right">{entry.proceedsAmount?.toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.status}</td>
                  </>
                ) : (
                  <>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{entry.itemNumber}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.ref}</td>
                    
                    {(isFd || isLocalFd || isWakalahDeposit || isTermDeposit || isTbill || isFis || isSdr) && (
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.status}</td>
                    )}
                    
                    {isLocalFd && (
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.newRef}</td>
                    )}
                    
                    {(!isLocalFd && !isWakalahDeposit && !isTermDeposit) && (
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.td}</td>
                    )}

                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.valueDate}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.maturityDate}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.tenor}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.counterParty}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.currency}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.accountName}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">{entry.amount.toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">{entry.intRate.toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">{entry.interestAmount.toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-semibold text-right">{(entry.amount + entry.interestAmount).toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.ownership}</td>
                  </>
                )}
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium flex items-center gap-2">
                  {isLocalFd && onRollover && (entry.status === 'Matured' || isMaturingToday) && (
                    <button onClick={() => onRollover(entry)} className="text-green-600 hover:text-green-900 p-1 rounded-full hover:bg-green-100" title="Rollover">
                      <ArrowPathIcon className="h-5 w-5" />
                    </button>
                  )}
                  <button onClick={() => onEdit(entry)} className="text-indigo-600 hover:text-indigo-900 p-1 rounded-full hover:bg-indigo-100" title="Edit">
                    <PencilIcon className="h-5 w-5" />
                  </button>
                  <button onClick={() => onDelete(entry.id)} className="text-red-600 hover:text-red-900 p-1 rounded-full hover:bg-red-100" title="Delete">
                     <TrashIcon className="h-5 w-5" />
                  </button>
                </td>
              </tr>
            )
          }) : (
            <tr>
              <td colSpan={headers.length} className="text-center py-10 text-gray-500">No entries yet.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;