import React, { useState, useMemo } from 'react';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell
} from 'recharts';
import { 
    MagnifyingGlassIconOutline as MagnifyingGlassIcon,
    ArrowPathIconOutline as RefreshIcon,
    BanknotesIconOutline as BanknotesIcon,
    BuildingLibraryIconOutline as BankIcon,
    CalendarIconOutline as CalendarIcon,
    XMarkIconSolid as XMarkIcon,
    MagnifyingGlassIconOutline as FilterIcon,
    CheckCircleIconSolid as CheckIcon,
    ClockIconOutline as PendingIcon,
    ChartBarIconOutline as StatsIcon,
    ArrowTrendingUpIconOutline as GrowthIcon,
    Cog6ToothIconOutline as SettingsIcon,
} from '../icons';
import FxGoTerminalDashboard from './FxGoTerminalDashboard';

// --- Types ---
interface FXRequest {
    id: string;
    requestNo: string;
    bank: string;
    category: string;
    valueDate: string;
    currency: 'USD' | 'EUR' | 'GBP';
    rate: number;
    fcAmount: number;
    mvrAmount: number;
    status: 'Posted' | 'Pending' | 'Draft';
}

interface BudgetLimit {
    category: string;
    limit: number;
    spent: number; // Hardcoded utilized amount to match terminal
    currency: string;
    change: number; // Hardcoded YoY change %
}

// --- Constants ---
const TABS = [
    'FX-GO TERMINAL', 'CONVERSION', 'SOE SALE', 'STO SALE', 'HAJJ CORPORATION', 'BANK SALE', 'HAJJ / UMRAH', 'TRAVEL', 'CONTROL PANEL'
];

const BANKS = ['BML', 'MIB', 'MCB', 'BOC', 'HBL', 'CBM', 'SBI'];
const BANK_COLORS: Record<string, string> = {
    'BML': '#82b1ff',
    'MIB': '#ff80ab',
    'MCB': '#ffd180',
    'BOC': '#b2ff59',
    'HBL': '#80deea',
    'CBM': '#9575cd',
    'SBI': '#90a4ae'
};

const CURRENCY_COLORS: Record<string, string> = {
    'USD': '#82b1ff',
    'GBP': '#ff80ab',
    'EUR': '#ffd180'
};

// @fix: Added missing PALETTE constant used in charts.
const PALETTE = ['#3b82f6', '#10b981', '#f97316', '#8b5cf6', '#ec4899', '#f59e0b', '#64748b', '#ef4444'];

// Data synchronized with Overview 2025 Terminal Chart
const INITIAL_LIMITS: BudgetLimit[] = [
    { category: 'STO', limit: 515620000, spent: 489060000, currency: 'USD', change: -0.15 },
    { category: 'Other SOEs', limit: 200480000, spent: 155290000, currency: 'USD', change: -4.12 },
    { category: 'Normal Allot.', limit: 161210000, spent: 161210000, currency: 'USD', change: -0.77 },
    { category: 'SME Allot.', limit: 10400000, spent: 10400000, currency: 'USD', change: 0.00 },
    { category: 'Med/Edu', limit: 77290000, spent: 67320000, currency: 'USD', change: 14.57 },
    { category: 'Others', limit: 11200000, spent: 8960000, currency: 'USD', change: 14.86 },
    { category: 'Redist.', limit: 89720000, spent: 89720000, currency: 'USD', change: 0.00 },
    { category: 'Travel', limit: 116500000, spent: 110000000, currency: 'USD', change: 4.27 },
];

const FxGoDashboard: React.FC = () => {
    const [activeTab, setActiveTab] = useState('FX-GO TERMINAL');
    const [searchTerm, setSearchTerm] = useState('');
    const [showArchives, setShowArchives] = useState(false);
    const [categoryLimits] = useState<BudgetLimit[]>(INITIAL_LIMITS);
    
    // Mock Data
    const requests: FXRequest[] = useMemo(() => [
        { id: '1', requestNo: '249', bank: 'SBI', category: 'BANK SALE', valueDate: '11-02-2026', currency: 'USD', rate: 15.42, fcAmount: 445286.70, mvrAmount: 6866320.91, status: 'Posted' },
        { id: '2', requestNo: '250', bank: 'BML', category: 'SOE SALE', valueDate: '11-02-2026', currency: 'USD', rate: 15.42, fcAmount: 12000000.00, mvrAmount: 185040000.00, status: 'Posted' },
        { id: '3', requestNo: '251', bank: 'MIB', category: 'TRAVEL', valueDate: '12-02-2026', currency: 'EUR', rate: 16.85, fcAmount: 135270.00, mvrAmount: 2279300.00, status: 'Posted' },
        { id: '4', requestNo: '252', bank: 'MCB', category: 'BANK SALE', valueDate: '12-02-2026', currency: 'USD', rate: 15.42, fcAmount: 8500000.00, mvrAmount: 131070000.00, status: 'Posted' },
        { id: '5', requestNo: '253', bank: 'BOC', category: 'STO SALE', valueDate: '13-02-2026', currency: 'USD', rate: 15.42, fcAmount: 5000000.00, mvrAmount: 77100000.00, status: 'Posted' },
    ], []);

    const filteredRequests = useMemo(() => {
        return requests.filter(r => {
            const matchesTab = activeTab === 'CONVERSION' || r.category === activeTab;
            const matchesSearch = searchTerm === '' || r.bank.toLowerCase().includes(searchTerm.toLowerCase()) || r.requestNo.includes(searchTerm);
            return matchesTab && matchesSearch;
        });
    }, [activeTab, requests, searchTerm]);

    const kpiMetrics = useMemo(() => ({
        USD: 59026692.84,
        GBP: 0.00,
        EUR: 1210.50
    }), []);

    const utilizationReport = useMemo(() => {
        return categoryLimits.map(item => ({
            ...item,
            percent: (item.spent / item.limit) * 100,
            remaining: item.limit - item.spent
        }));
    }, [categoryLimits]);

    const globalStats = useMemo(() => {
        const totalPortfolioLimit = categoryLimits.reduce((sum, b) => sum + b.limit, 0);
        const totalPortfolioSpent = categoryLimits.reduce((sum, b) => sum + b.spent, 0);
        const totalPercent = totalPortfolioLimit > 0 ? (totalPortfolioSpent / totalPortfolioLimit) * 100 : 0;
        return { totalPortfolioLimit, totalPortfolioSpent, totalPercent };
    }, [categoryLimits]);

    const bankVolumeByWeek = [
        { name: 'week 1', BML: 0, MIB: 0, MCB: 0, BOC: 0, HBL: 0, CBM: 0, SBI: 0 },
        { name: 'week 2', BML: 8800000, MIB: 1800000, MCB: 1800000, BOC: 200000, HBL: 200000, CBM: 400000, SBI: 800000 },
        { name: 'week 3', BML: 3200000, MIB: 1200000, MCB: 2800000, BOC: 800000, HBL: 0, CBM: 1800000, SBI: 1400000 },
        { name: 'week 4', BML: 6400000, MIB: 800000, MCB: 3800000, BOC: 800000, HBL: 1600000, CBM: 2200000, SBI: 2800000 },
        { name: 'week 5', BML: 5200000, MIB: 3000000, MCB: 2500000, BOC: 2200000, HBL: 0, CBM: 1800000, SBI: 0 },
    ];

    const sidebarChartData = [
        { name: 'BML', value: 24000000 },
        { name: 'MIB', value: 8000000 },
        { name: 'MCB', value: 12000000 },
        { name: 'BOC', value: 4000000 },
        { name: 'HBL', value: 1500000 },
        { name: 'CBM', value: 7000000 },
        { name: 'SBI', value: 5000000 },
    ];

    const formatFC = (val: number, currency: string = '$') => {
        const valueInMillions = val / 1000000;
        return `${currency}${valueInMillions.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}M`;
    };

    const renderControlPanel = () => (
        <div className="space-y-8 animate-in zoom-in-95 duration-500">
            <div className="flex justify-between items-end">
                <div>
                    <h3 className="text-2xl font-black text-slate-800 tracking-tighter uppercase italic">Control Panel</h3>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Usage Limit Enforcement & Monitoring</p>
                </div>
                <div className="flex items-center gap-3">
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Last Update: 31-DEC-2025</span>
                    <button className="px-6 py-2 bg-blue-600 text-white rounded text-xs font-black uppercase tracking-widest hover:bg-blue-700 shadow-lg shadow-blue-900/10 transition-all">
                        Download Cycle Audit
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Limits Grid (Vuetify Style) */}
                <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4 auto-rows-min">
                    {utilizationReport.map(item => (
                        <div key={item.category} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 group hover:shadow-lg transition-all duration-300">
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-blue-50 rounded-xl text-blue-600 group-hover:scale-110 transition-transform">
                                        <BanknotesIcon className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-black text-slate-700 uppercase tracking-tighter">{item.category}</h4>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Current Policy Code</p>
                                    </div>
                                </div>
                                <div className={`px-2 py-1 rounded-full text-[9px] font-black uppercase border shadow-sm ${item.change >= 0 ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-rose-50 text-rose-700 border-rose-100'}`}>
                                    {item.change >= 0 ? '+' : ''}{item.change.toFixed(2)}%
                                </div>
                            </div>
                            
                            <div className="space-y-3">
                                <div className="flex justify-between items-baseline">
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Allotment</span>
                                    <span className="text-lg font-black text-slate-800 tabular-nums">{formatFC(item.limit, '$')}</span>
                                </div>

                                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-50 shadow-inner">
                                    <div 
                                        className={`h-full transition-all duration-1000 ease-out ${item.percent > 95 ? 'bg-rose-500' : item.percent > 80 ? 'bg-amber-500' : 'bg-blue-600'}`} 
                                        style={{ width: `${item.percent}%` }}
                                    ></div>
                                </div>

                                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                                    <span className="text-blue-600">Utilized: {item.percent.toFixed(1)}% ({formatFC(item.spent, '$')})</span>
                                    <span className="text-slate-400">Remaining: {formatFC(item.remaining, '$')}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Diagrams (PrimeVue Style) */}
                <div className="lg:col-span-4 space-y-8">
                    <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-10 text-center">Relative Allocation Weighting</h4>
                        <div className="h-[350px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={utilizationReport} layout="vertical" margin={{ left: 10, right: 30 }}>
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                                    <XAxis type="number" hide />
                                    <YAxis dataKey="category" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontBlack: 900, fill: '#64748b' }} width={80} />
                                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 16px rgba(0,0,0,0.08)' }} cursor={{ fill: '#f8fafc' }} />
                                    <Bar dataKey="limit" radius={[0, 4, 4, 0]} barSize={16}>
                                        {utilizationReport.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={PALETTE[index % PALETTE.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="bg-[#1e293b] p-8 rounded-3xl text-white shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-700">
                            <SettingsIcon className="h-32 w-32" />
                        </div>
                        <h4 className="text-[10px] font-black text-blue-400 uppercase tracking-[0.4em] mb-4">Control System Parity</h4>
                        <div className="flex items-center gap-3">
                            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
                            <p className="text-sm font-black italic tracking-tighter uppercase">Protocol Synchronized</p>
                        </div>
                        <p className="text-[10px] font-bold text-slate-400 mt-4 leading-relaxed uppercase tracking-widest opacity-60">
                            Enforcing real-time usage constraints across the institutional liquidity network.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderTableSection = () => (
        <div className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-8 space-y-8">
                
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                    <div className="md:col-span-3">
                        <div className="relative">
                            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                            <input 
                                type="text" 
                                placeholder="Search Term" 
                                className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded text-sm focus:ring-4 focus:ring-blue-100 transition-all outline-none"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="md:col-span-3">
                        <div className="relative">
                            <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                            <input type="text" placeholder="Date Range" className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded text-sm outline-none cursor-default" readOnly />
                        </div>
                    </div>
                    <div className="md:col-span-2">
                        <select className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded text-sm text-slate-500 outline-none focus:border-blue-500">
                            <option>Status</option>
                            <option>Posted</option>
                            <option>Pending</option>
                        </select>
                    </div>
                    <div className="md:col-span-2">
                        <select className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded text-sm text-slate-500 outline-none focus:border-blue-500">
                            <option>Sort By</option>
                            <option>Request No</option>
                            <option>Bank</option>
                        </select>
                    </div>
                    <div className="md:col-span-2 flex items-center justify-end h-full">
                        <button className="text-[10px] font-black text-blue-800 uppercase tracking-widest flex items-center hover:bg-blue-50 px-4 py-2 rounded transition-all">
                            <RefreshIcon className="h-4 w-4 mr-2" /> CLEAR FILTERS
                        </button>
                    </div>
                </div>

                <div className="flex items-center gap-3 py-2 border-b border-slate-50">
                    <div className="flex items-center h-5">
                        <input 
                            id="archives" 
                            type="checkbox" 
                            className="w-4 h-4 text-blue-600 bg-slate-100 border-slate-300 rounded focus:ring-blue-500"
                            checked={showArchives}
                            onChange={(e) => setShowArchives(e.target.checked)}
                        />
                    </div>
                    <label htmlFor="archives" className="text-[10px] font-black text-slate-400 uppercase tracking-widest cursor-pointer select-none">Show Archives</label>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full">
                        <thead>
                            <tr className="text-[10px] font-black text-blue-800 uppercase tracking-widest border-b border-slate-100">
                                <th className="px-6 py-5 text-left">Request No.</th>
                                <th className="px-6 py-5 text-left">Bank</th>
                                <th className="px-6 py-5 text-left">Value Date</th>
                                <th className="px-6 py-5 text-left">Currency</th>
                                <th className="px-6 py-5 text-left">Rate</th>
                                <th className="px-6 py-5 text-right">FC Amount</th>
                                <th className="px-6 py-5 text-right">MVR Amount</th>
                                <th className="px-6 py-5 text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 text-[11px] font-medium text-slate-600">
                            {filteredRequests.map((req) => (
                                <tr key={req.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-5 font-black">{req.requestNo}</td>
                                    <td className="px-6 py-5 font-black text-blue-900 uppercase tracking-tight">{req.bank}</td>
                                    <td className="px-6 py-5">{req.valueDate}</td>
                                    <td className="px-6 py-4 font-black text-slate-400">{req.currency}</td>
                                    <td className="px-6 py-5 tabular-nums font-bold">{req.rate.toFixed(4)}</td>
                                    <td className="px-6 py-5 text-right tabular-nums font-bold">{req.fcAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                    <td className="px-6 py-5 text-right tabular-nums font-bold">{req.mvrAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                    <td className="px-6 py-5 text-center">
                                        <span className={`px-5 py-1 rounded text-[9px] font-black uppercase tracking-widest ${
                                            req.status === 'Posted' ? 'bg-[#e8f5e9] text-[#2e7d32]' : 'bg-yellow-50 text-yellow-700'
                                        }`}>
                                            {req.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {filteredRequests.length === 0 && (
                                <tr>
                                    <td colSpan={8} className="py-20 text-center text-gray-400 font-bold uppercase tracking-widest text-xs">
                                        No transactions found for the selection
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );

    return (
        <div className="-m-6 bg-[#f4f7f9] min-h-screen font-sans text-[#334155] pb-10">
            <div className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm">
                <div className="flex items-center justify-between px-8">
                    <nav className="flex overflow-x-auto scrollbar-hide">
                        {TABS.map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-6 py-5 text-[11px] font-black tracking-[0.1em] whitespace-nowrap transition-all border-b-2 ${
                                    activeTab === tab 
                                    ? 'border-[#2d3b8e] text-[#2d3b8e]' 
                                    : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50'
                                }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </nav>
                    <div className="flex items-center gap-4">
                        <div className="flex flex-col items-end">
                            <span className="text-[9px] font-black text-gray-400 uppercase tracking-tighter">Global Control Parity</span>
                            <div className="flex items-center gap-2">
                                <div className="w-24 bg-gray-100 h-1.5 rounded-full overflow-hidden">
                                    <div className="bg-[#2d3b8e] h-full" style={{ width: `${globalStats.totalPercent}%` }}></div>
                                </div>
                                <span className="text-[10px] font-black text-[#2d3b8e]">{globalStats.totalPercent.toFixed(1)}%</span>
                            </div>
                        </div>
                        <div className="bg-[#2d3b8e] text-white px-5 py-2 rounded text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-900/10">
                            JAN 2026
                        </div>
                    </div>
                </div>
            </div>

            <div className="p-8 max-w-[1920px] mx-auto space-y-8">
                
                {activeTab === 'FX-GO TERMINAL' ? (
                    <FxGoTerminalDashboard />
                ) : activeTab === 'CONTROL PANEL' ? (
                    renderControlPanel()
                ) : (
                    <>
                        <div className="grid grid-cols-12 gap-8">
                            <div className="col-span-12 xl:col-span-9 space-y-8">
                                <div>
                                    <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.25em] mb-4 ml-1">Currency-Wise Total Conversions</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <CurrencyKpi symbol="$" label="USD" amount={kpiMetrics.USD.toLocaleString(undefined, { minimumFractionDigits: 2 })} color="bg-[#1e293b]" />
                                        <CurrencyKpi symbol="£" label="GBP" amount={kpiMetrics.GBP.toLocaleString(undefined, { minimumFractionDigits: 2 })} color="bg-[#1e3a8a]" />
                                        <CurrencyKpi symbol="€" label="EUR" amount={kpiMetrics.EUR.toLocaleString(undefined, { minimumFractionDigits: 2 })} color="bg-[#1e40af]" />
                                    </div>
                                </div>

                                <div className="bg-white p-8 rounded-lg shadow-sm border border-slate-100 min-h-[500px] flex flex-col">
                                    <div className="flex items-center justify-between mb-8">
                                        <div className="flex items-center gap-2">
                                            <h3 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em]">Conversion Volume By Bank</h3>
                                            <FilterIcon className="w-4 h-4 text-slate-300" />
                                        </div>
                                        <div className="flex flex-wrap gap-4 items-center">
                                            {BANKS.map(bank => (
                                                <LegendItem key={bank} color={BANK_COLORS[bank]} label={bank} />
                                            ))}
                                        </div>
                                    </div>
                                    <div className="flex-1 min-h-0">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={bankVolumeByWeek} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 700, fill: '#94a3b8' }} />
                                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} tickFormatter={(val) => val >= 1000000 ? `${(val/1000000).toFixed(0)}M` : val.toLocaleString()} />
                                                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 16px rgba(0,0,0,0.08)' }} />
                                                {BANKS.map(bank => (
                                                    <Bar key={bank} dataKey={bank} fill={BANK_COLORS[bank]} radius={[2, 2, 0, 0]} barSize={10} />
                                                ))}
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </div>

                            <div className="col-span-12 xl:col-span-3 space-y-8">
                                <div>
                                    <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.25em] mb-4 ml-1">Pending Requests</h3>
                                    <div className="grid grid-cols-3 gap-4">
                                        <StatusSummaryCard count={0} label="Approvals" />
                                        <StatusSummaryCard count={0} label="ERP Upload" />
                                        <StatusSummaryCard count={0} label="Unposted" />
                                    </div>
                                </div>

                                <div className="bg-white p-8 rounded-lg shadow-sm border border-slate-100 flex flex-col h-full min-h-[500px]">
                                    <h3 className="text-center text-[10px] font-black text-slate-400 uppercase tracking-widest mb-10">Volume Distribution</h3>
                                    <div className="flex justify-center mb-10 gap-6">
                                        <LegendItem color={CURRENCY_COLORS.USD} label="USD" />
                                        <LegendItem color={CURRENCY_COLORS.GBP} label="GBP" />
                                        <LegendItem color={CURRENCY_COLORS.EUR} label="EUR" />
                                    </div>
                                    <div className="flex-1 min-h-0">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart layout="vertical" data={sidebarChartData} margin={{ left: -10, right: 30 }}>
                                                <XAxis type="number" hide />
                                                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 700, fill: '#64748b' }} width={50} />
                                                <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '8px', border: 'none' }} />
                                                <Bar dataKey="value" fill={CURRENCY_COLORS.USD} barSize={14} radius={[0, 4, 4, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {renderTableSection()}
                    </>
                )}
            </div>
        </div>
    );
};

const CurrencyKpi = ({ symbol, label, amount, color }: { symbol: string, label: string, amount: string, color: string }) => (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-100 flex items-center gap-6 group hover:shadow-md transition-all duration-300">
        <div className={`w-14 h-14 ${color} rounded-md flex items-center justify-center text-white text-xl font-black shadow-lg transition-transform group-hover:-rotate-3`}>
            {symbol}
        </div>
        <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
            <p className="text-xl font-black text-slate-800 tracking-tighter">{amount}</p>
        </div>
    </div>
);

const StatusSummaryCard = ({ count, label }: { count: number, label: string }) => (
    <div className="bg-white p-6 rounded-lg border border-orange-50 shadow-sm flex flex-col items-center justify-center min-h-[110px] group hover:border-orange-200 transition-all cursor-pointer">
        <p className="text-3xl font-black text-orange-400 leading-none">{count}</p>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2 group-hover:text-orange-600 transition-colors text-center">{label}</p>
    </div>
);

// @fix: Changed LegendItem to React.FC to resolve key prop type error.
const LegendItem: React.FC<{ color: string, label: string }> = ({ color, label }) => (
    <div className="flex items-center gap-2">
        <div className="w-3 h-3 rounded-[2px] shadow-sm" style={{ backgroundColor: color }}></div>
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-tight">{label}</span>
    </div>
);

export default FxGoDashboard;
