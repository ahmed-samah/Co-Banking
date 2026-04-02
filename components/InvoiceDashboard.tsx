import React, { useState } from 'react';
import { Invoice, Customer, Item, Account, Approval, InvoiceStatus } from '../types';
import InvoiceOverview from './invoice/InvoiceOverview';
import InvoiceList from './invoice/InvoiceList';
import NewInvoice from './invoice/NewInvoice';
import GenericList from './invoice/GenericList';
import EntityFormModal from './invoice/EntityFormModal';
import ActionMenu from './shared/ActionMenu';

// Helper to generate dates relative to the current date for dynamic mock data
const getDate = (monthOffset: number, day: number): string => {
    const date = new Date();
    date.setMonth(date.getMonth() + monthOffset);
    date.setDate(day);
    // Adjust for timezone to get a clean YYYY-MM-DD
    const tzoffset = (new Date()).getTimezoneOffset() * 60000; //offset in milliseconds
    const localISOTime = (new Date(date.getTime() - tzoffset)).toISOString().split('T')[0];
    return localISOTime;
};

// Mock Data
const mockInvoices: Invoice[] = [
  { id: 801, invoiceNumber: 'INV/2025/101', customerName: 'Past Customer A', customerDetails: '', issuedDate: getDate(-5, 15), dueDate: getDate(-5, 30), status: 'SETTLED', amount: 12000.00, accountId: 1, currency: 'USD' },
  { id: 802, invoiceNumber: 'INV/2025/102', customerName: 'Past Customer B', customerDetails: '', issuedDate: getDate(-4, 20), dueDate: getDate(-4, 30), status: 'SETTLED', amount: 8500.00, accountId: 2, currency: 'USD' },
  { id: 803, invoiceNumber: 'INV/2025/103', customerName: 'Past Customer C', customerDetails: '', issuedDate: getDate(-3, 10), dueDate: getDate(-3, 25), status: 'SETTLED', amount: 21000.00, accountId: 1, currency: 'MVR' },
  { id: 804, invoiceNumber: 'INV/2025/104', customerName: 'Past Customer A', customerDetails: '', issuedDate: getDate(-2, 5), dueDate: getDate(-2, 20), status: 'SETTLED', amount: 15500.00, accountId: 1, currency: 'USD' },
  { id: 805, invoiceNumber: 'INV/2025/105', customerName: 'Past Customer B', customerDetails: '', issuedDate: getDate(-1, 28), dueDate: getDate(0, 15), status: 'SETTLED', amount: 9500.00, accountId: 2, currency: 'MVR' },
  { id: 710, invoiceNumber: 'INV/2025/3', customerName: 'Mifzaal Mohamed', customerDetails: '(A144836)', issuedDate: getDate(0, 2), dueDate: getDate(0, 10), status: 'SETTLED', amount: 4000.00, accountId: 1, currency: 'MVR' },
  { id: 708, invoiceNumber: 'INV/2025/1', customerName: 'Abdulla Faseeh', customerDetails: '(A278241)', issuedDate: getDate(0, 5), dueDate: getDate(0, 20), status: 'PENDING PAYMENT', amount: 7710.00, accountId: 1, currency: 'MVR' },
  { id: 707, invoiceNumber: 'INV/2025/0', customerName: 'Universal Enterprises', customerDetails: '', issuedDate: getDate(-2, 10), dueDate: getDate(-1, 9), status: 'PENDING PAYMENT', amount: 12500.00, accountId: 2, currency: 'USD' },
  { id: 806, invoiceNumber: 'INV/2025/106', customerName: 'Overdue Client', customerDetails: '', issuedDate: getDate(-1, 1), dueDate: getDate(0, -5), status: 'PENDING PAYMENT', amount: 3200.00, accountId: 2, currency: 'USD' }, 
  { id: 711, invoiceNumber: 'INV/2025/4', customerName: 'IsDB Bangladesh', customerDetails: '', issuedDate: getDate(0, 10), dueDate: getDate(1, 1), status: 'PENDING PAYMENT', amount: 8000.00, accountId: 1, currency: 'USD' },
  { id: 709, invoiceNumber: 'INV/2025/2', customerName: 'Mifxal Mohamed', customerDetails: '(A144836)', issuedDate: getDate(-1, 25), dueDate: getDate(0, 10), status: 'CANCELLED', amount: 5000.00, accountId: 1, currency: 'MVR' },
  { id: 901, invoiceNumber: 'INV/2025/201', customerName: 'New Client Submitted', customerDetails: '', issuedDate: getDate(0, 1), dueDate: getDate(0, 15), status: 'SUBMITTED', amount: 5500.00, accountId: 1, currency: 'USD' },
  { id: 902, invoiceNumber: 'INV/2025/202', customerName: 'Another Client Approved', customerDetails: '', issuedDate: getDate(0, 2), dueDate: getDate(0, 20), status: 'APPROVED', amount: 12300.00, accountId: 2, currency: 'MVR' },
];

const mockCustomers: Customer[] = [
    { id: 193, name: 'Abdulla Asif Hussain', address: 'Kasthoorige, Gdh. Thinadhoo', email: 'abdullaasif250@gmail.com', contactNo: '7840708', status: 'ACTIVE' },
    { id: 158, name: 'Abdulla Asim', address: 'Male, Maldives', email: 'asimmv@gmail.com', contactNo: '9992746', status: 'ACTIVE' },
    { id: 1, name: 'IsDB Bangladesh', address: "IDB Bhaban (Level 10), E/8-A, Rokeya Sharani Sher-e-Bangla Nagar, Dhaka-1207, People's Republic of Bangladesh", email: 'LTabassum@isdb.org', contactNo: '0000000', status: 'ACTIVE' },
    { id: 2, name: 'Universal Enterprises', address: '39, Orchid Magu, Male, Maldives', email: 'info@universalresorts.com', contactNo: '3332221', status: 'ACTIVE'},
];

const mockItems: Item[] = [
    { id: 1, name: 'Venue', rate: 0.00 },
    { id: 2, name: 'Utilities', rate: 389.11 },
    { id: 3, name: 'Refreshments', rate: 448.90 },
    { id: 4, name: 'Lunch and Tea arrangements', rate: 6692.61 },
    { id: 5, name: 'Stationeries and Consumables', rate: 176.26 },
    { id: 6, name: 'Other Charges', rate: 68.41 },
    { id: 29, name: '1', rate: 2300.00 },
    { id: 46, name: '1', rate: 1.00 },
    { id: 15, name: '1947 Paper Banknote Series', rate: 7710.00 },
    { id: 136, name: '1983 Series Matching Serial Number, 6 notes', rate: 4000.00 },
    { id: 126, name: '1983 Series Matching Serial Number, 6 notes', rate: 4000.00 },
    { id: 10, name: '1983 Series Matching Serial Number, 6 notes (Leather Booklet Album)', rate: 5000.00 },
];

const mockAccounts: Account[] = [
    { id: 1, accountName: 'Other Assets - Sundry Receivable', accountNumber: '131902' },
    { id: 2, accountName: 'Sales Revenue', accountNumber: '400100' },
];

const mockApprovals: Approval[] = [
    { id: 23, createdAt: '13-02-2023', status: 'APPROVED' },
];

const TABS = ['Invoice Overview', 'Invoices', 'New Invoice', 'Approvals', 'Customers', 'Items', 'Accounts'];

const InvoiceDashboard: React.FC = () => {
    const [activeTab, setActiveTab] = useState('Invoice Overview');
    const [invoices, setInvoices] = useState<Invoice[]>(mockInvoices);
    const [customers, setCustomers] = useState<Customer[]>(mockCustomers);
    const [items, setItems] = useState<Item[]>(mockItems);
    const [accounts, setAccounts] = useState<Account[]>(mockAccounts);
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalConfig, setModalConfig] = useState<{ type: string | null; data: any | null }>({ type: null, data: null });

    const openModal = (type: string, data: any = null) => {
        setModalConfig({ type, data });
        setIsModalOpen(true);
    };

    const handleSave = (savedData: any) => {
        const { type } = modalConfig;
        if (type === 'customer') {
            setCustomers(prev => {
                if (savedData.id) {
                    return prev.map(c => c.id === savedData.id ? savedData : c);
                } else {
                    const maxId = prev.reduce((max, customer) => customer.id > max ? customer.id : max, 0);
                    return [...prev, { ...savedData, id: maxId + 1, status: 'ACTIVE' }];
                }
            });
        } else if (type === 'item') {
            setItems(prev => savedData.id ? prev.map(i => i.id === savedData.id ? savedData : i) : [...prev, { ...savedData, id: Date.now() }]);
        } else if (type === 'account') {
            setAccounts(prev => savedData.id ? prev.map(a => a.id === savedData.id ? savedData : a) : [...prev, { ...savedData, id: Date.now() }]);
        }
        setIsModalOpen(false);
    };
    
    const handleDelete = (type: string, id: number) => {
        if (!window.confirm("Are you sure you want to delete this item?")) return;

        if (type === 'customer') setCustomers(prev => prev.filter(c => c.id !== id));
        else if (type === 'item') setItems(prev => prev.filter(i => i.id !== id));
        else if (type === 'account') setAccounts(prev => prev.filter(a => a.id !== id));
    };

    const handleSaveInvoice = (newInvoice: any) => {
        setInvoices(prev => [newInvoice, ...prev]);
        setActiveTab('Invoices');
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'Invoice Overview':
                return <InvoiceOverview invoices={invoices} accounts={accounts} />;
            case 'Invoices':
                return <InvoiceList invoices={invoices} setInvoices={setInvoices} onNewInvoiceClick={() => setActiveTab('New Invoice')} />;
            case 'New Invoice':
                return <NewInvoice invoices={invoices} customers={customers} items={items} accounts={accounts} onSave={handleSaveInvoice} />;
            case 'Approvals':
                 return <div className="bg-white p-6 rounded-lg shadow-md">
                    <h2 className="text-xl font-semibold mb-4">Approvals</h2>
                    <table className="min-w-full bg-white">
                        <thead>
                            <tr>
                                {['#', 'Created At', 'Status'].map(h => <th key={h} className="px-6 py-3 border-b-2 border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{h}</th>)}
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                           {mockApprovals.map(a => (
                               <tr key={a.id}>
                                   <td className="px-6 py-4 text-sm">{a.id}</td>
                                   <td className="px-6 py-4 text-sm">{a.createdAt}</td>
                                   <td className="px-6 py-4 text-sm"><span className="px-3 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">{a.status}</span></td>
                               </tr>
                           ))}
                        </tbody>
                    </table>
                 </div>;
            case 'Customers':
                return <GenericList
                    title="Customers"
                    data={[...customers].sort((a, b) => a.id - b.id)}
                    headers={['#', 'Name', 'Address', 'Email', 'Contact No.']}
                    newButtonText="NEW CUSTOMER"
                    onNewClick={() => openModal('customer')}
                    renderRow={(customer: Customer) => (
                        <tr key={customer.id}>
                            <td className="px-6 py-4 text-sm">{customer.id}</td>
                            <td className="px-6 py-4 text-sm">{customer.name}</td>
                            <td className="px-6 py-4 text-sm">{customer.address}</td>
                            <td className="px-6 py-4 text-sm">{customer.email}</td>
                            <td className="px-6 py-4 text-sm">{customer.contactNo}</td>
                            <td className="px-6 py-4 text-sm text-right">
                                <ActionMenu actions={[
                                    { label: 'Edit', onClick: () => openModal('customer', customer) },
                                    { label: 'Delete', onClick: () => handleDelete('customer', customer.id), className: 'text-red-700 hover:bg-red-100' }
                                ]} />
                            </td>
                        </tr>
                    )}
                />;
            case 'Items':
                return <GenericList
                    title="Items"
                    data={items}
                    headers={['#', 'Name', 'Rate']}
                    newButtonText="NEW ITEM"
                    onNewClick={() => openModal('item')}
                    renderRow={(item: Item) => (
                        <tr key={item.id}>
                            <td className="px-6 py-4 text-sm">{item.id}</td>
                            <td className="px-6 py-4 text-sm">{item.name}</td>
                            <td className="px-6 py-4 text-sm text-right">{item.rate.toFixed(2)}</td>
                            <td className="px-6 py-4 text-sm text-right">
                                <ActionMenu actions={[
                                    { label: 'Edit', onClick: () => openModal('item', item) },
                                    { label: 'Delete', onClick: () => handleDelete('item', item.id), className: 'text-red-700 hover:bg-red-100' }
                                ]} />
                            </td>
                        </tr>
                    )}
                />;
            case 'Accounts':
                return <GenericList
                    title="Accounts"
                    data={accounts}
                    headers={['ID', 'Account Name', 'Account Number']}
                    newButtonText="NEW ACCOUNT"
                    onNewClick={() => openModal('account')}
                    renderRow={(account: Account) => (
                        <tr key={account.id}>
                            <td className="px-6 py-4 text-sm">{account.id}</td>
                            <td className="px-6 py-4 text-sm">{account.accountName}</td>
                            <td className="px-6 py-4 text-sm">{account.accountNumber}</td>
                            <td className="px-6 py-4 text-sm text-right">
                                <ActionMenu actions={[
                                    { label: 'Edit', onClick: () => openModal('account', account) },
                                    { label: 'Delete', onClick: () => handleDelete('account', account.id), className: 'text-red-700 hover:bg-red-100' }
                                ]} />
                            </td>
                        </tr>
                    )}
                />;
            default:
                return null;
        }
    };

    return (
        <div className="-m-6 bg-gray-50 min-h-full">
            {isModalOpen && <EntityFormModal type={modalConfig.type!} data={modalConfig.data} onClose={() => setIsModalOpen(false)} onSave={handleSave} />}
            <div className="bg-white shadow-sm">
                <nav className="flex space-x-8 px-6" aria-label="Tabs">
                    {TABS.map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`${activeTab === tab
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                        >
                            {tab.toUpperCase()}
                        </button>
                    ))}
                </nav>
            </div>
            <div className="p-6">
                {renderContent()}
            </div>
        </div>
    );
};

export default InvoiceDashboard;