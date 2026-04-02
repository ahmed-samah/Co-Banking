
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AccountingTheme, AccountingEntry, LedgerAccount, JournalEntry, Counterparty, Supplier, Project, Employee } from '../types';

// Helper to generate future dates for mock data
const getFutureDate = (daysToAdd: number) => {
  const date = new Date();
  date.setDate(date.getDate() + daysToAdd);
  return date.toISOString().split('T')[0];
};

const getDateString = (offsetDays: number = 0) => {
    const date = new Date();
    date.setDate(date.getDate() + offsetDays);
    return date.toISOString().split('T')[0];
};


// Mock data to make the dashboard charts visible on first load.
const mockData: { [key: string]: AccountingEntry[] } = {
    fd: [
        { id: 'fd1', itemNumber: 'FD-01', ref: 'FD-REF-01', valueDate: getFutureDate(15), maturityDate: getFutureDate(380), tenor: '365', counterParty: 'Citi Bank', currency: 'USD', amount: 5000000, intRate: 3.2, interestAmount: 160000, ownership: 'Own', accountName: 'Fed Reserve NY' },
        { id: 'fd2', itemNumber: 'FD-02', ref: 'FD-REF-02', valueDate: getFutureDate(30), maturityDate: getFutureDate(213), tenor: '183', counterParty: 'HSBC', currency: 'GBP', amount: 2000000, intRate: 4.1, interestAmount: 41000, ownership: 'Own', accountName: 'Bank of England' }
    ],
    fis: [
        { id: 'fis1', itemNumber: 'FIS-01', ref: 'FIS-REF-01', valueDate: getFutureDate(20), maturityDate: getFutureDate(385), tenor: '365', counterParty: 'JP Morgan', currency: 'EUR', amount: 3500000, intRate: 2.8, interestAmount: 98000, ownership: 'Own', accountName: 'Deutsche Bundesbank' },
        { id: 'fis2', itemNumber: 'FIS-02', ref: 'FIS-REF-02', valueDate: getFutureDate(45), maturityDate: getFutureDate(590), tenor: '545', counterParty: 'Goldman Sachs', currency: 'USD', amount: 4200000, intRate: 3.5, interestAmount: 219917, ownership: 'Own', accountName: 'Fed Reserve NY' }
    ],
    'fx-trade': [
        {
            id: 'fx1', itemNumber: 'FX-01', ref: 'FX-T01',
            tradeType: 'BUY', currencyPair: 'XAU/USD',
            tradeSize: 10, entryPrice: 2350.50,
            valueDate: '2024-07-20', maturityDate: '',
            status: 'OPEN',
            accountName: 'BML USD',
            amount: 0, intRate: 0, interestAmount: 0, ownership: 'Own', tenor: '0',
            counterParty: 'FX Broker', currency: 'USD'
        },
        {
            id: 'fx2', itemNumber: 'FX-02', ref: 'FX-T02',
            tradeType: 'SELL', currencyPair: 'EUR/USD',
            tradeSize: 50000, entryPrice: 1.0725,
            valueDate: '2024-07-22', maturityDate: '',
            status: 'OPEN',
            accountName: 'BML USD',
            amount: 0, intRate: 0, interestAmount: 0, ownership: 'Own', tenor: '0',
            counterParty: 'FX Broker', currency: 'USD'
        },
        {
            id: 'fx3', itemNumber: 'FX-03', ref: 'FX-T03',
            tradeType: 'BUY', currencyPair: 'GBP/USD',
            tradeSize: 25000, entryPrice: 1.2650, exitPrice: 1.2710,
            valueDate: '2024-07-15', maturityDate: '2024-07-19',
            status: 'CLOSED', realizedPnl: 150.00,
            accountName: 'BML USD',
            amount: 0, intRate: 0, interestAmount: 0, ownership: 'Own', tenor: '4',
            counterParty: 'FX Broker', currency: 'USD'
        },
        {
            id: 'fx4', itemNumber: 'FX-04', ref: 'FX-T04',
            tradeType: 'SELL', currencyPair: 'USD/JPY',
            tradeSize: 100000, entryPrice: 158.50, exitPrice: 159.10,
            valueDate: '2024-07-18', maturityDate: '2024-07-23',
            status: 'CLOSED', realizedPnl: -60000.00,
            accountName: 'BML USD',
            amount: 0, intRate: 0, interestAmount: 0, ownership: 'Own', tenor: '5',
            counterParty: 'FX Broker', currency: 'JPY'
        }
    ],
    swap: [
        {
            id: 'sw1', itemNumber: 'SWP-01', ref: 'SWP-REF-01',
            valueDate: '2024-06-01', maturityDate: '2025-06-01', tenor: '365',
            counterParty: 'Bank of America', currency: 'USD',
            amount: 10000000, intRate: 1.5,
            interestAmount: 150000,
            ownership: 'Own', accountName: 'Fed Reserve NY',
            td: '2024-05-30'
        },
        {
            id: 'sw2', itemNumber: 'SWP-02', ref: 'SWP-REF-02',
            valueDate: '2024-07-15', maturityDate: '2026-07-15', tenor: '730',
            counterParty: 'HSBC', currency: 'EUR',
            amount: 5000000, intRate: 0,
            interestAmount: 0,
            ownership: 'Own', accountName: 'Deutsche Bundesbank',
            td: '2024-07-14'
        }
    ],
    sdr: [{ id: 'sdr1', itemNumber: 'SDR-01', ref: 'SDR-REF-01', valueDate: getFutureDate(60), maturityDate: getFutureDate(1885), tenor: '1825', counterParty: 'IMF', currency: 'SDR', amount: 12000000, intRate: 1.5, interestAmount: 900000, ownership: 'Own', accountName: 'IMF' }],
    'local-fd': [
        { id: 'lfd1', itemNumber: 'LFD-01', ref: 'LFD-REF-01', valueDate: getFutureDate(10), maturityDate: getFutureDate(100), tenor: '90', counterParty: 'Bank of Maldives', currency: 'MVR', amount: 15000000, intRate: 4.5, interestAmount: 166438, ownership: 'Own', accountName: 'BML MVR' },
        { id: 'lfd2', itemNumber: 'LFD-02', ref: 'LFD-REF-02', valueDate: getFutureDate(25), maturityDate: getFutureDate(390), tenor: '365', counterParty: 'MIB', currency: 'MVR', amount: 10000000, intRate: 4.7, interestAmount: 470000, ownership: 'Own', accountName: 'MIB MVR' },
        { id: 'lfd3', itemNumber: 'LFD-03', ref: 'LFD-REF-03', valueDate: getFutureDate(50), maturityDate: getFutureDate(234), tenor: '184', counterParty: 'Bank of Maldives', currency: 'MVR', amount: 5000000, intRate: 4.6, interestAmount: 115000, ownership: 'Own', accountName: 'BML MVR' },
        { id: 'lfd4', itemNumber: 'LFD-04', ref: 'LFD-REF-04', valueDate: getFutureDate(5), maturityDate: getFutureDate(34), tenor: '29', counterParty: 'Commercial Bank', currency: 'MVR', amount: 8000000, intRate: 4.2, interestAmount: 26643, ownership: 'Own', accountName: 'BML MVR' },
        { id: 'lfd5', itemNumber: 'LFD-05', ref: 'LFD-REF-05', valueDate: getFutureDate(70), maturityDate: getFutureDate(314), tenor: '244', counterParty: 'MIB', currency: 'MVR', amount: 12000000, intRate: 4.8, interestAmount: 385331, ownership: 'Own', accountName: 'MIB MVR' },
        { id: 'lfd6', itemNumber: 'LFD-06', ref: 'LFD-REF-06', valueDate: getFutureDate(90), maturityDate: getFutureDate(274), tenor: '184', counterParty: 'Commercial Bank', currency: 'MVR', amount: 7500000, intRate: 4.3, interestAmount: 162123, ownership: 'Own', accountName: 'BML MVR' }
    ],
    omo: [{ id: 'omo1', itemNumber: 'OMO-01', ref: 'OMO-REF-01', valueDate: getFutureDate(28), maturityDate: getFutureDate(56), tenor: '28', counterParty: 'MMA', currency: 'MVR', amount: 25000000, intRate: 3.0, interestAmount: 57534, ownership: 'Own', accountName: 'BML MVR' }],
    tbill: [{ id: 'tbill1', itemNumber: 'TB-01', ref: 'TB-REF-01', valueDate: getFutureDate(40), maturityDate: getFutureDate(405), tenor: '365', counterParty: 'Govt. Treasury', currency: 'MVR', amount: 20000000, intRate: 3.8, interestAmount: 760000, ownership: 'Own', accountName: 'BML MVR' }],
    'term-deposit': [
        { id: 'td1', itemNumber: 'TD-01', ref: 'TD-REF-01', valueDate: getFutureDate(80), maturityDate: getFutureDate(445), tenor: '365', counterParty: 'Commercial Bank', currency: 'MVR', amount: 7500000, intRate: 5.0, interestAmount: 375000, ownership: 'Own', accountName: 'BML MVR', status: 'Placed' },
        { id: 'td2', itemNumber: 'TD-02', ref: 'TD-REF-02', valueDate: getFutureDate(120), maturityDate: getFutureDate(485), tenor: '365', counterParty: 'State Bank', currency: 'USD', amount: 200000, intRate: 4.8, interestAmount: 9600, ownership: 'Own', accountName: 'BML USD', status: 'Placed' }
    ],
    'wakalah-deposit': [
        { id: 'wd1', itemNumber: 'WK-01', ref: 'WK-REF-01', valueDate: getFutureDate(35), maturityDate: getFutureDate(218), tenor: '183', counterParty: 'Islamic Bank', currency: 'MVR', amount: 12000000, intRate: 4.2, interestAmount: 252000, ownership: 'Own', accountName: 'MIB MVR', status: 'Placed' },
        { id: 'wd2', itemNumber: 'WK-02', ref: 'WK-REF-02', valueDate: getFutureDate(55), maturityDate: getFutureDate(237), tenor: '182', counterParty: 'Islamic Bank', currency: 'USD', amount: 350000, intRate: 4.5, interestAmount: 7875, ownership: 'Own', accountName: 'MIB USD', status: 'Placed' },
        { id: 'wd3', itemNumber: 'WK-03', ref: 'WK-REF-03', valueDate: getFutureDate(20), maturityDate: getFutureDate(386), tenor: '366', counterParty: 'Amana Bank', currency: 'USD', amount: 500000, intRate: 4.6, interestAmount: 23000, ownership: 'Own', accountName: 'BML USD', status: 'Placed' }
    ],
    gia: [
        { id: 'gia1', itemNumber: 'GIA-01', ref: 'GIA-ACC-001', valueDate: getFutureDate(100), maturityDate: getFutureDate(284), tenor: '184 Days', counterParty: 'GIA Customer One', currency: 'MVR', amount: 500000, intRate: 0, interestAmount: 25000, ownership: 'Client', accountName: 'MIB MVR' },
        { id: 'gia2', itemNumber: 'GIA-02', ref: 'GIA-ACC-002', valueDate: getFutureDate(150), maturityDate: getFutureDate(515), tenor: '365 Days', counterParty: 'GIA Customer Two', currency: 'USD', amount: 100000, intRate: 0, interestAmount: 5500, ownership: 'Client', accountName: 'BML USD' }
    ],
    income: [{ id: 'inc1', itemNumber: 'INC-01', ref: 'INC-REF-01', valueDate: getFutureDate(1), maturityDate: getFutureDate(1), tenor: '0', counterParty: 'Service Fees', currency: 'MVR', amount: 120000, intRate: 0, interestAmount: 0, ownership: 'Own' }],
    grant: [{ id: 'grt1', itemNumber: 'GRT-01', ref: 'GRT-REF-01', valueDate: getFutureDate(10), maturityDate: getFutureDate(10), tenor: '0', counterParty: 'World Bank', currency: 'USD', amount: 500000, intRate: 0, interestAmount: 0, ownership: 'Own' }],
    'pba-local-mma': [
        { id: 'plm1', itemNumber: 'PLM-01', ref: 'PAY-MMA-001', valueDate: '2024-07-01', settlementDate: '2024-07-02', paymentFor: 'License Fees', amount: 150000, status: 'Paid', submittedBy: 'PBA Officer', currency: 'MVR', accountName: 'BML MVR', counterParty: 'MMA', maturityDate: '2024-07-02', tenor: '1', intRate: 0, interestAmount: 0, ownership: '' },
        { id: 'plm2', itemNumber: 'PLM-02', ref: 'PAY-MMA-002', valueDate: '2024-07-10', settlementDate: '', paymentFor: 'Service Charges', amount: 75000, status: 'Approved', submittedBy: 'PBA Officer', currency: 'MVR', accountName: 'BML MVR', counterParty: 'MMA', maturityDate: '2024-07-10', tenor: '0', intRate: 0, interestAmount: 0, ownership: '' },
        { id: 'plm3', itemNumber: 'PLM-03', ref: 'PAY-MMA-003', valueDate: '2024-07-15', settlementDate: '', paymentFor: 'Penalties', amount: 25000, status: 'Pending Approval', submittedBy: 'PBA Officer', currency: 'MVR', accountName: 'BML MVR', counterParty: 'MMA', maturityDate: '2024-07-15', tenor: '0', intRate: 0, interestAmount: 0, ownership: '' },
        { id: 'plm4', itemNumber: 'PLM-04', ref: 'PAY-MMA-004', valueDate: '2024-06-20', settlementDate: '2024-06-21', paymentFor: 'Settlements', amount: 500000, status: 'Paid', submittedBy: 'PBA Officer', currency: 'MVR', accountName: 'BML MVR', counterParty: 'MMA', maturityDate: '2024-06-21', tenor: '1', intRate: 0, interestAmount: 0, ownership: '' },
        { id: 'plm5', itemNumber: 'PLM-05', ref: 'PAY-MMA-005', valueDate: '2024-07-18', settlementDate: '', paymentFor: 'License Fees', amount: 120000, status: 'Draft', submittedBy: 'PBA Officer', currency: 'MVR', accountName: 'BML MVR', counterParty: 'MMA', maturityDate: '2024-07-18', tenor: '0', intRate: 0, interestAmount: 0, ownership: '' },
    ],
    'pba-local-supplier': [
        { id: 'pls-1', supplierId: 's1', invoiceNumber: 'INV-STELCO-001', invoiceDate: getDateString(-20), dueDate: getDateString(-5), paymentCategory: 'Utilities', amount: 15000, status: 'Confirmed & Paid', settlementDate: getDateString(-4), batchId: 'B-101', itemNumber: 'PLS-01', ref:'PAY-SUP-001', valueDate: getDateString(-20), maturityDate: getDateString(-5), tenor:'15', counterParty:'Stelco', currency:'MVR', intRate:0, interestAmount:0, ownership:'' },
        { id: 'pls-2', supplierId: 's2', invoiceNumber: 'INV-OOREDOO-001', invoiceDate: getDateString(-15), dueDate: getDateString(0), paymentCategory: 'Utilities', amount: 8500, status: 'Batched & Sent to MMA', batchId: 'B-102', itemNumber: 'PLS-02', ref:'PAY-SUP-002', valueDate: getDateString(-15), maturityDate: getDateString(0), tenor:'15', counterParty:'Ooredoo', currency:'MVR', intRate:0, interestAmount:0, ownership:'' },
        { id: 'pls-3', supplierId: 's3', invoiceNumber: 'INV-HDC-RENT-01', invoiceDate: getDateString(-10), dueDate: getDateString(5), paymentCategory: 'Rent', amount: 75000, status: 'Approved', itemNumber: 'PLS-03', ref:'PAY-SUP-003', valueDate: getDateString(-10), maturityDate: getDateString(5), tenor:'15', counterParty:'HDC', currency:'MVR', intRate:0, interestAmount:0, ownership:'' },
        { id: 'pls-4', supplierId: 's4', invoiceNumber: 'INV-AUDIT-01', invoiceDate: getDateString(-5), dueDate: getDateString(10), paymentCategory: 'Professional Services', amount: 120000, status: 'Pending Approval', itemNumber: 'PLS-04', ref:'PAY-SUP-004', valueDate: getDateString(-5), maturityDate: getDateString(10), tenor:'15', counterParty:'Auditor General Office', currency:'MVR', intRate:0, interestAmount:0, ownership:'' },
        { id: 'pls-5', supplierId: 's5', invoiceNumber: 'INV-LAPTOP-01', invoiceDate: getDateString(-2), dueDate: getDateString(13), paymentCategory: 'IT Supplies', amount: 35000, status: 'Draft', itemNumber: 'PLS-05', ref:'PAY-SUP-005', valueDate: getDateString(-2), maturityDate: getDateString(13), tenor:'15', counterParty:'Personal Computers', currency:'MVR', intRate:0, interestAmount:0, ownership:'' },
        { id: 'pls-6', supplierId: 's1', invoiceNumber: 'INV-STELCO-002-OVERDUE', invoiceDate: getDateString(-40), dueDate: getDateString(-25), paymentCategory: 'Utilities', amount: 14500, status: 'Approved', itemNumber: 'PLS-06', ref:'PAY-SUP-006', valueDate: getDateString(-40), maturityDate: getDateString(-25), tenor:'15', counterParty:'Stelco', currency:'MVR', intRate:0, interestAmount:0, ownership:'' },
    ],
    'pba-local-project': [
        { id: 'plp-fund-1', projectId: 'proj-1', transactionType: 'Funding', valueDate: '2024-01-10', amount: 1000000, currency: 'MVR', status: 'Paid', counterParty: 'Ministry of Finance', ref: 'TRN-PROJ-001', purpose: 'Initial funding injection', itemNumber:'1', maturityDate: '', tenor:'0',intRate:0,interestAmount:0,ownership:'' },
        { id: 'plp-pay-1', projectId: 'proj-1', transactionType: 'Payment', valueDate: '2024-02-15', amount: 50000, currency: 'MVR', status: 'Paid', counterParty: 'Consultant A', ref: 'TRN-PROJ-002', purpose: 'Consultancy fee for Phase 1', itemNumber:'2', maturityDate: '', tenor:'0',intRate:0,interestAmount:0,ownership:'' },
        { id: 'plp-fund-2', projectId: 'proj-2', transactionType: 'Funding', valueDate: '2024-03-01', amount: 50000, currency: 'USD', status: 'Paid', counterParty: 'World Bank', ref: 'TRN-PROJ-003', purpose: 'Grant funding', itemNumber:'3', maturityDate: '', tenor:'0',intRate:0,interestAmount:0,ownership:'' },
        { id: 'plp-pay-2', projectId: 'proj-2', transactionType: 'Payment', valueDate: '2024-04-20', amount: 12000, currency: 'USD', status: 'Pending Approval', counterParty: 'Equipment Supplier Inc.', ref: 'TRN-PROJ-004', purpose: 'Purchase of specialized equipment', itemNumber:'4', maturityDate: '', tenor:'0',intRate:0,interestAmount:0,ownership:'' },
        { id: 'plp-pay-3', projectId: 'proj-1', transactionType: 'Payment', valueDate: '2024-05-05', amount: 150000, currency: 'MVR', status: 'Approved', counterParty: 'Contractor B', ref: 'TRN-PROJ-005', purpose: 'Milestone 1 payment', itemNumber:'5', maturityDate: '', tenor:'0',intRate:0,interestAmount:0,ownership:'' },
    ],
    'pba-local-tbill': [
        { id: 'pbatb-1', itemNumber: 'PBA-TB-01', ref: 'TB-2024-08', valueDate: '2024-08-01', maturityDate: '2025-07-31', tenor: '365', counterParty: 'BML', currency: 'MVR', amount: 10000000, intRate: 3.5, interestAmount: 350000, proceedsAmount: 9650000, status: 'Active', ownership: 'PBA', accountName: 'BML MVR' },
        { id: 'pbatb-2', itemNumber: 'PBA-TB-02', ref: 'TB-2024-08', valueDate: '2024-08-01', maturityDate: '2025-07-31', tenor: '365', counterParty: 'MIB', currency: 'MVR', amount: 5000000, intRate: 3.5, interestAmount: 175000, proceedsAmount: 4825000, status: 'Active', ownership: 'PBA', accountName: 'BML MVR' },
        { id: 'pbatb-3', itemNumber: 'PBA-TB-03', ref: 'TB-2024-09', valueDate: '2024-09-15', maturityDate: '2025-03-14', tenor: '180', counterParty: 'Pension Fund', currency: 'MVR', amount: 20000000, intRate: 3.2, interestAmount: 315616.44, proceedsAmount: 19684383.56, status: 'Active', ownership: 'PBA', accountName: 'BML MVR' },
        { id: 'pbatb-4', itemNumber: 'PBA-TB-04', ref: 'TB-2024-05', valueDate: '2024-05-10', maturityDate: getDateString(-5), tenor: '90', counterParty: 'Commercial Bank', currency: 'MVR', amount: 8000000, intRate: 3.1, interestAmount: 61315.07, proceedsAmount: 7938684.93, status: 'Matured', ownership: 'PBA', accountName: 'BML MVR' },
    ],
    'pba-bank-account': [
        { id: 'pba-fund-1', itemNumber: '1', ref: 'MOF-TR-001', valueDate: '2024-01-01', amount: 100000000, currency: 'MVR', status: 'Paid', counterParty: 'Ministry of Finance', purpose: 'Annual Budget Allocation', maturityDate: '', tenor: '0', intRate: 0, interestAmount: 0, ownership: 'PBA' },
        { id: 'pba-fund-2', itemNumber: '2', ref: 'MOF-TR-002', valueDate: '2024-06-01', amount: 50000000, currency: 'MVR', status: 'Paid', counterParty: 'Ministry of Finance', purpose: 'Mid-year Supplementary Budget', maturityDate: '', tenor: '0', intRate: 0, interestAmount: 0, ownership: 'PBA' }
    ]
};

const initialThemes: AccountingTheme[] = [
  // Foreign Investments
  { id: 'fd', name: 'Fixed Deposit', entries: mockData['fd'] || [] },
  { id: 'fis', name: 'Fixed Income Securities', entries: mockData['fis'] || [] },
  { id: 'fx-trade', name: 'FX Trade', entries: mockData['fx-trade'] || [] },
  { id: 'swap', name: 'SWAP', entries: mockData['swap'] || [] },
  { id: 'sdr', name: 'SDR', entries: mockData['sdr'] || [] },

  // Local Investments
  { id: 'local-fd', name: 'Local FD', entries: mockData['local-fd'] || [], statuses: ['Active', 'Matured', 'Rollover'] },
  { id: 'omo', name: 'Open Market Operation', entries: mockData['omo'] || [], statuses: ['Applied', 'Allotted', 'Matured', 'Withdrawn'] },
  { id: 'tbill', name: 'T-Bill', entries: mockData['tbill'] || [] },
  { id: 'term-deposit', name: 'Term Deposit', entries: mockData['term-deposit'] || [], statuses: ['Placed', 'Matured', 'Withdrawn'] },
  { id: 'wakalah-deposit', name: 'Wakalah Deposit', entries: mockData['wakalah-deposit'] || [], statuses: ['Placed', 'Matured', 'Withdrawn'] },
  { id: 'gia', name: 'General Investment Account', entries: mockData['gia'] || [] },
  
  // MMA Apps
  { id: 'prepaid', name: 'Prepaid Expense', entries: mockData['prepaid'] || [] },
  { id: 'requisition', name: 'Requisition', entries: mockData['requisition'] || [] },
  { id: 'budget', name: 'Budget', entries: mockData['budget'] || [] },
  { id: 'grant', name: 'Grant', entries: mockData['grant'] || [] },
  { id: 'income', name: 'Income', entries: mockData['income'] || [] },
  { id: 'deposit-insurance', name: 'Deposit Insurance', entries: mockData['deposit-insurance'] || [] },
  { id: 'cir-income', name: 'CIR Income', entries: mockData['cir-income'] || [] },
  { id: 'invoice', name: 'Invoice Management', entries: [] }, // Specialized
  { id: 'money-changer', name: 'Money Changer', entries: [] }, // Specialized
  { id: 'bank-sales', name: 'FX-GO', entries: mockData['bank-sales'] || [] },
  { id: 'travel', name: 'Travel', entries: mockData['travel'] || [] },

  // PBA
  { id: 'pba-bank-account', name: 'PBA Bank Account', entries: mockData['pba-bank-account'] || [] },
  { id: 'local-payments', name: 'MOF Local Payments', entries: [] },
  { id: 'foreign-payments', name: 'MOF Foreign Payments', entries: [] },
  { id: 'cash-payments', name: 'MOF Cash Payments', entries: [] },

  // Sub-themes for MOF Local Payments
  { id: 'pba-local-mma', name: 'PBA Payments to MMA', entries: mockData['pba-local-mma'] || [] },
  { id: 'pba-local-supplier', name: 'PBA Payments to Suppliers', entries: mockData['pba-local-supplier'] || [] },
  { id: 'pba-local-project', name: 'Project Account Payments', entries: mockData['pba-local-project'] || [] },
  { id: 'pba-local-tbill', name: 'PBA TBILL', entries: mockData['pba-local-tbill'] || [], statuses: ['Active', 'Matured', 'Settled'] },
  { id: 'pba-local-salary', name: 'PBA Salary Payments', entries: mockData['pba-local-salary'] || [], statuses: ['Draft', 'Pending Approval', 'Approved', 'Paid'] },

  // Sub-themes for MOF Foreign Payments
  { id: 'pba-foreign-loan', name: 'PBA Loan Payments', entries: mockData['pba-foreign-loan'] || [] },
  { id: 'pba-foreign-student', name: 'PBA Student Payments', entries: mockData['pba-foreign-student'] || [] },
  { id: 'pba-foreign-supplier', name: 'PBA Supplier Payments', entries: mockData['pba-foreign-supplier'] || [] },

  // Sub-themes for MOF Cash Payments
  { id: 'pba-cash-travel', name: 'PBA Travel & per-diem', entries: mockData['pba-cash-travel'] || [] },
  { id: 'pba-cash-petty', name: 'PBA Petty Cash', entries: mockData['pba-cash-petty'] || [] },
  { id: 'pba-cash-other', name: 'PBA Other Cash', entries: mockData['pba-cash-other'] || [] },

  // Reconciliations
  { id: 'nostro-recon', name: 'Nostro Account Reconciliation', entries: [] }, // Specialized
  { id: 'local-banks-recon', name: 'Local Banks Reconciliation', entries: [] }, // Specialized
];

const initialCounterparties: Counterparty[] = [
    { id: 'cp1', name: 'Citi Bank', category: 'Bank' },
    { id: 'cp2', name: 'HSBC', category: 'Bank' },
    { id: 'cp3', name: 'JP Morgan', category: 'Bank' },
    { id: 'cp4', name: 'Goldman Sachs', category: 'Financial Institution' },
    { id: 'cp5', name: 'IMF', category: 'Government' },
    { id: 'cp6', name: 'Bank of Maldives', category: 'Bank' },
    { id: 'cp7', name: 'MIB', category: 'Bank' },
    { id: 'cp8', name: 'Govt. Treasury', category: 'Government' },
    { id: 'cp9', name: 'MMA', category: 'Government' },
    { id: 'cp10', name: 'Commercial Bank', category: 'Bank'},
    { id: 'cp11', name: 'Islamic Bank', category: 'Bank' },
    { id: 'cp12', name: 'Amana Bank', category: 'Bank' },
    { id: 'cp13', name: 'State Bank', category: 'Bank' },
    { id: 'cp14', name: 'Pension Fund', category: 'Financial Institution' }
];

const initialSuppliers: Supplier[] = [
    { id: 's1', name: 'Stelco', contactPerson: 'Ahmed', email: 'billing@stelco.com.mv', phone: '3331111', bankName: 'BML', accountNumber: '7701-123456-001', accountName: 'State Electric Company', category: 'Utilities' },
    { id: 's2', name: 'Ooredoo', contactPerson: 'Fathima', email: 'corporate@ooredoo.mv', phone: '9990000', bankName: 'BML', accountNumber: '7701-123456-002', accountName: 'Ooredoo Maldives Plc', category: 'Utilities' },
    { id: 's3', name: 'HDC', contactPerson: 'Hassan', email: 'info@hdc.com.mv', phone: '3355335', bankName: 'BML', accountNumber: '7701-123456-003', accountName: 'Housing Development Corporation', category: 'Rent' },
    { id: 's4', name: 'Auditor General Office', contactPerson: 'Ali', email: 'info@audit.gov.mv', phone: '3323939', bankName: 'BML', accountNumber: '7701-123456-004', accountName: 'Auditor General Office', category: 'Professional Services' },
    { id: 's5', name: 'Personal Computers', contactPerson: 'Zidhan', email: 'sales@personalcomputers.mv', phone: '3333456', bankName: 'MIB', accountNumber: '9901-123456-001', accountName: 'Personal Computers', category: 'IT Supplies' },
];

const initialProjects: Project[] = [
    { id: 'proj-1', projectCode: 'GOV-INF-01', projectName: 'National Digitalization Initiative', projectManager: 'Aishath Riyaz', startDate: '2024-01-01', endDate: '2025-12-31', status: 'Active', budget: { MVR: 5000000, USD: 100000 } },
    { id: 'proj-2', projectCode: 'WB-EDU-05', projectName: 'Education Sector Enhancement Program', projectManager: 'Ibrahim Waheed', startDate: '2023-06-01', endDate: '2026-05-31', status: 'Active', budget: { USD: 2500000 } },
    { id: 'proj-3', projectCode: 'ADB-HLT-02', projectName: 'Healthcare Infrastructure Upgrade', projectManager: 'Dr. Mariyam Shakeela', startDate: '2022-09-01', endDate: '2024-08-31', status: 'Completed', budget: { MVR: 10000000 } },
];

const initialEmployees: Employee[] = [
    { id: 'emp-1', employeeId: 'E001', name: 'Ahmed Abdulla', designation: 'Manager', bankName: 'BML', accountNumber: '7701-111111-001', basicSalary: 35000, allowances: [{name: 'Living Allowance', amount: 5000}, {name: 'Phone Allowance', amount: 1000}], deductions: [{name: 'Pension', amount: 2800}]},
    { id: 'emp-2', employeeId: 'E002', name: 'Fathimath Ali', designation: 'Senior Officer', bankName: 'MIB', accountNumber: '9901-222222-001', basicSalary: 28000, allowances: [{name: 'Living Allowance', amount: 5000}], deductions: [{name: 'Pension', amount: 2240}]},
    { id: 'emp-3', employeeId: 'E003', name: 'Ibrahim Mohamed', designation: 'Officer', bankName: 'BML', accountNumber: '7701-333333-001', basicSalary: 22000, allowances: [{name: 'Living Allowance', amount: 4000}], deductions: [{name: 'Pension', amount: 1760}]},
    { id: 'emp-4', employeeId: 'E004', name: 'Aishath Zahir', designation: 'Assistant Officer', bankName: 'BML', accountNumber: '7701-444444-001', basicSalary: 18000, allowances: [{name: 'Living Allowance', amount: 4000}], deductions: [{name: 'Pension', amount: 1440}]},
];


const initialChartOfAccounts: LedgerAccount[] = [
    // Assets
    { id: '110301', accountName: 'Fed Reserve NY', accountType: 'Asset', subType: 'Nostro' },
    { id: '110311', accountName: 'Bank of England', accountType: 'Asset', subType: 'Nostro' },
    { id: '110310', accountName: 'Deutsche Bundesbank', accountType: 'Asset', subType: 'Nostro' },
    { id: '110309', accountName: 'Reserve Bank of Australia', accountType: 'Asset', subType: 'Nostro' },
    { id: '110316', accountName: 'Bank of Japan', accountType: 'Asset', subType: 'Nostro' },
    { id: '110312', accountName: 'UOVB-Singapore', accountType: 'Asset', subType: 'Nostro' },
    { id: '110313', accountName: 'UOVB-Singapore', accountType: 'Asset', subType: 'Nostro' },
    { id: '110319', accountName: 'UOVB-Singapore', accountType: 'Asset', subType: 'Nostro' },
    { id: '110320', accountName: 'CLEARSTREAM - USD - XXX1', accountType: 'Asset', subType: 'Nostro' },
    { id: '111304', accountName: 'CLEARSTREAM QNB - XXX2', accountType: 'Asset', subType: 'Nostro' },
    { id: '111301', accountName: 'CLEARSTREAM CAIM - XXX3', accountType: 'Asset', subType: 'Nostro' },
    { id: '110000', accountName: 'IMF', accountType: 'Asset', subType: 'Nostro' },
    { id: '10000', accountName: 'BML USD', accountType: 'Asset', subType: 'Nostro' },
    { id: '20000', accountName: 'BML MVR', accountType: 'Asset', subType: 'Nostro' },
    { id: '30000', accountName: 'MIB USD', accountType: 'Asset', subType: 'Nostro' },
    { id: '40000', accountName: 'MIB MVR', accountType: 'Asset', subType: 'Nostro' },

    { id: '120101', accountName: 'Investment - Foreign FD', accountType: 'Asset', subType: 'Investment' },
    { id: '120102', accountName: 'Investment - Local FD', accountType: 'Asset', subType: 'Investment' },
    { id: '120103', accountName: 'Investment - FIS', accountType: 'Asset', subType: 'Investment' },
    { id: '120104', accountName: 'Investment - T-Bill', accountType: 'Asset', subType: 'Investment' },
    { id: '120105', accountName: 'Investment - OMO', accountType: 'Asset', subType: 'Investment' },
    { id: '120106', accountName: 'Investment - Term Deposit', accountType: 'Asset', subType: 'Investment' },
    { id: '120107', accountName: 'Investment - Wakalah Deposit', accountType: 'Asset', subType: 'Investment' },
    { id: '120108', accountName: 'Investment - GIA', accountType: 'Asset', subType: 'Investment' },
    { id: '120201', accountName: 'Investment - SWAP', accountType: 'Asset', subType: 'Investment' },
    { id: '120202', accountName: 'Investment - SDR', accountType: 'Asset', subType: 'Investment' },

    { id: '130101', accountName: 'Accrued Interest Receivable', accountType: 'Asset' },
    { id: '130201', accountName: 'FX Trade Receivable', accountType: 'Asset' },

    // Liabilities
    { id: '210101', accountName: 'MMA Payable', accountType: 'Liability', subType: 'Payable' },
    { id: '210102', accountName: 'Supplier Payable', accountType: 'Liability', subType: 'Payable' },
    { id: '210104', accountName: 'Salaries Payable', accountType: 'Liability', subType: 'Payable' },
    { id: '220101', accountName: 'PBA T-Bills Payable', accountType: 'Liability', subType: 'Payable' },
    { id: '220102', accountName: 'Discount on T-Bills Payable', accountType: 'Liability', subType: 'Payable' }, // Contra-liability


    // Project Specific Accounts
    { id: '120301', accountName: 'Project Fund Control', accountType: 'Asset', subType: 'Project' },
    { id: '210103', accountName: 'Project Payables', accountType: 'Liability', subType: 'Payable' },
    

    // Revenue
    { id: '410101', accountName: 'Interest Income - Investments', accountType: 'Revenue', subType: 'Income' },
    { id: '410201', accountName: 'Realized Gain/Loss - FX', accountType: 'Revenue', subType: 'Income' },

    // Expense
    { id: '510101', accountName: 'Project Expense', accountType: 'Expense', subType: 'Project' },
    { id: '520101', accountName: 'Interest Expense - T-Bills', accountType: 'Expense' },
    { id: '530101', accountName: 'Salary Expense', accountType: 'Expense' },
    { id: '530102', accountName: 'Allowances Expense', accountType: 'Expense' },
];

const createJournalEntries = (entry: AccountingEntry, themeId: string): JournalEntry[] => {
  const transactionId = `trans-${entry.id}`;
  const date = entry.valueDate;
  const description = `${themeId}: ${entry.ref} with ${entry.counterParty}`;
  let entries: JournalEntry[] = [];

  const getInvestmentAccount = () => {
    switch (themeId) {
        case 'fd': return '120101';
        case 'local-fd': return '120102';
        case 'fis': return '120103';
        case 'tbill': return '120104';
        case 'omo': return '120105';
        case 'term-deposit': return '120106';
        case 'wakalah-deposit': return '120107';
        case 'gia': return '120108';
        case 'swap': return '120201';
        case 'sdr': return '120202';
        default: return '';
    }
  }
  
  const getNostroAccount = () => {
      const account = initialChartOfAccounts.find(acc => acc.accountName === entry.accountName);
      return account ? account.id : '';
  }

  const getPayableAccount = () => {
    switch (themeId) {
        case 'pba-local-mma': return '210101'; // MMA Payable
        case 'pba-local-supplier': return '210102'; // Supplier Payable
        default: return '';
    }
  }

  if (['fd', 'local-fd', 'fis', 'tbill', 'omo', 'term-deposit', 'wakalah-deposit', 'gia', 'swap', 'sdr'].includes(themeId)) {
    // Investment placement
    entries.push(
      { id: `je-${entry.id}-1`, transactionId, date, accountId: getInvestmentAccount(), debit: entry.amount, credit: 0, description, sourceEntryId: entry.id, sourceThemeId: themeId },
      { id: `je-${entry.id}-2`, transactionId, date, accountId: getNostroAccount(), debit: 0, credit: entry.amount, description, sourceEntryId: entry.id, sourceThemeId: themeId }
    );
  } else if (['pba-local-mma', 'pba-local-supplier'].includes(themeId)) {
     if (entry.status === 'Approved' || entry.status === 'Batched & Sent to MMA') { // Or when approved
        entries.push(
            // This would normally be an expense account, simplified to debiting the payable for now
            { id: `je-${entry.id}-1`, transactionId, date, accountId: getPayableAccount(), debit: entry.amount, credit: 0, description, sourceEntryId: entry.id, sourceThemeId: themeId },
            { id: `je-${entry.id}-2`, transactionId, date, accountId: getNostroAccount(), debit: 0, credit: entry.amount, description, sourceEntryId: entry.id, sourceThemeId: themeId }
        );
    }
  } else if (themeId === 'pba-local-project') {
    if (entry.status === 'Paid') {
        if (entry.transactionType === 'Funding') {
             entries.push(
                { id: `je-${entry.id}-1`, transactionId, date, accountId: '120301', debit: entry.amount, credit: 0, description: `Funding for ${projectMap.get(entry.projectId || '')?.projectName}`, sourceEntryId: entry.id, sourceThemeId: themeId },
                { id: `je-${entry.id}-2`, transactionId, date, accountId: getNostroAccount(), debit: 0, credit: entry.amount, description, sourceEntryId: entry.id, sourceThemeId: themeId }
            );
        } else if (entry.transactionType === 'Payment') {
            entries.push(
                { id: `je-${entry.id}-1`, transactionId, date, accountId: '510101', debit: entry.amount, credit: 0, description: `Payment for ${projectMap.get(entry.projectId || '')?.projectName}`, sourceEntryId: entry.id, sourceThemeId: themeId },
                { id: `je-${entry.id}-2`, transactionId, date, accountId: '120301', debit: 0, credit: entry.amount, description, sourceEntryId: entry.id, sourceThemeId: themeId }
            );
        }
    }
  } else if (themeId === 'pba-local-tbill') {
        // Journal for issuance of T-Bill at a discount
        if (entry.proceedsAmount) {
            entries.push(
                // Debit Cash for the proceeds received
                { id: `je-${entry.id}-1`, transactionId, date, accountId: getNostroAccount(), debit: entry.proceedsAmount, credit: 0, description, sourceEntryId: entry.id, sourceThemeId: themeId },
                // Debit Discount on T-Bills Payable (the interest component)
                { id: `je-${entry.id}-2`, transactionId, date, accountId: '220102', debit: entry.interestAmount, credit: 0, description, sourceEntryId: entry.id, sourceThemeId: themeId },
                // Credit T-Bills Payable for the full face value
                { id: `je-${entry.id}-3`, transactionId, date, accountId: '220101', debit: 0, credit: entry.amount, description, sourceEntryId: entry.id, sourceThemeId: themeId }
            );
        }
    } else if (themeId === 'pba-local-salary') {
        if (entry.status === 'Paid' && entry.payrollDetails) {
             const { basicSalary, allowances, grossSalary, totalDeductions, netSalary } = entry.payrollDetails;
             const totalAllowances = allowances.reduce((sum, a) => sum + a.amount, 0);
             const desc = `Salary for ${entry.counterParty} - ${entry.payrollMonth}`;
             entries.push(
                { id: `je-${entry.id}-1`, transactionId, date, accountId: '530101', debit: basicSalary, credit: 0, description: desc, sourceEntryId: entry.id, sourceThemeId: themeId },
                { id: `je-${entry.id}-2`, transactionId, date, accountId: '530102', debit: totalAllowances, credit: 0, description: desc, sourceEntryId: entry.id, sourceThemeId: themeId },
                { id: `je-${entry.id}-3`, transactionId, date, accountId: '210104', debit: 0, credit: netSalary, description: desc, sourceEntryId: entry.id, sourceThemeId: themeId },
                // Assuming deductions are also payables, simplified here to credit the main payable account.
                // A real system would have separate payable accounts for pension, tax, etc.
                { id: `je-${entry.id}-4`, transactionId, date, accountId: '210104', debit: 0, credit: totalDeductions, description: `Deductions for ${desc}`, sourceEntryId: entry.id, sourceThemeId: themeId }
             );
        }
    }


  return entries;
};


interface AppState {
  themes: AccountingTheme[];
  counterparties: Counterparty[];
  suppliers: Supplier[];
  projects: Project[];
  employees: Employee[];
  chartOfAccounts: LedgerAccount[];
  generalLedger: JournalEntry[];
  
  // Actions
  addEntryToTheme: (themeId: string, entry: AccountingEntry) => void;
  updateEntryInTheme: (themeId: string, entry: AccountingEntry) => void;
  deleteEntryFromTheme: (themeId: string, entryId: string) => void;
  setEntriesForTheme: (themeId: string, entries: AccountingEntry[]) => void;
  
  addCounterparty: (data: Omit<Counterparty, 'id'>) => void;
  updateCounterparty: (cp: Counterparty) => void;
  deleteCounterparty: (id: string) => void;
  
  addSupplier: (data: Omit<Supplier, 'id'>) => void;
  updateSupplier: (supplier: Supplier) => void;
  deleteSupplier: (id: string) => void;

  addProject: (data: Omit<Project, 'id'>) => void;
  updateProject: (project: Project) => void;
  deleteProject: (id: string) => void;
  
  addEmployee: (data: Omit<Employee, 'id'>) => void;
  updateEmployee: (employee: Employee) => void;
  deleteEmployee: (id: string) => void;

  addAccount: (acc: LedgerAccount) => void;
  updateAccount: (acc: LedgerAccount) => void;
  deleteAccount: (id: string) => void;

  closeFxTrade: (id: string, exitPrice: number, exitDate: string) => void;
  processMaturities: () => void;
}

const projectMap = new Map(initialProjects.map(p => [p.id, p]));

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      themes: initialThemes,
      counterparties: initialCounterparties,
      suppliers: initialSuppliers,
      projects: initialProjects,
      employees: initialEmployees,
      chartOfAccounts: initialChartOfAccounts,
      generalLedger: [],

      addEntryToTheme: (themeId, newEntry) => set(state => {
        const newThemes = state.themes.map(theme =>
          theme.id === themeId ? { ...theme, entries: [...theme.entries, newEntry] } : theme
        );
        const newJournalEntries = createJournalEntries(newEntry, themeId);
        return { themes: newThemes, generalLedger: [...state.generalLedger, ...newJournalEntries] };
      }),

      updateEntryInTheme: (themeId, updatedEntry) => set(state => {
        const newThemes = state.themes.map(theme =>
          theme.id === themeId
            ? { ...theme, entries: theme.entries.map(e => e.id === updatedEntry.id ? updatedEntry : e) }
            : theme
        );
        // Remove old journal entries for this entry
        const filteredLedger = state.generalLedger.filter(je => je.sourceEntryId !== updatedEntry.id);
        const newJournalEntries = createJournalEntries(updatedEntry, themeId);
        return { themes: newThemes, generalLedger: [...filteredLedger, ...newJournalEntries] };
      }),

      deleteEntryFromTheme: (themeId, entryId) => set(state => {
        const newThemes = state.themes.map(theme =>
          theme.id === themeId ? { ...theme, entries: theme.entries.filter(e => e.id !== entryId) } : theme
        );
        const newLedger = state.generalLedger.filter(je => je.sourceEntryId !== entryId);
        return { themes: newThemes, generalLedger: newLedger };
      }),
      
      setEntriesForTheme: (themeId, entries) => set(state => ({
        themes: state.themes.map(theme =>
          theme.id === themeId ? { ...theme, entries: entries } : theme
        )
      })),

      addCounterparty: (data) => set(state => ({
        counterparties: [...state.counterparties, { ...data, id: `cp-${Date.now()}` }]
      })),

      updateCounterparty: (cp) => set(state => ({
        counterparties: state.counterparties.map(c => c.id === cp.id ? cp : c)
      })),
      
      deleteCounterparty: (id) => set(state => ({
        counterparties: state.counterparties.filter(c => c.id !== id)
      })),

      addSupplier: (data) => set(state => ({
        suppliers: [...state.suppliers, { ...data, id: `s-${Date.now()}` }]
      })),
      updateSupplier: (supplier) => set(state => ({
        suppliers: state.suppliers.map(s => s.id === supplier.id ? supplier : s)
      })),
      deleteSupplier: (id) => set(state => ({
        suppliers: state.suppliers.filter(s => s.id !== id)
      })),
      
      addProject: (data) => set(state => ({
        projects: [...state.projects, { ...data, id: `proj-${Date.now()}` }]
      })),
      updateProject: (project) => set(state => ({
        projects: state.projects.map(p => p.id === project.id ? project : p)
      })),
      deleteProject: (id) => set(state => ({
        projects: state.projects.filter(p => p.id !== id)
      })),
      
      addEmployee: (data) => set(state => ({
        employees: [...state.employees, { ...data, id: `emp-${Date.now()}` }]
      })),
      updateEmployee: (employee) => set(state => ({
        employees: state.employees.map(e => e.id === employee.id ? employee : e)
      })),
      deleteEmployee: (id) => set(state => ({
        employees: state.employees.filter(e => e.id !== id)
      })),

      addAccount: (acc) => set(state => ({
        chartOfAccounts: [...state.chartOfAccounts, acc]
      })),

      updateAccount: (acc) => set(state => ({
        chartOfAccounts: state.chartOfAccounts.map(a => a.id === acc.id ? acc : a)
      })),

      deleteAccount: (id) => set(state => ({
        chartOfAccounts: state.chartOfAccounts.filter(a => a.id !== id)
      })),
      
      closeFxTrade: (id, exitPrice, exitDate) => set(state => {
        let realizedPnl = 0;
        const newThemes = state.themes.map(theme => {
          if (theme.id === 'fx-trade') {
            return {
              ...theme,
              entries: theme.entries.map(e => {
                if (e.id === id) {
                  const pnl = e.tradeType === 'BUY'
                    ? (exitPrice - (e.entryPrice || 0)) * (e.tradeSize || 0)
                    : ((e.entryPrice || 0) - exitPrice) * (e.tradeSize || 0);
                  realizedPnl = Math.round(pnl * 100) / 100;
                  return { ...e, status: 'CLOSED', exitPrice, maturityDate: exitDate, realizedPnl };
                }
                return e;
              })
            };
          }
          return theme;
        });

        // Journal Entry for P&L
        const trade = state.themes.find(t=>t.id==='fx-trade')?.entries.find(e=>e.id===id);
        const journalEntries: JournalEntry[] = [];
        if(trade) {
          const transactionId = `trans-close-${id}`;
          const description = `Closing P&L for trade ${trade.ref}`;
          if (realizedPnl > 0) { // Profit
              journalEntries.push({ id: `je-${id}-close-1`, transactionId, date: exitDate, accountId: trade.accountName === 'BML USD' ? '10000' : '20000', debit: realizedPnl, credit: 0, description, sourceEntryId: id, sourceThemeId: 'fx-trade' });
              journalEntries.push({ id: `je-${id}-close-2`, transactionId, date: exitDate, accountId: '410201', debit: 0, credit: realizedPnl, description, sourceEntryId: id, sourceThemeId: 'fx-trade' });
          } else if (realizedPnl < 0) { // Loss
              journalEntries.push({ id: `je-${id}-close-1`, transactionId, date: exitDate, accountId: '410201', debit: -realizedPnl, credit: 0, description, sourceEntryId: id, sourceThemeId: 'fx-trade' });
              journalEntries.push({ id: `je-${id}-close-2`, transactionId, date: exitDate, accountId: trade.accountName === 'BML USD' ? '10000' : '20000', debit: 0, credit: -realizedPnl, description, sourceEntryId: id, sourceThemeId: 'fx-trade' });
          }
        }
        
        return { themes: newThemes, generalLedger: [...state.generalLedger, ...journalEntries] };
      }),
      
      processMaturities: () => set(state => {
          const today = new Date();
          today.setHours(0, 0, 0, 0);

          let hasChanges = false;
          const newThemes = state.themes.map(theme => {
              if (theme.id === 'local-fd') {
                  const newEntries = theme.entries.map(entry => {
                      const maturityDate = new Date(entry.maturityDate);
                      maturityDate.setHours(0, 0, 0, 0);
                      
                      if (maturityDate < today && entry.status === 'Active') {
                          hasChanges = true;
                          return { ...entry, status: 'Matured' };
                      }
                      return entry;
                  });

                  if (hasChanges) {
                      return { ...theme, entries: newEntries };
                  }
              }
              return theme;
          });

          if (hasChanges) {
              return { themes: newThemes };
          }
          return state; // No changes
      })
    }),
    {
      name: 'accounting-app-storage',
    }
  )
);
