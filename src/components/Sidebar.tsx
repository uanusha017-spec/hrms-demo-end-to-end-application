import React, { useState } from 'react';
import { useApp, AppView } from '../context/AppContext';
import { 
  Building2, 
  Users, 
  Clock, 
  Calendar, 
  CreditCard, 
  Briefcase, 
  TrendingUp, 
  Receipt, 
  Laptop, 
  LifeBuoy, 
  ShieldCheck, 
  BarChart3, 
  Smartphone, 
  Globe, 
  ChevronLeft, 
  ChevronRight, 
  Sparkles,
  Layers,
  Settings,
  LogOut,
  Bell,
  Search,
  CheckCircle2,
  AlertTriangle,
  Lock,
  ChevronDown,
  X
} from 'lucide-react';
import { UserRole } from '../types';
import { FileText, Calendar as CalendarIcon } from 'lucide-react';

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (c: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, setCollapsed }) => {
  const { 
    currentView, 
    setCurrentView, 
    currentUser, 
    currentTenant, 
    setIsBookDemoModalOpen,
    mobileMenuOpen,
    setMobileMenuOpen
  } = useApp();

  const role = currentUser.role;

  // Custom curated menus tailored uniquely per role
  const getNavItemsForRole = (): Array<{ id: AppView; label: string; icon: any; badge?: string }> => {
    switch (role) {
      case 'super_admin':
        return [
          { id: 'dashboard', label: 'Platform Architecture & Owner', icon: BarChart3, badge: 'Owner' },
          { id: 'super_admin', label: 'Multi-Tenant SaaS Hub', icon: ShieldCheck, badge: 'Platform' },
          { id: 'employees', label: 'Global Staff Directory', icon: Users },
          { id: 'demo_bookings', label: 'Verified Demo Leads', icon: CalendarIcon, badge: 'Leads' },
          { id: 'audit_logs', label: 'Global Audit Vault', icon: Lock },
          { id: 'spec_document', label: 'Requirement Spec (RSD)', icon: FileText, badge: 'SRS' }
        ];

      case 'tenant_super_admin':
        return [
          { id: 'dashboard', label: 'Company Governance Cockpit', icon: BarChart3, badge: 'SuperAdmin' },
          { id: 'employees', label: 'Company Headcount & CRUD', icon: Users, badge: 'Staff' },
          { id: 'attendance', label: 'Biometric Attendance', icon: Clock },
          { id: 'leaves', label: 'Time Off & Approvals', icon: Calendar, badge: 'Workflows' },
          { id: 'payroll', label: 'Executive Payroll Engine', icon: CreditCard, badge: 'ACH Ready' },
          { id: 'recruitment', label: 'Talent Acquisition (ATS)', icon: Briefcase, badge: 'ATS' },
          { id: 'performance', label: 'Performance Appraisals', icon: TrendingUp },
          { id: 'expenses', label: 'Expense Reimbursements', icon: Receipt },
          { id: 'assets', label: 'Company IT Assets', icon: Laptop },
          { id: 'reports', label: 'Corporate Analytics', icon: Layers },
          { id: 'settings', label: 'Company Policies & Config', icon: Settings },
          { id: 'audit_logs', label: 'Company Audit Vault', icon: Lock },
          { id: 'spec_document', label: 'Requirement Spec (RSD)', icon: FileText, badge: 'SRS' }
        ];

      case 'company_owner':
        return [
          { id: 'dashboard', label: 'Executive KPI Cockpit', icon: BarChart3, badge: 'C-Suite' },
          { id: 'employees', label: 'Company Headcount', icon: Users },
          { id: 'payroll', label: 'Executive Payroll Summary', icon: CreditCard, badge: 'Finance' },
          { id: 'reports', label: 'Executive Analytics', icon: Layers },
          { id: 'settings', label: 'Corporate Policies', icon: Settings },
          { id: 'spec_document', label: 'Requirement Spec (RSD)', icon: FileText, badge: 'SRS' }
        ];

      case 'hr_admin':
        return [
          { id: 'dashboard', label: 'HR Operations Overview', icon: BarChart3 },
          { id: 'employees', label: 'Workforce Directory', icon: Users },
          { id: 'attendance', label: 'Biometric Attendance', icon: Clock },
          { id: 'leaves', label: 'Time Off & Approvals', icon: Calendar, badge: 'Workflows' },
          { id: 'payroll', label: 'Automated Payroll Engine', icon: CreditCard, badge: 'Engine' },
          { id: 'recruitment', label: 'Talent Acquisition (ATS)', icon: Briefcase, badge: 'ATS' },
          { id: 'performance', label: 'Performance Appraisals', icon: TrendingUp },
          { id: 'expenses', label: 'Expense Reimbursements', icon: Receipt },
          { id: 'assets', label: 'IT Assets Register', icon: Laptop },
          { id: 'helpdesk', label: 'HR Helpdesk & Query', icon: LifeBuoy },
          { id: 'demo_bookings', label: 'Client Demo Requests', icon: CalendarIcon, badge: 'Leads' },
          { id: 'reports', label: 'Workforce Analytics', icon: Layers },
          { id: 'settings', label: 'Organization Settings', icon: Settings },
          { id: 'audit_logs', label: 'Privacy & Audit Vault', icon: Lock },
          { id: 'spec_document', label: 'Requirement Spec (RSD)', icon: FileText, badge: 'SRS' }
        ];

      case 'payroll_admin':
        return [
          { id: 'dashboard', label: 'Payroll & Tax Cockpit', icon: BarChart3 },
          { id: 'payroll', label: '8-Stage Payroll Engine', icon: CreditCard, badge: 'ACH Ready' },
          { id: 'attendance', label: 'Hours Reconciliation', icon: Clock },
          { id: 'expenses', label: 'Expense Approvals', icon: Receipt },
          { id: 'audit_logs', label: 'Financial Audit Vault', icon: Lock },
          { id: 'spec_document', label: 'Requirement Spec (RSD)', icon: FileText, badge: 'SRS' }
        ];

      case 'manager':
        return [
          { id: 'dashboard', label: 'Department Dashboard', icon: BarChart3 },
          { id: 'employees', label: 'My Subordinate Team', icon: Users, badge: 'My Team' },
          { id: 'attendance', label: 'Team Shifts & Punches', icon: Clock, badge: 'Approve' },
          { id: 'leaves', label: 'Team Leave Requests', icon: Calendar, badge: 'Pending' },
          { id: 'performance', label: 'Team Appraisals & OKRs', icon: TrendingUp },
          { id: 'expenses', label: 'Team Expense Approvals', icon: Receipt },
          { id: 'reports', label: 'Team Productivity', icon: Layers },
          { id: 'spec_document', label: 'Requirement Spec (RSD)', icon: FileText, badge: 'SRS' }
        ];

      case 'team_lead':
        return [
          { id: 'dashboard', label: 'Squad Sprint Overview', icon: BarChart3 },
          { id: 'attendance', label: 'Squad Attendance', icon: Clock },
          { id: 'leaves', label: 'Squad Leave Calendar', icon: Calendar },
          { id: 'performance', label: 'Peer Reviews & Goals', icon: TrendingUp },
          { id: 'spec_document', label: 'Requirement Spec (RSD)', icon: FileText, badge: 'SRS' }
        ];

      case 'employee':
        return [
          { id: 'dashboard', label: 'My Employee Portal', icon: BarChart3, badge: 'Self-Service' },
          { id: 'attendance', label: 'Web Clock-In & Punches', icon: Clock },
          { id: 'leaves', label: 'My Leaves & Apply', icon: Calendar },
          { id: 'payroll', label: 'My Digital Payslips', icon: CreditCard, badge: 'PDF' },
          { id: 'performance', label: 'My Goals & Self-Review', icon: TrendingUp },
          { id: 'expenses', label: 'My Expense Claims', icon: Receipt },
          { id: 'assets', label: 'My Assigned IT Assets', icon: Laptop },
          { id: 'helpdesk', label: 'Support & Helpdesk', icon: LifeBuoy },
          { id: 'spec_document', label: 'Requirement Spec (RSD)', icon: FileText, badge: 'SRS' }
        ];

      case 'recruiter':
        return [
          { id: 'dashboard', label: 'Recruitment Overview', icon: BarChart3 },
          { id: 'recruitment', label: 'Candidate Pipeline (ATS)', icon: Briefcase, badge: 'Kanban' },
          { id: 'helpdesk', label: 'HR Helpdesk & Query', icon: LifeBuoy },
          { id: 'spec_document', label: 'Requirement Spec (RSD)', icon: FileText, badge: 'SRS' }
        ];

      default:
        return [
          { id: 'dashboard', label: 'Overview', icon: BarChart3 },
          { id: 'spec_document', label: 'Requirement Spec (RSD)', icon: FileText }
        ];
    }
  };

  const visibleNav = getNavItemsForRole();

  return (
    <>
      {/* Mobile Drawer Backdrop Overlay */}
      {mobileMenuOpen && (
        <div 
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-40 md:hidden transition-opacity"
          aria-hidden="true"
        />
      )}

      <aside 
        className={`fixed md:static inset-y-0 left-0 bg-[#14213D] text-white flex flex-col transition-all duration-300 ease-in-out border-r border-[#1e2f52] shadow-2xl md:shadow-xl z-50 select-none ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        } ${
          collapsed ? 'w-20' : 'w-72 md:w-64'
        }`}
      >
        {/* Brand Header with Prominent Uploaded Logo */}
        <div className="h-20 flex items-center px-3 justify-between border-b border-[#23355b] bg-[#0f192e]">
          <div 
            onClick={() => {
              setCurrentView('dashboard');
              setMobileMenuOpen(false);
            }}
            className="flex items-center gap-3 cursor-pointer overflow-hidden py-1"
            title="Go to Dashboard"
          >
            <img 
              src="/assets/aistudio/NattonFlow_HR_Team_Logo_cabe3d63.png" 
              alt="Brand Logo" 
              className="w-14 h-14 object-contain rounded-xl flex-shrink-0 bg-white shadow-sm p-1 transition-transform hover:scale-105"
            />
            {!collapsed && (
              <div className="flex flex-col overflow-hidden">
                <span className="text-xs text-white font-bold truncate">
                  {currentTenant.name}
                </span>
                <span className="text-[10px] text-slate-400 font-medium truncate">
                  {currentUser.role === 'super_admin' ? 'Super Admin Mode' : `${currentTenant.plan} Workspace`}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1">
            {/* Close button for mobile screens */}
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="md:hidden text-slate-400 hover:text-white p-2 rounded-lg hover:bg-[#203155] transition-colors"
              title="Close navigation"
            >
              <X size={20} />
            </button>

            {/* Desktop collapse toggle */}
            <button 
              onClick={() => setCollapsed(!collapsed)}
              className="hidden md:flex text-slate-400 hover:text-white p-1 rounded-md hover:bg-[#203155] transition-colors"
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            </button>
          </div>
        </div>

      {/* Tenant Indicator badge if not collapsed */}
      {!collapsed && currentUser.role !== 'super_admin' && (
        <div className="mx-3 mt-3 px-3 py-2 bg-[#1b2b4d] rounded-lg border border-[#2b3e69] flex items-center justify-between">
          <div className="flex items-center gap-2 overflow-hidden">
            <Building2 size={14} className="text-[#4361EE] flex-shrink-0" />
            <div className="truncate">
              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Active Tenant</p>
              <p className="text-xs text-slate-200 font-medium truncate">{currentTenant.name}</p>
            </div>
          </div>
          <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-semibold px-1.5 py-0.5 rounded">
            {currentTenant.plan}
          </span>
        </div>
      )}

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto px-2 py-4 space-y-1">
        {visibleNav.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;

          return (
            <button
              key={item.id}
              onClick={() => {
                setCurrentView(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group relative ${
                isActive 
                  ? 'bg-[#4361EE] text-white shadow-md shadow-[#4361EE]/30' 
                  : 'text-slate-300 hover:bg-[#1b2b4d] hover:text-white'
              }`}
            >
              <Icon size={19} className={`flex-shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'}`} />
              
              {!collapsed && (
                <div className="flex-1 flex items-center justify-between text-left">
                  <span className="truncate">{item.label}</span>
                  {item.badge && (
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${
                      isActive ? 'bg-white/20 text-white' : 'bg-[#4361EE]/30 text-blue-300'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </div>
              )}

              {/* Floating Tooltip when collapsed */}
              {collapsed && (
                <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-[#0f192e] text-white text-xs font-semibold rounded-md shadow-xl opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 whitespace-nowrap border border-slate-700">
                  {item.label}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Dedicated View Switchers: Mobile App, SaaS Landing, and Book Live Demo */}
      <div className="p-2 border-t border-[#23355b] bg-[#111c33] space-y-1">
        <button
          onClick={() => {
            setIsBookDemoModalOpen(true);
            setMobileMenuOpen(false);
          }}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-bold bg-[#4361EE] hover:bg-blue-600 text-white shadow-xs transition-all"
        >
          <CalendarIcon size={16} className="text-white flex-shrink-0" />
          {!collapsed && <span>Book Live Demo</span>}
        </button>

        <button
          onClick={() => {
            setCurrentView('mobile_preview');
            setMobileMenuOpen(false);
          }}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
            currentView === 'mobile_preview'
              ? 'bg-purple-600 text-white'
              : 'text-slate-300 hover:bg-[#1b2b4d] hover:text-white'
          }`}
        >
          <Smartphone size={16} className="text-purple-400 flex-shrink-0" />
          {!collapsed && <span>Mobile App Simulator</span>}
        </button>

        <button
          onClick={() => {
            setCurrentView('public_website');
            setMobileMenuOpen(false);
          }}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
            currentView === 'public_website'
              ? 'bg-sky-600 text-white'
              : 'text-slate-300 hover:bg-[#1b2b4d] hover:text-white'
          }`}
        >
          <Globe size={16} className="text-sky-400 flex-shrink-0" />
          {!collapsed && <span>Public SaaS Portal</span>}
        </button>
      </div>

      {/* Mini Profile Footer */}
      {!collapsed ? (
        <div className="p-3 border-t border-[#23355b] bg-[#0c1527] flex items-center gap-3">
          <img 
            src={currentUser.avatar} 
            alt={currentUser.name} 
            className="w-9 h-9 rounded-full object-cover border border-[#4361EE]"
          />
          <div className="flex-1 overflow-hidden">
            <p className="text-xs font-semibold text-white truncate">{currentUser.name}</p>
            <p className="text-[11px] text-slate-400 capitalize truncate">
              {currentUser.role.replace('_', ' ')}
            </p>
          </div>
        </div>
      ) : (
        <div className="p-3 border-t border-[#23355b] bg-[#0c1527] flex justify-center">
          <img 
            src={currentUser.avatar} 
            alt={currentUser.name} 
            className="w-8 h-8 rounded-full object-cover border border-[#4361EE]"
          />
        </div>
      )}
    </aside>
  </>
);
};
