import React, { useState } from 'react';
import { useAppStore } from '../../state/store';
import { Counterparty } from '../../types';
import { PlusIconOutline as PlusIcon, PencilIconOutline as PencilIcon, TrashIconOutline as TrashIcon, XMarkIconSolid as XMarkIcon } from '../icons';

const CounterpartiesManager: React.FC = () => {
  const { counterparties, addCounterparty, updateCounterparty, deleteCounterparty } = useAppStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCounterparty, setEditingCounterparty] = useState<Counterparty | null>(null);

  const openModal = (cp: Counterparty | null = null) => {
    setEditingCounterparty(cp);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setEditingCounterparty(null);
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this counterparty?')) {
      deleteCounterparty(id);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-semibold">Manage Counterparties</h3>
        <button onClick={() => openModal()} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
          <PlusIcon className="h-5 w-5 mr-2" />
          New Counterparty
        </button>
      </div>

      <div className="overflow-x-auto border rounded-lg">
        <table className="min-w-full bg-white">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {counterparties.map(cp => (
              <tr key={cp.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{cp.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{cp.category}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-right">
                  <button onClick={() => openModal(cp)} className="text-indigo-600 hover:text-indigo-900 mr-4">
                    <PencilIcon className="h-5 w-5" />
                  </button>
                  <button onClick={() => handleDelete(cp.id)} className="text-red-600 hover:text-red-900">
                    <TrashIcon className="h-5 w-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && <CounterpartyFormModal counterparty={editingCounterparty} onClose={closeModal} />}
    </div>
  );
};

interface FormModalProps {
  counterparty: Counterparty | null;
  onClose: () => void;
}

const CounterpartyFormModal: React.FC<FormModalProps> = ({ counterparty, onClose }) => {
  const { addCounterparty, updateCounterparty } = useAppStore();
  const [formData, setFormData] = useState<Omit<Counterparty, 'id'>>({
    name: counterparty?.name || '',
    category: counterparty?.category || 'Other',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({...prev, [name]: value}));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name) {
      if (counterparty) {
        updateCounterparty({ ...formData, id: counterparty.id });
      } else {
        addCounterparty(formData);
      }
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center" onClick={onClose}>
      <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">{counterparty ? 'Edit' : 'New'} Counterparty</h2>
          <button onClick={onClose}><XMarkIcon className="h-6 w-6" /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name</label>
              <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required />
            </div>
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-700">Category</label>
              <select name="category" id="category" value={formData.category} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm">
                <option>Bank</option>
                <option>Financial Institution</option>
                <option>Government</option>
                <option>Other</option>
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


export default CounterpartiesManager;