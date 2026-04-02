export interface AccountingEntry {
  id: string;
  itemNumber: string; // 'No.'
  ref: string;
  td?: string;
  status?: string;
  newRef?: string;
  valueDate: string;
  maturityDate: string;
  tenor: string;
  counterParty: string;
  currency: string;
  accountName?: string;
  amount: number;
  intRate: number;
  interestAmount: number; // 'Interest'
  ownership: string;
  dayCountBasis?: 360 | 365;

  // OMO fields
  seriesNo?: string;
  participantName?: string;
  rrpNo?: string;
  allotmentPlusInterest?: number;
  collateralSecurityName?: string;
  
  // Prepaid fields
  beneficiary?: string;
  costCenter?: string;
  faceValue?: number;
  repayment?: number;

  // FX Trade fields
  tradeType?: 'BUY' | 'SELL';
  currencyPair?: string;
  tradeSize?: number;
  entryPrice?: number;
  exitPrice?: number;
  realizedPnl?: number;

  // Payment Instruction fields (MMA)
  paymentFor?: string; // Purpose of payment
  settlementDate?: string;
  submittedBy?: string;
  approvedBy?: string;
  remarks?: string;

  // Supplier Payment fields
  supplierId?: string;
  invoiceNumber?: string;
  invoiceDate?: string;
  dueDate?: string;
  invoiceUrl?: string; // for uploaded PDF
  batchId?: string;
  paymentCategory?: string;

  // Project Payment fields
  projectId?: string;
  transactionType?: 'Funding' | 'Payment';
  purpose?: string;

  // PBA T-Bill fields
  proceedsAmount?: number;
  
  // PBA Salary fields
  employeeId?: string;
  payrollMonth?: string; // e.g., '2024-08'
  payrollDetails?: {
    basicSalary: number;
    allowances: { name: string; amount: number }[];
    deductions: { name: string; amount: number }[];
    grossSalary: number;
    totalDeductions: number;
    netSalary: number;
  };
}

export interface Counterparty {
  id: string;
  name: string;
  category?: 'Bank' | 'Financial Institution' | 'Government' | 'Other';
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  category: 'Utilities' | 'Rent' | 'Professional Services' | 'IT Supplies' | 'Other';
}

export interface Project {
  id: string;
  projectCode: string;
  projectName: string;
  projectManager: string;
  startDate: string;
  endDate: string;
  status: 'Active' | 'Completed' | 'On Hold';
  budget: { [currency: string]: number };
}

export interface Employee {
  id: string;
  employeeId: string;
  name: string;
  designation: string;
  bankName: string;
  accountNumber: string;
  basicSalary: number;
  allowances: { name: string; amount: number }[];
  deductions: { name: string; amount: number }[];
}


export interface Accrual {
  ref: string;
  month: string;
  year: number;
  accruedAmount: number;
  valuation: number;
}

export interface AccountingTheme {
  id: string;
  name: string;
  entries: AccountingEntry[];
  statuses?: string[];
}

// Invoice Management Types
export type InvoiceStatus = 'PENDING PAYMENT' | 'SETTLED' | 'CANCELLED' | 'SUBMITTED' | 'APPROVED';
export type ApprovalStatus = 'APPROVED';

export interface Invoice {
  id: number;
  invoiceNumber: string;
  customerName: string;
  customerDetails: string;
  issuedDate: string;
  dueDate: string;
  status: InvoiceStatus;
  amount: number;
  accountId?: number;
  currency: 'USD' | 'MVR';
}

export interface Customer {
  id: number;
  name: string;
  address: string;
  email: string;
  contactNo: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface Item {
  id: number;
  name: string;
  rate: number;
}

export interface Account {
  id: number;
  accountName: string;
  accountNumber: string;
}

export interface Approval {
  id: number;
  createdAt: string;
  status: ApprovalStatus;
}

// Nostro Reconciliation Types
export interface NostroAccountBalance {
  accountNo: string;
  currency: string;
  bank: string;
  details: string;
  openingBalance: number;
  receipts: number;
  payments: number;
  closingBalance: number;
  runningBalance: number;
  glBalance: number;
  variance: number;
}


// Money Changer Types
export interface DocumentVersion {
  fileName: string;
  uploadDate: string;
  fileContent: string;
  fileType: string;
}

export interface DocumentUpload {
  id: string;
  name: string;
  fileName?: string;
  uploadDate?: string;
  status: 'Missing' | 'Pending Review' | 'Approved' | 'Rejected';
  stage: number; // e.g. 1 for Fit & Proper, 2 for Business Plan, etc.
  rejectionReason?: string;
  fileContent?: string; // Base64 data URL for preview
  fileType?: string; // MIME type e.g. 'image/jpeg'
  history?: DocumentVersion[];
}

export interface AuditLogEntry {
  timestamp: string;
  user: string;
  action: string;
  details: string;
}

export interface Task {
  id: string;
  name: string;
  completed: boolean;
  stage: number; // Corresponds to wizard stageNumber
}

export interface MoneyChangerApplication {
  id: number;
  // Basic Details
  mcRefNo: string;
  mcNo: string;
  applicantName: string;
  submissionDate: string;
  idNo: string;
  contactNo: string;
  email: string;

  // Stage 1
  policeReportDate: string;
  miraDate: string;
  courtDate: string;
  bmlDate: string;
  mibDate: string;
  depositAmount: number;
  daSubmissionDate: string;
  daApproved: 'YES' | 'NO' | '';
  daApprovalDate: string;
  stage1Remarks: string;

  // Stage 2-3
  businessPlanSubmittedDate: string;
  businessPlanApproved: 'YES' | 'NO' | '';
  businessPlanApprovalDate: string;
  stage23Remarks: string;

  // Stage 4
  submittedToBoardDate: string;
  boardApproved: 'YES' | 'NO' | '';
  boardApprovalDate: string;
  stage4Remarks: string;

  // Stage 5
  licenseFeePaid: 'YES' | 'NO' | '';
  licenseFeePaymentDate: string;
  depositPaid: 'YES' | 'NO' | '';
  depositPaymentDate: string;
  agreementSigned: 'YES' | 'NO' | '';
  agreementSignDate: string;
  licenseIssued: 'YES' | 'NO' | '';
  licenseIssueDate: string;
  stage5Remarks: string;

  // Stage 6
  businessCommenced: 'YES' | 'NO' | '';
  businessCommencementDate: string;
  stage6Remarks: string;

  // Stage 7
  annualFee2025: 'YES' | 'NO' | '';
  annualFee2026: 'YES' | 'NO' | '';

  // Final
  applicationStatus: 'Approved' | 'Pending' | 'Rejected' | 'Withdrawn' | 'Draft';
  overallRemarks: string;
  
  // New Fields for advanced features
  assignedTo?: string;
  documents?: DocumentUpload[];
  applicantUsername?: string;
  auditLog?: AuditLogEntry[];
  tasks?: Task[];
}

export interface CurrencyRate {
  id: number;
  code: string;
  buyRate: number;
  sellRate: number;
}
export interface User {
    username: string;
    password: string;
    name: string;
    avatar?: string;
}

// New Types for Double-Entry Accounting
export type LedgerAccountType = 'Asset' | 'Liability' | 'Equity' | 'Revenue' | 'Expense';

export interface LedgerAccount {
  id: string; // Account number
  accountName: string;
  accountType: LedgerAccountType;
  subType?: 'Nostro' | 'Investment' | 'Income' | 'Payable' | 'Project'; // For easier filtering
}

export interface JournalEntry {
  id: string; // unique id
  transactionId: string; // links debits and credits for one event
  date: string;
  accountId: string; // Foreign key to LedgerAccount.id
  debit: number;
  credit: number;
  description: string;
  sourceEntryId?: string; // ID of the AccountingEntry that created this
  sourceThemeId?: string; // ID of the theme
}