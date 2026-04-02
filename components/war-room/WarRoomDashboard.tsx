
import React, { useState, useMemo } from 'react';
import { useAppStore } from '../../state/store';
import { 
    ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
    BarChart, Bar, Cell
} from 'recharts';
import { 
    ExclamationTriangleIconSolid as AlertIcon,
    GlobeAltIconOutline as GlobeIcon,
    // @fix: Changed BoltIconOutline to PresentationChartLineIconOutline as it is available in components/icons.tsx
    PresentationChartLineIconOutline as FlashIcon,
    ArrowTrendingDownIconOutline as DevalIcon,
    ShieldCheckIconOutline as ShieldIcon,
    ChartBarIconOutline as StatsIcon
} from '../icons';

const WarRoomDashboard: React.FC = () => {
    const { themes } = useAppStore();
    
    // --- Simulator State ---
    const [mvrDeval, setMvrDeval] = useState(0); // 0 to 20%
    const [withdrawalStress, setWithdrawalStress] = useState(0); // 0 to 1B
    const [crisisActive, setCrisisActive] = useState(false);

    // --- Data Preparation ---
    const financialData = useMemo(() => {
        // Aggregate existing investments
        const investmentThemes = ['fd', 'fis', 'fx-trade', 'swap', 'sdr', 'local-fd', 'omo', 'tbill', 'term-deposit', 'wakalah-deposit', 'gia'];
        const allInvestments = themes.filter(t => investmentThemes.includes(t.id)).flatMap(t => t.entries);
        
        const totalForeignUSD = allInvestments.filter(e => e.currency === 'USD').reduce((sum, e) => sum + e.amount, 0);
        const totalDomesticMVR = allInvestments.filter(e => e.currency === 'MVR').reduce((sum, e) => sum + e.amount, 0);
        
        // Base stats
        const baseReserveMVR = totalForeignUSD * 15.42 + totalDomesticMVR;
        
        // Sim calculations
        const rate = 15.42 * (1 + mvrDeval / 100);
        const simReserveMVR = (totalForeignUSD * rate + totalDomesticMVR) - (withdrawalStress * 1000000);
        const impact = simReserveMVR - baseReserveMVR;
        
        // Trend Data (Mocked with Sim Impact)
        const trend = Array.from({ length: 12 }, (_, i) => {
            const base = baseReserveMVR * (0.95 + Math.random() * 0.1);
            return {
                name: `M${i+1}`,
                baseValue: base,
                simValue: base * (1 + (impact / baseReserveMVR))
            };
        });

        return {
            baseReserveMVR,
            simReserveMVR,
            impact,
            rate,
            trend
        };
    }, [themes, mvrDeval, withdrawalStress]);

    // --- Global Map Visualization (Simplified SVG) ---
    const MapPoint = ({ x, y, name, balance, color = "blue" }: any) => (
        <g className="cursor-pointer group">
            <circle cx={x} cy={y} r="4" className={`fill-${color}-500 animate-pulse`} />
            <circle cx={x} cy={y} r="12" className={`fill-${color}-500 opacity-0 group-hover:opacity-20 transition-opacity`} />
            <text x={x + 10} y={y + 4} className="fill-white text-[10px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                {name}: {balance}
            </text>
        </g>
    );

    return (
        <div className="bg-slate-950 -m-6 p-10 min-h-screen text-slate-100 font-sans selection:bg-rose-500 selection:text-white">
            {/* War Room Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
                <div className="relative">
                    <div className="absolute -left-4 top-1/2 -translate-y-1/2 w-1 h-12 bg-rose-600 rounded-full blur-sm"></div>
                    <h2 className="text-4xl font-black tracking-tighter uppercase italic flex items-center gap-3">
                        Strategic Reserve <span className="text-rose-600">War Room</span>
                    </h2>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mt-1">Real-Time Geopolitical Liquidity Simulation</p>
                </div>
                <div className="flex gap-4">
                    <div className="px-6 py-3 bg-slate-900 border border-slate-800 rounded-xl flex flex-col items-end">
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">System Entropy</span>
                        <span className="text-sm font-black text-emerald-400">NOMINAL</span>
                    </div>
                    <div className={`px-6 py-3 border rounded-xl flex flex-col items-end transition-all ${crisisActive ? 'bg-rose-900/20 border-rose-500' : 'bg-slate-900 border-slate-800'}`}>
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Simulation Mode</span>
                        <span className={`text-sm font-black ${crisisActive ? 'text-rose-500 animate-pulse' : 'text-slate-400'}`}>
                            {crisisActive ? 'STRESS ACTIVE' : 'STANDBY'}
                        </span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* 1. The Global Reserve Map */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="bg-slate-900/50 border border-slate-800 rounded-[3rem] p-10 relative overflow-hidden h-[500px]">
                        <div className="absolute top-0 right-0 p-8 opacity-20"><GlobeIcon className="h-64 w-64 text-blue-500" /></div>
                        <h3 className="text-xs font-black text-blue-400 uppercase tracking-[0.5em] mb-10 flex items-center gap-3 relative z-10">
                            <div className="w-2 h-2 rounded-full bg-blue-500 animate-ping"></div> Global Nostro Deployment
                        </h3>
                        
                        <div className="w-full h-full relative z-10 flex items-center justify-center">
                            <svg viewBox="0 0 800 400" className="w-full h-auto opacity-40">
                                <path d="M150,150 Q200,100 250,150 T350,150" fill="none" stroke="#334155" strokeWidth="1" strokeDasharray="4 4" />
                                <path d="M350,150 Q400,200 450,150 T550,150" fill="none" stroke="#334155" strokeWidth="1" strokeDasharray="4 4" />
                                {/* Simplified World Map Path (Abstract) */}
                                <path d="M50,150 Q100,50 200,100 T300,150 T400,100 T500,200 T600,100 T750,200" fill="none" stroke="#1e293b" strokeWidth="2" />
                                
                                <MapPoint x="220" y="140" name="New York (Fed)" balance="$82.4M" color="blue" />
                                <MapPoint x="380" y="120" name="London (BoE)" balance="£14.2M" color="indigo" />
                                <MapPoint x="430" y="160" name="Frankfurt (DB)" balance="€28.1M" color="emerald" />
                                <MapPoint x="650" y="240" name="Singapore (UOVB)" balance="$45.9M" color="amber" />
                                <MapPoint x="580" y="260" name="Maldives (MMA)" balance="172M MVR" color="rose" />
                            </svg>
                        </div>

                        <div className="absolute bottom-10 left-10 right-10 flex justify-between items-end">
                            <div className="space-y-2">
                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Active Exposure</p>
                                <div className="flex gap-4">
                                    <div className="px-3 py-1 bg-slate-800 rounded-lg text-[10px] font-black">USD: 64%</div>
                                    <div className="px-3 py-1 bg-slate-800 rounded-lg text-[10px] font-black">EUR: 18%</div>
                                    <div className="px-3 py-1 bg-slate-800 rounded-lg text-[10px] font-black">GBP: 12%</div>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Last Sync</p>
                                <p className="text-xs font-bold text-slate-400">12 SECONDS AGO</p>
                            </div>
                        </div>
                    </div>

                    {/* Simulation Result Chart */}
                    <div className="bg-slate-900/50 border border-slate-800 rounded-[3rem] p-10">
                        <h3 className="text-xs font-black text-rose-400 uppercase tracking-[0.5em] mb-10 flex items-center gap-3">
                            <FlashIcon className="h-5 w-5" /> Liquidity Trajectory Analysis
                        </h3>
                        <div className="h-[250px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={financialData.trend}>
                                    <defs>
                                        <linearGradient id="colorBase" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                        </linearGradient>
                                        <linearGradient id="colorSim" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3}/>
                                            <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                                    <XAxis dataKey="name" stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
                                    <YAxis hide domain={['auto', 'auto']} />
                                    <Tooltip 
                                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                                        labelStyle={{ color: '#94a3b8', fontWeight: 'bold' }}
                                    />
                                    <Area type="monotone" dataKey="baseValue" stroke="#3b82f6" fillOpacity={1} fill="url(#colorBase)" strokeWidth={3} />
                                    {crisisActive && (
                                        <Area type="monotone" dataKey="simValue" stroke="#f43f5e" fillOpacity={1} fill="url(#colorSim)" strokeWidth={3} strokeDasharray="5 5" />
                                    )}
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* 2. The "What-If" Liquidity Simulator Sidebar */}
                <div className="space-y-8">
                    <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10 shadow-2xl relative overflow-hidden">
                        <div className="absolute -top-10 -right-10 opacity-5"><FlashIcon className="h-40 w-40" /></div>
                        <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.5em] mb-10 flex items-center gap-3">
                            <StatsIcon className="h-5 w-5 text-rose-500" /> Crisis Sandbox
                        </h3>

                        <div className="space-y-10">
                            {/* Devaluation Slider */}
                            <div className="space-y-6">
                                <div className="flex justify-between items-end">
                                    <div className="flex items-center gap-2">
                                        <DevalIcon className="h-4 w-4 text-rose-400" />
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">MVR Devaluation</label>
                                    </div>
                                    <span className="text-xl font-black text-white">{mvrDeval}%</span>
                                </div>
                                <input 
                                    type="range" min="0" max="20" step="1" 
                                    value={mvrDeval} 
                                    onChange={(e) => {setMvrDeval(parseInt(e.target.value)); setCrisisActive(true);}}
                                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500"
                                />
                                <p className="text-[9px] text-slate-500 font-bold leading-relaxed uppercase">Adjust the simulated exchange rate variance from current peg.</p>
                            </div>

                            {/* Withdrawal Stress Slider */}
                            <div className="space-y-6">
                                <div className="flex justify-between items-end">
                                    <div className="flex items-center gap-2">
                                        <AlertIcon className="h-4 w-4 text-amber-400" />
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">MOF Stress Withdrawal</label>
                                    </div>
                                    <span className="text-xl font-black text-white">{withdrawalStress}M</span>
                                </div>
                                <input 
                                    type="range" min="0" max="1000" step="50" 
                                    value={withdrawalStress} 
                                    onChange={(e) => {setWithdrawalStress(parseInt(e.target.value)); setCrisisActive(true);}}
                                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                                />
                                <p className="text-[9px] text-slate-500 font-bold leading-relaxed uppercase">Simulate emergency government budgetary withdrawals (MVR).</p>
                            </div>

                            <button 
                                onClick={() => { setMvrDeval(0); setWithdrawalStress(0); setCrisisActive(false); }}
                                className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all"
                            >
                                Reset To Baseline
                            </button>
                        </div>
                    </div>

                    {/* Impact Metrics Card */}
                    <div className={`p-10 rounded-[3rem] border transition-all duration-700 ${crisisActive ? 'bg-rose-600/10 border-rose-500/50 shadow-[0_0_50px_-12px_rgba(244,63,94,0.3)]' : 'bg-slate-900 border-slate-800'}`}>
                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-8">Simulation Impact Analysis</h4>
                        
                        <div className="space-y-8">
                            <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Projected Reserve Value</p>
                                <p className={`text-4xl font-black tracking-tighter ${crisisActive ? (financialData.impact >= 0 ? 'text-emerald-400' : 'text-rose-500') : 'text-white'}`}>
                                    {(financialData.simReserveMVR / 1000000).toFixed(1)}B
                                </p>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Variance</p>
                                    <p className={`text-xl font-black ${financialData.impact >= 0 ? 'text-emerald-400' : 'text-rose-500'}`}>
                                        {financialData.impact >= 0 ? '+' : ''}{(financialData.impact / 1000000).toFixed(1)}M
                                    </p>
                                </div>
                                <div>
                                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Effective Rate</p>
                                    <p className="text-xl font-black text-white">{financialData.rate.toFixed(2)}</p>
                                </div>
                            </div>

                            {crisisActive && financialData.impact < -100000000 && (
                                <div className="p-5 bg-rose-500/20 rounded-2xl border border-rose-500/50 flex gap-4 animate-pulse">
                                    <AlertIcon className="h-6 w-6 text-rose-500 shrink-0" />
                                    <p className="text-[10px] font-black text-rose-500 uppercase leading-relaxed tracking-tighter">Warning: Reserve depletion exceeds internal 20% compliance threshold. Action required.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="bg-slate-900/50 p-8 rounded-[2rem] border border-slate-800 text-center">
                        <ShieldIcon className="h-8 w-8 text-emerald-500 mx-auto mb-4" />
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Two-Person Integrity (TPI) Simulation</p>
                        <p className="text-[9px] font-bold text-slate-600 mt-2">All "What-If" models are generated for internal MMA policy review only.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WarRoomDashboard;
