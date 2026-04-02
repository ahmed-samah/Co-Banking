import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
    BanknotesIconOutline as BanknotesIcon, 
    ArrowPathIconOutline as RefreshIcon,
    CheckCircleIconSolid as ShieldIcon,
    ArrowRightCircleIconOutline as ArrowRightIcon,
    BuildingLibraryIconOutline as VaultIcon,
    ClockIconOutline as ClockIcon,
    ArrowUpTrayIconOutline as ImportIcon,
    PlusIconOutline as PlusIcon,
    ChartPieIconOutline as ChartPieIcon,
    ChartBarIconOutline as CoinsIcon,
    UserCircleIconSolid as UserIcon,
    ArrowDownTrayIconSolid as PayoutIcon,
    XMarkIconSolid as XMarkIcon,
    ExclamationTriangleIconSolid as WarningIcon,
    CheckIconSolid as CheckIcon,
    TrashIconOutline as TrashIcon,
    CalendarIconOutline as CalendarIcon,
    EyeIconOutline as EyeIcon,
    MagnifyingGlassIconOutline as MagnifyingGlassIcon,
    XCircleIconOutline as FireIcon,
    ShieldCheckIconOutline as IntegrityIcon,
    ArrowTrendingUpIconOutline as ArrowUp,
    ArrowTrendingDownIconOutline as ArrowDown,
    PresentationChartLineIconOutline as EnergyIcon
} from '../icons';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell, PieChart, Pie, AreaChart, Area, ComposedChart, Line } from 'recharts';
import VaultDigitalTwin from './VaultDigitalTwin';

// --- Types & Constants ---
const PAR_LEVEL_THRESHOLD = 150; 
const PALETTE = ['#3b82f6', '#10b981', '#f97316', '#8b5cf6', '#ec4899', '#f59e0b', '#64748b', '#ef4444'];

const ORGANIZATIONS = [
    'Ministry of Finance',
    'Ministry of Education',
    'Ministry of Health',
    'Bank of Maldives (BML)',
    'Maldives Islamic Bank (MIB)',
    'State Bank of India (SBI)',
    'Commercial Bank of Maldives (CBM)',
    'Maldives Pension Administration Office',
    'Maldives Inland Revenue Authority (MIRA)',
    'Other Govt Agency'
];

const DESTRUCTION_REASONS = [
    'Mutilated / Damaged',
    'Soiled / Unfit for Circulation',
    'Counterfeit / Confiscated',
    'Obsolescence / Series Withdrawal',
    'Printing / Minting Error'
];

const YEARS = ['2023', '2024', '2025'];
const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

// Helper for currency-specific colors (Maldives Ran Dhihafaheh Series inspired)
const getDenominationColor = (label: string) => {
    if (label.includes('USD')) return 'bg-teal-700';
    if (label.includes('1000')) return 'bg-violet-600';
    if (label.includes('500')) return 'bg-rose-600';
    if (label.includes('100')) return 'bg-amber-500';
    if (label.includes('50')) return 'bg-emerald-500';
    if (label.includes('20')) return 'bg-pink-500';
    if (label.includes('10')) return 'bg-amber-600';
    if (label.includes('5')) return 'bg-slate-500';
    return 'bg-blue-500';
};

const getDenominationHex = (label: string) => {
    if (label.includes('USD')) return '#0f766e';
    if (label.includes('1000')) return '#7c3aed';
    if (label.includes('500')) return '#e11d48';
    if (label.includes('100')) return '#f59e0b';
    if (label.includes('50')) return '#10b981';
    if (label.includes('20')) return '#ec4899';
    if (label.includes('10')) return '#d97706';
    if (label.includes('5')) return '#64748b';
    return '#3b82f6';
};

interface VaultProduct {
    id: string;
    series: string;
    denomination: string;
    faceValue: number;
    count: number;
}

interface CounterStation {
    id: string;
    name: string;
    status: 'Ready' | 'Active Session' | 'Settling';
    teller: string;
    uptime: string;
}

interface VaultMovement {
    id: string;
    date: string; 
    from: string;
    to: string;
    type: string;
    product: string;
    productId: string;
    count: number;
    custodian: string;
    status: 'Verified' | 'Pending Manager';
    organization?: string;
    representative?: string;
    reason?: string;
}

interface InstructionLineItem {
    id: string;
    productId: string;
    count: number;
}

const PRODUCT_CATALOG = [
    { series: 'Ran Dhihafaheh Note Series', denominations: [
        { label: 'MVR 1000', val: 1000 }, { label: 'MVR 500', val: 500 }, { label: 'MVR 100', val: 100 }, 
        { label: 'MVR 50', val: 50 }, { label: 'MVR 20', val: 20 }, { label: 'MVR 10', val: 10 }, { label: 'MVR 5', val: 5 }
    ]},
    { series: 'United States Dollar (USD)', denominations: [
        { label: 'USD 100', val: 100 }, { label: 'USD 50', val: 50 }, { label: 'USD 20', val: 20 },
        { label: 'USD 10', val: 10 }, { label: 'USD 5', val: 5 }, { label: 'USD 1', val: 1 }
    ]},
    { series: '1983 Paper Banknote Series', denominations: [
        { label: 'MVR 500', val: 500 }, { label: 'MVR 100', val: 100 }, { label: 'MVR 50', val: 50 },
        { label: 'MVR 20', val: 20 }, { label: 'MVR 10', val: 10 }, { label: 'MVR 5', val: 5 }
    ]},
    { series: 'Currency Coins', denominations: [
        { label: 'MVR 2', val: 2 }, { label: 'MVR 1', val: 1 }, { label: 'MVR 0.5', val: 0.5 },
        { label: 'MVR 0.25', val: 0.25 }, { label: 'MVR 0.1', val: 0.1 }, { label: 'MVR 0.05', val: 0.05 }, { label: 'MVR 0.01', val: 0.01 }
    ]}
];

const formatDateForLedger = (isoString: string) => {
    try {
        const d = new Date(isoString);
        return d.toLocaleDateString(undefined, { 
            year: 'numeric', month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    } catch {
        return isoString;
    }
};

const formatMvr = (val: number) => {
    return new Intl.NumberFormat('en-MV', { style: 'currency', currency: 'MVR', maximumFractionDigits: 0 }).format(val);
};

const CircularHealthGauge: React.FC<{ score: number }> = ({ score }) => {
    const radius = 24;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;
    const color = score > 80 ? 'stroke-emerald-500' : score > 50 ? 'stroke-amber-500' : 'stroke-rose-500';

    return (
        <div className="relative flex items-center justify-center">
            <svg className="w-16 h-16 transform -rotate-90">
                <circle cx="32" cy="32" r={radius} className="stroke-slate-100 fill-none" strokeWidth="6" />
                <circle 
                    cx="32" cy="32" r={radius} 
                    className={`${color} fill-none transition-all duration-1000 ease-out`} 
                    strokeWidth="6" 
                    strokeDasharray={circumference} 
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                />
            </svg>
            <span className="absolute text-[10px] font-black text-slate-800">{score}%</span>
        </div>
    );
};

const NoteStack: React.FC<{ count: number; color: string }> = ({ count, color }) => {
    const stackSize = Math.min(12, Math.ceil(count / 100));
    return (
        <div className="flex flex-col-reverse gap-0.5 w-full mb-3 h-12">
            {[...Array(stackSize)].map((_, i) => (
                <div 
                    key={i} 
                    className={`h-1.5 w-full rounded-sm shadow-sm transition-all duration-500 ${color}`}
                    style={{ opacity: 1 - (i * 0.07) }}
                />
            ))}
            {count === 0 && <div className="h-0.5 w-full bg-rose-200 opacity-50 dashed border border-rose-300"></div>}
        </div>
    );
};

const KpiCard: React.FC<{ 
    title: string; 
    value: string; 
    subtext: string; 
    icon: React.ReactNode; 
    color: 'amber' | 'slate' | 'indigo' | 'emerald' | 'rose';
    gauge?: number;
}> = ({ title, value, subtext, icon, color, gauge }) => {
    const colors = {
        amber: 'bg-amber-50 text-amber-600 border-amber-100',
        slate: 'bg-slate-50 text-slate-600 border-slate-100',
        indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
        emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
        rose: 'bg-rose-50 text-rose-600 border-rose-100',
    };
    return (
        <div className={`bg-white p-6 rounded-[2.5rem] border ${colors[color]} shadow-sm transition-all hover:shadow-md group relative overflow-hidden`}>
            <div className="flex items-center justify-between mb-4 relative z-10">
                <div className={`p-3 rounded-2xl ${colors[color].split(' ')[0]}`}>{icon}</div>
                {gauge !== undefined ? (
                    <CircularHealthGauge score={gauge} />
                ) : (
                    <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
                )}
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1 relative z-10">{title}</p>
            <p className="text-2xl font-black text-slate-900 tracking-tight relative z-10">{value}</p>
            <p className="text-[10px] font-bold text-slate-500 mt-2 uppercase tracking-widest opacity-60 flex items-center gap-1.5 relative z-10">
                <span className="w-1 h-1 rounded-full bg-slate-300"></span>{subtext}
            </p>
            <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full -mr-16 -mt-16 opacity-50 z-0"></div>
        </div>
    );
};

const ChartCard: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className = '' }) => (
    <div className={`bg-white p-6 rounded-xl shadow-sm border border-gray-100 ${className}`}>
        <h3 className="text-sm font-bold text-gray-700 mb-6 uppercase tracking-widest border-b border-gray-50 pb-2">{title}</h3>
        {children}
    </div>
);

const MmaVaultDashboard: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    
    const TABS = [
        { name: 'Overview', path: '/vault' },
        { name: 'Digital Twin', path: '/vault/twin' },
        { name: 'Counters', path: '/vault/counters' },
        { name: 'Day Vault', path: '/vault/day' },
        { name: 'Main Vault', path: '/vault/main' }
    ];

    const activeTab = useMemo(() => {
        const found = TABS.find(t => t.path === location.pathname);
        return found ? found.name : 'Overview';
    }, [location.pathname]);

    const [selectedMonth, setSelectedMonth] = useState(MONTHS[new Date().getMonth()]);
    const [selectedYear, setSelectedYear] = useState('2025');
    const [activeFilter, setActiveFilter] = useState<{ type: 'organization' | 'denomination' | 'type'; value: string } | null>(null);
    const [ledgerSearch, setLedgerSearch] = useState('');
    const [ledgerTypeFilter, setLedgerTypeFilter] = useState('ALL');
    const [inventorySearch, setInventorySearch] = useState('');

    const generateInitialStock = (multiplier: number) => {
        const stock: VaultProduct[] = [];
        PRODUCT_CATALOG.forEach(cat => {
            cat.denominations.forEach(den => {
                stock.push({
                    id: `${cat.series}-${den.label}`,
                    series: cat.series,
                    denomination: den.label,
                    faceValue: den.val,
                    count: Math.floor(Math.random() * 400 * multiplier)
                });
            });
        });
        return stock;
    };

    const [mainVault, setMainVault] = useState<VaultProduct[]>(() => 
        generateInitialStock(50).filter(p => p.series !== 'United States Dollar (USD)')
    );
    const [dailyVault, setDailyVault] = useState<VaultProduct[]>(() => generateInitialStock(1));
    
    const [movements, setMovements] = useState<VaultMovement[]>([
        { id: 'v-101', date: '2025-10-20T09:30:00.000Z', from: 'External', to: 'Main Vault', type: 'Bulk Refill', product: 'MVR 1000 [Ran Dhihafaheh]', productId: 'Ran Dhihafaheh Note Series-MVR 1000', count: 50000, custodian: 'System', status: 'Verified', organization: 'MMA Foreign Mint', representative: 'Official Agent' },
        { id: 'v-102', date: new Date().toISOString(), from: 'Day Vault', to: 'Customer', type: 'Counter 01 Payout', product: 'MVR 500 [Ran Dhihafaheh]', productId: 'Ran Dhihafaheh Note Series-MVR 500', count: 120, custodian: 'Saif I.', status: 'Verified', organization: 'Bank of Maldives (BML)', representative: 'Ibrahim Ali' },
        { id: 'v-103', date: new Date().toISOString(), from: 'Day Vault', to: 'Customer', type: 'Counter 02 Payout', product: 'MVR 100 [Ran Dhihafaheh]', productId: 'Ran Dhihafaheh Note Series-MVR 100', count: 85, custodian: 'Ahmed F.', status: 'Verified', organization: 'Ministry of Finance', representative: 'Fathimath Zoona' },
    ]);

    const [counters, setCounters] = useState<CounterStation[]>([
        { id: '01', name: 'Station ALPHA', status: 'Ready', teller: 'Saif I.', uptime: '08h 12m' },
        { id: '02', name: 'Station BRAVO', status: 'Active Session', teller: 'Ahmed F.', uptime: '04h 30m' },
        { id: '03', name: 'Station CHARLIE', status: 'Ready', teller: 'Maryam Z.', uptime: '09h 45m' },
    ]);

    const [isCounterFormOpen, setIsCounterFormOpen] = useState(false);
    const [isSettlementOpen, setIsSettlementOpen] = useState(false);
    const [isBulkRefillOpen, setIsBulkRefillOpen] = useState(false);
    const [isDestructionOpen, setIsDestructionOpen] = useState(false);
    const [activeCounter, setActiveCounter] = useState<CounterStation | null>(null);
    
    const [instructionHeader, setInstructionHeader] = useState({ organization: '', representative: '' });
    const [transactionType, setTransactionType] = useState<'Payout' | 'Refill'>('Payout');
    const [destructionReason, setDestructionReason] = useState(DESTRUCTION_REASONS[0]);
    const [instructionItems, setInstructionItems] = useState<InstructionLineItem[]>([
        { id: Math.random().toString(), productId: '', count: 0 }
    ]);

    const [selectedProductId, setSelectedProductId] = useState('');
    const [piecesCount, setPiecesCount] = useState(0);
    const [physicalCountInput, setPhysicalCountInput] = useState<Record<string, number>>({});

    const handleAuthorize = (movementId: string) => {
        const move = movements.find(m => m.id === movementId);
        if (!move || move.status === 'Verified') return;
        if (move.type === 'Bulk Refill') {
            setMainVault(prev => prev.map(p => p.id === move.productId ? { ...p, count: p.count + move.count } : p));
        } else if (move.type === 'Asset Destruction') {
            setMainVault(prev => prev.map(p => p.id === move.productId ? { ...p, count: Math.max(0, p.count - move.count) } : p));
        }
        setMovements(prev => prev.map(m => m.id === movementId ? { ...m, status: 'Verified' } : m));
    };

    const handleBulkRefillMain = () => {
        if (!selectedProductId || piecesCount <= 0) return;
        const product = mainVault.find(p => p.id === selectedProductId);
        if (!product) return;
        
        const newMovement: VaultMovement = {
            id: `v-${Date.now()}`, 
            date: new Date().toISOString(), 
            from: 'Foreign Mint', 
            to: 'Main Vault', 
            type: 'Bulk Refill', 
            product: `${product.denomination} [${product.series}]`, 
            productId: selectedProductId,
            count: piecesCount, 
            custodian: 'Vault Admin', 
            status: 'Verified'
        };
        
        setMainVault(prev => prev.map(p => p.id === selectedProductId ? { ...p, count: p.count + piecesCount } : p));
        setMovements(prev => [newMovement, ...prev]);
        setIsBulkRefillOpen(false);
        setPiecesCount(0);
        setSelectedProductId('');
    };

    const handleAssetDestruction = () => {
        if (!selectedProductId || piecesCount <= 0) return;
        const product = mainVault.find(p => p.id === selectedProductId);
        if (!product || product.count < piecesCount) return;
        
        const newMovement: VaultMovement = {
            id: `dest-${Date.now()}`, 
            date: new Date().toISOString(), 
            from: 'Main Vault', 
            to: 'Destruction Center', 
            type: 'Asset Destruction', 
            product: `${product.denomination} [${product.series}]`, 
            productId: selectedProductId,
            count: piecesCount, 
            custodian: 'Vault Supervisor', 
            status: 'Verified', 
            reason: destructionReason
        };
        
        setMainVault(prev => prev.map(p => p.id === selectedProductId ? { ...p, count: p.count - piecesCount } : p));
        setMovements(prev => [newMovement, ...prev]);
        setIsDestructionOpen(false);
        setPiecesCount(0);
        setSelectedProductId('');
    };

    const handleOperationsRefill = (targetId: string, customCount?: number) => {
        const amount = customCount || piecesCount;
        if (!targetId || amount <= 0) return;
        const mainItem = mainVault.find(p => p.id === targetId);
        if (!mainItem || mainItem.count < amount) return;
        setMainVault(prev => prev.map(p => p.id === targetId ? { ...p, count: p.count - amount } : p));
        setDailyVault(prev => prev.map(p => p.id === targetId ? { ...p, count: p.count + amount } : p));
        setMovements(prev => [{
            id: `v-${Date.now()}`, date: new Date().toISOString(), from: 'Main Vault', to: 'Day Vault', type: 'Operations Refill', product: `${mainItem.denomination} [${mainItem.series}]`, productId: targetId, count: amount, custodian: 'Ops Manager', status: 'Verified'
        }, ...prev]);
    };

    const executeCounterProcess = () => {
        if (!activeCounter || !instructionHeader.organization || !instructionHeader.representative) return;
        const validItems = instructionItems.filter(item => item.productId && item.count > 0);
        if (validItems.length === 0) return;
        const modifier = transactionType === 'Payout' ? -1 : 1;
        const timestamp = new Date().toISOString();
        const newMovements: VaultMovement[] = [];
        
        setDailyVault(prev => {
            let next = [...prev];
            validItems.forEach(item => {
                const dayItem = next.find(p => p.id === item.productId);
                if (dayItem) {
                    dayItem.count += (item.count * modifier);
                    newMovements.push({
                        id: `v-${Date.now()}-${item.id}`, 
                        date: timestamp, 
                        from: transactionType === 'Payout' ? 'Day Vault' : 'Customer', 
                        to: transactionType === 'Payout' ? 'Customer' : 'Day Vault', 
                        type: `Counter ${activeCounter.id} ${transactionType}`, 
                        product: `${dayItem.denomination} [${dayItem.series}]`, 
                        productId: item.productId, 
                        count: item.count, 
                        custodian: activeCounter.teller, 
                        status: 'Verified', 
                        organization: instructionHeader.organization, 
                        representative: instructionHeader.representative
                    });
                }
            });
            return next;
        });

        setMovements(prev => [...newMovements, ...prev]);
        setCounters(prev => prev.map(c => c.id === activeCounter.id ? { ...c, status: 'Active Session' } : c));
        setIsCounterFormOpen(false);
        setInstructionHeader({ organization: '', representative: '' });
        setInstructionItems([{ id: Math.random().toString(), productId: '', count: 0 }]);
    };

    const baseFilteredMovements = useMemo(() => {
        const targetMonthIdx = MONTHS.indexOf(selectedMonth);
        const targetYearNum = parseInt(selectedYear);
        return movements.filter(m => {
            const date = new Date(m.date);
            const matchesPeriod = date.getUTCMonth() === targetMonthIdx && date.getUTCFullYear() === targetYearNum;
            if (!matchesPeriod) return false;
            return true;
        });
    }, [movements, selectedMonth, selectedYear]);

    const filteredMovements = useMemo(() => {
        return baseFilteredMovements.filter(m => {
            if (ledgerTypeFilter !== 'ALL') {
                if (ledgerTypeFilter === 'DESTRUCTION' && m.type !== 'Asset Destruction') return false;
                if (ledgerTypeFilter === 'INFLOW' && !m.type.includes('Refill')) return false;
                if (ledgerTypeFilter === 'OUTFLOW' && !m.type.includes('Payout')) return false;
            }
            return true;
        });
    }, [baseFilteredMovements, ledgerTypeFilter]);

    const vaultHealthScore = useMemo(() => {
        const total = dailyVault.length;
        const healthy = dailyVault.filter(p => p.count >= PAR_LEVEL_THRESHOLD).length;
        return Math.round((healthy / total) * 100);
    }, [dailyVault]);

    const groupedInventory = useMemo<Record<string, VaultProduct[]>>(() => {
        const source = activeTab === 'Day Vault' ? dailyVault : mainVault;
        const filtered = inventorySearch 
            ? source.filter(p => p.denomination.toLowerCase().includes(inventorySearch.toLowerCase()))
            : source;
        return filtered.reduce((acc, p) => {
            if (!acc[p.series]) acc[p.series] = [];
            acc[p.series].push(p);
            return acc;
        }, {} as Record<string, VaultProduct[]>);
    }, [activeTab, dailyVault, mainVault, inventorySearch]);

    const ledgerSummary = useMemo(() => {
        return baseFilteredMovements.reduce((acc, m) => {
            if (m.type === 'Asset Destruction') acc.destroyed += m.count;
            else if (m.type.includes('Refill')) acc.inflow += m.count;
            else if (m.type.includes('Payout')) acc.outflow += m.count;
            return acc;
        }, { destroyed: 0, inflow: 0, outflow: 0 });
    }, [baseFilteredMovements]);

    const historicalTrendData = useMemo(() => {
        return MONTHS.map((m, i) => {
            const base = 1500 + Math.random() * 500;
            return {
                name: m.slice(0, 3),
                inflow: base + (Math.random() * 300),
                outflow: base - (Math.random() * 200),
                reserve: 170 + (i * 0.5) + (Math.random() * 2)
            };
        }).slice(0, 6);
    }, []);

    const valueDistributionData = useMemo(() => {
        return mainVault.filter(p => p.series === 'Ran Dhihafaheh Note Series').map(p => ({
            name: p.denomination,
            value: p.count * p.faceValue,
            fill: getDenominationHex(p.denomination)
        })).sort((a,b) => b.value - a.value);
    }, [mainVault]);

    const stockComplianceData = useMemo(() => {
        return dailyVault.filter(p => p.series === 'Ran Dhihafaheh Note Series').map(p => ({
            name: p.denomination,
            current: p.count,
            target: PAR_LEVEL_THRESHOLD
        }));
    }, [dailyVault]);

    return (
        <div className="space-y-8 animate-in fade-in duration-1000 max-w-[1600px] mx-auto pb-20 font-sans relative">
            {/* Header Integrity Bar */}
            <div className="bg-slate-900 text-white px-6 py-2 rounded-2xl flex items-center justify-between shadow-2xl border border-slate-800">
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                        <IntegrityIcon className="h-4 w-4 text-emerald-400" />
                        <span className="text-[10px] font-black uppercase tracking-[0.2em]">Vault Integrity: Verified</span>
                    </div>
                    <div className="h-3 w-px bg-slate-700 hidden sm:block"></div>
                    <div className="hidden md:flex items-center gap-2">
                        <div className="h-1.5 w-1.5 rounded-full bg-blue-500"></div>
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Dual-Custody: ACTIVE</span>
                    </div>
                </div>
                <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest">
                    SESSION ID: {Math.random().toString(36).substring(7).toUpperCase()}
                </div>
            </div>

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <h2 className="text-5xl font-black text-slate-900 tracking-tighter uppercase italic leading-none">MMA Vault</h2>
                    <p className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-[0.3em] flex items-center gap-2">
                         INTEGRATED ASSET CONTROL PROTOCOL
                    </p>
                </div>
                <div className="flex flex-wrap gap-3 bg-white p-2.5 rounded-[1.5rem] shadow-sm border border-slate-100">
                    <button onClick={() => { setSelectedProductId(''); setIsBulkRefillOpen(true); }} className="flex items-center px-5 py-2.5 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-all text-[11px] font-black gap-2 shadow-lg shadow-slate-200 uppercase tracking-widest">
                        <ImportIcon className="h-4 w-4" /> Bulk Refill
                    </button>
                    <button onClick={() => { setSelectedProductId(''); setIsDestructionOpen(true); }} className="flex items-center px-5 py-2.5 bg-rose-600 text-white rounded-xl hover:bg-rose-700 transition-all text-[11px] font-black gap-2 shadow-lg shadow-rose-100 uppercase tracking-widest">
                        <FireIcon className="h-4 w-4" /> Destruction
                    </button>
                </div>
            </div>

            {/* Nav & Period Filters */}
            <div className="flex flex-wrap justify-between items-center gap-4">
                <div className="bg-slate-100/50 p-1.5 rounded-[1.5rem] inline-flex border border-slate-200/50 shadow-inner">
                    {TABS.map(tab => (
                        <button
                            key={tab.name}
                            onClick={() => navigate(tab.path)}
                            className={`px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300 ${activeTab === tab.name ? 'bg-white text-blue-600 shadow-xl shadow-blue-900/5 scale-105' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-200/50'}`}
                        >
                            {tab.name}
                        </button>
                    ))}
                </div>

                <div className="flex gap-2 p-1.5 bg-white border border-slate-100 rounded-2xl shadow-sm">
                    <select value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="bg-slate-50 px-4 py-2 rounded-xl text-[10px] font-black uppercase border-none focus:ring-2 focus:ring-blue-500 transition-all cursor-pointer">
                        {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                    <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)} className="bg-slate-50 px-4 py-2 rounded-xl text-[10px] font-black uppercase border-none focus:ring-2 focus:ring-blue-500 transition-all cursor-pointer">
                        {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                </div>
            </div>

            {activeTab === 'Digital Twin' && <VaultDigitalTwin />}

            {activeTab === 'Overview' && (
                <div className="space-y-8 animate-in slide-in-from-top-4 duration-700">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <KpiCard title="Strategic Stock" value="MVR 172.5M" subtext="Main Vault Reserve" icon={<VaultIcon className="h-6 w-6" />} color="amber" />
                        <KpiCard title="Active Float" value="MVR 2.3M" subtext="Day Vault Liquidity" icon={<BanknotesIcon className="h-6 w-6" />} color="indigo" />
                        <KpiCard title="Operational Health" value={`${vaultHealthScore}%`} subtext="Threshold Compliance" icon={<ChartPieIcon className="h-6 w-6" />} color="emerald" gauge={vaultHealthScore} />
                        <KpiCard title="Monthly Intensity" value={baseFilteredMovements.length.toString()} subtext="Activity Volume" icon={<RefreshIcon className="h-6 w-6" />} color="slate" />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <ChartCard title="Liquidity Velocity Trend" className="lg:col-span-2">
                            <div className="h-[300px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={historicalTrendData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10}} />
                                        <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10}} />
                                        <Tooltip />
                                        <Area name="Inflow" type="monotone" dataKey="inflow" stroke="#10b981" fill="#10b981" fillOpacity={0.1} strokeWidth={3} />
                                        <Area name="Outflow" type="monotone" dataKey="outflow" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.1} strokeWidth={3} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </ChartCard>
                        <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl">
                            <h3 className="text-[10px] font-black text-blue-400 uppercase tracking-[0.4em] mb-8">Internal Allocation Matrix</h3>
                            <div className="space-y-6">
                                <div className="p-6 bg-white/5 rounded-3xl border border-white/10">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Global Reserve</p>
                                    <p className="text-3xl font-black mt-2 tracking-tighter">MVR 172.5M</p>
                                </div>
                                <div className="p-6 bg-white/5 rounded-3xl border border-white/10">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Operational Float</p>
                                    <p className="text-3xl font-black mt-2 tracking-tighter">MVR 2.34M</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'Counters' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {counters.map(counter => (
                        <div key={counter.id} className="bg-white rounded-[3.5rem] border border-slate-100 shadow-sm p-10 transition-all hover:shadow-2xl">
                            <h4 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">{counter.name}</h4>
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.3em] mt-1.5 italic">CUSTODIAN: {counter.teller}</p>
                            <div className="mt-8">
                                <span className={`px-5 py-2 rounded-full text-[9px] font-black uppercase tracking-[0.25em] border ${counter.status === 'Ready' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-blue-50 text-blue-600 border-blue-100'}`}>
                                    {counter.status}
                                </span>
                            </div>
                            <div className="mt-10 grid grid-cols-2 gap-4">
                                <button onClick={() => { setActiveCounter(counter); setIsCounterFormOpen(true); }} className="py-5 bg-slate-900 text-white rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] hover:bg-blue-600 transition-all">INSTRUCTION</button>
                                <button onClick={() => { setActiveCounter(counter); setIsSettlementOpen(true); }} className="py-5 bg-white text-slate-900 border border-slate-200 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] hover:bg-slate-50 transition-all">SETTLEMENT</button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {(activeTab === 'Day Vault' || activeTab === 'Main Vault') && (
                <div className="bg-white rounded-[4rem] border border-slate-100 shadow-sm overflow-hidden">
                    <div className="p-12 space-y-16">
                        {Object.entries(groupedInventory).map(([series, products]) => (
                            <div key={series} className="space-y-8">
                                <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em]">{series}</h4>
                                <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-6">
                                    {(products as VaultProduct[]).map(p => (
                                        <div key={p.id} className="p-8 rounded-[2.5rem] border border-slate-50 bg-slate-50/30 hover:bg-white hover:shadow-2xl transition-all duration-500">
                                            <NoteStack count={p.count} color={getDenominationColor(p.denomination)} />
                                            <p className="text-base font-black tracking-tighter uppercase">{p.denomination}</p>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{p.count.toLocaleString()} UNITS</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {isSettlementOpen && (
                <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-3xl z-50 flex items-center justify-center p-6">
                    <div className="bg-white rounded-[4rem] shadow-2xl w-full max-w-2xl p-16 relative">
                        <button onClick={() => setIsSettlementOpen(false)} className="absolute top-10 right-10 p-4 bg-slate-100 rounded-3xl text-slate-400 hover:text-rose-500 transition-all"><XMarkIcon className="h-8 w-8" /></button>
                        <h3 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">Counter Recon</h3>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-2">Manual Audit for {activeCounter?.name}</p>
                        <div className="mt-12 max-h-[40vh] overflow-y-auto space-y-4">
                            {(dailyVault as VaultProduct[]).slice(0, 10).map(p => (
                                <div key={p.id} className="p-6 bg-slate-50 rounded-2xl flex items-center justify-between">
                                    <span className="font-bold text-slate-700">{p.denomination}</span>
                                    <input type="number" placeholder="Physical Count" className="w-40 p-3 rounded-xl border-none shadow-inner text-right font-black" />
                                </div>
                            ))}
                        </div>
                        <button onClick={() => setIsSettlementOpen(false)} className="w-full py-8 bg-blue-600 text-white rounded-[2.5rem] font-black uppercase mt-12 hover:bg-blue-700 transition-all">Confirm Settlement</button>
                    </div>
                </div>
            )}

            {isBulkRefillOpen && (
                <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-2xl z-50 flex items-center justify-center p-6">
                    <div className="bg-white rounded-[4rem] shadow-2xl w-full max-w-xl p-16 relative">
                        <button onClick={() => setIsBulkRefillOpen(false)} className="absolute top-10 right-10 p-4 bg-slate-100 rounded-3xl text-slate-400 hover:text-rose-500 transition-all"><XMarkIcon className="h-8 w-8" /></button>
                        <h3 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">External Refill</h3>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-2">Portfolio Reserve Intake</p>
                        <div className="mt-12 space-y-8">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Denomination</label>
                                <select value={selectedProductId} onChange={(e) => setSelectedProductId(e.target.value)} className="w-full p-6 bg-slate-100 border-none rounded-3xl font-black">
                                    <option value="">Select Asset...</option>
                                    {mainVault.map(p => <option key={p.id} value={p.id}>{p.denomination}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Pieces (Quantity)</label>
                                <input type="number" value={piecesCount || ''} onChange={(e) => setPiecesCount(parseInt(e.target.value) || 0)} className="w-full p-6 bg-slate-100 border-none rounded-3xl font-black text-3xl text-right" />
                            </div>
                            <button onClick={handleBulkRefillMain} className="w-full py-8 bg-slate-900 text-white rounded-[2.5rem] font-black uppercase hover:bg-blue-600 transition-all">Initiate Intake</button>
                        </div>
                    </div>
                </div>
            )}

            {isCounterFormOpen && (
                <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-2xl z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-[4rem] shadow-2xl w-full max-w-4xl p-16 overflow-y-auto max-h-[90vh]">
                        <div className="flex justify-between items-center mb-12">
                            <h3 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">Vault Instruction</h3>
                            <button onClick={() => setIsCounterFormOpen(false)} className="p-4 bg-slate-100 rounded-3xl text-slate-400 hover:text-rose-500 transition-all"><XMarkIcon className="h-8 w-8" /></button>
                        </div>
                        <div className="space-y-12">
                            <div className="grid grid-cols-2 gap-8 p-10 bg-slate-50 rounded-[3rem]">
                                <input type="text" placeholder="Target Entity" value={instructionHeader.organization} onChange={e => setInstructionHeader({...instructionHeader, organization: e.target.value})} className="p-6 rounded-2xl border-none shadow-sm font-bold" />
                                <input type="text" placeholder="Representative" value={instructionHeader.representative} onChange={e => setInstructionHeader({...instructionHeader, representative: e.target.value})} className="p-6 rounded-2xl border-none shadow-sm font-bold" />
                            </div>
                            <div className="grid grid-cols-2 gap-6">
                                <button onClick={() => setTransactionType('Payout')} className={`py-12 rounded-[3rem] font-black uppercase text-[11px] tracking-[0.3em] border-4 transition-all ${transactionType === 'Payout' ? 'bg-rose-50 border-rose-200 text-rose-600' : 'bg-white border-slate-50 text-slate-300'}`}>Withdrawal</button>
                                <button onClick={() => setTransactionType('Refill')} className={`py-12 rounded-[3rem] font-black uppercase text-[11px] tracking-[0.3em] border-4 transition-all ${transactionType === 'Refill' ? 'bg-emerald-50 border-emerald-200 text-emerald-600' : 'bg-white border-slate-50 text-slate-300'}`}>Deposit</button>
                            </div>
                            <button onClick={executeCounterProcess} className="w-full py-9 bg-blue-600 text-white rounded-[3rem] font-black uppercase text-lg hover:bg-blue-700 transition-all">Authenticate Movement</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MmaVaultDashboard;