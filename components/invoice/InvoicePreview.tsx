import React from 'react';
import { Customer, Account } from '../../types';
import { numberToWords } from './utils';

interface InvoicePreviewProps {
    formData: any;
    lineItems: any[];
    customer: Customer | null;
    account: Account | null;
    total: number;
    invoiceNumber: string;
}

const InvoicePreview: React.FC<InvoicePreviewProps> = ({ formData, lineItems, customer, account, total, invoiceNumber }) => {
    return (
        <div className="font-sans text-gray-800 text-sm">
            {/* Header */}
            <div className="flex justify-between items-start mb-8">
                <div className="flex items-center">
                    {/* Placeholder for logo */}
                    <div className="w-16 h-16 bg-gray-200 mr-4 flex items-center justify-center text-xs text-gray-500">Logo</div>
                    <div>
                        <h1 className="font-bold text-lg">މޯލްޑިވްސް މަނިޓަރީ އޮތޯރިޓީ</h1>
                        <h2 className="font-bold text-lg">MALDIVES MONETARY AUTHORITY</h2>
                    </div>
                </div>
                <div className="text-right">
                    <p><span className="font-bold">Date</span> {formData.issuedDate}</p>
                    <p><span className="font-bold">Invoice #</span> {invoiceNumber}</p>
                </div>
            </div>

            {/* From/To Section */}
            <div className="flex justify-between border-t border-b border-gray-300 py-6 my-6">
                <div>
                    <h3 className="font-bold mb-2">Maldives Monetary Authority</h3>
                    <p>Boduthakurufaanu Magu, Malé, Maldives</p>
                    <p>mail@mma.gov.mv</p>
                    <p>+960 3314940 / +960 3339880</p>
                </div>
                <div className="text-right">
                    <h3 className="font-bold mb-2">{customer?.name || 'Customer Name'}</h3>
                    <p>{customer?.address || 'Customer Address'}</p>
                    <p>{customer?.email || 'customer@email.com'}</p>
                    <p>{customer?.contactNo || 'Customer Contact'}</p>
                </div>
            </div>

            {/* Items Table */}
            <table className="w-full">
                <thead>
                    <tr className="border-b-2 border-gray-400">
                        <th className="text-left font-bold pb-2">#</th>
                        <th className="text-left font-bold pb-2">Product details</th>
                        <th className="text-right font-bold pb-2">Qty.</th>
                        <th className="text-right font-bold pb-2">Rate ({formData.currency})</th>
                        <th className="text-right font-bold pb-2">Total ({formData.currency})</th>
                    </tr>
                </thead>
                <tbody>
                    {lineItems.map((item, index) => (
                        <tr key={item.id} className="border-b border-gray-200">
                            <td className="py-2">{index + 1}.</td>
                            <td className="py-2">{item.description || item.name}</td>
                            <td className="py-2 text-right">{item.quantity}</td>
                            <td className="py-2 text-right">{item.rate.toFixed(2)}</td>
                            <td className="py-2 text-right">{(item.quantity * item.rate).toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* Total Section */}
            <div className="flex justify-between items-start mt-6">
                <div>
                    <p>{numberToWords(total, formData.currency)}</p>
                </div>
                <div className="text-right">
                    <p className="text-xl font-bold">Total: {formData.currency} {total.toFixed(2)}</p>
                </div>
            </div>
            
            {/* Payment Info */}
            <div className="text-center mt-10 pt-4 border-t border-gray-300">
                <p>All electronic payments must be transferred to Account: {account?.accountNumber || 'XXXXXX'}</p>
            </div>

            {/* Signatures */}
            <div className="flex justify-between mt-20">
                <div>
                    <p className="font-bold">Prepared by</p>
                    <p className="mt-12 border-t border-gray-400 pt-1">Ibrahim Zaidhaan</p>
                    <p className="text-xs">Assistant Manager</p>
                </div>
                 <div>
                    <p className="font-bold">Authorized by</p>
                    <p className="mt-12 border-t border-gray-400 pt-1">Ibrahim Saif</p>
                    <p className="text-xs">Manager</p>
                </div>
                <div>
                    <p className="font-bold">Invoice & Goods Received by</p>
                    <p className="mt-12 border-t border-gray-400 pt-1">Name:</p>
                    <p className="mt-4">Date:</p>
                    <p className="mt-4">Signature:</p>
                </div>
            </div>

            {/* MMA Use Only */}
            <div className="mt-16 pt-8 border-t border-gray-300">
                <h3 className="font-bold">FOR MMA USE ONLY</h3>
                <div className="flex items-center space-x-8 mt-2">
                    <span>Payment Receipt mode</span>
                    <span><input type="checkbox" className="mr-2" />Card</span>
                    <span><input type="checkbox" className="mr-2" />Cash</span>
                    <span><input type="checkbox" className="mr-2" />Cheque</span>
                    <span><input type="checkbox" className="mr-2" />Bank Transfer</span>
                </div>
            </div>
        </div>
    );
};

export default InvoicePreview;