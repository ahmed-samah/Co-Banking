import React from 'react';
import { useParams } from 'react-router-dom';
import InvoiceDashboard from './InvoiceDashboard';
import MoneyChangerDashboard from './MoneyChangerDashboard';
import FxGoDashboard from './fx-go/FxGoDashboard';
import BudgetDashboard from './budget/BudgetDashboard';
import CirIncomeDashboard from './cir-income/CirIncomeDashboard';
import DepositInsuranceDashboard from './deposit-insurance/DepositInsuranceDashboard';
import FdDashboard from './fd/FdDashboard';
import FisDashboard from './fis/FisDashboard';
import FxTradeDashboard from './fx-trade/FxTradeDashboard';
import GiaDashboard from './gia/GiaDashboard';
import GrantDashboard from './grant/GrantDashboard';
import IncomeDashboard from './income/IncomeDashboard';
import LocalBanksReconDashboard from './local-banks-recon/LocalBanksReconDashboard';
import LocalFdDashboard from './local-fd/LocalFdDashboard';
import NostroReconDashboard from './nostro-recon/NostroReconDashboard';
import OmoDashboard from './omo/OmoDashboard';
import PrepaidDashboard from './prepaid/PrepaidDashboard';
import RequisitionDashboard from './requisition/RequisitionDashboard';
import SdrDashboard from './sdr/SdrDashboard';
import SwapDashboard from './swap/SwapDashboard';
import TbillDashboard from './tbill/TbillDashboard';
import TermDepositDashboard from './term-deposit/TermDepositDashboard';
import TravelDashboard from './travel/TravelDashboard';
import WakalahDepositDashboard from './wakalah-deposit/WakalahDepositDashboard';
import PbaLocalMmaDashboard from './pba-local-mma/PbaLocalMmaDashboard';
import PbaLocalSupplierDashboard from './pba-local-supplier/PbaLocalSupplierDashboard';
import PbaLocalProjectDashboard from './pba-local-project/PbaLocalProjectDashboard';
import PbaLocalTbillDashboard from './pba-local-tbill/PbaLocalTbillDashboard';
import PbaSalaryDashboard from './pba-local-salary/PbaSalaryDashboard';

const ThemeView: React.FC = () => {
  const { themeId } = useParams<{ themeId: string }>();

  if (!themeId) {
    return <div className="p-6 text-red-500">Theme ID is missing.</div>;
  }

  // Dispatch to the correct component based on themeId
  switch (themeId) {
    // Specialized Dashboards
    case 'invoice':
      return <InvoiceDashboard />;
    case 'money-changer':
      return <MoneyChangerDashboard />;

    // Newly created dedicated dashboards for each theme
    case 'fd':
      return <FdDashboard />;
    case 'fis':
      return <FisDashboard />;
    case 'fx-trade':
      return <FxTradeDashboard />;
    case 'swap':
      return <SwapDashboard />;
    case 'sdr':
      return <SdrDashboard />;
    case 'local-fd':
      return <LocalFdDashboard />;
    case 'omo':
      return <OmoDashboard />;
    case 'tbill':
      return <TbillDashboard />;
    case 'term-deposit':
      return <TermDepositDashboard />;
    case 'wakalah-deposit':
      return <WakalahDepositDashboard />;
    case 'gia':
      return <GiaDashboard />;
    case 'prepaid':
      return <PrepaidDashboard />;
    case 'requisition':
      return <RequisitionDashboard />;
    case 'budget':
      return <BudgetDashboard />;
    case 'grant':
      return <GrantDashboard />;
    case 'income':
      return <IncomeDashboard />;
    case 'deposit-insurance':
      return <DepositInsuranceDashboard />;
    case 'cir-income':
      return <CirIncomeDashboard />;
    case 'bank-sales':
      return <FxGoDashboard />;
    case 'travel':
      return <TravelDashboard />;
    case 'nostro-recon':
      return <NostroReconDashboard />;
    case 'local-banks-recon':
      return <LocalBanksReconDashboard />;
    case 'pba-local-mma':
      return <PbaLocalMmaDashboard />;
    case 'pba-local-supplier':
      return <PbaLocalSupplierDashboard />;
    case 'pba-local-project':
      return <PbaLocalProjectDashboard />;
    case 'pba-local-tbill':
      return <PbaLocalTbillDashboard />;
    case 'pba-local-salary':
      return <PbaSalaryDashboard />;
    
    default:
      return <div className="p-6 text-red-500">Theme dashboard not found for: {themeId}</div>;
  }
};

export default ThemeView;