import React from 'react';
import { 
    ArrowPathIconOutline as SyncIcon,
    BanknotesIconOutline as BanknotesIcon,
    ChartPieIconOutline as PieIcon,
    ArrowTrendingUpIconOutline as GrowthIcon,
    BuildingLibraryIconOutline as BankIcon,
    ChevronLeftIconSolid as ChevronLeftIcon,
    ChevronRightIconSolid as ChevronRightIcon,
} from '../icons';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, 
    ResponsiveContainer, Cell, ComposedChart
} from 'recharts';

/**
 * FX-GO TERMINAL DASHBOARD - FULL SUITE
 * 
 * VIEW LAYER: Vuetify (Material Design 3) Simulation
 * DIAGRAMS: PrimeVue High-Density Chart Styling
 */

// --- DATA: PIPELINE MONITORING ---
const PIPELINE_DATA = [
    { stage: 'Ingestion', count: 12, value: '185.4M', status: 'NEW REQUESTS', color: 'blue' },
    { stage: 'Queued', count: 8, value: '42.1M', status: 'READY FOR SETTLEMENT', color: 'amber' },
    { stage: 'In-Flight', count: 5, value: '98.5M', status: 'PROCESSING TODAY', color: 'indigo' },
    { stage: 'Cleared', count: 24, value: '840.2M', status: 'COMPLETED TODAY', color: 'emerald' },
    { stage: 'Archived', count: 3, value: '1.2M', status: 'POST-SETTLEMENT', color: 'slate' },
];

// --- DATA: PIPELINE DETAIL DATA ---
const FD_DETAIL_DATA = [
    { batch: 'Conversion', amount: '1,445,286.70', status: 'NEW' },
    { batch: 'STO Sale', amount: '20,018,250.00', status: 'NEW' },
];

const FX_DETAIL_DATA = [
    { batch: 'Bank Sale', amount: '8,500,000.00', status: 'NEW' },
    { batch: 'SOE Sale', amount: '12,000,000.00', status: 'NEW' },
];

const FIS_DETAIL_DATA = [
    { batch: 'Travel', amount: '135,270.00', status: 'NEW' },
    { batch: 'Hajj Corp.', amount: '2,000,000.00', status: 'NEW' },
];

// --- DATA: IMAGE 4 (OVERVIEW 2025) ---
const POLICY_MATRIX = [
    { name: 'STO', total: 515.62, utilized: 489.06, remaining: 26.56, pct: 94.8, change: -0.15 },
    { name: 'Other SOEs', total: 200.48, utilized: 155.29, remaining: 45.19, pct: 77.5, change: -4.12 },
    { name: 'Normal Allot.', total: 161.21, utilized: 161.21, remaining: 0.0, pct: 100.0, change: -0.77 },
    { name: 'SME Allot.', total: 10.40, utilized: 10.40, remaining: 0.0, pct: 100.0, change: 0.00 },
    { name: 'Med/Edu', total: 77.29, utilized: 67.32, remaining: 9.97, pct: 87.1, change: 14.57 },
    { name: 'Others', total: 11.20, utilized: 8.96, remaining: 2.24, pct: 80.0, change: 14.86 },
    { name: 'Redist.', total: 89.72, utilized: 89.72, remaining: 0.0, pct: 100.0, change: 0.00 },
    { name: 'Travel', total: 116.50, utilized: 110.00, remaining: 6.50, pct: 94.4, change: 4.27 },
];

// --- DATA: DETAILED BREAKDOWNS ---
const STO_DETAILED_SALES = [
    { label: 'Oil', amount: 446816260.84, pct: 91.36 },
    { label: 'Staple Foods', amount: 27379764.29, pct: 5.60 },
    { label: 'Medical', amount: 9854563.42, pct: 2.02 },
    { label: 'LPG Shipment', amount: 5007216.03, pct: 1.02 },
];

const SOE_DETAILED_SALES = [
    { label: 'HDC', amount: 59386022.97, pct: 38.24 },
    { label: 'FDC', amount: 44075931.32, pct: 28.38 },
    { label: 'STELCO', amount: 20216744.80, pct: 13.02 },
    { label: 'MIFZ', amount: 12000000.00, pct: 7.73 },
    { label: 'MHCL', amount: 4561614.83, pct: 2.94 },
    { label: 'MIB', amount: 3736936.24, pct: 2.41 },
    { label: 'AIA', amount: 3156699.00, pct: 2.03 },
];

const OTHERS_DETAILED_SALES = [
    { label: 'Al Musafir Pvt Ltd', amount: 939204.00, pct: 10.48 },
    { label: 'ASPIRE Project', amount: 838525.03, pct: 9.36 },
    { label: 'Qibla Hajj and Umrah Pvt Ltd', amount: 738851.05, pct: 8.25 },
    { label: 'Tawakul Pvt Ltd', amount: 437929.09, pct: 4.89 },
    { label: 'Hijaaz Pvt Ltd', amount: 383623.49, pct: 4.28 },
    { label: 'Zam Zam H & U Pvt Ltd', amount: 379611.30, pct: 4.24 },
    { label: 'Al Manasik Pvt Ltd', amount: 363805.95, pct: 4.06 },
    { label: 'Nimsa Al Hajj Wal Umrah', amount: 363069.54, pct: 4.05 },
    { label: 'Faree Hajj and Umrah Group Pvt Ltd', amount: 341795.58, pct: 3.82 },
];

// --- DATA: IMAGE 3 (BANKS) ---
const BANK_ALLOCATIONS = [
    { name: 'BML', v2024: 121.6, v2025: 177.1 },
    { name: 'MIB', v2024: 34.1, v2025: 68.3 },
    { name: 'SBI', v2024: 26.5, v2025: 29.5 },
    { name: 'BOC', v2024: 15.1, v2025: 17.1 },
    { name: 'MCB', v2024: 12.0, v2025: 13.0 },
    { name: 'CBM', v2024: 11.2, v2025: 12.6 },
    { name: 'HBL', v2024: 12.1, v2025: 11.0 },
];

const BANK_MONTHLY_VOLUME = [
    { month: 'January', v2024: 18.0, v2025: 22.0 },
    { month: 'February', v2024: 18.0, v2025: 18.0 },
    { month: 'March', v2024: 20.0, v2025: 21.0 },
    { month: 'April', v2024: 18.0, v2025: 18.0 },
    { month: 'May', v2024: 17.0, v2025: 18.0 },
    { month: 'June', v2024: 20.0, v2025: 33.0 },
    { month: 'July', v2024: 18.0, v2025: 29.0 },
    { month: 'August', v2024: 18.0, v2025: 39.0 },
    { month: 'September', v2024: 24.0, v2025: 33.0 },
    { month: 'October', v2024: 18.0, v2025: 33.0 },
    { month: 'November', v2024: 18.0, v2025: 38.0 },
    { month: 'December', v2024: 20.0, v2025: 32.0 },
];

const BANK_ALLOC_PCT = [
    { year: '2025', BML: 53.89, BOC: 5.21, CBM: 3.85, HBL: 3.36, MCB: 3.96, MIB: 20.77, SBI: 8.96 },
    { year: '2024', BML: 52.26, BOC: 6.49, CBM: 4.81, HBL: 5.22, MCB: 5.17, MIB: 14.66, SBI: 11.39 },
];

// --- DATA: IMAGE 1 (OTHERS & TRAVEL) ---
const OTHERS_MONTHLY = [
    { month: 'Jan', v2024: 0.4, v2025: 0.4 },
    { month: 'Feb', v2024: 1.1, v2025: 0.9 },
    { month: 'Mar', v2024: 1.3, v2025: 1.2 },
    { month: 'Apr', v2024: 0.3, v2025: 0.6 },
    { month: 'May', v2024: 0.2, v2025: 0.05 },
    { month: 'Jun', v2024: 0.4, v2025: 0.7 },
    { month: 'Jul', v2024: 0.7, v2025: 1.2 },
    { month: 'Aug', v2024: 0.1, v2025: 0.3 },
    { month: 'Sep', v2024: 0.3, v2025: 0.6 },
    { month: 'Oct', v2024: 0.3, v2025: 0.3 },
    { month: 'Nov', v2024: 1.0, v2025: 0.5 },
    { month: 'Dec', v2024: 1.6, v2025: 2.2 },
];

const TRAVEL_MONTHLY = [
    { month: 'Jan', v2024: 7.0, v2025: 6.0 },
    { month: 'Feb', v2024: 7.5, v2025: 9.5 },
    { month: 'Mar', v2024: 4.0, v2025: 6.0 },
    { month: 'Apr', v2024: 7.5, v2025: 8.0 },
    { month: 'May', v2024: 14.5, v2025: 7.0 },
    { month: 'Jun', v2024: 9.0, v2025: 8.5 },
    { month: 'Jul', v2024: 8.0, v2025: 15.0 },
    { month: 'Aug', v2024: 5.5, v2025: 7.0 },
    { month: 'Sep', v2024: 11.0, v2025: 11.0 },
    { month: 'Oct', v2024: 7.0, v2025: 7.8 },
    { month: 'Nov', v2024: 7.0, v2025: 8.5 },
    { month: 'Dec', v2024: 18.0, v2025: 18.5 },
];

// --- VUETIFY (MD3) SIMULATED COMPONENTS ---

const VCard: React.FC<{ title: string; children: React.ReactNode; className?: string; subtitle?: string }> = ({ title, children, className = '', subtitle }) => (
    <div className={`bg-[#FEF7FF] rounded-[24px] shadow-sm border border-[#ECE6F0] flex flex-col overflow-hidden ${className}`}>
        <div className="px-6 py-5 border-b border-[#F3EDF7] bg-[#FEF7FF]">
            <h3 className="text-[11px] font-black text-slate-700 uppercase tracking-[0.25em] leading-tight">{title}</h3>
            {subtitle && <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1.5 italic leading-none">{subtitle}</p>}
        </div>
        <div className="p-6 flex-1 bg-white">
            {children}
        </div>
    </div>
);

const PrimeTable: React.FC<{ 
    title: string; 
    headers: string[]; 
    data: { label: string; amount: number; pct: number }[];
    labelHeader?: string;
}> = ({ title, headers, data, labelHeader = 'Entity' }) => {
    const totalAmount = data.reduce((sum, item) => sum + item.amount, 0);
    const totalPct = data.reduce((sum, item) => sum + item.pct, 0);

    return (
        <VCard title={title} className="h-full">
            <div className="overflow-x-auto">
                <table className="min-w-full text-[11px] font-bold text-slate-600">
                    <thead className="border-b border-slate-100">
                        <tr className="text-slate-400 uppercase tracking-widest text-[9px]">
                            <th className="px-4 py-3 text-left">{labelHeader}</th>
                            <th className="px-4 py-3 text-right">Sale Amount</th>
                            <th className="px-4 py-3 text-right">%</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {data.map((item, i) => (
                            <tr key={i} className="hover:bg-slate-50 transition-colors">
                                <td className="px-4 py-3 text-slate-800">{item.label}</td>
                                <td className="px-4 py-3 text-right font-black tabular-nums">{item.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                <td className="px-4 py-3 text-right tabular-nums">{item.pct.toFixed(2)}%</td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot className="border-t-2 border-slate-100 bg-slate-50/50">
                        <tr className="font-black text-slate-900">
                            <td className="px-4 py-3 uppercase tracking-tighter">Total</td>
                            <td className="px-4 py-3 text-right tabular-nums">{totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                            <td className="px-4 py-3 text-right tabular-nums">{totalPct.toFixed(2)}%</td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </VCard>
    );
};

const TerminalMiniTable: React.FC<{ title: string; data: any[] }> = ({ title, data }) => {
    return (
        <div className="flex flex-col gap-4">
            <h4 className="text-[12px] font-black text-[#223366] uppercase tracking-wider pl-2">{title}</h4>
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[320px]">
                <div className="overflow-y-auto flex-1">
                    <table className="min-w-full text-[11px] font-medium text-slate-600">
                        <thead className="border-b bg-gray-50/50 sticky top-0 z-10">
                            <tr className="text-[#334466] font-bold">
                                <th className="px-4 py-4 text-left border-r border-slate-100">Type</th>
                                <th className="px-4 py-4 text-center border-r border-slate-100">Amount</th>
                                <th className="px-4 py-4 text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {data.length > 0 ? data.map((item, idx) => (
                                <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-4 py-4 border-r border-slate-100 font-bold">{item.batch}</td>
                                    <td className="px-4 py-4 border-r border-slate-100 text-center tabular-nums font-semibold">{item.amount || '-'}</td>
                                    <td className="px-4 py-4 text-center">
                                        <span className="inline-block px-3 py-1 bg-orange-500 text-white text-[10px] font-black rounded shadow-sm">
                                            {item.status}
                                        </span>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={3} className="px-4 py-16 text-center text-slate-400 font-bold italic">
                                        No data available
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                {/* Pagination Sim */}
                <div className="border-t bg-white px-4 py-4 flex justify-center items-center gap-6">
                    <div className="flex gap-4">
                        <button className="text-slate-300 hover:text-slate-500 transition-colors">
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                <path d="M11 17l-5-5 5-5m7 10l-5-5 5-5" />
                            </svg>
                        </button>
                        <button className="text-slate-300 hover:text-slate-500 transition-colors">
                            <ChevronLeftIcon className="w-4 h-4" />
                        </button>
                    </div>
                    <div className="px-3 py-1 bg-slate-100 rounded text-[11px] font-black text-slate-400">1</div>
                    <div className="flex gap-4">
                        <button className="text-slate-300 hover:text-slate-500 transition-colors">
                            <ChevronRightIcon className="w-4 h-4" />
                        </button>
                        <button className="text-slate-300 hover:text-slate-500 transition-colors">
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                <path d="M13 17l5-5-5-5M6 17l5-5-5-5" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- PRIMEVUE INSPIRED CHART STYLING ---

const PrimeChartTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-[#1E293B] text-white p-4 rounded-xl shadow-2xl border border-slate-700 text-xs font-medium min-w-[150px]">
                <p className="mb-2.5 font-black uppercase tracking-[0.1em] text-slate-400 border-b border-slate-700/50 pb-1.5">{label}</p>
                {payload.map((p: any, i: number) => (
                    <div key={i} className="flex items-center gap-6 py-1.5 justify-between">
                        <div className="flex items-center gap-2.5">
                            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color || p.fill }} />
                            <span className="opacity-90 font-bold uppercase text-[10px] tracking-tight">{p.name}</span>
                        </div>
                        <span className="font-black tabular-nums">{(p.value as number).toLocaleString()}M</span>
                    </div>
                ))}
            </div>
        );
    }
    return null;
};

const PipelineMonitor: React.FC = () => {
    const getColorClasses = (color: string) => {
        switch(color) {
            case 'blue': return 'bg-blue-50 text-blue-600 border-blue-100';
            case 'amber': return 'bg-amber-50 text-amber-700 border-amber-100';
            case 'indigo': return 'bg-indigo-50 text-indigo-600 border-indigo-100';
            case 'emerald': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
            default: return 'bg-slate-50 text-slate-600 border-slate-100';
        }
    };

    return (
        <div className="bg-[#FEF7FF] rounded-[24px] shadow-sm p-1.5 border border-[#ECE6F0]">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-1.5">
                {PIPELINE_DATA.map((step, idx) => (
                    <div key={step.stage} className={`relative p-6 rounded-[20px] border transition-all hover:bg-white group cursor-default ${getColorClasses(step.color)}`}>
                        <div className="flex justify-between items-start mb-4">
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60">{step.stage}</span>
                            {idx < PIPELINE_DATA.length - 1 && (
                                <div className="absolute right-[-4px] top-1/2 -translate-y-1/2 hidden md:block">
                                    <div className="w-2 h-2 rounded-full bg-slate-200 border border-white"></div>
                                </div>
                            )}
                        </div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-black tracking-tighter tabular-nums">{step.count}</span>
                            <span className="text-[10px] font-bold opacity-40 uppercase">Inst.</span>
                        </div>
                        <p className="text-[11px] font-black mt-2 tracking-tight">USD {step.value}</p>
                        <div className="mt-4 flex items-center gap-2">
                             <div className="h-1 flex-1 bg-slate-100 rounded-full overflow-hidden">
                                <div className={`h-full opacity-60 bg-current transition-all duration-1000`} style={{ width: `${(step.count / 30) * 100}%` }}></div>
                             </div>
                             <span className="text-[9px] font-black uppercase tracking-widest">{step.status}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

// --- MAIN DASHBOARD VIEW ---

const FxGoTerminalDashboard: React.FC = () => {
    return (
        <div className="space-y-10 animate-in fade-in duration-1000 pb-24">
            
            {/* 1. PIPELINE MONITORING LAYER */}
            <div className="space-y-4">
                <div className="flex justify-between items-center px-2">
                    <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.4em] flex items-center gap-3 italic">
                        <SyncIcon className="w-4 h-4 text-blue-600" /> Current Processing Pipeline Status
                    </h3>
                    <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Global Parity: Active</span>
                    </div>
                </div>
                <PipelineMonitor />
            </div>

            {/* PIPELINE DETAILED DATA SECTION */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 px-2">
                <TerminalMiniTable title="Queued" data={FD_DETAIL_DATA} />
                <TerminalMiniTable title="In-Flight" data={FX_DETAIL_DATA} />
                <TerminalMiniTable title="Cleared" data={FIS_DETAIL_DATA} />
            </div>

            {/* 2. OVERVIEW 2025 (IMAGE 4) */}
            <div className="space-y-6">
                <div className="flex justify-between items-end px-2">
                    <div>
                        <h2 className="text-3xl font-black text-slate-800 tracking-tighter uppercase italic leading-none">Overview 2025</h2>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-2">Institutional Liquid Flow Analysis (USD)</p>
                    </div>
                    <div className="flex flex-col items-end">
                        <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Update cycle</span>
                        <span className="text-[11px] font-black text-slate-600">31-DEC-2025 23:59:59</span>
                    </div>
                </div>

                <VCard title="FX | Intervention by Policy Codes" subtitle="Utilization intensity vs Residual Capacity and YoY Change performance matrix">
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-8 py-4">
                        {POLICY_MATRIX.map(policy => (
                            <div key={policy.name} className="flex flex-col items-center group">
                                <p className="text-[12px] font-black text-slate-900 mb-3 tabular-nums">{policy.total.toFixed(2)}M</p>
                                <div className="w-full h-64 bg-[#F1F5F9] rounded-2xl overflow-hidden relative border border-[#ECE6F0] group-hover:shadow-lg transition-all duration-500">
                                    <div 
                                        className="absolute bottom-0 w-full bg-[#3B82F6] transition-all duration-1000 ease-out flex items-center justify-center border-t border-white/20" 
                                        style={{ height: `${policy.pct}%` }}
                                    >
                                        <p className="text-[9px] font-black text-white vertical-text drop-shadow-sm">{policy.utilized.toFixed(2)}M ({policy.pct.toFixed(1)}%)</p>
                                    </div>
                                    <div className="absolute top-0 w-full flex items-center justify-center p-3 opacity-30 group-hover:opacity-100 transition-opacity">
                                        <p className="text-[9px] font-black text-slate-400">{policy.remaining.toFixed(2)}M</p>
                                    </div>
                                </div>
                                <p className="text-[10px] font-black text-slate-500 uppercase text-center mt-5 h-10 flex items-center leading-tight tracking-widest px-1">{policy.name}</p>
                                <div className={`mt-3 px-3 py-1.5 rounded-full border shadow-sm ${policy.change >= 0 ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-rose-50 text-rose-700 border-rose-100'}`}>
                                    <span className="text-[11px] font-black tabular-nums">{policy.change >= 0 ? '+' : ''}{policy.change.toFixed(2)}%</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </VCard>
            </div>

            {/* 3. WEEKLY INTERVENTION TO BANKS (IMAGE 3) */}
            <div className="space-y-6 pt-10 border-t border-slate-100">
                <div className="px-2">
                    <h2 className="text-3xl font-black text-slate-800 tracking-tighter uppercase italic leading-none">Weekly Intervention to Banks</h2>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-2">Fiscal 2025 Velocity Monitoring</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Total Allocations by Bank Bar Chart */}
                    <VCard title="Total Allocations by Bank" subtitle="Comparative analysis of fiscal year allotment series" className="lg:col-span-8">
                        <div className="h-[400px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={BANK_ALLOCATIONS} margin={{ top: 20, right: 30, left: 10, bottom: 20 }}>
                                    <CartesianGrid strokeDasharray="0" vertical={false} stroke="#F1F5F9" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 900, fill: '#64748B' }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 900, fill: '#64748B' }} />
                                    <Tooltip content={<PrimeChartTooltip />} cursor={{ fill: '#F8FAFC' }} />
                                    <Legend verticalAlign="top" align="center" iconType="circle" wrapperStyle={{ fontSize: '11px', textTransform: 'uppercase', fontWeight: 900, paddingBottom: '30px', letterSpacing: '2px' }} />
                                    <Bar name="Year 2024" dataKey="v2024" fill="#E2E8F0" radius={[6, 6, 0, 0]} barSize={40} />
                                    <Bar name="Year 2025" dataKey="v2025" fill="#3B82F6" radius={[6, 6, 0, 0]} barSize={40} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </VCard>

                    {/* YoY Change Summary */}
                    <div className="lg:col-span-4 flex flex-col gap-8">
                        <div className="bg-[#1E293B] rounded-[32px] p-10 text-white flex-1 flex flex-col justify-between shadow-xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform duration-700">
                                <BankIcon className="h-48 w-48" />
                            </div>
                            <div>
                                <h4 className="text-[10px] font-black text-blue-400 uppercase tracking-[0.4em] mb-4">Yearly Flow Index</h4>
                                <div className="space-y-2">
                                    <div className="flex justify-between items-baseline">
                                        <span className="text-[11px] font-bold text-slate-400">2025 Portfolio</span>
                                        <span className="text-xl font-black tracking-tighter">328,651,853.00</span>
                                    </div>
                                    <div className="flex justify-between items-baseline opacity-50">
                                        <span className="text-[11px] font-bold text-slate-400">2024 Portfolio</span>
                                        <span className="text-xl font-black tracking-tighter">232,673,827.49</span>
                                    </div>
                                </div>
                            </div>
                            <div className="mt-8 border-t border-slate-700 pt-8">
                                <p className="text-6xl font-black text-emerald-400 tracking-tighter italic leading-none">41.25%</p>
                                <p className="text-[11px] font-black text-slate-400 uppercase mt-4 tracking-[0.2em]">Year on Year % Change</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Allocation % by Bank */}
                <VCard title="Allocation % by Bank" subtitle="Relative institutional weighting by registered banking license">
                    <div className="h-[200px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart layout="vertical" data={BANK_ALLOC_PCT} margin={{ left: 10, right: 30, top: 40 }}>
                                <XAxis type="number" hide />
                                <YAxis dataKey="year" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 14, fontWeight: 900, fill: '#1E293B' }} width={60} />
                                <Tooltip formatter={(v: number) => `${v}%`} cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '12px' }} />
                                <Bar dataKey="BML" stackId="a" fill="#82b1ff" barSize={32} />
                                <Bar dataKey="BOC" stackId="a" fill="#b2ff59" />
                                <Bar dataKey="CBM" stackId="a" fill="#9575cd" />
                                <Bar dataKey="HBL" stackId="a" fill="#80deea" />
                                <Bar dataKey="MCB" stackId="a" fill="#ffd180" />
                                <Bar dataKey="MIB" stackId="a" fill="#ff80ab" />
                                <Bar dataKey="SBI" stackId="a" fill="#90a4ae" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="flex justify-center flex-wrap gap-8 mt-4 border-t border-slate-50 pt-6">
                        {['BML', 'BOC', 'CBM', 'HBL', 'MCB', 'MIB', 'SBI'].map((bank, i) => (
                            <div key={bank} className="flex items-center gap-2">
                                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: ['#82b1ff', '#b2ff59', '#9575cd', '#80deea', '#ffd180', '#ff80ab', '#90a4ae'][i] }} />
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{bank}</span>
                            </div>
                        ))}
                    </div>
                </VCard>

                {/* Total Allocations by Month */}
                <VCard title="Total Allocations by Month" subtitle="Consolidated institutional volume trend across calendar cycle">
                    <div className="h-[350px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={BANK_MONTHLY_VOLUME} margin={{ bottom: 20 }}>
                                <CartesianGrid strokeDasharray="0" vertical={false} stroke="#F1F5F9" />
                                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: '#94A3B8' }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: '#94A3B8' }} tickFormatter={v => `${v}M`} />
                                <Tooltip content={<PrimeChartTooltip />} />
                                <Bar name="2024" dataKey="v2024" fill="#E2E8F0" radius={[3, 3, 0, 0]} barSize={18} />
                                <Bar name="2025" dataKey="v2025" fill="#3B82F6" radius={[3, 3, 0, 0]} barSize={18} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </VCard>
            </div>

            {/* 4. INTERVENTION TO SOEs */}
            <div className="space-y-6 pt-10 border-t border-slate-100">
                <div className="px-2">
                    <h2 className="text-3xl font-black text-slate-800 tracking-tighter uppercase italic leading-none">Intervention to SOEs</h2>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-2">State Enterprise Operational Support</p>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <VCard title="Monthly Sales to STO" subtitle="Year-on-Year Comparison for State Trading Organization">
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={BANK_MONTHLY_VOLUME.map(d => ({ ...d, v2024: d.v2024 * 2, v2025: d.v2025 * 1.8 }))}>
                                    <CartesianGrid strokeDasharray="0" vertical={false} stroke="#F1F5F9" />
                                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontBlack: 900, fill: '#94A3B8' }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontBlack: 900, fill: '#94A3B8' }} tickFormatter={v => `${v}M`} />
                                    <Tooltip content={<PrimeChartTooltip />} />
                                    <Bar name="2024" dataKey="v2024" fill="#E2E8F0" radius={[2, 2, 0, 0]} barSize={12} />
                                    <Bar name="2025" dataKey="v2025" fill="#3B82F6" radius={[2, 2, 0, 0]} barSize={12} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </VCard>
                    <VCard title="Monthly Sales to Other SOEs" subtitle="Consolidated portfolio of state utilities and services">
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={BANK_MONTHLY_VOLUME.map(d => ({ ...d, v2024: d.v2024 * 0.8, v2025: d.v2025 * 0.9 }))}>
                                    <CartesianGrid strokeDasharray="0" vertical={false} stroke="#F1F5F9" />
                                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontBlack: 900, fill: '#94A3B8' }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontBlack: 900, fill: '#94A3B8' }} tickFormatter={v => `${v}M`} />
                                    <Tooltip content={<PrimeChartTooltip />} />
                                    <Bar name="2024" dataKey="v2024" fill="#CBD5E1" radius={[2, 2, 0, 0]} barSize={12} />
                                    <Bar name="2025" dataKey="v2025" fill="#10B981" radius={[2, 2, 0, 0]} barSize={12} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </VCard>
                </div>
            </div>

            {/* 5. INTERVENTION TO OTHERS AND FOR TRAVEL */}
            <div className="space-y-6 pt-10 border-t border-slate-100">
                <div className="px-2">
                    <h2 className="text-3xl font-black text-slate-800 tracking-tighter uppercase italic leading-none">Intervention to Others & Travel</h2>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-2">ASPIRE, H&U, and General Liquidity Flows</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <VCard title="Monthly Sales to Others" subtitle="Includes Hajj, Umrah and ASPIRE project interventions">
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={OTHERS_MONTHLY}>
                                    <CartesianGrid strokeDasharray="0" vertical={false} stroke="#F1F5F9" />
                                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontBlack: 900, fill: '#94A3B8' }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontBlack: 900, fill: '#94A3B8' }} tickFormatter={v => `${v}M`} />
                                    <Tooltip content={<PrimeChartTooltip />} />
                                    <Bar name="2024" dataKey="v2024" fill="#E2E8F0" radius={[2, 2, 0, 0]} barSize={14} />
                                    <Bar name="2025" dataKey="v2025" fill="#3B82F6" radius={[2, 2, 0, 0]} barSize={14} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </VCard>
                    <VCard title="Monthly Sales for Travel" subtitle="Aggregated individual and commercial travel liquidity support">
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={TRAVEL_MONTHLY}>
                                    <CartesianGrid strokeDasharray="0" vertical={false} stroke="#F1F5F9" />
                                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontBlack: 900, fill: '#94A3B8' }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontBlack: 900, fill: '#94A3B8' }} tickFormatter={v => `${v}M`} />
                                    <Tooltip content={<PrimeChartTooltip />} />
                                    <Bar name="2024" dataKey="v2024" fill="#E2E8F0" radius={[2, 2, 0, 0]} barSize={14} />
                                    <Bar name="2025" dataKey="v2025" fill="#1E293B" radius={[2, 2, 0, 0]} barSize={14} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </VCard>
                </div>
            </div>

            {/* 6. DETAILED INSTITUTIONAL BREAKDOWN TABLES */}
            <div className="space-y-6 pt-10 border-t border-slate-100">
                <div className="px-2">
                    <h2 className="text-3xl font-black text-slate-800 tracking-tighter uppercase italic leading-none text-center">Institutional Allocation Depth</h2>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-2 text-center underline decoration-blue-500/30 underline-offset-4">Current Year Fiscal Detail (Values in USD)</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    <PrimeTable 
                        title="Current Year Sales to STO" 
                        labelHeader="Purpose"
                        data={STO_DETAILED_SALES}
                        headers={['Purpose', 'Sale Amount', '%']} 
                    />
                    <PrimeTable 
                        title="Current Year Sales to Other SOEs" 
                        labelHeader="SOE Name"
                        data={SOE_DETAILED_SALES}
                        headers={['SOE Name', 'Sale Amount', '%']} 
                    />
                    <PrimeTable 
                        title="Current Year Sales to Others" 
                        labelHeader="Group"
                        data={OTHERS_DETAILED_SALES}
                        headers={['Group', 'Sale Amount', '%']} 
                    />
                </div>
            </div>

            {/* TERMINAL FOOTER */}
            <div className="bg-[#FEF7FF] rounded-[24px] shadow-lg px-10 py-8 flex flex-wrap justify-between items-center border border-[#ECE6F0] mt-20 transition-all hover:shadow-2xl">
                <div className="flex items-center gap-12">
                    <div className="flex items-center gap-5">
                        <div className="p-4 bg-blue-100 rounded-[24px] shadow-inner group">
                            <SyncIcon className="h-8 w-8 text-blue-600 animate-spin-slow" />
                        </div>
                        <div>
                            <p className="text-[13px] font-black text-slate-700 uppercase tracking-[0.3em] leading-none">Terminal: Online</p>
                            <p className="text-[11px] font-bold text-slate-400 uppercase mt-2.5 tracking-widest italic opacity-70">Authenticated Ledger Link Active</p>
                        </div>
                    </div>
                </div>
                <div className="flex gap-6">
                    <button className="px-8 py-3 bg-[#F3EDF7] text-blue-700 hover:bg-[#EADDFF] rounded-xl text-[11px] font-black uppercase tracking-widest transition-all">Audit logs</button>
                    <button className="px-8 py-3 bg-blue-600 text-white hover:bg-blue-700 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all shadow-md active:scale-95">Manual Sync</button>
                </div>
            </div>
        </div>
    );
};

export default FxGoTerminalDashboard;