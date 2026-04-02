import React, { useState, useMemo } from 'react';
import { NostroAccountBalance } from '../../types';
import AccountBalanceReconciliation from '../nostro-recon/AccountBalanceReconciliation';
import AccountDetailView from '../nostro-recon/AccountDetailView';
import { useAppStore } from '../../state/store';

const mockLocalBalancesData: Omit<NostroAccountBalance, 'closingBalance' | 'variance' | 'receipts' | 'payments'>[] = [
    { accountNo: '10000', currency: 'USD', bank: 'BML', details: 'Balance as at 10.10.2025', openingBalance: 100, runningBalance: 60, glBalance: 110 },
    { accountNo: '20000', currency: 'MVR', bank: 'BML', details: 'Balance as at 14.10.2025', openingBalance: 100, runningBalance: 61, glBalance: 110 },
    { accountNo: '30000', currency: 'USD', bank: 'MIB', details: 'Balance as at 13.10.2025', openingBalance: 100, runningBalance: 62, glBalance: 110 },
    { accountNo: '40000', currency: 'MVR', bank: 'MIB', details: 'Balance as at 09.10.2025', openingBalance: 100, runningBalance: 63, glBalance: 110 },
];

const LocalBanksReconDashboard: React.FC = () => {
  const { chartOfAccounts, generalLedger } = useAppStore();

  const balances = useMemo(() => {
    const localBankAccountIds = new Set(chartOfAccounts
      .filter(acc => acc.subType === 'Nostro' && ['BML MVR', 'BML USD', 'MIB MVR', 'MIB USD'].includes(acc.accountName))
      .map(acc => acc.id)
    );

    const balancesMap = new Map<string, NostroAccountBalance>();
    mockLocalBalancesData.forEach(initialState => {
      if (localBankAccountIds.has(initialState.accountNo)) {
        balancesMap.set(initialState.accountNo, {
          ...initialState,
          receipts: 0,
          payments: 0,
          closingBalance: 0,
          variance: 0,
        });
      }
    });

    generalLedger.forEach(je => {
        const balance = balancesMap.get(je.accountId);
        if (balance) {
            balance.receipts += je.debit;
            balance.payments += je.credit;
        }
    });
    
    const calculatedBalances = Array.from(balancesMap.values());
    calculatedBalances.forEach(acc => {
      acc.closingBalance = acc.openingBalance + acc.receipts - acc.payments;
      acc.variance = acc.runningBalance - acc.glBalance;
    });

    return calculatedBalances;
  }, [chartOfAccounts, generalLedger]);

  const visibleTabs = useMemo(() => {
    const baseTabs = [
      { id: 'reconciliation-summary', name: 'Account Balance Reconciliation' },
    ];
    const accountTabs = balances.map(b => ({
      id: b.accountNo,
      name: `${b.bank} ${b.accountNo}`,
    }));
    return [...baseTabs, ...accountTabs];
  }, [balances]);
  
  const [activeTab, setActiveTab] = useState(visibleTabs[0].id);

  const renderContent = () => {
    switch (activeTab) {
      case 'reconciliation-summary':
        return <AccountBalanceReconciliation balances={balances} />;
      default:
        const account = balances.find(b => b.accountNo === activeTab);
        if (account) {
          return <AccountDetailView account={account} />;
        }
        return <div className="p-6 text-red-500">Selected tab content not found.</div>;
    }
  };

  return (
    <div className="-m-6 p-6 bg-gray-50 min-h-full">
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Local Banks Account Reconciliation</h2>
        <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-4 overflow-x-auto" aria-label="Tabs">
            {visibleTabs.map(tab => (
                <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`${activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    } whitespace-nowrap py-4 px-2 border-b-2 font-medium text-sm`}
                >
                {tab.name}
                </button>
            ))}
            </nav>
        </div>
        
        <div className="mt-6">
            {renderContent()}
        </div>
      </div>
    </div>
  );
};
export default LocalBanksReconDashboard;