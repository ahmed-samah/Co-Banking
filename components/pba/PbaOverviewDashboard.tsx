
import React, { useMemo, useState } from 'react';
import { useAppStore } from '../../state/store';
import { 
    PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { 
    BanknotesIconOutline as BanknotesIcon, 
    GlobeAltIconOutline as GlobeAltIcon, 
    BuildingLibraryIconOutline as BuildingLibraryIcon, 
    ChartPieIconOutline as ChartPieIcon,
    ArrowTopRightOnSquareIconOutline as ExternalLinkIcon,
    ClockIconOutline as ClockIcon,
    CheckCircleIconSolid as CheckCircleIcon,
    DocumentArrowDownIconOutline as DocumentIcon,
    ArrowPathIconOutline as ProcessingIcon
} from '../icons';
import EmptyState from '../shared/EmptyState';
import DrillDownModal from '../shared/DrillDownModal';
import { Link } from 'react-router-dom';

const PALETTE = ['#3b82f6', '#10b981', '#f97316', '#8b5cf6', '#ec4899', '#f59e0b', '#64748b', '#ef4444'];

const KpiCard: React.FC<{ title: string; value: string; icon: React.ReactElement<{ className?: string }>; color: string }> = ({ title, value, icon, color }) => (
    <div className="bg-white p-6 rounded-lg shadow-md flex items-start gap-4 transition-all hover:shadow-lg">
        <div className={`p-3 rounded-full bg-${color}-100`}>
            {React.cloneElement(icon, { className: `h-8 w-8 text-${color}-600` })}
        </div>
        <div>
            <p className="text-sm font-medium text-gray-500">{title}</p>
            <p className="text-3xl font-bold text-gray-800">{value}</p>
        </div>
    </div>
);

const StatusCard: React.FC<{ title: string; count: number; amount: string; icon: React.ReactElement<{ className?: string }>; color: string; onClick?: () => void }> = ({ title, count, amount, icon, color, onClick }) => (
    <div 
        className={`bg-white p-4 rounded-lg shadow border-l-4 border-${color}-500 flex items-center justify-between ${onClick ? 'cursor-pointer hover:bg-gray-50 transition-all hover:shadow-md' : ''}`}
        onClick={onClick}
    >
        <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{title}</p>
            <div className="flex items-baseline mt-1">
                <span className="text-2xl font-bold text-gray-900">{count}</span>
                <span className="ml-2 text-sm text-gray-500">requests</span>
            </div>
            <p className={`text-sm font-medium text-${color}-600 mt-1`}>{amount}</p>
        </div>
        <div className={`p-2 rounded-full bg-${color}-50`}>
            {React.cloneElement(icon, { className: `h-6 w-6 text-${color}-600` })}
        </div>
    </div>
);

const ChartCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">{title}</h3>
        {children}
    </div>
);

const formatCurrency = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(2)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(1)}k`;
    return value.toLocaleString();
};

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="p-3 bg-white/95 backdrop-blur-sm border border-gray-200 rounded-lg shadow-xl text-sm">
                <p className="font-bold text-gray-800 mb-1">{label}</p>
                {payload.map((entry: any, index: number) => (
                    <p key={index} style={{ color: entry.color }}>
                        {entry.name}: {entry.value.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

const PbaOverviewDashboard: React.FC = () => {
    const themes = useAppStore(state => state.themes);
    const [drillDownState, setDrillDownState] = useState<{ isOpen: boolean; title: string; entries: any[] }>({
        isOpen: false,
        title: '',
        entries: []
    });

    const dashboardData = useMemo(() => {
        const localThemeIds = ['pba-local-mma', 'pba-local-supplier', 'pba-local-project', 'pba-local-tbill', 'pba-local-salary'];
        const foreignThemeIds = ['pba-foreign-loan', 'pba-foreign-student', 'pba-foreign-supplier'];
        const cashThemeIds = ['pba-cash-travel', 'pba-cash-petty', 'pba-cash-other'];

        const localThemes = themes.filter(t => localThemeIds.includes(t.id));
        const foreignThemes = themes.filter(t => foreignThemeIds.includes(t.id));
        const cashThemes = themes.filter(t => cashThemeIds.includes(t.id));

        const getEntriesSum = (themeList: typeof themes) => 
            themeList.flatMap(t => t.entries).reduce((sum, e) => sum + (e.amount || 0), 0);

        const localTotal = getEntriesSum(localThemes);
        const foreignTotal = getEntriesSum(foreignThemes);
        const cashTotal = getEntriesSum(cashThemes);
        const grandTotal = localTotal + foreignTotal + cashTotal;

        // Composition Charts
        const localComposition = localThemes.map(t => ({
            name: t.name.replace('PBA ', '').replace('Payments to ', '').replace('Account Payments', ''),
            value: t.entries.reduce((sum, e) => sum + (e.amount || 0), 0)
        })).filter(d => d.value > 0).sort((a,b) => b.value - a.value);

        const foreignComposition = foreignThemes.map(t => ({
            name: t.name.replace('PBA ', '').replace('Payments', ''),
            value: t.entries.reduce((sum, e) => sum + (e.amount || 0), 0)
        })).filter(d => d.value > 0).sort((a,b) => b.value - a.value);

        // Monthly Trend & Stage Calculation
        const allPbaEntries = [...localThemes, ...foreignThemes, ...cashThemes].flatMap(t => {
            const category = localThemeIds.includes(t.id) ? 'Local' : foreignThemeIds.includes(t.id) ? 'Foreign' : 'Cash';
            return t.entries.map(e => ({ ...e, category, themeName: t.name }));
        });

        const monthlyData: Record<string, { Local: number, Foreign: number, Cash: number }> = {};
        
        // Pipeline Counters & Buckets
        let incomingCount = 0, incomingAmount = 0, incomingEntries: any[] = [];
        let pendingCount = 0, pendingAmount = 0, pendingEntries: any[] = [];
        let processingCount = 0, processingAmount = 0, processingEntries: any[] = [];
        let completedCount = 0, completedAmount = 0, completedEntries: any[] = [];

        allPbaEntries.forEach(entry => {
            // Trend Data
            const date = entry.valueDate || entry.settlementDate || entry.invoiceDate;
            if (date) {
                const monthKey = new Date(date).toLocaleString('default', { month: 'short', year: '2-digit' });
                if (!monthlyData[monthKey]) monthlyData[monthKey] = { Local: 0, Foreign: 0, Cash: 0 };
                monthlyData[monthKey][entry.category as 'Local' | 'Foreign' | 'Cash'] += entry.amount;
            }

            // Stage Logic
            const status = entry.status || 'Draft';
            if (['Draft', 'New'].includes(status)) {
                incomingCount++;
                incomingAmount += entry.amount || 0;
                incomingEntries.push(entry);
            } else if (['Pending Approval', 'Pending'].includes(status)) {
                pendingCount++;
                pendingAmount += entry.amount || 0;
                pendingEntries.push(entry);
            } else if (['Approved', 'Batched & Sent to MMA', 'Processing'].includes(status)) {
                processingCount++;
                processingAmount += entry.amount || 0;
                processingEntries.push(entry);
            } else if (['Paid', 'Confirmed & Paid', 'Settled', 'Completed'].includes(status)) {
                completedCount++;
                completedAmount += entry.amount || 0;
                completedEntries.push(entry);
            }
        });

        const trendData = Object.entries(monthlyData).map(([name, values]) => ({
            name,
            ...values
        })).slice(-6); // Last 6 months

        const allocationData = [
            { name: 'Local', value: localTotal },
            { name: 'Foreign', value: foreignTotal },
            { name: 'Cash', value: cashTotal }
        ].filter(d => d.value > 0);

        const pipelineData = [
            { name: 'Incoming', count: incomingCount, amount: incomingAmount },
            { name: 'Pending', count: pendingCount, amount: pendingAmount },
            { name: 'Processing', count: processingCount, amount: processingAmount },
            { name: 'Completed', count: completedCount, amount: completedAmount },
        ];

        return {
            localTotal, foreignTotal, cashTotal, grandTotal,
            localComposition, foreignComposition, trendData, allocationData,
            pipeline: {
                incoming: { count: incomingCount, amount: incomingAmount, entries: incomingEntries },
                pending: { count: pendingCount, amount: pendingAmount, entries: pendingEntries },
                processing: { count: processingCount, amount: processingAmount, entries: processingEntries },
                completed: { count: completedCount, amount: completedAmount, entries: completedEntries },
                chartData: pipelineData
            }
        };
    }, [themes]);

    const handleDrillDown = (title: string, entries: any[]) => {
        setDrillDownState({ isOpen: true, title, entries });
    };

    return (
        <div className="space-y-8">
            <DrillDownModal 
                isOpen={drillDownState.isOpen}
                onClose={() => setDrillDownState({ ...drillDownState, isOpen: false })}
                entries={drillDownState.entries}
                title={drillDownState.title}
            />

            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold text-gray-800">PBA Overview</h2>
                <Link 
                    to="/pba-external-portal" 
                    target="_blank"
                    className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-md shadow hover:bg-indigo-700 transition-colors"
                >
                    <ExternalLinkIcon className="h-5 w-5 mr-2" />
                    Simulate External MOF Portal
                </Link>
            </div>

            {/* Main Balance Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <KpiCard title="PBA Balance" value={`MVR ${formatCurrency(dashboardData.grandTotal)}`} icon={<ChartPieIcon />} color="blue" />
                <KpiCard title="Local Payments" value={`MVR ${formatCurrency(dashboardData.localTotal)}`} icon={<BuildingLibraryIcon />} color="green" />
                <KpiCard title="Foreign Payments" value={`MVR ${formatCurrency(dashboardData.foreignTotal)}`} icon={<GlobeAltIcon />} color="indigo" />
                <KpiCard title="Cash Payments" value={`MVR ${formatCurrency(dashboardData.cashTotal)}`} icon={<BanknotesIcon />} color="amber" />
            </div>

            {/* Payment Pipeline Status Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatusCard 
                    title="Incoming / Draft" 
                    count={dashboardData.pipeline.incoming.count} 
                    amount={`MVR ${formatCurrency(dashboardData.pipeline.incoming.amount)}`} 
                    icon={<DocumentIcon />} 
                    color="gray" 
                    onClick={() => handleDrillDown("Incoming / Draft Payments", dashboardData.pipeline.incoming.entries)}
                />
                <StatusCard 
                    title="Pending Approval" 
                    count={dashboardData.pipeline.pending.count} 
                    amount={`MVR ${formatCurrency(dashboardData.pipeline.pending.amount)}`} 
                    icon={<ClockIcon />} 
                    color="yellow"
                    onClick={() => handleDrillDown("Pending Approval Payments", dashboardData.pipeline.pending.entries)}
                />
                <StatusCard 
                    title="Processing @ MMA" 
                    count={dashboardData.pipeline.processing.count} 
                    amount={`MVR ${formatCurrency(dashboardData.pipeline.processing.amount)}`} 
                    icon={<ProcessingIcon />} 
                    color="indigo" 
                    onClick={() => handleDrillDown("Processing @ MMA", dashboardData.pipeline.processing.entries)}
                />
                <StatusCard 
                    title="Completed Payments" 
                    count={dashboardData.pipeline.completed.count} 
                    amount={`MVR ${formatCurrency(dashboardData.pipeline.completed.amount)}`} 
                    icon={<CheckCircleIcon />} 
                    color="green" 
                    onClick={() => handleDrillDown("Completed Payments", dashboardData.pipeline.completed.entries)}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1">
                    <ChartCard title="Overall Allocation">
                        {dashboardData.allocationData.length > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie data={dashboardData.allocationData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={2}>
                                        {dashboardData.allocationData.map((entry, index) => <Cell key={`cell-${index}`} fill={PALETTE[index]} />)}
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend verticalAlign="bottom" height={36} />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (<EmptyState height="300px" />)}
                    </ChartCard>
                </div>
                <div className="lg:col-span-2">
                    <ChartCard title="Payment Pipeline Status">
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={dashboardData.pipeline.chartData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" />
                                <YAxis yAxisId="left" orientation="left" stroke="#8884d8" />
                                <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" tickFormatter={formatCurrency}/>
                                <Tooltip content={<CustomTooltip />} />
                                <Legend />
                                <Bar yAxisId="left" dataKey="count" name="Payment Count" fill="#8884d8" barSize={30} />
                                <Bar yAxisId="right" dataKey="amount" name="Total Value (MVR)" fill="#82ca9d" barSize={30} />
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartCard>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <ChartCard title="Expenditure Trend (Last 6 Months)">
                        {dashboardData.trendData.length > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={dashboardData.trendData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="name" />
                                    <YAxis tickFormatter={formatCurrency} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend />
                                    <Bar dataKey="Local" stackId="a" fill={PALETTE[1]} />
                                    <Bar dataKey="Foreign" stackId="a" fill={PALETTE[3]} />
                                    <Bar dataKey="Cash" stackId="a" fill={PALETTE[5]} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (<EmptyState height="300px" />)}
                    </ChartCard>
                </div>
                 <div className="lg:col-span-1">
                    <ChartCard title="Local Payments Breakdown">
                        {dashboardData.localComposition.length > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={dashboardData.localComposition} layout="vertical" margin={{ left: 10, right: 10 }}>
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                    <XAxis type="number" tickFormatter={formatCurrency} hide />
                                    <YAxis dataKey="name" type="category" width={90} fontSize={11} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Bar dataKey="value" fill={PALETTE[1]} barSize={20} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (<EmptyState height="300px" />)}
                    </ChartCard>
                </div>
            </div>
        </div>
    );
};

export default PbaOverviewDashboard;
