import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserRole, TenantId } from '../types';
import { 
  Search, 
  Bell, 
  UserCheck, 
  Building2, 
  ChevronDown, 
  ShieldAlert, 
  Sparkles, 
  CheckCircle, 
  Laptop, 
  ExternalLink,
  Smartphone,
  Globe,
  SlidersHorizontal,
  X,
  LogOut,
  Calendar,
  FileText,
  Menu
} from 'lucide-react';

export const TopNavbar: React.FC = () => {
  const { 
    currentUser, 
    switchRole, 
    currentTenant, 
    switchTenant, 
    tenants, 
    searchQuery, 
    setSearchQuery,
    notificationsCount,
    clearNotifications,
    notificationsList,
    currentView,
    setCurrentView,
    setIsBookDemoModalOpen,
    mobileMenuOpen,
    setMobileMenuOpen,
    logout
  } = useApp();

  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showTenantMenu, setShowTenantMenu] = useState(false);
  const [showNotifMenu, setShowNotifMenu] = useState(false);

  const roles: Array<{ role: UserRole; label: string; badge: string; desc: string }> = [
    { role: 'super_admin', label: 'SaaS Super Admin', badge: 'Cloud Ops', desc: 'Platform billing, all tenants, zero employee PII' },
    { role: 'company_owner', label: 'Company Owner / Exec', badge: 'Executive', desc: 'High-level business reports, executive control' },
    { role: 'hr_admin', label: 'HR Admin (Full Access)', badge: 'Admin', desc: 'Full HR workforce, leaves, hiring & policies' },
    { role: 'payroll_admin', label: 'Payroll Admin', badge: 'Finance', desc: 'Salary formulas, tax deductions, ACH release' },
    { role: 'manager', label: 'Department Manager', badge: 'Team Lead', desc: 'Team attendance, approvals, reviews' },
    { role: 'team_lead', label: 'Team Leader', badge: 'Projects', desc: 'Sprint timesheets & peer reviews' },
    { role: 'employee', label: 'Employee (Self-Service)', badge: 'ESS Portal', desc: 'Clock-in/out, apply leave, payslips, claims' },
    { role: 'recruiter', label: 'Talent Recruiter', badge: 'Talent ATS', desc: 'Candidate pipelines, jobs, interview stages' }
  ];

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-3 sm:px-6 flex items-center justify-between sticky top-0 z-20 shadow-xs">
      {/* Left: Mobile Hamburger Toggle + Logo + Search Bar */}
      <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0 max-w-md">
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors flex-shrink-0 cursor-pointer"
          title="Toggle Navigation Menu"
        >
          <Menu size={20} />
        </button>

        <div 
          onClick={() => setCurrentView('dashboard')}
          className="flex items-center gap-2 cursor-pointer md:hidden flex-shrink-0"
          title="Go to Dashboard"
        >
          <img 
            src="/assets/aistudio/NattonFlow_HR_Team_Logo_cabe3d63.png" 
            alt="Logo" 
            className="w-8 h-8 object-contain" 
          />
        </div>

        {/* Search input with responsive hiding on extra small mobile screens */}
        <div className="relative w-full hidden sm:block">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search employees, payroll, leaves..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#F7F9FC] text-xs text-[#172033] pl-9 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-[#4361EE] focus:ring-2 focus:ring-[#4361EE]/10 transition-all placeholder:text-slate-400"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Mobile Backdrop for all dropdown popovers */}
      {(showTenantMenu || showRoleMenu || showNotifMenu) && (
        <div 
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-2xs sm:bg-transparent" 
          onClick={() => {
            setShowTenantMenu(false);
            setShowRoleMenu(false);
            setShowNotifMenu(false);
          }}
          aria-hidden="true"
        />
      )}

      {/* Right Controls: Tenant Switcher, Role Persona Switcher, Notifications, Quick Actions */}
      <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
        {/* Multi-Tenant Switcher (Shows SaaS multi-tenancy) */}
        <div className="relative">
          <button
            onClick={() => {
              setShowTenantMenu(!showTenantMenu);
              setShowRoleMenu(false);
              setShowNotifMenu(false);
            }}
            className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors max-w-[130px] sm:max-w-none cursor-pointer"
            title={`Active Workspace: ${currentTenant.name}`}
          >
            <Building2 size={14} className="text-[#4361EE] flex-shrink-0" />
            <span className="truncate hidden xs:inline">{currentTenant.name.split(' ')[0]}</span>
            <span className="hidden sm:inline">{currentTenant.name.slice(currentTenant.name.indexOf(' '))}</span>
            <ChevronDown size={14} className="text-slate-400 flex-shrink-0" />
          </button>

          {showTenantMenu && (
            <div className="fixed inset-x-3 top-16 z-50 sm:absolute sm:inset-auto sm:right-0 sm:top-full sm:mt-2 sm:w-72 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2.5 max-h-[80vh] overflow-y-auto">
              <div className="px-3 py-2 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Multi-Tenant Isolation</p>
                  <p className="text-xs text-slate-600">Switch company workspace context</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTenantMenu(false)}
                  className="sm:hidden p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 cursor-pointer"
                  title="Close menu"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="space-y-1.5 mt-2">
                {tenants.map(t => (
                  <button
                    key={t.id}
                    onClick={() => {
                      switchTenant(t.id);
                      setShowTenantMenu(false);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      t.id === currentTenant.id ? 'bg-[#EEF4FF] text-[#4361EE] font-semibold border border-blue-200 shadow-2xs' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div>
                      <p className="font-bold text-slate-800">{t.name}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{t.totalEmployees} employees • {t.currency}</p>
                    </div>
                    {t.id === currentTenant.id && <CheckCircle size={15} className="text-[#4361EE]" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Live Role Switcher (Crucial for testing all 8 role experiences effortlessly) */}
        <div className="relative">
          <button
            onClick={() => {
              setShowRoleMenu(!showRoleMenu);
              setShowTenantMenu(false);
              setShowNotifMenu(false);
            }}
            className="flex items-center gap-1.5 sm:gap-2 bg-[#EEF4FF] hover:bg-blue-100/80 text-[#4361EE] px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all border border-blue-200 cursor-pointer"
          >
            <UserCheck size={14} className="flex-shrink-0" />
            <span className="hidden md:inline">Role: {currentUser.role.replace('_', ' ').toUpperCase()}</span>
            <span className="md:hidden">Role</span>
            <ChevronDown size={14} className="flex-shrink-0" />
          </button>

          {showRoleMenu && (
            <div className="fixed inset-x-3 top-16 z-50 sm:absolute sm:inset-auto sm:right-0 sm:top-full sm:mt-2 sm:w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2.5 max-h-[80vh] overflow-y-auto">
              <div className="px-3 py-2 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#4361EE]">Instant Persona Switcher</span>
                    <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.2 rounded font-semibold">8 Roles</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">Test NattonFlow HR through each user perspective</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowRoleMenu(false)}
                  className="sm:hidden p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 cursor-pointer"
                  title="Close menu"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="max-h-72 sm:max-h-80 overflow-y-auto space-y-1 mt-2">
                {roles.map(r => (
                  <button
                    key={r.role}
                    onClick={() => {
                      switchRole(r.role);
                      setShowRoleMenu(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-colors flex items-start justify-between cursor-pointer ${
                      r.role === currentUser.role ? 'bg-[#EEF4FF] border border-blue-200 shadow-2xs' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-800">{r.label}</span>
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-medium">
                          {r.badge}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">{r.desc}</p>
                    </div>
                    {r.role === currentUser.role && <CheckCircle size={14} className="text-[#4361EE] flex-shrink-0 mt-0.5" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Company-Isolated Notifications Popover */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifMenu(!showNotifMenu);
              setShowRoleMenu(false);
              setShowTenantMenu(false);
            }}
            className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            title={`${notificationsCount} unread notifications for ${currentTenant.name}`}
          >
            <Bell size={18} />
            {notificationsCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#DC2626] ring-2 ring-white"></span>
            )}
          </button>

          {showNotifMenu && (
            <div className="fixed inset-x-3 top-16 z-50 sm:absolute sm:inset-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden max-h-[80vh] flex flex-col">
              <div className="p-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-800">Company Notifications</span>
                    <span className="text-[10px] bg-blue-100 text-[#4361EE] font-bold px-1.5 py-0.2 rounded">
                      {notificationsCount} New
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 font-medium truncate max-w-[200px]">
                    Isolated to: <strong className="text-slate-700">{currentTenant.name}</strong>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {notificationsCount > 0 && (
                    <button
                      onClick={clearNotifications}
                      className="text-[11px] text-[#4361EE] hover:underline font-semibold cursor-pointer"
                    >
                      Mark read
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowNotifMenu(false)}
                    className="sm:hidden p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 cursor-pointer"
                    title="Close menu"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
              <div className="space-y-2 max-h-72 overflow-y-auto p-2">
                {notificationsList.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">
                    <p className="font-semibold text-slate-600">No active notifications</p>
                    <p className="text-[10px] mt-0.5">All updates for {currentTenant.name} are cleared</p>
                  </div>
                ) : (
                  notificationsList.map(n => (
                    <div 
                      key={n.id} 
                      className={`p-2.5 rounded-xl text-xs transition-colors ${
                        n.read ? 'bg-slate-50 text-slate-500 border border-slate-100' : 'bg-blue-50/70 text-slate-800 border border-blue-200 shadow-2xs'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className={`text-[9px] uppercase tracking-wider font-extrabold px-1.5 py-0.2 rounded ${
                          n.category === 'payroll' ? 'bg-emerald-100 text-emerald-800' :
                          n.category === 'leave' ? 'bg-amber-100 text-amber-800' :
                          n.category === 'recruitment' ? 'bg-purple-100 text-purple-800' :
                          n.category === 'attendance' ? 'bg-blue-100 text-blue-800' :
                          'bg-slate-200 text-slate-700'
                        }`}>
                          {n.category || 'General'}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">{n.time}</span>
                      </div>
                      <p className="font-medium leading-snug">{n.title}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons: Book Live Demo, RSD Spec, Mobile, Website, Logout */}
        <div className="flex items-center gap-1.5 sm:gap-2 border-l border-slate-200 pl-2 sm:pl-3">
          <button
            onClick={() => setIsBookDemoModalOpen(true)}
            title="Book Live Enterprise Demo"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-[#4361EE] hover:bg-blue-700 rounded-lg shadow-xs transition-all whitespace-nowrap"
          >
            <Calendar size={13} />
            <span>Book Live Demo</span>
          </button>

          <button
            onClick={() => setCurrentView('spec_document')}
            title="View Requirement Specification Document (RSD)"
            className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-[#4361EE] hover:bg-blue-50 rounded-lg transition-colors border border-slate-200 whitespace-nowrap"
          >
            <FileText size={13} className="text-[#4361EE]" />
            <span>RSD Spec</span>
          </button>

          <button
            onClick={() => setCurrentView('public_website')}
            title="Preview Public SaaS Website"
            className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition-colors border border-slate-200"
          >
            <Globe size={13} className="text-sky-600" />
            <span>Public Site</span>
          </button>

          <button
            onClick={logout}
            title="Secure Lock / Logout"
            className="p-1.5 sm:px-2.5 sm:py-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors border border-rose-200 flex items-center gap-1"
          >
            <LogOut size={13} />
            <span className="hidden md:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
};
