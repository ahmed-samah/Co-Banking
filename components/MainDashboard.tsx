import React, { useMemo, useState } from 'react';
import { useAppStore } from '../state/store';
import { 
    PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ComposedChart, Line
} from 'recharts';
import { BanknotesIconOutline as BanknotesIcon, GlobeAltIconOutline as GlobeAltIcon, BuildingLibraryIconOutline as BuildingLibraryIcon, ChartBarIconOutline as ChartBarIcon, XCircleIconOutline as XCircleIcon, ArrowTrendingUpIconOutline as ArrowTrendingUpIcon, EyeIconOutline as EyeIcon } from './icons';
import EmptyState from './shared/EmptyState';
import DrillDownModal from './shared/DrillDownModal';

// A more cohesive and visually appealing color palette
const PALETTE = ['#3b82f6', '#10b981', '#f97316', '#8b5cf6', '#ec4899', '#f59e0b', '#64748b', '#ef4444'];
const HIGHLIGHT_COLOR = '#d946ef'; // Fuchsia for highlighting important data

const MainDashboard: React.FC = () => {
    const themes = useAppStore(state => state.themes);
    const [activeFilter, setActiveFilter] = useState<{ type: string; value: string } | null>(null);
    const [isDrillDownOpen, setIsDrillDownOpen] = useState(false);

    const formatCurrency = (value: number, currency = '$') => {
      const prefix = currency === 'MVR' ? 'MVR ' : currency;
      if (typeof value !== 'number' || isNaN(value)) return `${prefix}0.00`;
      if (Math.abs(value) >= 1e6) return `${prefix}${(value / 1e6).toFixed(2)}M`;
      if (Math.abs(value) >= 1e3) return `${prefix}${(value / 1e3).toFixed(1)}K`;
      return `${prefix}${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    const dashboardData = useMemo(() => {
        // --- 1. Define Theme Categories & Mappings ---
        const foreignInvestmentThemeIds = ['fd', 'fis', 'fx-trade', 'swap', 'sdr'];
        const domesticInvestmentThemeIds = ['local-fd', 'omo', 'tbill', 'term-deposit', 'wakalah-deposit', 'gia'];
        const investmentThemeIds = [...foreignInvestmentThemeIds, ...domesticInvestmentThemeIds];
        const incomeThemeIds = ['grant', 'income', 'deposit-insurance', 'cir-income', 'money-changer'];
        
        const compositionTypeMap: { [key: string]: string } = {
            'fd': 'Fixed Deposits', 'local-fd': 'Fixed Deposits',
            'term-deposit': 'Deposits', 'wakalah-deposit': 'Deposits', 'gia': 'Deposits',
            'fis': 'Securities', 'tbill': 'Securities',
            'fx-trade': 'FX & Swaps', 'swap': 'FX & Swaps',
            'omo': 'OMO', 'sdr': 'SDR'
        };

        const allEntries = themes.flatMap(theme => 
            theme.entries.map(entry => ({
                ...entry,
                themeId: theme.id,
                themeName: theme.name,
                compositionType: compositionTypeMap[theme.id] || 'Other'
            }))
        );

        const investmentEntries = allEntries.filter(e => investmentThemeIds.includes(e.themeId));
        const incomeEntries = allEntries.filter(e => incomeThemeIds.includes(e.themeId));
        
        // --- 2. Calculate Unfiltered Metrics for Stable KPIs ---
        const unfilteredTotal = investmentEntries.reduce((sum, e) => sum + e.amount, 0);
        const unfilteredForeign = investmentEntries.filter(e => foreignInvestmentThemeIds.includes(e.themeId)).reduce((sum, e) => sum + e.amount, 0);
        const unfilteredDomestic = investmentEntries.filter(e => domesticInvestmentThemeIds.includes(e.themeId)).reduce((sum, e) => sum + e.amount, 0);
        
        const yieldBearingAssets = investmentEntries.filter(e => e.intRate > 0);
        const weightedInterestSum = yieldBearingAssets.reduce((sum, e) => sum + (e.amount * e.intRate), 0);
        const totalPrincipalForYield = yieldBearingAssets.reduce((sum, e) => sum + e.amount, 0);
        const avgPortfolioYield = totalPrincipalForYield > 0 ? (weightedInterestSum / totalPrincipalForYield) : 0;

        // --- 3. Apply Filters ---
        let filteredInvestmentEntries = investmentEntries;
        if (activeFilter) {
            switch (activeFilter.type) {
                case 'composition':
                    filteredInvestmentEntries = investmentEntries.filter(e => e.compositionType === activeFilter.value);
                    break;
                case 'currency':
                    filteredInvestmentEntries = investmentEntries.filter(e => e.currency === activeFilter.value);
                    break;
                case 'counterparty':
                    filteredInvestmentEntries = investmentEntries.filter(e => e.counterParty === activeFilter.value);
                    break;
            }
        }
        
        // --- 4. Calculate Metrics from Filtered Data ---
        const totalInvestmentValue = filteredInvestmentEntries.reduce((sum, e) => sum + e.amount, 0);
        const currencyMap: { [key: string]: number } = {};
        const counterpartyMap: { [key: string]: number } = {};
        const maturityMap: { [key: string]: number } = {};
        
        const compositionMap: { [key: string]: { value: number; details: { [key: string]: number } } } = {};
        const domesticTreemapChildren: { [key: string]: number } = {};
        const foreignTreemapChildren: { [key: string]: number } = {};

        filteredInvestmentEntries.forEach(entry => {
            const amount = entry.amount || 0;
            const compType = entry.compositionType;
            
            if (!compositionMap[compType]) compositionMap[compType] = { value: 0, details: {} };
            compositionMap[compType].value += amount;
            compositionMap[compType].details[entry.themeName] = (compositionMap[compType].details[entry.themeName] || 0) + amount;

            if (domesticInvestmentThemeIds.includes(entry.themeId)) {
                domesticTreemapChildren[compType] = (domesticTreemapChildren[compType] || 0) + amount;
            }
            if (foreignInvestmentThemeIds.includes(entry.themeId)) {
                foreignTreemapChildren[compType] = (foreignTreemapChildren[compType] || 0) + amount;
            }

            if (entry.currency) currencyMap[entry.currency] = (currencyMap[entry.currency] || 0) + amount;
            if (entry.counterParty) counterpartyMap[entry.counterParty] = (counterpartyMap[entry.counterParty] || 0) + amount;

            if (entry.maturityDate) {
                const maturityDate = new Date(entry.maturityDate);
                const today = new Date(); today.setHours(0, 0, 0, 0);
                if (maturityDate >= today) {
                    // FIX: Use YYYY-MM format for robust sorting instead of locale-dependent strings.
                    const monthKey = `${maturityDate.getFullYear()}-${String(maturityDate.getMonth() + 1).padStart(2, '0')}`;
                    maturityMap[monthKey] = (maturityMap[monthKey] || 0) + amount;
                }
            }
        });
        
        // --- 5. Format Data for Charts ---
        const groupSmallSlices = (dataMap: { [key: string]: number }, total: number, threshold = 0.03) => {
            const data = Object.entries(dataMap).map(([name, value]) => ({ name, value }));
            const bigSlices = data.filter(d => d.value / total >= threshold);
            const smallSlicesValue = data.filter(d => d.value / total < threshold).reduce((sum, d) => sum + d.value, 0);
            if (smallSlicesValue > 0) bigSlices.push({ name: 'Other', value: smallSlicesValue });
            return bigSlices.sort((a,b) => b.value - a.value);
        };
        const compositionData = Object.entries(compositionMap).map(([name, data]) => ({ name, value: data.value, details: data.details }));
        const compositionDataWithOther = groupSmallSlices(Object.fromEntries(compositionData.map(d => [d.name, d.value])), totalInvestmentValue).map(slice => {
            const original = compositionData.find(d => d.name === slice.name);
            return original ? { ...slice, details: original.details } : slice;
        });

        const currencyData = groupSmallSlices(currencyMap, totalInvestmentValue);
        const topCounterpartiesData = Object.entries(counterpartyMap).sort(([, a], [, b]) => b - a).slice(0, 5).map(([name, value]) => ({ name, value }));
        const topCounterpartiesValue = topCounterpartiesData.reduce((sum, d) => sum + d.value, 0);
        const topCounterpartiesConcentration = totalInvestmentValue > 0 ? (topCounterpartiesValue / totalInvestmentValue) * 100 : 0;
        
        // FIX: Sort keys alphabetically (since they are YYYY-MM) and then format for display.
        // This avoids parsing locale-dependent date strings which caused the original error.
        const sortedMaturityKeys = Object.keys(maturityMap).sort().slice(0, 12);
        let cumulative = 0;
        const upcomingMaturitiesData = sortedMaturityKeys.map(key => {
            const maturingValue = maturityMap[key] || 0;
            cumulative += maturingValue;
            const [year, month] = key.split('-');
            const date = new Date(Number(year), Number(month) - 1, 1);
            const displayName = date.toLocaleString('default', { month: 'short', year: '2-digit' });
            return { name: displayName, value: maturingValue, cumulative };
        });

        const incomeBreakdownData = Object.entries(incomeEntries.reduce((acc, entry: any) => {
            if (entry.amount && typeof entry.amount === 'number') {
                acc[entry.themeName] = (acc[entry.themeName] || 0) + entry.amount;
            }
            return acc;
// @fix: Explicitly cast values to numbers before sorting to prevent runtime errors.
        }, {} as Record<string, number>)).map(([name, value]) => ({ name, value })).sort((a, b) => (Number(b.value) || 0) - (Number(a.value) || 0));

        // @fix: Explicitly cast values to Number to prevent type errors.
        const domesticTotal = Object.values(domesticTreemapChildren).reduce((sum, v) => sum + Number(v), 0);
        const foreignTotal = Object.values(foreignTreemapChildren).reduce((sum, v) => sum + Number(v), 0);
        const allocationBarData = [
            { name: 'Domestic', value: domesticTotal },
            { name: 'Foreign', value: foreignTotal },
        ].filter(d => d.value > 0);

        return {
            totalInvestmentPortfolio: unfilteredTotal, foreignInvestments: unfilteredForeign, domesticInvestments: unfilteredDomestic, avgPortfolioYield,
            filtered: {
                entries: filteredInvestmentEntries, totalValue: totalInvestmentValue, compositionData: compositionDataWithOther,
                currencyData, topCounterpartiesData, topCounterpartiesConcentration, upcomingMaturitiesData, allocationBarData
            },
            incomeBreakdownData,
        };
    }, [themes, activeFilter]);

    const currentMonthKey = new Date().toLocaleString('default', { month: 'short', year: '2-digit' });
    
    // --- Custom Chart Components ---
    const CompositionTooltip = ({ active, payload }: any) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            if (!data) return null;
            return (
                <div className="p-3 bg-white/90 backdrop-blur-sm border border-gray-200 rounded-lg shadow-xl text-sm">
                    <p className="font-bold text-gray-800 mb-2">{data.name}: {formatCurrency(data.value)}</p>
                    {data.details && Object.keys(data.details).length > 1 && (
                        <div className="pl-2 border-l-2 border-gray-300 space-y-1">
                            {Object.entries(data.details).map(([themeName, themeValue]: [string, any]) => (
                                <p key={themeName} className="text-xs text-gray-600">{themeName}: {formatCurrency(themeValue)}</p>
                            ))}
                        </div>
                    )}
                </div>
            );
        }
        return null;
    };

    const GeneralTooltip = ({ active, payload, label }: any) => {
        if (active && payload && payload.length) {
            return (
                <div className="p-2 bg-white/90 backdrop-blur-sm border border-gray-200 rounded-lg shadow-xl text-sm">
                    <p className="font-bold text-gray-800">{label}</p>
                    {payload.map((pld: any) => ( <p key={pld.name} style={{ color: pld.color }}>{`${pld.name}: ${formatCurrency(pld.value)}`}</p>))}
                </div>
            );
        }
        return null;
    };

    const handlePieClick = (e: any) => {
        if (e.name !== 'Other') setActiveFilter({ type: 'composition', value: e.name });
    };
    
    const handleCurrencyPieClick = (e: any) => {
         if (e.name !== 'Other') setActiveFilter({ type: 'currency', value: e.name });
    };

    return (
        <div className="space-y-8">
            <DrillDownModal 
                isOpen={isDrillDownOpen}
                onClose={() => setIsDrillDownOpen(false)}
                entries={dashboardData.filtered.entries}
                title={`${activeFilter?.type}: ${activeFilter?.value}`}
            />
            <h2 className="text-3xl font-bold text-gray-800">Financial Overview</h2>
            
            {activeFilter && (
                <div className="mb-6 p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm text-blue-800">Filtering by {activeFilter.type}:</span>
                        <span className="px-3 py-1 bg-blue-600 text-white text-sm font-medium rounded-full">{activeFilter.value}</span>
                        <button onClick={() => setIsDrillDownOpen(true)} className="flex items-center text-sm font-medium text-blue-700 hover:text-blue-900 transition-colors ml-2"><EyeIcon className="h-5 w-5 mr-1"/>View Data</button>
                    </div>
                    <button onClick={() => setActiveFilter(null)} className="flex items-center text-sm font-medium text-red-600 hover:text-red-800 transition-colors flex-shrink-0" aria-label="Clear filter"><XCircleIcon className="h-5 w-5 mr-1"/>Clear Filter</button>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <KpiCard title="Total Investment Portfolio" value={formatCurrency(dashboardData.totalInvestmentPortfolio)} icon={<BanknotesIcon className="h-8 w-8 text-blue-500" />} />
                <KpiCard title="Domestic Investments" value={formatCurrency(dashboardData.domesticInvestments, 'MVR')} icon={<BuildingLibraryIcon className="h-8 w-8 text-green-500" />} />
                <KpiCard title="Foreign Investments" value={formatCurrency(dashboardData.foreignInvestments)} icon={<GlobeAltIcon className="h-8 w-8 text-indigo-500" />} />
                <KpiCard title="Avg. Portfolio Yield" value={`${dashboardData.avgPortfolioYield.toFixed(2)}%`} icon={<ArrowTrendingUpIcon className="h-8 w-8 text-amber-500" />} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <ChartCard title="Portfolio Composition">
                        {dashboardData.filtered.compositionData.length > 0 ? (
                            <ResponsiveContainer width="100%" height={350}>
                                <PieChart>
                                    <Pie data={dashboardData.filtered.compositionData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={90} outerRadius={140} paddingAngle={3} isAnimationActive={!activeFilter} onClick={handlePieClick} cursor="pointer">
                                        {dashboardData.filtered.compositionData.map((entry, index) => <Cell key={`cell-${index}`} fill={PALETTE[index % PALETTE.length]} className="transition-opacity hover:opacity-80" />)}
                                    </Pie>
                                    <Tooltip content={<CompositionTooltip />} />
                                    <Legend iconSize={10} />
                                    <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="text-center pointer-events-none">
                                        <tspan x="50%" dy="-0.5em" className="text-sm font-medium text-gray-500">Filtered Value</tspan>
                                        <tspan x="50%" dy="1.2em" className="text-3xl font-bold text-gray-800">{formatCurrency(dashboardData.filtered.totalValue)}</tspan>
                                    </text>
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (<EmptyState height="350px" />)}
                    </ChartCard>
                </div>
                 <div className="lg:col-span-1">
                     <ChartCard title="Income Breakdown">
                        {dashboardData.incomeBreakdownData.length > 0 ? (
                            <ResponsiveContainer width="100%" height={350}>
                                <BarChart data={dashboardData.incomeBreakdownData} margin={{ top: 5, right: 20, left: 20, bottom: 60 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="name" interval={0} angle={-45} textAnchor="end" tick={{ fontSize: 12 }} />
                                    <YAxis tickFormatter={(value) => formatCurrency(value)} />
                                    <Tooltip content={<GeneralTooltip />} />
                                    <Bar dataKey="value" name="Income" isAnimationActive={!activeFilter}>
                                        {dashboardData.incomeBreakdownData.map((entry, index) => <Cell key={`cell-${index}`} fill={PALETTE[(index + 4) % PALETTE.length]} />)}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        ) : ( <EmptyState height="350px" message="No income data recorded." /> )}
                     </ChartCard>
                </div>
            </div>

            <ChartCard title="Investment Allocation">
                {dashboardData.filtered.allocationBarData.length > 0 ? (
                     <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={dashboardData.filtered.allocationBarData} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" />
                            <YAxis tickFormatter={(value) => formatCurrency(value)} />
                            <Tooltip content={<GeneralTooltip />} />
                            <Bar dataKey="value" name="Total Value">
                                <Cell fill={PALETTE[1]} />
                                <Cell fill={PALETTE[3]} />
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                ) : ( <EmptyState height="250px" /> )}
            </ChartCard>
            
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                 <ChartCard title="Upcoming Maturities (Next 12 Months)">
                    {dashboardData.filtered.upcomingMaturitiesData.length > 0 ? (
                         <ResponsiveContainer width="100%" height={300}>
                            <ComposedChart data={dashboardData.filtered.upcomingMaturitiesData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                                <YAxis yAxisId="left" orientation="left" tickFormatter={(value) => formatCurrency(value)} tick={{ fontSize: 12 }} />
                                <YAxis yAxisId="right" orientation="right" tickFormatter={(value) => formatCurrency(value)} tick={{ fontSize: 12 }} />
                                <Tooltip content={<GeneralTooltip />} />
                                <Legend />
                                <Bar yAxisId="left" dataKey="value" name="Maturing Value" isAnimationActive={!activeFilter}>
                                     {dashboardData.filtered.upcomingMaturitiesData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.name === currentMonthKey ? HIGHLIGHT_COLOR : PALETTE[2]}/>)}
                                </Bar>
                                <Line yAxisId="right" type="monotone" dataKey="cumulative" name="Cumulative Total" stroke={PALETTE[0]} strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                            </ComposedChart>
                        </ResponsiveContainer>
                    ) : ( <EmptyState message="No upcoming maturities in filtered view." />)}
                </ChartCard>
                <ChartCard title="Currency Exposure">
                     {dashboardData.filtered.currencyData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                           <PieChart>
                                <Pie data={dashboardData.filtered.currencyData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={110} paddingAngle={3} isAnimationActive={!activeFilter} onClick={handleCurrencyPieClick} cursor="pointer">
                                    {dashboardData.filtered.currencyData.map((entry, index) => <Cell key={`cell-${index}`} fill={PALETTE[index % PALETTE.length]} className="transition-opacity hover:opacity-80"/>)}
                                </Pie>
                                <Tooltip content={<GeneralTooltip />} />
                                <Legend />
                            </PieChart>
                       </ResponsiveContainer>
                    ) : ( <EmptyState /> )}
                </ChartCard>
            </div>
            <ChartCard title="Top 5 Counterparties by Value">
                <p className="text-sm text-gray-500 -mt-3 mb-4">
                    These counterparties represent {dashboardData.filtered.topCounterpartiesConcentration.toFixed(1)}% of the currently filtered portfolio.
                </p>
                {dashboardData.filtered.topCounterpartiesData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={dashboardData.filtered.topCounterpartiesData} layout="vertical" margin={{ left: 50 }}>
                             <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                             <XAxis type="number" tickFormatter={(value) => formatCurrency(value)} />
                             <YAxis dataKey="name" type="category" width={150} tick={{ fontSize: 12 }} interval={0} />
                             <Tooltip content={<GeneralTooltip />} />
                             <Bar dataKey="value" name="Total Value" isAnimationActive={!activeFilter} onClick={(data) => setActiveFilter({ type: 'counterparty', value: data.name })} cursor="pointer">
                                {dashboardData.filtered.topCounterpartiesData.map((entry, index) => <Cell key={`cell-${index}`} fill={PALETTE[index % PALETTE.length]} className="transition-opacity hover:opacity-80"/>)}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                ) : ( <EmptyState /> )}
             </ChartCard>
        </div>
    );
};

const KpiCard: React.FC<{ title: string; value: string; icon: React.ReactNode }> = ({ title, value, icon }) => (
    <div className="bg-white p-6 rounded-lg shadow-md flex items-center justify-between transition-all hover:shadow-xl hover:-translate-y-1 duration-300">
        <div>
            <p className="text-sm font-medium text-gray-500">{title}</p>
            <p className="text-3xl font-bold text-gray-800">{value}</p>
        </div>
        <div className="bg-gray-100 p-4 rounded-full">{icon}</div>
    </div>
);

const ChartCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">{title}</h3>
        {children}
    </div>
);

export default MainDashboard;