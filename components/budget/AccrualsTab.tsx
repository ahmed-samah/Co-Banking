import React, { useMemo, useCallback } from 'react';
import { AccountingEntry, Accrual } from '../../types';
import AccrualView from '../shared/AccrualView';

interface AccrualsTabProps {
  entries: AccountingEntry[];
}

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
            ref: entry.ref,
            month: currentDate.toLocaleString('default', { month: 'long', timeZone: 'UTC' }),
            year: loopYear,
            accruedAmount: accruedThisMonth,
            valuation: entry.amount + cumulativeInterest,
        });

        currentDate = endOfThisPeriod;
    }

    return accruals;
  }, []);

  const accrualsToDisplay = useMemo(() => {
    return entries.flatMap(entry => calculateAccruals(entry));
  }, [entries, calculateAccruals]);

  return <AccrualView accruals={accrualsToDisplay} />;
};

export default AccrualsTab;
