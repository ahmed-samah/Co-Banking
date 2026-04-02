import React from 'react';
import { useAppStore } from '../../state/store';
import JournalEntryView from '../shared/JournalEntryView';

const AccountingEntriesTab: React.FC = () => {
  const themeId = 'pba-local-supplier';
  const { generalLedger, chartOfAccounts } = useAppStore();

  const themeJournalEntries = generalLedger.filter(je => je.sourceThemeId === themeId);

  return (
    <div>
      <JournalEntryView journalEntries={themeJournalEntries} accounts={chartOfAccounts} />
    </div>
  );
};

export default AccountingEntriesTab;