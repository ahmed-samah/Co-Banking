import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
    HomeIconOutline as HomeIcon, 
    DocumentChartBarIconOutline as DocumentChartBarIcon, 
    BellIconOutline as BellIcon, 
    Cog6ToothIconOutline as Cog6ToothIcon, 
    MagnifyingGlassIconOutline as MagnifyingGlassIcon, 
    ChartPieIconOutline as ChartPieIcon, 
    BanknotesIconOutline as BanknotesIcon, 
    BuildingLibraryIconOutline as BuildingLibraryIcon,
    UserCircleIconSolid,
    PresentationChartLineIconOutline as WarRoomIcon
} from './components/icons';
import ThemeView from './components/ThemeView';
import { MoneyChangerApplication } from './types';
import MainDashboard from './components/MainDashboard';
import SettingsView from './components/SettingsView';
import { useAppStore } from './state/store';
import PbaOverviewDashboard from './components/pba/PbaOverviewDashboard';
import PbaExternalPortal from './components/pba/external-portal/PbaExternalPortal';
import PbaBankAccountDashboard from './components/pba-bank-account/PbaBankAccountDashboard';
import MmaVaultDashboard from './components/vault/MmaVaultDashboard';
import WarRoomDashboard from './components/war-room/WarRoomDashboard';

interface AppNotification {
  id: string;
  message: string;
  link: string;
  read: boolean;
}

const ChevronDownIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
    </svg>
);

const NavLink: React.FC<{ to: string; children: React.ReactNode }> = ({ to, children }) => {
    const location = useLocation();
    const isActive = location.pathname === to || (to !== '/' && location.pathname.startsWith(to));
    
    return (
        <Link to={to} className={`flex items-center px-4 py-2 text-gray-700 rounded-md text-sm ${isActive ? 'bg-blue-100 text-blue-700 font-semibold' : 'hover:bg-gray-100'}`}>
            {children}
        </Link>
    );
};

const App: React.FC = () => {
  const themes = useAppStore(state => state.themes);
  const processMaturities = useAppStore(state => state.processMaturities);

  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isNotificationPanelOpen, setIsNotificationPanelOpen] = useState(false);
  const [openSections, setOpenSections] = useState({
    mmaInvestments: true,
    foreign: true,
    local: true,
    mmaApps: true,
    pba: true,
    mmaVault: true,
    mofLocalPayments: true,
    mofForeignPayments: true,
    mofCashPayments: true,
    reconciliations: true,
  });

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  useEffect(() => {
    processMaturities();
  }, [themes, processMaturities]);

  useEffect(() => {
    const newNotifications: AppNotification[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // --- Money Changer Notifications ---
    const moneyChangerTheme = themes.find(t => t.id === 'money-changer');
    if (moneyChangerTheme && Array.isArray(moneyChangerTheme.entries)) {
        const mcApplications = moneyChangerTheme.entries as unknown as MoneyChangerApplication[];
        const staleDate = new Date();
        staleDate.setDate(today.getDate() - 15);

        mcApplications.forEach(app => {
          if (app.applicationStatus === 'Pending' && new Date(app.submissionDate) < staleDate && !app.boardApprovalDate) {
            newNotifications.push({
              id: `stale-${app.id}`,
              message: `Application ${app.mcRefNo} for ${app.applicantName} is stale (>15 days).`,
              link: `#/theme/money-changer`,
              read: false,
            });
          }
          if (app.applicationStatus === 'Approved' && app.licenseIssueDate) {
            const expiryDate = new Date(app.licenseIssueDate);
            expiryDate.setFullYear(expiryDate.getFullYear() + 1);
            const daysUntilExpiry = (expiryDate.getTime() - today.getTime()) / (1000 * 3600 * 24);
            if (daysUntilExpiry > 0 && daysUntilExpiry <= 30) {
              newNotifications.push({
                id: `expiring-${app.id}`,
                message: `License for ${app.applicantName} is expiring in ${Math.ceil(daysUntilExpiry)} days.`,
                link: `#/theme/money-changer`,
                read: false,
              });
            }
          }
        });
    }

    // --- Local FD Notifications ---
    const localFdTheme = themes.find(t => t.id === 'local-fd');
    if (localFdTheme && Array.isArray(localFdTheme.entries)) {
        const sevenDaysFromNow = new Date();
        sevenDaysFromNow.setDate(today.getDate() + 7);

        localFdTheme.entries.forEach(entry => {
            if (!entry.maturityDate) return;
            const maturityDate = new Date(entry.maturityDate);
            maturityDate.setHours(0,0,0,0);
            
            if (maturityDate > today && maturityDate <= sevenDaysFromNow) {
                newNotifications.push({
                    id: `lfd-expiring-${entry.id}`,
                    message: `Local FD ${entry.ref} is maturing on ${entry.maturityDate}.`,
                    link: '#/theme/local-fd',
                    read: false,
                });
            }
            
            if (maturityDate < today && entry.status !== 'Matured' && entry.status !== 'Rollover') {
                 newNotifications.push({
                    id: `lfd-matured-${entry.id}`,
                    message: `Action Required: Local FD ${entry.ref} has matured.`,
                    link: '#/theme/local-fd',
                    read: false,
                });
            }
        });
    }

    setNotifications(newNotifications);
  }, [themes]);

  const foreignInvestmentIds = ['fd', 'fis', 'fx-trade', 'swap', 'sdr'];
  const localInvestmentIds = ['local-fd', 'omo', 'tbill', 'term-deposit', 'wakalah-deposit', 'gia', 'grant', 'deposit-insurance'];
  const mmaAppsIds = ['prepaid', 'requisition', 'budget', 'income', 'cir-income', 'invoice', 'money-changer', 'bank-sales', 'travel'];
  const pbaThemeIds = ['local-payments', 'foreign-payments', 'cash-payments', 'pba-bank-account'];
  const reconciliationThemeIds = ['nostro-recon', 'local-banks-recon'];

  const foreignInvestmentThemes = themes.filter(t => foreignInvestmentIds.includes(t.id));
  const localInvestmentThemes = themes.filter(t => localInvestmentIds.includes(t.id));
  const mmaAppsThemes = themes.filter(t => mmaAppsIds.includes(t.id));
  const pbaThemes = themes.filter(t => pbaThemeIds.includes(t.id));
  const reconciliationThemes = themes.filter(t => reconciliationThemeIds.includes(t.id));

  return (
    <HashRouter>
      <Routes>
        <Route path="/pba-external-portal" element={<PbaExternalPortal />} />
        <Route path="*" element={
          <div className="flex h-screen bg-gray-100 font-sans">
            <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
              <div className="h-16 flex items-center justify-center border-b border-gray-200">
                <h1 className="text-xl font-bold text-gray-800">Co-Banking</h1>
              </div>
              <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
                <NavLink to="/">
                    <HomeIcon className="h-6 w-6 mr-3" />
                    Dashboard
                </NavLink>

                <NavLink to="/war-room">
                    <WarRoomIcon className="h-6 w-6 mr-3 text-rose-600" />
                    <span className="font-bold text-rose-700">WAR ROOM</span>
                </NavLink>
                
                <div className="py-2">
                    <button onClick={() => toggleSection('mmaInvestments')} className="flex items-center justify-between w-full px-2 py-2 text-xs font-semibold text-gray-500 uppercase hover:bg-gray-100 rounded-md">
                        <span>MMA Investments</span>
                        <ChevronDownIcon className={`h-4 w-4 transform transition-transform ${openSections.mmaInvestments ? '' : '-rotate-90'}`} />
                    </button>
                    {openSections.mmaInvestments && (
                        <div className="pl-3 mt-1 space-y-1">
                            <div>
                                 <button onClick={() => toggleSection('foreign')} className="flex items-center justify-between w-full px-2 py-2 text-xs font-semibold text-gray-500 uppercase hover:bg-gray-100 rounded-md">
                                    <span>Foreign Investments</span>
                                    <ChevronDownIcon className={`h-4 w-4 transform transition-transform ${openSections.foreign ? '' : '-rotate-90'}`} />
                                </button>
                                {openSections.foreign && (
                                    <div className="pl-3 mt-1 space-y-1">
                                        {foreignInvestmentThemes.map(theme => (
                                            <NavLink key={theme.id} to={`/theme/${theme.id}`}>
                                                <DocumentChartBarIcon className="h-5 w-5 mr-3" />
                                                {theme.name}
                                            </NavLink>
                                        ))}
                                    </div>
                                )}
                            </div>
                             <div>
                                 <button onClick={() => toggleSection('local')} className="flex items-center justify-between w-full px-2 py-2 text-xs font-semibold text-gray-500 uppercase hover:bg-gray-100 rounded-md">
                                    <span>Local Investments</span>
                                    <ChevronDownIcon className={`h-4 w-4 transform transition-transform ${openSections.local ? '' : '-rotate-90'}`} />
                                </button>
                                {openSections.local && (
                                    <div className="pl-3 mt-1 space-y-1">
                                        {localInvestmentThemes.map(theme => (
                                            <NavLink key={theme.id} to={`/theme/${theme.id}`}>
                                                <DocumentChartBarIcon className="h-5 w-5 mr-3" />
                                                {theme.name}
                                            </NavLink>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                <div className="py-2">
                    <button onClick={() => toggleSection('mmaApps')} className="flex items-center justify-between w-full px-2 py-2 text-xs font-semibold text-gray-500 uppercase hover:bg-gray-100 rounded-md">
                        <span>MMA APPS</span>
                        <ChevronDownIcon className={`h-4 w-4 transform transition-transform ${openSections.mmaApps ? '' : '-rotate-90'}`} />
                    </button>
                    {openSections.mmaApps && (
                        <div className="pl-3 mt-1 space-y-1">
                            {mmaAppsThemes.map(theme => (
                                <NavLink key={theme.id} to={`/theme/${theme.id}`}>
                                    <DocumentChartBarIcon className="h-5 w-5 mr-3" />
                                    {theme.name}
                                </NavLink>
                            ))}
                        </div>
                    )}
                </div>

                <div className="py-2">
                    <button onClick={() => toggleSection('pba')} className="flex items-center justify-between w-full px-2 py-2 text-xs font-semibold text-gray-500 uppercase hover:bg-gray-100 rounded-md">
                        <span>PBA</span>
                        <ChevronDownIcon className={`h-4 w-4 transform transition-transform ${openSections.pba ? '' : '-rotate-90'}`} />
                    </button>
                    {openSections.pba && (
                        <div className="pl-3 mt-1 space-y-1">
                            <NavLink to="/pba">
                                <ChartPieIcon className="h-5 w-5 mr-3" />
                                Overview
                            </NavLink>
                           {pbaThemes.map(theme => {
                                if (theme.id === 'pba-bank-account') {
                                    return (
                                        <NavLink key={theme.id} to="/pba/bank-account">
                                            <BanknotesIcon className="h-5 w-5 mr-3" />
                                            {theme.name}
                                        </NavLink>
                                    );
                                }
                                if (theme.id === 'local-payments') {
                                    return (
                                        <div key="mof-local-payments-section">
                                            <button onClick={() => toggleSection('mofLocalPayments')} className="flex items-center justify-between w-full px-2 py-2 text-xs font-semibold text-gray-500 hover:bg-gray-100 rounded-md">
                                                <span>{theme.name}</span>
                                                <ChevronDownIcon className={`h-4 w-4 transform transition-transform ${openSections.mofLocalPayments ? '' : '-rotate-90'}`} />
                                            </button>
                                            {openSections.mofLocalPayments && (
                                                <div className="pl-3 mt-1 space-y-1">
                                                    {themes.filter(t => ['pba-local-mma', 'pba-local-supplier', 'pba-local-project', 'pba-local-tbill', 'pba-local-salary'].includes(t.id)).map(subTheme => (
                                                        <NavLink key={subTheme.id} to={`/theme/${subTheme.id}`}>
                                                            <DocumentChartBarIcon className="h-5 w-5 mr-3" />
                                                            {subTheme.name}
                                                        </NavLink>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    );
                                }
                                if (theme.id === 'foreign-payments') {
                                    return (
                                        <div key="mof-foreign-payments-section">
                                            <button onClick={() => toggleSection('mofForeignPayments')} className="flex items-center justify-between w-full px-2 py-2 text-xs font-semibold text-gray-500 hover:bg-gray-100 rounded-md">
                                                <span>{theme.name}</span>
                                                <ChevronDownIcon className={`h-4 w-4 transform transition-transform ${openSections.mofForeignPayments ? '' : '-rotate-90'}`} />
                                            </button>
                                            {openSections.mofForeignPayments && (
                                                <div className="pl-3 mt-1 space-y-1">
                                                    {themes.filter(t => ['pba-foreign-loan', 'pba-foreign-student', 'pba-foreign-supplier'].includes(t.id)).map(subTheme => (
                                                        <NavLink key={subTheme.id} to={`/theme/${subTheme.id}`}>
                                                            <DocumentChartBarIcon className="h-5 w-5 mr-3" />
                                                            {subTheme.name}
                                                        </NavLink>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    );
                                }
                                if (theme.id === 'cash-payments') {
                                    return (
                                        <div key="mof-cash-payments-section">
                                            <button onClick={() => toggleSection('mofCashPayments')} className="flex items-center justify-between w-full px-2 py-2 text-xs font-semibold text-gray-500 hover:bg-gray-100 rounded-md">
                                                <span>{theme.name}</span>
                                                <ChevronDownIcon className={`h-4 w-4 transform transition-transform ${openSections.mofCashPayments ? '' : '-rotate-90'}`} />
                                            </button>
                                            {openSections.mofCashPayments && (
                                                <div className="pl-3 mt-1 space-y-1">
                                                    {themes.filter(t => ['pba-cash-travel', 'pba-cash-petty', 'pba-cash-other'].includes(t.id)).map(subTheme => (
                                                        <NavLink key={subTheme.id} to={`/theme/${subTheme.id}`}>
                                                            <DocumentChartBarIcon className="h-5 w-5 mr-3" />
                                                            {subTheme.name}
                                                        </NavLink>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    );
                                }
                                return (
                                    <NavLink key={theme.id} to={`/theme/${theme.id}`}>
                                        <DocumentChartBarIcon className="h-5 w-5 mr-3" />
                                        {theme.name}
                                    </NavLink>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* MMA Vault */}
                <div className="py-2">
                    <button onClick={() => toggleSection('mmaVault')} className="flex items-center justify-between w-full px-2 py-2 text-xs font-semibold text-gray-500 uppercase hover:bg-gray-100 rounded-md">
                        <span>MMA Vault</span>
                        <ChevronDownIcon className={`h-4 w-4 transform transition-transform ${openSections.mmaVault ? '' : '-rotate-90'}`} />
                    </button>
                    {openSections.mmaVault && (
                        <div className="pl-3 mt-1 space-y-1">
                            <NavLink to="/vault">
                                <ChartPieIcon className="h-5 w-5 mr-3" />
                                Vault Overview
                            </NavLink>
                            <NavLink to="/vault/twin">
                                <WarRoomIcon className="h-5 w-5 mr-3 text-blue-600" />
                                Digital Twin
                            </NavLink>
                            <NavLink to="/vault/counters">
                                <UserCircleIconSolid className="h-5 w-5 mr-3" />
                                Counters
                            </NavLink>
                            <NavLink to="/vault/day">
                                <BanknotesIcon className="h-5 w-5 mr-3" />
                                Day Vault
                            </NavLink>
                            <NavLink to="/vault/main">
                                <BuildingLibraryIcon className="h-5 w-5 mr-3" />
                                Main Vault
                            </NavLink>
                        </div>
                    )}
                </div>

                {/* Reconciliations */}
                 <div className="py-2">
                    <button onClick={() => toggleSection('reconciliations')} className="flex items-center justify-between w-full px-2 py-2 text-xs font-semibold text-gray-500 uppercase hover:bg-gray-100 rounded-md">
                        <span>Reconciliations</span>
                        <ChevronDownIcon className={`h-4 w-4 transform transition-transform ${openSections.reconciliations ? '' : '-rotate-90'}`} />
                    </button>
                    {openSections.reconciliations && (
                        <div className="pl-3 mt-1 space-y-1">
                            {reconciliationThemes.map(theme => (
                                <NavLink key={theme.id} to={`/theme/${theme.id}`}>
                                    <DocumentChartBarIcon className="h-5 w-5 mr-3" />
                                    {theme.name}
                                </NavLink>
                            ))}
                        </div>
                    )}
                </div>

                <div className="pt-2">
                    <p className="px-2 pt-4 pb-2 text-xs font-semibold text-gray-500 uppercase">Admin</p>
                    <NavLink to="/settings">
                        <Cog6ToothIcon className="h-6 w-6 mr-3" />
                        Settings
                    </NavLink>
                </div>
              </nav>
            </aside>

            <main className="flex-1 flex flex-col">
              <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
                 <div className="flex items-center">
                    <div className="relative">
                        <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <input type="text" placeholder="Search" className="pl-10 pr-4 py-2 w-80 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                </div>
                <div className="flex items-center space-x-4">
                   <div className="relative">
                    <button onClick={() => setIsNotificationPanelOpen(!isNotificationPanelOpen)}>
                        <BellIcon className="h-6 w-6 text-gray-600" />
                        {notifications.filter(n => !n.read).length > 0 && (
                            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs text-white">
                                {notifications.filter(n => !n.read).length}
                            </span>
                        )}
                    </button>
                    {isNotificationPanelOpen && (
                        <div className="absolute right-0 mt-2 w-80 bg-white rounded-md shadow-lg z-20 border">
                            <div className="p-3 font-semibold text-gray-800 border-b">Notifications</div>
                            <div className="py-1 max-h-96 overflow-y-auto">
                                {notifications.length > 0 ? notifications.map(notif => (
                                    <a key={notif.id} href={notif.link} className="block px-4 py-3 text-sm text-gray-700 hover:bg-gray-100" onClick={() => setIsNotificationPanelOpen(false)}>
                                      {notif.message}
                                    </a>
                                )) : (
                                    <p className="px-4 py-3 text-sm text-gray-500">No new notifications.</p>
                                )}
                            </div>
                        </div>
                    )}
                  </div>
                  <Link to="/settings">
                    <Cog6ToothIcon className="h-6 w-6 text-gray-600" />
                  </Link>
                  <img src="https://picsum.photos/40" alt="profile" className="h-10 w-10 rounded-full" />
                </div>
              </header>
              
              <div className="flex-1 p-6 overflow-y-auto">
                <Routes>
                    <Route path="/" element={<MainDashboard />} />
                    <Route path="/war-room" element={<WarRoomDashboard />} />
                    <Route path="/pba" element={<PbaOverviewDashboard />} />
                    <Route path="/pba/bank-account" element={<PbaBankAccountDashboard />} />
                    <Route path="/vault" element={<MmaVaultDashboard />} />
                    <Route path="/vault/twin" element={<MmaVaultDashboard />} />
                    <Route path="/vault/counters" element={<MmaVaultDashboard />} />
                    <Route path="/vault/day" element={<MmaVaultDashboard />} />
                    <Route path="/vault/main" element={<MmaVaultDashboard />} />
                    <Route path="/theme/:themeId" element={<ThemeView />} />
                    <Route path="/settings" element={<SettingsView />} />
                </Routes>
              </div>
            </main>
          </div>
        } />
      </Routes>
    </HashRouter>
  );
};

export default App;