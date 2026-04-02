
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
    // @fix: Replaced missing FunnelIconOutline with MagnifyingGlassIconOutline.
    MagnifyingGlassIconOutline as FilterIcon,
    CheckCircleIconSolid as CheckIcon,
    ClockIconOutline as PendingIcon,
    ChartBarIconOutline as StatsIcon,
    ArrowTrendingUpIconOutline as GrowthIcon,
} from '../icons';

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
    currency: string;
}

// --- Constants ---
const TABS = [
    'CONVERSION', 'SOE SALE', 'STO SALE', 'HAJJ CORPORATION', 'BANK SALE', 'HAJJ / UMRAH', 'TRAVEL', 'UTILIZATION BUDGET'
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

const INITIAL_BUDGETS: BudgetLimit[] = [
    { category: 'SOE SALE', limit: 50000000, currency: 'USD' },
    { category: 'STO SALE', limit: 25000000, currency: 'USD' },
    { category: 'HAJJ CORPORATION', limit: 10000000, currency: 'USD' },
    { category: 'BANK SALE', limit: 100000000, currency: 'USD' },
    { category: 'HAJJ / UMRAH', limit: 5000000, currency: 'USD' },
    { category: 'TRAVEL', limit: 2000000, currency: 'USD' },
];

const BankSalesDashboard: React.FC = () => {
    const [activeTab, setActiveTab] = useState('CONVERSION');
    const [searchTerm, setSearchTerm] = useState('');
    const [budgets] = useState<BudgetLimit[]>(INITIAL_BUDGETS);
    
    // Updated Mock Data to cover more categories for visualization
    const requests: FXRequest[] = useMemo(() => [
        { id: '1', requestNo: '249', bank: 'SBI', category: 'BANK SALE', valueDate: '11-02-2026', currency: 'USD', rate: 15.42, fcAmount: 445286.70, mvrAmount: 6866320.91, status: 'Posted' },
        { id: '2', requestNo: '250', bank: 'BML', category: 'SOE SALE', valueDate: '11-02-2026', currency: 'USD', rate: 15.42, fcAmount: 12000000.00, mvrAmount: 185040000.00, status: 'Posted' },
        { id: '3', requestNo: '251', bank: 'MIB', category: 'TRAVEL', valueDate: '12-02-2026', currency: 'EUR', rate: 16.85, fcAmount: 135270.00, mvrAmount: 2279300.00, status: 'Posted' },
        { id: '4', requestNo: '252', bank: 'MCB', category: 'BANK SALE', valueDate: '12-02-2026', currency: 'USD', rate: 15.42, fcAmount: 8500000.00, mvrAmount: 131070000.00, status: 'Posted' },
        { id: '5', requestNo: '253', bank: 'BOC', category: 'STO SALE', valueDate: '13-02-2026', currency: 'USD', rate: 15.42, fcAmount: 5000000.00, mvrAmount: 77100000.00, status: 'Posted' },
        { id: '6', requestNo: '254', bank: 'BML', category: 'HAJJ CORPORATION', valueDate: '14-02-2026', currency: 'USD', rate: 15.42, fcAmount: 2000000.00, mvrAmount: 30840000.00, status: 'Posted' },
        { id: '7', requestNo: '255', bank: 'HBL', category: 'HAJJ / UMRAH', valueDate: '15-02-2026', currency: 'USD', rate: 15.42, fcAmount: 1500000.00, mvrAmount: 23130000.00, status: 'Posted' },
    ], []);

    // --- Dynamic Data Calculation per Tab ---
    const filteredRequests = useMemo(() => {
        if (activeTab === 'CONVERSION') return requests;
        return requests.filter(r => r.category === activeTab);
    }, [activeTab, requests]);

    const kpiMetrics = useMemo(() => {
        const totals = { USD: 0, GBP: 0, EUR: 0 };
        filteredRequests.forEach(r => {
            if (totals.hasOwnProperty(r.currency)) {
                totals[r.currency] += r.fcAmount;
            }
        });
        return totals;
    }, [filteredRequests]);

    const sidebarChartData = useMemo(() => {
        const bankData: Record<string, { usd: number; gbp: number; eur: number }> = {};
        BANKS.forEach(b => bankData[b] = { usd: 0, gbp: 0, eur: 0 });

        filteredRequests.forEach(r => {
            if (bankData[r.bank]) {
                const key = r.currency.toLowerCase() as 'usd' | 'gbp' | 'eur';
                bankData[r.bank][key] += r.fcAmount;
            }
        });

        return Object.entries(bankData)
            .map(([name, values]) => ({ name, ...values }))
            .filter(d => d.usd > 0 || d.gbp > 0 || d.eur > 0)
            .sort((a, b) => (a.usd + a.gbp + a.eur) - (b.usd + b.gbp + b.eur));
    }, [filteredRequests]);

    const bankVolumeByWeek = useMemo(() => {
        // Simulation logic for weekly grouping based on mock dates
        const weeks = ['week 1', 'week 2', 'week 3', 'week 4', 'week 5'];
        return weeks.map(w => {
            const data: any = { name: w };
            BANKS.forEach(b => data[b] = 0);
            
            // Just distribute existing mock data across weeks for visual consistency
            filteredRequests.forEach(r => {
                const weekNum = (parseInt(r.requestNo) % 4) + 1;
                if (w === `week ${weekNum}`) {
                    data[r.bank] += r.fcAmount;
                }
            });
            return data;
        });
    }, [filteredRequests]);

    // --- Utilization Logic ---
    const utilizationMetrics = useMemo(() => {
        const spentMap: Record<string, number> = {};
        requests.forEach(req => {
            spentMap[req.category] = (spentMap[req.category] || 0) + req.fcAmount;
        });

        return budgets.map(b => {
            const spent = spentMap[b.category] || 0;
            const remaining = b.limit - spent;
            const percent = (spent / b.limit) * 100;
            return {
                ...b,
                spent,
                remaining,
                percent: Math.min(100, percent)
            };
        });
    }, [budgets, requests]);

    const globalStats = useMemo(() => {
        const totalPortfolioLimit = budgets.reduce((sum, b) => sum + b.limit, 0);
        const totalPortfolioSpent = utilizationMetrics.reduce((sum, b) => sum + b.spent, 0);
        const totalPercent = totalPortfolioLimit > 0 ? (totalPortfolioSpent / totalPortfolioLimit) * 100 : 0;
        return { totalPortfolioLimit, totalPortfolioSpent, totalPercent };
    }, [budgets, utilizationMetrics]);

    // --- Formatters ---
    const formatFC = (val: number, currency: string = '$') => 
        `${currency}${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const renderDashboardView = (titlePrefix: string) => (
        <div className="grid grid-cols-12 gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
            {/* Main Content Area */}
            <div className="col-span-12 xl:col-span-9 space-y-6">
                <h3 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.25em]">
                    {titlePrefix} Total Position
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <CurrencyKpi symbol="$" label="USD" amount={kpiMetrics.USD.toLocaleString(undefined, { minimumFractionDigits: 2 })} color="bg-[#1e293b]" />
                    <CurrencyKpi symbol="£" label="GBP" amount={kpiMetrics.GBP.toLocaleString(undefined, { minimumFractionDigits: 2 })} color="bg-[#1e3a8a]" />
                    <CurrencyKpi symbol="€" label="EUR" amount={kpiMetrics.EUR.toLocaleString(undefined, { minimumFractionDigits: 2 })} color="bg-[#1e40af]" />
                </div>

                {/* Main Graph */}
                <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-100 min-h-[500px] flex flex-col">
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-2">
                            <h3 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em]">Volume By Bank ({titlePrefix})</h3>
                            <FilterIcon className="w-4 h-4 text-slate-300" />
                        </div>
                        <div className="flex flex-wrap gap-4 items-center">
                            {BANKS.filter(b => filteredRequests.some(r => r.bank === b)).map(bank => (
                                <LegendItem key={bank} color={BANK_COLORS[bank]} label={bank} />
                            ))}
                        </div>
                    </div>
                    <div className="flex-1 min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={bankVolumeByWeek} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 700, fill: '#94a3b8' }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} tickFormatter={(val) => val >= 1000000 ? `${(val/1000000).toFixed(1)}M` : val.toLocaleString()} />
                                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 16px rgba(0,0,0,0.08)' }} />
                                {BANKS.map(bank => (
                                    <Bar key={bank} dataKey={bank} fill={BANK_COLORS[bank]} radius={[2, 2, 0, 0]} barSize={12} />
                                ))}
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Sidebar Area */}
            <div className="col-span-12 xl:col-span-3 space-y-6">
                <h3 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em]">Required Actions</h3>
                <div className="grid grid-cols-3 xl:grid-cols-1 gap-4">
                    <StatusSummaryCard count={0} label="Approvals" />
                    <StatusSummaryCard count={0} label="ERP Upload" />
                    <StatusSummaryCard count={0} label="Unposted" />
                </div>

                <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-100 flex flex-col h-full">
                    <h3 className="text-center text-[10px] font-black text-slate-400 uppercase tracking-widest mb-8">Currency Distribution</h3>
                    <div className="flex justify-center mb-8 gap-4">
                        {['USD', 'GBP', 'EUR'].map(curr => (
                            <LegendItem key={curr} color={CURRENCY_COLORS[curr as 'USD']} label={curr} />
                        ))}
                    </div>
                    <div className="h-[400px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart layout="vertical" data={sidebarChartData} margin={{ left: -10, right: 30 }}>
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 700, fill: '#64748b' }} width={50} />
                                <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '8px', border: 'none' }} />
                                <Bar dataKey="usd" stackId="a" fill={CURRENCY_COLORS['USD']} barSize={14} />
                                <Bar dataKey="gbp" stackId="a" fill={CURRENCY_COLORS['GBP']} barSize={14} />
                                <Bar dataKey="eur" stackId="a" fill={CURRENCY_COLORS['EUR']} barSize={14} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderUtilizationView = () => (
        <div className="space-y-6 animate-in zoom-in-95 duration-500">
            <div className="flex justify-between items-end mb-4">
                <div>
                    <h2 className="text-2xl font-black text-[#2d3b8e] tracking-tight">Utilization Control Center</h2>
                    <p className="text-sm text-gray-500 font-medium">Monitoring disbursement against authorized categorical limits</p>
                </div>
                <button className="px-6 py-2 bg-blue-600 text-white rounded text-xs font-black uppercase tracking-widest hover:bg-blue-700 shadow-lg shadow-blue-900/10 transition-all">
                    Adjust Limits
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {utilizationMetrics.map(b => (
                    <div key={b.category} className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 group hover:shadow-xl transition-all duration-300">
                        <div className="flex justify-between items-start mb-6">
                            <div className="p-3 bg-blue-50 rounded-lg text-blue-600 group-hover:scale-110 transition-transform">
                                <BankIcon className="w-6 h-6" />
                            </div>
                            <div className="text-right">
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Utilized</span>
                                <p className="text-xl font-black text-slate-900 leading-none mt-1">{b.percent.toFixed(1)}%</p>
                            </div>
                        </div>
                        
                        <h4 className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] mb-4">{b.category}</h4>
                        
                        <div className="space-y-4">
                            <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                                <div 
                                    className={`h-full transition-all duration-1000 ${b.percent > 90 ? 'bg-rose-500' : b.percent > 70 ? 'bg-amber-500' : 'bg-blue-600'}`} 
                                    style={{ width: `${b.percent}%` }}
                                ></div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4 pt-2">
                                <div>
                                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-tighter">Total Limit</p>
                                    <p className="text-sm font-bold text-slate-800 tabular-nums">{formatFC(b.limit, b.currency)}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-tighter">Remaining</p>
                                    <p className={`text-sm font-bold tabular-nums ${b.remaining < (b.limit * 0.1) ? 'text-rose-600' : 'text-emerald-600'}`}>
                                        {formatFC(b.remaining, b.currency)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <button className="mt-8 w-full py-3 bg-gray-50 text-gray-400 group-hover:bg-blue-600 group-hover:text-white rounded-lg text-[10px] font-black uppercase tracking-[0.2em] transition-all">
                            View Category Ledger
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );

    const renderTableSection = () => (
        <div className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-8 space-y-8">
                {/* Filters Bar */}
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
                        <input id="archives" type="checkbox" className="w-4 h-4 text-blue-600 bg-slate-100 border-slate-300 rounded focus:ring-blue-500" />
                    </div>
                    <label htmlFor="archives" className="text-[10px] font-black text-slate-400 uppercase tracking-widest cursor-pointer select-none">Show Archives</label>
                </div>

                {/* Request Table */}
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
                                    <td className="px-6 py-5 font-black text-slate-400">{req.currency}</td>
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
                                <tr><td colSpan={8} className="py-20 text-center text-gray-400 font-bold uppercase tracking-widest text-xs">No active transactions found for this category</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );

    return (
        <div className="-m-6 bg-[#f4f7f9] min-h-screen font-sans text-[#334155] pb-10">
            {/* Header / Tabs */}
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
                            <span className="text-[9px] font-black text-gray-400 uppercase tracking-tighter">Global Utilization</span>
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
                {activeTab !== 'UTILIZATION BUDGET' && renderDashboardView(activeTab)}
                {activeTab === 'UTILIZATION BUDGET' && renderUtilizationView()}
                {activeTab !== 'UTILIZATION BUDGET' && renderTableSection()}
            </div>
        </div>
    );
};

// --- Local Components ---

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

const StatusSummaryCard = ({ count, label, icon }: { count: number, label: string, icon?: React.ReactNode }) => (
    <div className="bg-white p-6 rounded-lg border border-orange-50 shadow-sm flex flex-col items-center justify-center min-h-[110px] group hover:border-orange-200 transition-all cursor-pointer relative overflow-hidden">
        <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:opacity-10 transition-opacity">
            {icon}
        </div>
        <p className="text-3xl font-black text-orange-400 leading-none">{count}</p>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2 group-hover:text-orange-600 transition-colors">{label}</p>
    </div>
);

// @fix: Changed LegendItem to React.FC to resolve key prop type error.
const LegendItem: React.FC<{ color: string, label: string }> = ({ color, label }) => (
    <div className="flex items-center gap-2">
        <div className="w-3.5 h-3.5 rounded-[2px] shadow-sm" style={{ backgroundColor: color }}></div>
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-tight">{label}</span>
    </div>
);

export default BankSalesDashboard;
