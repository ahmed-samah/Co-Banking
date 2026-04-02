import React from 'react';
import { MagnifyingGlassIconSolid as MagnifyingGlassIcon, PlusIconSolid as PlusIcon, ChevronLeftIconSolid as ChevronLeftIcon, ChevronRightIconSolid as ChevronRightIcon } from '../icons';

interface GenericListProps {
    title: string;
    data: any[];
    headers: string[];
    renderRow: (item: any) => React.ReactNode;
    onNewClick?: () => void;
    newButtonText?: string;
}

const GenericList: React.FC<GenericListProps> = ({ title, data, headers, renderRow, onNewClick, newButtonText }) => {
     return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">{title}</h2>
            <div className="flex justify-between items-center mb-4">
                <div className="relative">
                    <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input type="text" placeholder="Search" className="pl-10 pr-4 py-2 w-80 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                {newButtonText && (
                    <button onClick={onNewClick} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                        <PlusIcon className="h-5 w-5 mr-2" />
                        {newButtonText}
                    </button>
                )}
            </div>
            <table className="min-w-full bg-white">
                <thead>
                    <tr>
                        {headers.map(header => (
                            <th key={header} className="px-6 py-3 border-b-2 border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{header}</th>
                        ))}
                        <th className="px-6 py-3 border-b-2 border-gray-200 bg-gray-50"></th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {data.map(item => renderRow(item))}
                </tbody>
            </table>
             <div className="flex justify-end items-center mt-4 text-sm text-gray-600">
                 <span>Items per page:</span>
                 <select className="mx-2 border-gray-300 rounded-md">
                    <option>10</option>
                 </select>
                 <span>1-{Math.min(10, data.length)} of {data.length}</span>
                 <div className="flex ml-4">
                     <button className="p-2 hover:bg-gray-200 rounded-full"><ChevronLeftIcon className="h-5 w-5" /></button>
                     <button className="p-2 hover:bg-gray-200 rounded-full"><ChevronRightIcon className="h-5 w-5" /></button>
                 </div>
             </div>
        </div>
    );
};

export default GenericList;