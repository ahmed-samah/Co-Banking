import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { AccountingEntry } from '../../types';
import { useAppStore } from '../../state/store';
import { PlusIconOutline as PlusIcon, XMarkIconSolid as XMarkIcon } from '../icons';

interface EntryFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (entry: AccountingEntry) => void;
  entry: AccountingEntry | null;
  themeId: string;
}

const EntryForm: React.FC<EntryFormProps> = ({ isOpen, onClose, onSave, entry, themeId }) => {
  const isGia = themeId === 'gia';
  const isLocalFd = themeId === 'local-fd';
  const isWakalahDeposit = themeId === 'wakalah-deposit';
  const isTermDeposit = themeId === 'term-deposit';
  const isOmo = themeId === 'omo';
  const isPrepaid = themeId === 'prepaid';
  const isPbaTbill = themeId === 'pba-local-tbill';

  const { chartOfAccounts, counterparties, addCounterparty, themes } = useAppStore();
  const theme = useMemo(() => themes.find(t => t.id === themeId), [themes, themeId]);
  const entries = useMemo(() => theme?.entries || [], [theme]);
  
  const fundingAccounts = useMemo(() => chartOfAccounts.filter(acc => acc.subType === 'Nostro'), [chartOfAccounts]);
  const uniqueCounterparties = useMemo(() => counterparties.map(c => c.name), [counterparties]);

  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [newCounterpartyName, setNewCounterpartyName] = useState('');
  const lastUserInteraction = useRef<'dates' | 'tenor' | null>(null);

  const getInitialFormData = useCallback(() => {
    const getPrefix = (id: string): string => {
        switch(id) {
            case 'fd': return 'FD-';
            case 'local-fd': return 'LFD-';
            case 'omo': return 'Omo-';
            case 'tbill': return 'Tbill-';
            case 'pba-local-tbill': return 'PBA-TB-';
            case 'term-deposit': return 'TD-';
            case 'wakalah-deposit': return 'Wakalah-';
            case 'gia': return 'GIA-';
            case 'prepaid': return 'Pre-';
            case 'invoice': return 'Inv-';
            case 'requisition': return 'Req-';
            case 'budget': return 'Bud-';
            case 'fis': return 'FIS-';
            case 'fx-trade': return 'FX-';
            case 'swap': return 'SWAP-';
            case 'sdr': return 'SDR-';
            case 'grant': return 'Grant-';
            case 'income': return 'Inc-';
            case 'deposit-insurance': return 'DI-';
            case 'cir-income': return 'CIRI-';
            case 'money-changer': return 'MC-';
            case 'bank-sales': return 'BS-';
            case 'travel': return 'Trvl-';
            case 'nostro-recon': return 'Nostro-';
            case 'local-banks-recon': return 'LBR-';
            default: return '';
        }
    };
    const prefix = getPrefix(themeId);

    const maxItemNumber = entries.reduce((max, current) => {
      const numPart = current.itemNumber.includes('-') 
        ? (current.itemNumber.split('-').pop() || '0') 
        : current.itemNumber;
      const currentNum = parseInt(numPart, 10);
      return !isNaN(currentNum) && currentNum > max ? currentNum : max;
    }, 0);
    
    const nextSequentialNumber = maxItemNumber + 1;
    const paddedNumber = nextSequentialNumber.toString().padStart(2, '0');
    const nextItemNumber = `${prefix}${paddedNumber}`;

    const commonData = {
        itemNumber: nextItemNumber,
        ref: '',
        valueDate: new Date().toISOString().split('T')[0],
        maturityDate: new Date().toISOString().split('T')[0],
        tenor: '0',
        counterParty: '',
        currency: 'MVR',
        amount: 0,
        intRate: 0,
        interestAmount: 0,
        ownership: '',
        accountName: '',
        dayCountBasis: 365 as 360 | 365,
    };
    if (isGia) {
        return {
            ...commonData,
            ref: '', // Account Number
            counterParty: '', // Customer
            amount: 0, // Deposit Amount
            interestAmount: 0, // Profit
        };
    }
    if (isPrepaid) {
      return {
        itemNumber: nextItemNumber,
        beneficiary: '',
        costCenter: '',
        amount: 0,
        intRate: 0,
        faceValue: 0,
        interestAmount: 0,
        tenor: '0',
        repayment: 0,
        valueDate: new Date().toISOString().split('T')[0],
        maturityDate: new Date().toISOString().split('T')[0],
      };
    }
    if (isOmo) {
      return {
        ...commonData,
        seriesNo: '',
        participantName: '',
        rrpNo: '',
        allotmentPlusInterest: 0,
        collateralSecurityName: '',
        status: '',
      };
    }
    if (isPbaTbill) {
      return {
        ...commonData,
        ref: 'TB-YYYY-NN',
        proceedsAmount: 0,
        ownership: 'PBA',
        currency: 'MVR',
        status: 'Active'
      };
    }
    if (isLocalFd) {
        return {
            ...commonData,
            status: '',
            newRef: ''
        };
    }
    if (isWakalahDeposit || isTermDeposit) {
        return {
            ...commonData,
            status: ''
        };
    }
    return {
        ...commonData,
        td: new Date().toISOString().split('T')[0],
    };
  }, [isGia, isLocalFd, isWakalahDeposit, isOmo, isPrepaid, isPbaTbill, isTermDeposit, entries, themeId]);

  const [formData, setFormData] = useState<Partial<AccountingEntry>>(getInitialFormData());

  useEffect(() => {
    if (entry) {
      setFormData(entry);
    } else {
      setFormData(getInitialFormData());
    }
    lastUserInteraction.current = null;
  }, [entry, isOpen, getInitialFormData]);
  
  // Calculate Tenor when dates change
  useEffect(() => {
    if (lastUserInteraction.current === 'tenor') return;

    if (formData.valueDate && formData.maturityDate) {
      const value = new Date(`${formData.valueDate}T00:00:00Z`);
      const maturity = new Date(`${formData.maturityDate}T00:00:00Z`);

      if (!isNaN(value.getTime()) && !isNaN(maturity.getTime()) && maturity >= value) {
        const diffTime = maturity.getTime() - value.getTime();
        const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
        if(String(diffDays) !== formData.tenor) {
            setFormData(prev => ({ ...prev, tenor: String(diffDays) }));
        }
      } else {
        if(formData.tenor !== '0') {
            setFormData(prev => ({ ...prev, tenor: '0' }));
        }
      }
    }
  }, [formData.valueDate, formData.maturityDate]);

  // Calculate Maturity Date when tenor or value date changes
  useEffect(() => {
    if (lastUserInteraction.current !== 'tenor') return;
    
    const tenorInDays = parseInt(String(formData.tenor || '0'), 10);
    if (formData.valueDate && !isNaN(tenorInDays) && tenorInDays >= 0) {
      const value = new Date(`${formData.valueDate}T00:00:00Z`);
      value.setUTCDate(value.getUTCDate() + tenorInDays);
      const newMaturityDate = value.toISOString().split('T')[0];

      if (newMaturityDate !== formData.maturityDate) {
        setFormData(prev => ({ ...prev, maturityDate: newMaturityDate }));
      }
    }
  }, [formData.tenor, formData.valueDate]);

  useEffect(() => {
    if (isGia || isPrepaid) return;

    const amount = formData.amount || 0;
    const rate = formData.intRate || 0;
    const tenorString = String(formData.tenor || '0');
    const dayCountBasis = formData.dayCountBasis || 365;
    
    const tenorInDays = parseFloat(tenorString);

    if (!isNaN(tenorInDays) && tenorInDays > 0 && amount > 0 && rate > 0) {
        const calculatedInterest = amount * (rate / 100) * (tenorInDays / dayCountBasis);
        const roundedInterest = Math.round(calculatedInterest * 100) / 100;
        
        if (formData.interestAmount !== roundedInterest) {
            setFormData(prev => ({ ...prev, interestAmount: roundedInterest }));
        }
    }
  }, [formData.amount, formData.intRate, formData.tenor, formData.dayCountBasis, isGia, isPrepaid]);
  
  useEffect(() => {
    if (isOmo) {
      const newTotal = (formData.amount || 0) + (formData.interestAmount || 0);
      if (formData.allotmentPlusInterest !== newTotal) {
        setFormData(prev => ({ ...prev, allotmentPlusInterest: newTotal }));
      }
    }
  }, [formData.amount, formData.interestAmount, isOmo]);

  useEffect(() => {
    if (isPbaTbill) {
        const proceeds = (formData.amount || 0) - (formData.interestAmount || 0);
        if (formData.proceedsAmount !== proceeds) {
            setFormData(prev => ({...prev, proceedsAmount: proceeds}));
        }
    }
  }, [isPbaTbill, formData.amount, formData.interestAmount]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (name === 'valueDate' || name === 'maturityDate') {
      lastUserInteraction.current = 'dates';
    } else if (name === 'tenor') {
      lastUserInteraction.current = 'tenor';
    }

    let parsedValue: string | number = value;
    if (type === 'number' || name === 'dayCountBasis') {
        parsedValue = parseFloat(value);
        if(isNaN(parsedValue)) {
            parsedValue = name === 'tenor' ? '' : 0;
        }
    }
    setFormData(prev => ({ ...prev, [name]: parsedValue }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...(formData as AccountingEntry), id: entry?.id || new Date().toISOString() });
  };

  const handleQuickAddCounterparty = () => {
    if (newCounterpartyName && !uniqueCounterparties.includes(newCounterpartyName)) {
      addCounterparty({ name: newCounterpartyName, category: 'Other' });
      setFormData(prev => ({ ...prev, counterParty: newCounterpartyName }));
      setIsQuickAddOpen(false);
      setNewCounterpartyName('');
    } else {
      alert('Counterparty name cannot be empty or already exist.');
    }
  };
  
  if (!isOpen) return null;

  const renderCounterpartyField = (label: string = 'Counter Party') => (
    <div>
        <label htmlFor="counterParty" className="block text-sm font-medium text-gray-700">{label}</label>
        <div className="mt-1 flex rounded-md shadow-sm">
            <input type="text" id="counterParty" name="counterParty" value={formData.counterParty || ''} onChange={handleChange} className="flex-1 block w-full border-gray-300 rounded-none rounded-l-md" list="counterparties-list" />
            <datalist id="counterparties-list">
                {uniqueCounterparties.map(cp => <option key={cp} value={cp} />)}
            </datalist>
            <button type="button" onClick={() => setIsQuickAddOpen(true)} className="inline-flex items-center px-3 rounded-r-md border border-l-0 border-gray-300 bg-gray-50 text-gray-500 hover:bg-gray-100">
                <PlusIcon className="h-5 w-5" />
            </button>
        </div>
    </div>
  );

  const renderStatusField = () => {
    const inputClasses = "mt-1 block w-full border-gray-300 rounded-md shadow-sm";
    return (
      <div>
        <label htmlFor="status" className="block text-sm font-medium text-gray-700">Status</label>
        {theme?.statuses && theme.statuses.length > 0 ? (
          <select id="status" name="status" value={formData.status || ''} onChange={handleChange} className={inputClasses}>
            <option value="">Select Status</option>
            {theme.statuses.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        ) : (
          <input type="text" id="status" name="status" value={formData.status || ''} onChange={handleChange} className={inputClasses} />
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
      
      {isQuickAddOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-[51] flex justify-center items-center" onClick={() => setIsQuickAddOpen(false)}>
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-sm" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-bold">Add New Counterparty</h3>
                  <button onClick={() => setIsQuickAddOpen(false)}><XMarkIcon className="h-5 w-5"/></button>
                </div>
                <div>
                    <label htmlFor="newCounterpartyName" className="block text-sm font-medium text-gray-700">Name</label>
                    <input type="text" id="newCounterpartyName" value={newCounterpartyName} onChange={(e) => setNewCounterpartyName(e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" autoFocus />
                </div>
                <div className="mt-4 flex justify-end">
                    <button type="button" onClick={handleQuickAddCounterparty} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Save</button>
                </div>
            </div>
        </div>
      )}

      <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-6xl max-h-[95vh] overflow-y-auto">
        <h2 className="text-2xl font-bold mb-6">{entry ? 'Edit' : 'Add'} Entry</h2>
        <form onSubmit={handleSubmit}>
          <div className={`grid grid-cols-1 ${isOmo || isPrepaid || isPbaTbill ? 'md:grid-cols-4' : 'md:grid-cols-3'} gap-6`}>
            {isGia ? (
              <>
                <div>
                  <label htmlFor="ref" className="block text-sm font-medium text-gray-700">Account Number</label>
                  <input type="text" id="ref" name="ref" value={formData.ref || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                  <label htmlFor="currency" className="block text-sm font-medium text-gray-700">Currency</label>
                  <input type="text" id="currency" name="currency" value={formData.currency || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                {renderCounterpartyField('Customer')}
                 <div>
                    <label htmlFor="accountName" className="block text-sm font-medium text-gray-700">Funding Account</label>
                    <select id="accountName" name="accountName" value={formData.accountName || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required>
                        <option value="">Select an account</option>
                        {fundingAccounts.map(acc => <option key={acc.id} value={acc.accountName}>{acc.accountName}</option>)}
                    </select>
                </div>
                <div>
                  <label htmlFor="tenor" className="block text-sm font-medium text-gray-700">Tenure</label>
                  <input type="number" id="tenor" name="tenor" value={formData.tenor || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                  <label htmlFor="amount" className="block text-sm font-medium text-gray-700">Deposit Amount</label>
                  <input type="number" id="amount" name="amount" value={formData.amount || 0} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                  <label htmlFor="interestAmount" className="block text-sm font-medium text-gray-700">Profit</label>
                  <input type="number" id="interestAmount" name="interestAmount" value={formData.interestAmount || 0} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                  <label htmlFor="valueDate" className="block text-sm font-medium text-gray-700">Value Date</label>
                  <input type="date" id="valueDate" name="valueDate" value={formData.valueDate || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                  <label htmlFor="maturityDate" className="block text-sm font-medium text-gray-700">Maturity Date</label>
                  <input type="date" id="maturityDate" name="maturityDate" value={formData.maturityDate || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                  <label htmlFor="totalAmount" className="block text-sm font-medium text-gray-700">Total Amount</label>
                  <input type="number" id="totalAmount" value={(formData.amount || 0) + (formData.interestAmount || 0)} readOnly className="mt-1 block w-full border-gray-300 rounded-md shadow-sm bg-gray-100" />
                </div>
              </>
            ) : isPbaTbill ? (
              <>
                 <div>
                  <label htmlFor="ref" className="block text-sm font-medium text-gray-700">Issuance ID</label>
                  <input type="text" id="ref" name="ref" value={formData.ref || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" placeholder="e.g. TB-2024-08" />
                </div>
                {renderCounterpartyField('Investor')}
                 <div>
                    <label htmlFor="accountName" className="block text-sm font-medium text-gray-700">Settlement Account</label>
                    <select id="accountName" name="accountName" value={formData.accountName || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required>
                        <option value="">Select an account</option>
                        {fundingAccounts.map(acc => <option key={acc.id} value={acc.accountName}>{acc.accountName}</option>)}
                    </select>
                </div>
                 {renderStatusField()}
                <div>
                  <label htmlFor="valueDate" className="block text-sm font-medium text-gray-700">Issue Date</label>
                  <input type="date" id="valueDate" name="valueDate" value={formData.valueDate || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                  <label htmlFor="maturityDate" className="block text-sm font-medium text-gray-700">Maturity Date</label>
                  <input type="date" id="maturityDate" name="maturityDate" value={formData.maturityDate || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                  <label htmlFor="tenor" className="block text-sm font-medium text-gray-700">Tenor (Days)</label>
                  <input type="number" id="tenor" name="tenor" value={formData.tenor || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                  <label htmlFor="amount" className="block text-sm font-medium text-gray-700">Face Value (MVR)</label>
                  <input type="number" id="amount" name="amount" value={formData.amount || 0} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                  <label htmlFor="intRate" className="block text-sm font-medium text-gray-700">Yield / Discount Rate (%)</label>
                  <input type="number" step="0.0001" id="intRate" name="intRate" value={formData.intRate || 0} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                  <label htmlFor="dayCountBasis" className="block text-sm font-medium text-gray-700">Day Count Basis</label>
                  <select id="dayCountBasis" name="dayCountBasis" value={formData.dayCountBasis || 365} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm">
                    <option value="365">ACT/365</option>
                    <option value="360">ACT/360</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="interestAmount" className="block text-sm font-medium text-gray-700">Discount Amount (MVR)</label>
                  <input type="number" id="interestAmount" name="interestAmount" value={formData.interestAmount || 0} readOnly className="mt-1 block w-full border-gray-300 rounded-md shadow-sm bg-gray-100" />
                </div>
                <div>
                  <label htmlFor="proceedsAmount" className="block text-sm font-medium text-gray-700">Proceeds (MVR)</label>
                  <input type="number" id="proceedsAmount" name="proceedsAmount" value={formData.proceedsAmount || 0} readOnly className="mt-1 block w-full border-gray-300 rounded-md shadow-sm bg-gray-100" />
                </div>
              </>
            ) : isPrepaid ? (
              <>
                <div>
                  <label htmlFor="beneficiary" className="block text-sm font-medium text-gray-700">Beneficiary</label>
                  <input type="text" id="beneficiary" name="beneficiary" value={formData.beneficiary || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                  <label htmlFor="costCenter" className="block text-sm font-medium text-gray-700">Cost Center</label>
                  <input type="text" id="costCenter" name="costCenter" value={formData.costCenter || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                 <div>
                  <label htmlFor="amount" className="block text-sm font-medium text-gray-700">Prepaid Amount</label>
                  <input type="number" id="amount" name="amount" value={formData.amount || 0} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                  <label htmlFor="intRate" className="block text-sm font-medium text-gray-700">Rate (Per month)</label>
                  <input type="number" id="intRate" name="intRate" value={formData.intRate || 0} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                  <label htmlFor="faceValue" className="block text-sm font-medium text-gray-700">Face Value</label>
                  <input type="number" id="faceValue" name="faceValue" value={formData.faceValue || 0} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                 <div>
                  <label htmlFor="interestAmount" className="block text-sm font-medium text-gray-700">Interest</label>
                  <input type="number" id="interestAmount" name="interestAmount" value={formData.interestAmount || 0} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                  <label htmlFor="tenor" className="block text-sm font-medium text-gray-700">Tenure</label>
                  <input type="number" id="tenor" name="tenor" value={formData.tenor || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                  <label htmlFor="repayment" className="block text-sm font-medium text-gray-700">Repayment</label>
                  <input type="number" id="repayment" name="repayment" value={formData.repayment || 0} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                  <label htmlFor="totalAmount" className="block text-sm font-medium text-gray-700">Total Amount</label>
                  <input type="number" id="totalAmount" value={(formData.amount || 0) + (formData.interestAmount || 0)} readOnly className="mt-1 block w-full border-gray-300 rounded-md shadow-sm bg-gray-100" />
                </div>
              </>
            ) : isOmo ? (
              <>
                <div>
                  <label htmlFor="itemNumber" className="block text-sm font-medium text-gray-700">TRN.</label>
                  <input type="text" id="itemNumber" name="itemNumber" value={formData.itemNumber || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                  <label htmlFor="seriesNo" className="block text-sm font-medium text-gray-700">Series No.</label>
                  <input type="text" id="seriesNo" name="seriesNo" value={formData.seriesNo || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                  <label htmlFor="participantName" className="block text-sm font-medium text-gray-700">Participant Name</label>
                   <input type="text" id="participantName" name="participantName" value={formData.participantName || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" list="counterparties-list" />
                   <datalist id="counterparties-list">
                    {uniqueCounterparties.map(cp => <option key={cp} value={cp} />)}
                  </datalist>
                </div>
                 <div>
                    <label htmlFor="accountName" className="block text-sm font-medium text-gray-700">Funding Account</label>
                    <select id="accountName" name="accountName" value={formData.accountName || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required>
                        <option value="">Select an account</option>
                        {fundingAccounts.map(acc => <option key={acc.id} value={acc.accountName}>{acc.accountName}</option>)}
                    </select>
                </div>
                <div>
                  <label htmlFor="rrpNo" className="block text-sm font-medium text-gray-700">RRP No.</label>
                  <input type="text" id="rrpNo" name="rrpNo" value={formData.rrpNo || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                  <label htmlFor="valueDate" className="block text-sm font-medium text-gray-700">Issue Date</label>
                  <input type="date" id="valueDate" name="valueDate" value={formData.valueDate || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                  <label htmlFor="maturityDate" className="block text-sm font-medium text-gray-700">Maturity Date</label>
                  <input type="date" id="maturityDate" name="maturityDate" value={formData.maturityDate || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                  <label htmlFor="tenor" className="block text-sm font-medium text-gray-700">No.of.Days</label>
                  <input type="number" id="tenor" name="tenor" value={formData.tenor || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                  <label htmlFor="amount" className="block text-sm font-medium text-gray-700">Alloted Amount (MVR)</label>
                  <input type="number" id="amount" name="amount" value={formData.amount || 0} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                  <label htmlFor="intRate" className="block text-sm font-medium text-gray-700">Interest Rate (%)</label>
                  <input type="number" step="0.01" id="intRate" name="intRate" value={formData.intRate || 0} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                  <label htmlFor="dayCountBasis" className="block text-sm font-medium text-gray-700">Day Count Basis</label>
                  <select id="dayCountBasis" name="dayCountBasis" value={formData.dayCountBasis || 365} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm">
                    <option value="365">ACT/365</option>
                    <option value="360">ACT/360</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="interestAmount" className="block text-sm font-medium text-gray-700">Interest Amount (MVR)</label>
                  <input type="number" id="interestAmount" name="interestAmount" value={formData.interestAmount || 0} readOnly className="mt-1 block w-full border-gray-300 rounded-md shadow-sm bg-gray-100" />
                </div>
                <div>
                  <label htmlFor="allotmentPlusInterest" className="block text-sm font-medium text-gray-700">Allotement + Interest</label>
                  <input type="number" id="allotmentPlusInterest" name="allotmentPlusInterest" value={formData.allotmentPlusInterest || 0} readOnly className="mt-1 block w-full border-gray-300 rounded-md shadow-sm bg-gray-100" />
                </div>
                <div>
                  <label htmlFor="collateralSecurityName" className="block text-sm font-medium text-gray-700">Collateral Security Name</label>
                  <input type="text" id="collateralSecurityName" name="collateralSecurityName" value={formData.collateralSecurityName || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                 {renderStatusField()}
              </>
            ) : (
              <>
                <div>
                  <label htmlFor="itemNumber" className="block text-sm font-medium text-gray-700">No.</label>
                  <input type="text" id="itemNumber" name="itemNumber" value={formData.itemNumber || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                  <label htmlFor="ref" className="block text-sm font-medium text-gray-700">Ref</label>
                  <input type="text" id="ref" name="ref" value={formData.ref || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                
                {isLocalFd || isWakalahDeposit || isTermDeposit ? (
                  renderStatusField()
                ) : (
                  <div>
                    <label htmlFor="td" className="block text-sm font-medium text-gray-700">Trade Date</label>
                    <input type="date" id="td" name="td" value={formData.td || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                  </div>
                )}

                <div>
                  <label htmlFor="valueDate" className="block text-sm font-medium text-gray-700">Value Date</label>
                  <input type="date" id="valueDate" name="valueDate" value={formData.valueDate || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                  <label htmlFor="maturityDate" className="block text-sm font-medium text-gray-700">Maturity Date</label>
                  <input type="date" id="maturityDate" name="maturityDate" value={formData.maturityDate || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                  <label htmlFor="tenor" className="block text-sm font-medium text-gray-700">Tenor</label>
                  <input type="number" id="tenor" name="tenor" value={formData.tenor || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                
                {renderCounterpartyField()}

                <div>
                  <label htmlFor="currency" className="block text-sm font-medium text-gray-700">Currency</label>
                  <input type="text" id="currency" name="currency" value={formData.currency || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>

                {isLocalFd && 
                  <div>
                    <label htmlFor="newRef" className="block text-sm font-medium text-gray-700">New REF</label>
                    <input type="text" id="newRef" name="newRef" value={formData.newRef || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                  </div>
                }

                <div>
                    <label htmlFor="accountName" className="block text-sm font-medium text-gray-700">Funding Account</label>
                    <select id="accountName" name="accountName" value={formData.accountName || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" required>
                        <option value="">Select an account</option>
                        {fundingAccounts.map(acc => <option key={acc.id} value={acc.accountName}>{acc.accountName}</option>)}
                    </select>
                </div>
                
                <div>
                  <label htmlFor="amount" className="block text-sm font-medium text-gray-700">Amount</label>
                  <input type="number" id="amount" name="amount" value={formData.amount || 0} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                  <label htmlFor="intRate" className="block text-sm font-medium text-gray-700">Int Rate (%)</label>
                  <input type="number" step="0.01" id="intRate" name="intRate" value={formData.intRate || 0} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                  <label htmlFor="dayCountBasis" className="block text-sm font-medium text-gray-700">Day Count Basis</label>
                  <select id="dayCountBasis" name="dayCountBasis" value={formData.dayCountBasis || 365} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm">
                    <option value="365">ACT/365</option>
                    <option value="360">ACT/360</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="interestAmount" className="block text-sm font-medium text-gray-700">Interest</label>
                  <input type="number" id="interestAmount" name="interestAmount" value={formData.interestAmount || 0} readOnly className="mt-1 block w-full border-gray-300 rounded-md shadow-sm bg-gray-100" />
                </div>
                 <div>
                  <label htmlFor="totalAmount" className="block text-sm font-medium text-gray-700">Total Amount</label>
                  <input type="number" value={(formData.amount || 0) + (formData.interestAmount || 0)} readOnly className="mt-1 block w-full border-gray-300 rounded-md shadow-sm bg-gray-100" />
                </div>
                <div>
                  <label htmlFor="ownership" className="block text-sm font-medium text-gray-700">Ownership</label>
                  <input type="text" id="ownership" name="ownership" value={formData.ownership || ''} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
              </>
            )}
          </div>
          <div className="mt-8 flex justify-end space-x-4">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Save</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EntryForm;