
import React, { useState } from 'react';
import { 
    UserCircleIconSolid as UserIcon,
    BuildingLibraryIconOutline as VaultIcon,
    // @fix: Changed ArrowRightIconOutline to ArrowRightCircleIconOutline as it is available in components/icons.tsx
    ArrowRightCircleIconOutline as ArrowRight
} from '../icons';

interface Pallet {
    id: string;
    label: string;
    value: string;
    color: string;
    position: 'Main' | 'Transit' | 'Station';
}

const VaultDigitalTwin: React.FC = () => {
    const [pallets, setPallets] = useState<Pallet[]>([
        { id: 'p1', label: 'MVR 1000', value: '50,000 PCS', color: 'bg-violet-600', position: 'Main' },
        { id: 'p2', label: 'MVR 500', value: '25,000 PCS', color: 'bg-rose-600', position: 'Main' },
        { id: 'p3', label: 'MVR 100', value: '12,500 PCS', color: 'bg-amber-500', position: 'Station' },
        { id: 'p4', label: 'MVR 50', value: '8,000 PCS', color: 'bg-emerald-500', position: 'Station' },
    ]);

    const movePallet = (id: string, next: Pallet['position']) => {
        setPallets(prev => prev.map(p => p.id === id ? { ...p, position: next } : p));
    };

    return (
        <div className="bg-slate-900 rounded-[4rem] p-16 overflow-hidden min-h-[600px] border border-slate-800 shadow-2xl relative">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#1e293b,transparent)] opacity-50"></div>
            
            <div className="relative z-10 flex flex-col h-full gap-16">
                <div>
                    <h3 className="text-2xl font-black text-white uppercase italic tracking-tighter">Physical Asset Digital Twin</h3>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mt-1">Immersive Inventory Orchestration</p>
                </div>

                {/* 3D Perspective Floor */}
                <div className="flex-1 grid grid-cols-3 gap-12 perspective-[1500px]">
                    {/* Zone: Main Vault */}
                    <div className="flex flex-col gap-6">
                        <div className="flex items-center gap-3 px-4 py-2 bg-slate-800/50 rounded-xl border border-slate-700 w-fit">
                            <VaultIcon className="h-4 w-4 text-blue-400" />
                            <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Main Vault Zone</span>
                        </div>
                        <div 
                            className="bg-slate-800/20 border-2 border-dashed border-slate-700 rounded-[3rem] p-8 min-h-[400px] flex flex-wrap content-start gap-4 transform rotateY-[20deg]"
                            onDragOver={e => e.preventDefault()}
                            onDrop={() => {}} // Placeholder for drop logic
                        >
                            {pallets.filter(p => p.position === 'Main').map(p => (
                                <MoneyPallet key={p.id} pallet={p} onMove={() => movePallet(p.id, 'Station')} />
                            ))}
                        </div>
                    </div>

                    {/* Zone: Transit / Corridor */}
                    <div className="flex flex-col gap-6 items-center justify-center">
                        <div className="h-full w-24 bg-slate-800/10 border-x border-slate-800/50 relative">
                            <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_40px,#1e293b_40px,#1e293b_80px)] opacity-20"></div>
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                                <ArrowRight className="h-8 w-8 text-slate-700 animate-pulse" />
                            </div>
                        </div>
                    </div>

                    {/* Zone: Counter Stations */}
                    <div className="flex flex-col gap-6">
                        <div className="flex items-center gap-3 px-4 py-2 bg-indigo-900/30 rounded-xl border border-indigo-500/20 w-fit self-end">
                            <UserIcon className="h-4 w-4 text-indigo-400" />
                            <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Teller Station A</span>
                        </div>
                        <div 
                            className="bg-indigo-900/10 border-2 border-dashed border-indigo-500/20 rounded-[3rem] p-8 min-h-[400px] flex flex-wrap content-start gap-4 transform rotateY-[-20deg]"
                        >
                            {pallets.filter(p => p.position === 'Station').map(p => (
                                <MoneyPallet key={p.id} pallet={p} onMove={() => movePallet(p.id, 'Main')} isReversed />
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 px-8 py-3 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-xl">
                <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em]">
                    Interactive Sandbox: Use "Transfer" to simulate physical movement between vault segments
                </p>
            </div>
        </div>
    );
};

// @fix: Changed MoneyPallet to React.FC to resolve key prop type error.
const MoneyPallet: React.FC<{ pallet: Pallet, onMove: () => void, isReversed?: boolean }> = ({ pallet, onMove, isReversed }) => (
    <div className="group relative">
        <div className={`w-32 h-40 ${pallet.color} rounded-xl shadow-2xl p-4 flex flex-col justify-between transition-all duration-500 group-hover:-translate-y-4 group-hover:rotate-3 cursor-pointer ring-1 ring-white/20`}>
            <div className="bg-white/20 w-8 h-8 rounded-lg flex items-center justify-center font-black text-[8px] text-white">MVR</div>
            <div>
                <p className="text-[10px] font-black text-white uppercase tracking-tighter leading-tight">{pallet.label}</p>
                <p className="text-[9px] font-bold text-white/60 uppercase tracking-widest mt-1">{pallet.value}</p>
            </div>
            
            {/* 3D Pallet Base Effect */}
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-28 h-2 bg-black/40 rounded-full blur-md group-hover:scale-110 transition-transform"></div>
        </div>
        
        {/* Transfer Button Overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <button 
                onClick={onMove}
                className="px-4 py-2 bg-white text-slate-900 rounded-full font-black text-[9px] uppercase tracking-widest shadow-2xl hover:scale-110 active:scale-95 transition-all"
            >
                {isReversed ? 'Return' : 'Transfer'}
            </button>
        </div>
    </div>
);

export default VaultDigitalTwin;
