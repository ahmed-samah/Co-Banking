import React, { useState } from 'react';
import { useAppStore } from '../../state/store';
import { LedgerAccount, LedgerAccountType } from '../../types';
import { PlusIconOutline as PlusIcon, PencilIconOutline as PencilIcon, TrashIconOutline as TrashIcon, XMarkIconSolid as XMarkIcon } from '../icons';

const ChartOfAccountsManager: React.FC = () => {
  const { chartOfAccounts, deleteAccount } = useAppStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<LedgerAccount | null>(null);

  const openModal = (acc: LedgerAccount | null = null) => {
    setEditingAccount(acc);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setEditingAccount(null);
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this account? This could affect existing journal entries.')) {
      deleteAccount(id);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-semibold">Chart of Accounts</h3>
        <button onClick={() => openModal()} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
          <PlusIcon className="h-5 w-5 mr-2" />
          New Account
        </button>
      </div>
      
      <div className="overflow-x-auto border rounded-lg">
        <table className="min-w-full bg-white">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Account ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Account Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sub-Type</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {chartOfAccounts.map(account => (
              <tr key={account.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{account.id}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{account.accountName}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{account.accountType}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{account.subType || 'N/A'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-right">
                  <button onClick={() => openModal(account)} className="text-indigo-600 hover:text-indigo-900 mr-4">
                    <PencilIcon className="h-5 w-5" />
                  </button>
                  <button onClick={() => handleDelete(account.id)} className="text-red-600 hover:text-red-900">
                    <TrashIcon className="h-5 w-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && <AccountFormModal account={editingAccount} onClose={closeModal} />}
    </div>
  );
};

// Nested Modal Component
interface FormModalProps {
  account: LedgerAccount | null;
  onClose: () => void;
}

const ACCOUNT_TYPES: LedgerAccountType[] = ['Asset', 'Liability', 'Equity', 'Revenue', 'Expense'];
const SUB_TYPES = ['Nostro', 'Investment', 'Income'];

const AccountFormModal: React.FC<FormModalProps> = ({ account, onClose }) => {
  const { addAccount, updateAccount } = useAppStore();
  const [formData, setFormData] = useState<LedgerAccount>({
    id: account?.id || '',
    accountName: account?.accountName || '',
    accountType: account?.accountType || 'Asset',
    subType: account?.subType || undefined,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value === 'None' ? undefined : value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.id && formData.accountName) {
      if (account) {
        updateAccount(formData);
      } else {
        addAccount(formData);
      }
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center" onClick={onClose}>
      <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">{account ? 'Edit' : 'New'} Account</h2>
          <button onClick={onClose}><XMarkIcon className="h-6 w-6" /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="id" className="block text-sm font-medium text-gray-700">Account ID / Number</label>
              <input type="text" name="id" id="id" value={formData.id} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm disabled:bg-gray-100" disabled={!!account} required />
               {!!account && <p className="text-xs text-gray-500 mt-1">Account ID cannot be changed.</p>}
            </div>
            <div>
              <label htmlFor="accountName" className="block text-sm font-medium text-gray-700">Account Name</label>
              <input type="text" name="accountName" id="accountName" value={formData.accountName} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
            </div>
            <div>
              <label htmlFor="accountType" className="block text-sm font-medium text-gray-700">Account Type</label>
              <select name="accountType" id="accountType" value={formData.accountType} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm">
                {ACCOUNT_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="subType" className="block text-sm font-medium text-gray-700">Sub-Type (Optional)</label>
              <select name="subType" id="subType" value={formData.subType || 'None'} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm">
                <option value="None">None</option>
                {SUB_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
              </select>
            </div>
          </div>
          <div className="mt-8 flex justify-end space-x-4">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Save</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChartOfAccountsManager;
