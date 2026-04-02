import React, { useState, useMemo } from 'react';
import { Invoice, Customer, Item, Account, InvoiceStatus } from '../../types';
import { XMarkIconSolid as XMarkIcon } from '../icons';
import InvoicePreview from './InvoicePreview';

interface NewInvoiceProps {
    invoices: Invoice[];
    customers: Customer[];
    items: Item[];
    accounts: Account[];
    onSave: (invoice: any) => void;
}

const NewInvoice: React.FC<NewInvoiceProps> = ({ invoices, customers, items, accounts, onSave }) => {
    const [formData, setFormData] = useState({
        customerName: '',
        issuedDate: new Date().toISOString().split('T')[0],
        dueDate: new Date(new Date().setDate(new Date().getDate() + 7)).toISOString().split('T')[0],
        mmaAccount: '',
        currency: 'MVR' as 'USD' | 'MVR'
    });
    const [lineItems, setLineItems] = useState<any[]>([]);
    const [currentItem, setCurrentItem] = useState({
        item: '', // Holds the item ID as a string
        quantity: 1,
        description: ''
    });

    const selectedItem = useMemo(() => {
        if (!currentItem.item) return null;
        return items.find(i => i.id === parseInt(currentItem.item));
    }, [currentItem.item, items]);
    
    const selectedCustomer = useMemo(() => {
        if (!formData.customerName) return null;
        return customers.find(c => c.id === parseInt(formData.customerName));
    }, [formData.customerName, customers]);
    
    const selectedAccount = useMemo(() => {
        if (!formData.mmaAccount) return null;
        return accounts.find(a => a.id === parseInt(formData.mmaAccount));
    }, [formData.mmaAccount, accounts]);

    const handleAddItem = () => {
        if (!selectedItem || currentItem.quantity <= 0) {
            alert("Please select an item and enter a valid quantity.");
            return;
        }
        
        const newLineItem = {
            id: `temp-${Date.now()}`, // Unique key for rendering
            itemId: selectedItem.id,
            name: selectedItem.name,
            rate: selectedItem.rate,
            quantity: currentItem.quantity,
            description: currentItem.description || selectedItem.name,
        };

        setLineItems([...lineItems, newLineItem]);
        setCurrentItem({ item: '', quantity: 1, description: '' });
    };

    const handleRemoveItem = (idToRemove: string) => {
        setLineItems(lineItems.filter(item => item.id !== idToRemove));
    };

    const getNewInvoiceNumber = () => {
        const invoiceYear = new Date(formData.issuedDate).getFullYear();
        const yearInvoices = invoices.filter(inv => {
            if (!inv.invoiceNumber || !inv.invoiceNumber.startsWith('INV/')) return false;
            const parts = inv.invoiceNumber.split('/');
            return parts.length === 3 && parseInt(parts[1]) === invoiceYear;
        });
        const maxSeq = yearInvoices.reduce((max, inv) => {
            const seq = parseInt(inv.invoiceNumber.split('/')[2]);
            return seq > max ? seq : max;
        }, 0);
        return `INV/${invoiceYear}/${maxSeq + 1}`;
    };
    
    const subtotal = lineItems.reduce((acc, item) => acc + (item.quantity * item.rate), 0);
    const total = subtotal; // Assuming no taxes/discounts for now
    
    const handleSaveInvoice = () => {
        if (!formData.customerName) {
            alert("Please select a customer.");
            return;
        }
        if (lineItems.length === 0) {
            alert("Please add at least one item to the invoice.");
            return;
        }
        if (!formData.mmaAccount) {
            alert("Please select an MMA Account.");
            return;
        }

        const newInvoiceNumber = getNewInvoiceNumber();
        const newInvoice: Invoice = {
            id: Date.now(),
            invoiceNumber: newInvoiceNumber,
            customerName: selectedCustomer?.name || 'Unknown',
            customerDetails: '',
            issuedDate: formData.issuedDate,
            dueDate: formData.dueDate,
            status: 'SUBMITTED' as InvoiceStatus,
            amount: total,
            accountId: parseInt(formData.mmaAccount),
            currency: formData.currency,
        };
        onSave(newInvoice);
    };

    return (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            <div className="bg-white p-8 rounded-lg shadow-md max-h-[85vh] overflow-y-auto">
                <h2 className="text-xl font-semibold mb-6">Add Invoice</h2>
                <div className="space-y-6">
                     <div>
                        <label className="block text-sm font-medium text-gray-700">Customer</label>
                        <div className="relative mt-1">
                            <select
                                value={formData.customerName}
                                onChange={(e) => setFormData({...formData, customerName: e.target.value})}
                                className="appearance-none w-full bg-white border border-gray-300 hover:border-gray-400 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:shadow-outline"
                            >
                                <option value="">Select Customer</option>
                                {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Issued Date</label>
                            <input type="date" value={formData.issuedDate} onChange={e => setFormData({...formData, issuedDate: e.target.value})} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"/>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Due Date</label>
                            <input type="date" value={formData.dueDate} onChange={e => setFormData({...formData, dueDate: e.target.value})} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"/>
                        </div>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700">MMA Account</label>
                        <select value={formData.mmaAccount} onChange={e => setFormData({...formData, mmaAccount: e.target.value})} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm">
                            <option value="">Select Account</option>
                             {accounts.map(a => <option key={a.id} value={a.id}>{a.accountName} ({a.accountNumber})</option>)}
                        </select>
                    </div>
                    <div>
                        <span className="block text-sm font-medium text-gray-700">Currency Details</span>
                        <div className="mt-2 flex items-center space-x-6">
                            <label className="flex items-center"><input type="radio" name="currency" value="MVR" checked={formData.currency === 'MVR'} onChange={e => setFormData({...formData, currency: e.target.value as 'MVR' | 'USD'})} className="form-radio"/> <span className="ml-2">MVR</span></label>
                            <label className="flex items-center"><input type="radio" name="currency" value="USD" checked={formData.currency === 'USD'} onChange={e => setFormData({...formData, currency: e.target.value as 'MVR' | 'USD'})} className="form-radio"/> <span className="ml-2">USD</span></label>
                        </div>
                    </div>
                    <div className="border-t pt-6">
                        <h3 className="text-lg font-medium">Item Details</h3>
                         <div className="mt-4">
                            <label className="block text-sm font-medium text-gray-700">Item</label>
                            <select value={currentItem.item} onChange={e => setCurrentItem({...currentItem, item: e.target.value})} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm">
                                <option value="">Select Item</option>
                                {items.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                            </select>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Quantity</label>
                                <input type="number" value={currentItem.quantity} onChange={e => setCurrentItem({...currentItem, quantity: parseInt(e.target.value) || 1})} min="1" className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"/>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Rate</label>
                                <input type="number" value={selectedItem?.rate || 0} readOnly className="mt-1 block w-full border-gray-300 rounded-md shadow-sm bg-gray-100"/>
                            </div>
                        </div>
                        <div className="mt-4">
                            <label className="block text-sm font-medium text-gray-700">Description (will appear on invoice)</label>
                            <textarea rows={3} placeholder={selectedItem?.name} value={currentItem.description} onChange={e => setCurrentItem({...currentItem, description: e.target.value})} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"></textarea>
                        </div>
                        <div className="text-right mt-4">
                            <button onClick={handleAddItem} className="px-4 py-2 bg-gray-700 text-white rounded-md hover:bg-gray-800">ADD</button>
                        </div>
                    </div>
                     <div className="border-t pt-6">
                        <h3 className="text-lg font-medium mb-4">Invoice Items</h3>
                         {lineItems.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="min-w-full">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Item</th>
                                            <th className="px-4 py-2 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Qty</th>
                                            <th className="px-4 py-2 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Rate</th>
                                            <th className="px-4 py-2 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Amount</th>
                                            <th className="px-4 py-2 w-12"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {lineItems.map(li => (
                                            <tr key={li.id}>
                                                <td className="px-4 py-2 whitespace-normal text-sm text-gray-900">{li.description}</td>
                                                <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500 text-right">{li.quantity}</td>
                                                <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500 text-right">{li.rate.toFixed(2)}</td>
                                                <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500 text-right">{(li.quantity * li.rate).toFixed(2)}</td>
                                                <td className="px-4 py-2 whitespace-nowrap text-sm text-center">
                                                    <button type="button" onClick={() => handleRemoveItem(li.id)} className="text-red-600 hover:text-red-900 p-1 rounded-full hover:bg-red-100">
                                                        <XMarkIcon className="h-4 w-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                         ) : (
                            <p className="text-center text-gray-500 py-4">No items added yet</p>
                         )}
                    </div>
                    {lineItems.length > 0 && (
                        <div className="flex justify-end mt-6">
                            <div className="w-full max-w-xs space-y-2">
                                <div className="flex justify-between text-sm font-medium text-gray-600">
                                    <span>Subtotal</span>
                                    <span>{subtotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-lg font-bold text-gray-900 mt-2 pt-2 border-t">
                                    <span>Total</span>
                                    <span>{total.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                <div className="mt-8 flex justify-end">
                     <button onClick={handleSaveInvoice} className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700">SUBMIT INVOICE</button>
                </div>
            </div>
            <div>
                <div className="bg-white p-4 rounded-lg shadow-md mb-4 flex justify-between items-center sticky top-0 z-10">
                    <h3 className="text-lg font-semibold">Preview</h3>
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-600">Template:</span>
                        <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-semibold rounded-full">Official MMA</span>
                    </div>
                </div>
                <div className="bg-white rounded-lg shadow-md p-8 max-h-[75vh] overflow-y-auto">
                    <InvoicePreview
                        formData={formData}
                        lineItems={lineItems}
                        customer={selectedCustomer}
                        account={selectedAccount}
                        total={total}
                        invoiceNumber={getNewInvoiceNumber()}
                    />
                </div>
            </div>
        </div>
    );
};

export default NewInvoice;