import React, { useState, useMemo } from 'react';
import { AccountingEntry } from '../../types';
import { useAppStore } from '../../state/store';

const ValuationTab: React.FC = () => {
    const entries = useAppStore(state => state.themes.find(t => t.id === 'fx-trade')?.entries) || [];
    const [marketPrices, setMarketPrices] = useState<Record<string, string>>({});

    const openTrades = useMemo(() => entries.filter(e => e.status === 'OPEN'), [entries]);

    // @fix: Explicitly type uniquePairs as string[] to resolve unknown type error on line 50.
    const uniquePairs: string[] = useMemo(() => [...new Set(openTrades.map(t => t.currencyPair).filter(Boolean) as string[])], [openTrades]);

    const handlePriceChange = (pair: string, price: string) => {
        setMarketPrices(prev => ({ ...prev, [pair]: price }));
    };

    const tradesWithUnrealizedPnl = useMemo(() => {
        return openTrades.map(trade => {
            const marketPrice = parseFloat(marketPrices[trade.currencyPair || ''] || '0');
            let unrealizedPnl = 0;
            if (marketPrice > 0) {
                const entryPrice = trade.entryPrice || 0;
                const tradeSize = trade.tradeSize || 0;
                if (trade.tradeType === 'BUY') {
                    unrealizedPnl = (marketPrice - entryPrice) * tradeSize;
                } else {
                    unrealizedPnl = (entryPrice - marketPrice) * tradeSize;
                }
            }
            return { ...trade, unrealizedPnl };
        });
    }, [openTrades, marketPrices]);

    const totalUnrealizedPnl = useMemo(() => {
        return tradesWithUnrealizedPnl.reduce((sum, trade) => sum + trade.unrealizedPnl, 0);
    }, [tradesWithUnrealizedPnl]);
    
    const getPnlClass = (pnl: number) => {
        if (pnl > 0) return 'text-green-600';
        if (pnl < 0) return 'text-red-600';
        return 'text-gray-700';
    };

    return (
        <div className="space-y-6">
            <div className="p-4 bg-gray-50 border rounded-lg">
                <h3 className="font-semibold text-lg mb-4">Enter Day-End Market Prices</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {uniquePairs.map(pair => (
                        <div key={pair as string}>
                            <label htmlFor={`price-${pair}`} className="block text-sm font-medium text-gray-700">{pair as string}</label>
                            <input
                                type="number"
                                id={`price-${pair}`}
                                value={marketPrices[pair as string] || ''}
                                onChange={(e) => handlePriceChange(pair as string, e.target.value)}
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                                placeholder="Current Price"
                            />
                        </div>
                    ))}
                </div>
            </div>

            <div>
                <h3 className="font-semibold text-lg mb-2">Open Positions Valuation</h3>
                 <div className="overflow-x-auto border rounded-lg">
                    <table className="min-w-full bg-white">
                        <thead className="bg-gray-50">
                            <tr>
                                {['Ref', 'Currency Pair', 'Type', 'Size', 'Entry Price', 'Unrealized P&L'].map(h => (
                                    <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {tradesWithUnrealizedPnl.map(trade => (
                                <tr key={trade.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{trade.ref}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{trade.currencyPair}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{trade.tradeType}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{trade.tradeSize?.toLocaleString()}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{trade.entryPrice}</td>
                                    <td className={`px-6 py-4 whitespace-nowrap text-sm font-semibold ${getPnlClass(trade.unrealizedPnl)}`}>
                                        {trade.unrealizedPnl.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot className="bg-gray-100">
                            <tr>
                                <td colSpan={5} className="px-6 py-3 text-right font-bold text-gray-800">Total Unrealized P&L</td>
                                <td className={`px-6 py-3 font-bold text-lg ${getPnlClass(totalUnrealizedPnl)}`}>
                                    {totalUnrealizedPnl.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ValuationTab;