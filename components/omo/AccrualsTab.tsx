import React, { useMemo, useCallback } from 'react';
import { AccountingEntry, Accrual } from '../../types';

interface AccrualsTabProps {
  entries: AccountingEntry[];
}

const monthNameToIndex: { [key: string]: number } = {
  'January': 0, 'February': 1, 'March': 2, 'April': 3, 'May': 4, 'June': 5,
  'July': 6, 'August': 7, 'September': 8, 'October': 9, 'November': 10, 'December': 11
};

const AccrualsTab: React.FC<AccrualsTabProps> = ({ entries }) => {
  const calculateAccruals = useCallback((entry: AccountingEntry): Accrual[] => {
    const startDate = new Date(entry.valueDate + 'T00:00:00Z');
    const maturityDate = new Date(entry.maturityDate + 'T00:00:00Z');

    if (isNaN(startDate.getTime()) || isNaN(maturityDate.getTime())) {
        return [];
    }

    const tenorInDays = (maturityDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24);
    if (tenorInDays <= 0 || !entry.interestAmount) return [];
    
    const dailyInterest = entry.interestAmount / tenorInDays;

    const accruals: Accrual[] = [];
    let cumulativeInterest = 0;
    let currentDate = new Date(startDate);

    while (currentDate < maturityDate) {
        const loopYear = currentDate.getUTCFullYear();
        const loopMonth = currentDate.getUTCMonth();
        
        const firstDayOfNextMonth = new Date(Date.UTC(loopYear, loopMonth + 1, 1));
        
        const endOfThisPeriod = maturityDate < firstDayOfNextMonth ? maturityDate : firstDayOfNextMonth;
        
        const daysInThisPeriod = (endOfThisPeriod.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24);
        
        const accruedThisMonth = dailyInterest * daysInThisPeriod;
        cumulativeInterest += accruedThisMonth;

        accruals.push({
            ref: entry.seriesNo || entry.rrpNo || entry.itemNumber,
            month: currentDate.toLocaleString('default', { month: 'long', timeZone: 'UTC' }),
            year: loopYear,
            accruedAmount: accruedThisMonth,
            valuation: entry.amount + cumulativeInterest,
        });

        currentDate = endOfThisPeriod;
    }

    return accruals;
  }, []);

  const { headers, rows, totals, maxAccrual } = useMemo(() => {
    const allAccruals = entries.flatMap(calculateAccruals);
    if (allAccruals.length === 0) {
      return { headers: [], rows: [], totals: [], maxAccrual: 0 };
    }

    // @fix: Explicitly typed Set to string to resolve type inference issue.
    const uniqueMonths: string[] = [...new Set<string>(allAccruals.map(a => `${a.year}-${String(monthNameToIndex[a.month]).padStart(2, '0')}`))].sort();

    const headers = uniqueMonths.map(monthKey => {
      const [year, monthIndex] = monthKey.split('-');
      const date = new Date(parseInt(year), parseInt(monthIndex), 1);
      return {
        key: monthKey,
        label: date.toLocaleString('default', { month: 'short', year: '2-digit' })
      };
    });

    const dataByRef: { [ref: string]: { [monthKey: string]: number, total: number } } = {};
    for (const accrual of allAccruals) {
      const monthKey = `${accrual.year}-${String(monthNameToIndex[accrual.month]).padStart(2, '0')}`;
      if (!dataByRef[accrual.ref]) {
        dataByRef[accrual.ref] = { total: 0 };
      }
      dataByRef[accrual.ref][monthKey] = accrual.accruedAmount;
      dataByRef[accrual.ref].total += accrual.accruedAmount;
    }
    
    const rows = Object.entries(dataByRef).map(([ref, monthData]) => ({
        ref,
        ...monthData
    })).sort((a,b) => a.ref.localeCompare(b.ref));

    const totals = headers.map(header => 
      rows.reduce((sum, row) => sum + (row[header.key] || 0), 0)
    );
    totals.push(rows.reduce((sum, row) => sum + row.total, 0));

    const maxAccrual = Math.max(...allAccruals.map(a => a.accruedAmount));

    return { headers, rows, totals, maxAccrual };
  }, [entries, calculateAccruals]);

  if (rows.length === 0) {
    return (
      <div className="text-center py-10 text-gray-500">
        No accrual data available for the given entries.
      </div>
    );
  }

  const formatNumber = (num?: number) => {
    if (num === undefined || num === null) return '-';
    return num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };
  
  return (
    <div className="overflow-x-auto border border-gray-200 rounded-lg">
      <table className="min-w-full bg-white text-sm">
        <thead className="bg-gray-50">
          <tr>
            <th className="sticky left-0 bg-gray-50 px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider z-10 border-r">Ref</th>
            {headers.map(h => (
              <th key={h.key} className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">{h.label}</th>
            ))}
            <th className="sticky right-0 bg-gray-50 px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider z-10 border-l">Total</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {rows.map(row => (
            <tr key={row.ref}>
              <td className="sticky left-0 bg-white px-4 py-2 whitespace-nowrap font-medium text-gray-900 z-10 border-r">{row.ref}</td>
              {headers.map(h => {
                const value = row[h.key] as number;
                const width = maxAccrual > 0 && value ? (value / maxAccrual) * 100 : 0;
                return (
                  <td key={h.key} className="px-4 py-2 whitespace-nowrap text-right text-gray-700 relative">
                    <div 
                        className="absolute left-0 top-0 bottom-0 bg-blue-100 bg-opacity-75 z-0" 
                        style={{ width: `${width}%` }}
                    ></div>
                    <span className="relative z-10">{formatNumber(value)}</span>
                  </td>
                );
              })}
              <td className="sticky right-0 bg-white px-4 py-2 whitespace-nowrap font-bold text-gray-900 text-right z-10 border-l">{formatNumber(row.total)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="bg-gray-100 border-t-2 border-gray-300">
          <tr>
            <td className="sticky left-0 bg-gray-100 px-4 py-3 whitespace-nowrap font-bold text-gray-900 text-left z-10 border-r">Monthly Total</td>
            {totals.slice(0, -1).map((total, index) => (
              <td key={index} className="px-4 py-3 whitespace-nowrap font-bold text-gray-900 text-right">{formatNumber(total)}</td>
            ))}
            <td className="sticky right-0 bg-gray-100 px-4 py-3 whitespace-nowrap font-extrabold text-blue-700 text-right z-10 border-l">{formatNumber(totals[totals.length - 1])}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
};

export default AccrualsTab;
