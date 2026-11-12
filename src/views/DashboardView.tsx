import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Users, 
  Clock, 
  Calendar, 
  CreditCard, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  ArrowUpRight, 
  ArrowDownRight, 
  Sparkles,
  ChevronRight,
  Shield,
  Send,
  PlusCircle,
  FileText,
  UserCheck,
  Building2,
  Briefcase,
  Layers,
  Award,
  CheckCircle,
  XCircle,
  ExternalLink,
  Crown,
  Laptop,
  ShieldCheck
} from 'lucide-react';
import { UserRole } from '../types';

export const DashboardView: React.FC = () => {
  const { 
    currentUser, 
    users,
    tenants,
    currentTenant, 
    attendance, 
    leaves, 
    payrollCycles, 
    jobs,
    candidates,
    expenses,
    setCurrentView,
    checkInCurrentEmployee,
    checkOutCurrentEmployee,
    updateLeaveStatus,
    approveAttendanceCorrection,
    assignCompanySuperAdmin,
    showToast
  } = useApp();

  const [liveClock, setLiveClock] = useState(new Date());
  const [delegatingTenantId, setDelegatingTenantId] = useState<string | null>(null);
  const [selectedAdminUserId, setSelectedAdminUserId] = useState<string>('');

  useEffect(() => {
    const timer = setInterval(() => setLiveClock(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const role = currentUser.role;

  // Strict Tenant Data Isolation for Category & Dynamic Numbers
  const tenantUsers = users.filter(u => u.tenantId === currentTenant.id);
  const tenantAttendance = attendance.filter(a => a.tenantId === currentTenant.id);
  const tenantLeaves = leaves.filter(l => l.tenantId === currentTenant.id);
  const tenantCycles = payrollCycles.filter(c => c.tenantId === currentTenant.id);
  const tenantJobs = jobs.filter(j => j.tenantId === currentTenant.id);
  const tenantCandidates = candidates.filter(c => c.tenantId === currentTenant.id);
  const tenantExpenses = expenses.filter(e => e.tenantId === currentTenant.id);

  const totalEmployees = tenantUsers.length;
  const presentToday = tenantAttendance.filter(a => a.status === 'present' || a.status === 'late').length;
  const onLeaveToday = tenantAttendance.filter(a => a.status === 'on_leave').length + tenantLeaves.filter(l => l.status === 'approved').length;
  const pendingApprovalsCount = tenantLeaves.filter(l => l.status === 'pending').length + tenantAttendance.filter(a => a.correctionStatus === 'pending').length;
  
  const currentPayroll = tenantCycles.find(c => c.month.includes('November')) || tenantCycles[0] || payrollCycles[0];
  const attendanceRate = totalEmployees > 0 ? Math.min(100, Math.round((presentToday / totalEmployees) * 100)) : (presentToday > 0 ? 100 : 0);

  // Check if current user is currently checked in
  const todayStr = new Date().toISOString().split('T')[0];
  const userTodayAttendance = tenantAttendance.find(a => a.employeeId === currentUser.id && a.date === todayStr);
  const isCheckedIn = !!userTodayAttendance;
  const isCheckedOut = !!userTodayAttendance?.checkOut && userTodayAttendance.checkOut !== '-';

  // Helper for Application Owner delegating Company Super Admin
  const handleAssignSuperAdmin = (tenantId: string) => {
    if (!selectedAdminUserId) {
      showToast('Please select an employee to appoint as Company Super Admin.');
      return;
    }
    assignCompanySuperAdmin(tenantId, selectedAdminUserId);
    setDelegatingTenantId(null);
    setSelectedAdminUserId('');
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner with Dynamic Role Context */}
      <div className="bg-gradient-to-r from-[#14213D] via-[#1c2e56] to-[#4361EE] rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <div className="inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold text-blue-100 border border-white/15">
                <Building2 size={13} className="text-amber-300" />
                <span>{currentTenant.name}</span>
                <span className="text-[10px] text-blue-200 font-mono">({currentTenant.id})</span>
              </div>
              
              <div className="inline-flex items-center gap-1.5 bg-blue-500/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold text-blue-200 border border-blue-400/20">
                {currentUser.isAppOwner ? (
                  <>
                    <Crown size={12} className="text-amber-300" />
                    <span>Application Owner</span>
                  </>
                ) : role === 'tenant_super_admin' ? (
                  <>
                    <Shield size={12} className="text-emerald-300" />
                    <span>Company Super Admin</span>
                  </>
                ) : (
                  <span className="capitalize">{role.replace(/_/g, ' ')}</span>
                )}
              </div>

              <div className="inline-flex items-center gap-1.5 bg-emerald-500/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-mono font-bold text-emerald-200 border border-emerald-400/30">
                <Clock size={12} className="text-emerald-300" />
                <span>Live IST: {liveClock.toLocaleTimeString()}</span>
              </div>
            </div>

            <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight">
              Good day, {currentUser.name.split(' ')[0]}
            </h1>
            <p className="text-slate-200 text-sm mt-1 max-w-xl">
              {currentUser.isAppOwner && "Platform Architecture Hub: manage client tenants, appoint company super-admins, and inspect SaaS license health."}
              {role === 'tenant_super_admin' && "Company Executive Cockpit: supreme governance, headcount administration, and payroll authorizations."}
              {role === 'company_owner' && "Executive Business Cockpit: high-level workforce capacity, financial overhead, and compliance health."}
              {role === 'hr_admin' && "Workforce Operations: attendance logs, applicant tracking (ATS), and time-off request queues."}
              {role === 'payroll_admin' && "Statutory Payroll & Tax Engine: 8-stage verification pipeline, PF/ESI deductions, and bank NEFT batch."}
              {(role === 'manager' || role === 'team_lead') && `Team Leadership Portal: ${pendingApprovalsCount} pending subordinate requests awaiting your review.`}
              {role === 'recruiter' && "Talent Acquisition Desk: open job listings, candidate stage pipeline, and interview schedules."}
              {role === 'employee' && "Employee Self-Service (ESS): web clock-in, leave balances, and verified digital payslips."}
            </p>
          </div>

          {/* Quick Action Dock */}
          <div className="flex items-center gap-2.5 flex-wrap">
            {!isCheckedIn ? (
              <button
                onClick={() => checkInCurrentEmployee(true)}
                className="bg-emerald-500 hover:bg-emerald-600 text-white font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-emerald-900/20 text-xs flex items-center gap-2 transition-all transform active:scale-95 cursor-pointer"
              >
                <Clock size={16} />
                <span>Punch Check-In</span>
              </button>
            ) : !isCheckedOut ? (
              <button
                onClick={() => checkOutCurrentEmployee(true)}
                className="bg-amber-500 hover:bg-amber-600 text-white font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-amber-900/20 text-xs flex items-center gap-2 transition-all transform active:scale-95 cursor-pointer"
              >
                <Clock size={16} />
                <span>Punch Check-Out ({userTodayAttendance?.checkIn})</span>
              </button>
            ) : (
              <div className="bg-white/20 text-emerald-200 text-xs px-3 py-2 rounded-xl flex items-center gap-1.5 border border-white/20">
                <CheckCircle2 size={14} />
                <span>Shift Completed ({userTodayAttendance.workHours} hrs)</span>
              </div>
            )}

            <button
              onClick={() => setCurrentView('leaves')}
              className="bg-white/10 hover:bg-white/20 text-white font-medium px-3.5 py-2.5 rounded-xl border border-white/20 text-xs flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Calendar size={15} />
              <span>Request Leave</span>
            </button>

            <button
              onClick={() => setCurrentView('payroll')}
              className="bg-white text-[#14213D] hover:bg-slate-100 font-semibold px-3.5 py-2.5 rounded-xl shadow-md text-xs flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <CreditCard size={15} className="text-[#4361EE]" />
              <span>View Payslip</span>
            </button>
          </div>
        </div>

        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-white/10 to-transparent pointer-events-none" />
      </div>

      {/* ============================================================== */}
      {/* 1. ROLE-CUSTOMIZED KPI GRID                                   */}
      {/* ============================================================== */}

      {/* A. PLATFORM APPLICATION OWNER (ROOT SUPER ADMIN) */}
      {currentUser.isAppOwner && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Annual Run Rate (ARR)</span>
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 font-bold">₹</div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-[#172033]">₹28,40,000</span>
              <span className="text-xs font-semibold text-emerald-600 flex items-center">
                <ArrowUpRight size={14} /> +24% YoY
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Multi-tenant recurring subscriptions</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Active Client Companies</span>
              <div className="p-2 rounded-lg bg-blue-50 text-[#4361EE]">
                <Building2 size={18} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-slate-900">{tenants.length}</span>
              <span className="text-xs font-medium text-slate-500">Enterprises live</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Acme, Globex & Hyperion onboarded</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Company Super-Admins</span>
              <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
                <Shield size={18} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-purple-700">
                {users.filter(u => u.role === 'tenant_super_admin').length}
              </span>
              <span className="text-xs font-semibold text-purple-600">Delegated Admins</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">100% company workspaces assigned</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Platform Cloud Uptime</span>
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                <CheckCircle2 size={18} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-emerald-700">99.98%</span>
              <span className="text-xs font-medium text-emerald-600">Zero Incident</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">AES-256 GCM cryptographic isolation</p>
          </div>
        </div>
      )}

      {/* B. COMPANY SUPER ADMIN & COMPANY OWNER */}
      {(role === 'tenant_super_admin' || role === 'company_owner') && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Company Headcount</span>
              <div className="p-2 rounded-lg bg-[#EEF4FF] text-[#4361EE]">
                <Users size={18} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-[#172033]">{totalEmployees}</span>
              <span className="text-xs font-medium text-emerald-600 flex items-center">
                <ArrowUpRight size={14} /> +3 this mo
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Verified permanent records</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Monthly Payroll Net (₹)</span>
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                <CreditCard size={18} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-emerald-700">₹{currentPayroll.totalNet.toLocaleString('en-IN')}</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Nov 2026 • 100% reconciled</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Present Today (IST)</span>
              <div className="p-2 rounded-lg bg-blue-50 text-[#4361EE]">
                <Clock size={18} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-slate-900">{presentToday}</span>
              <span className="text-xs font-semibold text-emerald-600">({attendanceRate}%)</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">{onLeaveToday} on planned leave</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Statutory Audit Score</span>
              <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
                <ShieldCheck size={18} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-indigo-700">98.5%</span>
              <span className="text-xs font-semibold text-emerald-600">Compliant</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">PF, ESI & TDS filings verified</p>
          </div>
        </div>
      )}

      {/* C. HR ADMIN */}
      {role === 'hr_admin' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Active Staff</span>
              <div className="p-2 rounded-lg bg-[#EEF4FF] text-[#4361EE]">
                <Users size={18} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-[#172033]">{totalEmployees}</span>
              <span className="text-xs font-semibold text-emerald-600 flex items-center">
                <ArrowUpRight size={14} /> +4 joiners
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Across 6 active departments</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Attendance Rate</span>
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                <Clock size={18} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-emerald-700">{attendanceRate}%</span>
              <span className="text-xs font-medium text-slate-500">{presentToday}/{totalEmployees}</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Biometric geofence verified</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Pending Approvals</span>
              <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
                <Calendar size={18} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-amber-700">{pendingApprovalsCount}</span>
              <span className="text-xs font-semibold text-amber-600">Action items</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Leave requests & punch adjustments</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Open Positions (ATS)</span>
              <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
                <Briefcase size={18} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-purple-700">{tenantJobs.length}</span>
              <span className="text-xs font-semibold text-purple-600">{tenantCandidates.length} Candidates</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Active recruitment pipelines</p>
          </div>
        </div>
      )}

      {/* D. PAYROLL ADMIN */}
      {role === 'payroll_admin' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Net Disbursal Batch</span>
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 font-bold">₹</div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-emerald-700">₹{currentPayroll.totalNet.toLocaleString('en-IN')}</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">For {totalEmployees} employees in {currentTenant.name}</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Statutory PF & ESI</span>
              <div className="p-2 rounded-lg bg-blue-50 text-[#4361EE]">
                <CreditCard size={18} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-slate-900">₹{Math.round(currentPayroll.totalNet * 0.12).toLocaleString('en-IN')}</span>
              <span className="text-xs font-semibold text-blue-600">12% Pool</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">EPFO challan file generated</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">TDS Withheld</span>
              <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
                <FileText size={18} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-indigo-700">₹{Math.round(currentPayroll.totalNet * 0.08).toLocaleString('en-IN')}</span>
              <span className="text-xs font-semibold text-indigo-600">Form 16/24Q</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Income Tax Department bracketed</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">NEFT Batch Status</span>
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                <CheckCircle2 size={18} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-emerald-700">ACH Ready</span>
              <span className="text-xs font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">Verified</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Direct corporate bank transfer ready</p>
          </div>
        </div>
      )}

      {/* E. DEPARTMENT MANAGER & TEAM LEAD */}
      {(role === 'manager' || role === 'team_lead') && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Direct Reports</span>
              <div className="p-2 rounded-lg bg-blue-50 text-[#4361EE]">
                <Users size={18} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-slate-900">
                {tenantUsers.filter(u => u.department === currentUser.department).length}
              </span>
              <span className="text-xs font-semibold text-slate-600">{currentUser.department}</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Subordinate reporting team</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Team Present Today</span>
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                <Clock size={18} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-emerald-700">92%</span>
              <span className="text-xs font-semibold text-emerald-600">On Track</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Zero unexcused absences</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Subordinate Leave Requests</span>
              <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
                <Calendar size={18} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-amber-700">
                {tenantLeaves.filter(l => l.status === 'pending').length}
              </span>
              <span className="text-xs font-semibold text-amber-600">Pending Review</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Sign-off needed before sprint cutoff</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Sprint OKR Completion</span>
              <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
                <TrendingUp size={18} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-purple-700">86.4%</span>
              <span className="text-xs font-semibold text-purple-600">Q4 Sprint</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Velocity on target for delivery</p>
          </div>
        </div>
      )}

      {/* F. TALENT RECRUITER */}
      {role === 'recruiter' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Active Requisitions</span>
              <div className="p-2 rounded-lg bg-blue-50 text-[#4361EE]">
                <Briefcase size={18} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-slate-900">{tenantJobs.length}</span>
              <span className="text-xs font-semibold text-blue-600">Live Postings</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Engineering, Design & Ops</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Pipeline Candidates</span>
              <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
                <Users size={18} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-purple-700">{tenantCandidates.length}</span>
              <span className="text-xs font-semibold text-purple-600">Active</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Across 6 Kanban stages</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Interviews Today</span>
              <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
                <Calendar size={18} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-amber-700">3</span>
              <span className="text-xs font-semibold text-amber-600">Scheduled IST</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Technical round panels</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Avg Time-to-Hire</span>
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                <Clock size={18} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-emerald-700">18.2</span>
              <span className="text-xs font-semibold text-emerald-600">Days</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">32% faster than industry norm</p>
          </div>
        </div>
      )}

      {/* G. EMPLOYEE SELF-SERVICE (ESS) */}
      {role === 'employee' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Paid Vacation Balance</span>
              <div className="p-2 rounded-lg bg-blue-50 text-[#4361EE]">
                <Calendar size={18} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-[#4361EE]">{currentUser.leaveBalances.paid}</span>
              <span className="text-xs font-semibold text-slate-500">Days available</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Accrues 1.75 days per month</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Sick / Medical Leave</span>
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                <CheckCircle2 size={18} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-emerald-700">{currentUser.leaveBalances.sick}</span>
              <span className="text-xs font-semibold text-emerald-600">Days available</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">No doctor certificate needed &lt; 2 days</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Casual Leave</span>
              <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
                <Award size={18} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-amber-700">{currentUser.leaveBalances.casual}</span>
              <span className="text-xs font-semibold text-amber-600">Days</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">For urgent personal matters</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Verified Monthly Salary</span>
              <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
                <CreditCard size={18} />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-slate-900">₹{currentUser.salaryBase.toLocaleString('en-IN')}</span>
              <span className="text-xs font-semibold text-purple-600">/ mo</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Net direct deposit verified</p>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. ROLE-TAILORED MODULAR WIDGET PANELS                         */}
      {/* ============================================================== */}

      {/* WIDGET PANEL A: MAIN APPLICATION OWNER (MULTI-COMPANY SUPER ADMIN DELEGATION HUB) */}
      {currentUser.isAppOwner && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <Crown size={20} className="text-amber-500" />
                <h2 className="text-base font-bold text-slate-900">
                  Multi-Company Super Admin Delegation & Governance Hub
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                As Platform Owner, assign and manage dedicated Company Super Admins for each client organization.
              </p>
            </div>

            <button
              onClick={() => setCurrentView('super_admin')}
              className="px-3.5 py-2 text-xs font-bold text-white bg-[#4361EE] hover:bg-blue-700 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto"
            >
              <Shield size={14} />
              <span>Open SaaS Infrastructure</span>
            </button>
          </div>

          {/* Tenants & Super Admin Delegation Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F9FC] text-slate-500 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Client Company</th>
                  <th className="py-3 px-4">Allocated Company Super Admin</th>
                  <th className="py-3 px-4">Plan Tier</th>
                  <th className="py-3 px-4">Monthly Billing</th>
                  <th className="py-3 px-4">Headcount</th>
                  <th className="py-3 px-4 text-right">Appoint / Reassign</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {tenants.map(tenant => {
                  const companySuperAdmin = users.find(u => 
                    u.role === 'tenant_super_admin' && (u.companySuperAdminTenantId === tenant.id || u.tenantId === tenant.id)
                  );
                  const isDelegating = delegatingTenantId === tenant.id;
                  const companyCandidates = users.filter(u => u.tenantId === tenant.id && !u.isAppOwner);

                  return (
                    <tr key={tenant.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        <div className="flex items-center gap-2">
                          <Building2 size={16} className="text-[#4361EE]" />
                          <span>{tenant.name}</span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">{tenant.id}</span>
                      </td>

                      <td className="py-3.5 px-4">
                        {companySuperAdmin ? (
                          <div className="flex items-center gap-2">
                            <img 
                              src={companySuperAdmin.avatar} 
                              alt={companySuperAdmin.name} 
                              className="w-7 h-7 rounded-full object-cover border border-[#4361EE]" 
                            />
                            <div>
                              <p className="font-bold text-slate-800">{companySuperAdmin.name}</p>
                              <p className="text-[10px] text-slate-400">{companySuperAdmin.email}</p>
                            </div>
                          </div>
                        ) : (
                          <span className="text-amber-600 font-semibold bg-amber-50 px-2 py-0.5 rounded text-[11px]">
                            Pending Appointment
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 font-semibold text-slate-800">
                        <span className="bg-blue-50 text-[#4361EE] px-2 py-0.5 rounded font-bold text-[10px]">
                          {tenant.plan}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-semibold text-slate-800">
                        ₹{tenant.monthlyBilling.toLocaleString('en-IN')} / mo
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-slate-800">{tenant.totalEmployees}</span>
                        <span className="text-slate-400 text-[10px]"> active</span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        {isDelegating ? (
                          <div className="flex items-center gap-1.5 justify-end">
                            <select
                              value={selectedAdminUserId}
                              onChange={(e) => setSelectedAdminUserId(e.target.value)}
                              className="p-1.5 rounded-lg border border-slate-300 text-xs bg-white text-slate-800"
                            >
                              <option value="">Select Employee...</option>
                              {companyCandidates.map(c => (
                                <option key={c.id} value={c.id}>{c.name} ({c.title})</option>
                              ))}
                            </select>
                            <button
                              onClick={() => handleAssignSuperAdmin(tenant.id)}
                              className="px-2.5 py-1.5 bg-emerald-600 text-white rounded-lg font-bold text-xs hover:bg-emerald-700 cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              onClick={() => setDelegatingTenantId(null)}
                              className="px-2 py-1.5 text-slate-500 hover:bg-slate-100 rounded-lg text-xs cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setDelegatingTenantId(tenant.id);
                              setSelectedAdminUserId(companySuperAdmin?.id || '');
                            }}
                            className="px-3 py-1.5 rounded-lg border border-[#4361EE] text-[#4361EE] hover:bg-blue-50 font-semibold text-xs transition-colors cursor-pointer"
                          >
                            {companySuperAdmin ? 'Reassign Admin' : 'Appoint Admin'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* WIDGET PANEL B: GENERAL OPERATIONS / APPROVALS / PAYROLL / ESS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Main Operational Queue tailored to role */}
        <div className="lg:col-span-2 space-y-6">
          {/* Priority Action Hub (Leaves & Attendance Approvals) */}
          {(role === 'hr_admin' || role === 'tenant_super_admin' || role === 'company_owner' || role === 'manager' || role === 'team_lead') && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <AlertCircle size={18} className="text-[#4361EE]" />
                  <h2 className="text-sm font-bold text-slate-900">
                    Priority Sign-off & Workflow Inbox ({pendingApprovalsCount} pending)
                  </h2>
                </div>
                <button 
                  onClick={() => setCurrentView('leaves')}
                  className="text-xs font-semibold text-[#4361EE] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>View All Requests</span>
                  <ChevronRight size={14} />
                </button>
              </div>

              <div className="divide-y divide-slate-100 mt-2">
                {tenantLeaves.filter(l => l.status === 'pending').length === 0 ? (
                  <p className="text-center py-6 text-xs text-slate-400">
                    No pending leave applications in {currentTenant.name}. All caught up!
                  </p>
                ) : (
                  tenantLeaves.filter(l => l.status === 'pending').slice(0, 3).map((req) => (
                    <div key={req.id} className="py-3 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-blue-50 text-[#4361EE] flex items-center justify-center font-bold text-xs flex-shrink-0">
                          {req.employeeName.charAt(0)}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-800">
                            {req.employeeName} <span className="text-slate-400 font-normal">({req.department})</span>
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Requested <span className="font-medium text-slate-700">{req.days} days ({req.leaveType})</span> • "{req.reason}"
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <button
                          onClick={() => updateLeaveStatus(req.id, 'approved', 'Authorized by manager')}
                          className="px-2.5 py-1 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg flex items-center gap-1 shadow-xs cursor-pointer"
                        >
                          <CheckCircle size={13} />
                          <span>Approve</span>
                        </button>
                        <button
                          onClick={() => updateLeaveStatus(req.id, 'rejected', 'Declined due to project deliverables')}
                          className="px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg flex items-center gap-1 cursor-pointer"
                        >
                          <XCircle size={13} />
                          <span>Reject</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Payroll Stepper Engine (For Payroll Admin & Company Super Admin) */}
          {(role === 'payroll_admin' || role === 'tenant_super_admin') && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <CreditCard size={18} className="text-[#4361EE]" />
                  <h2 className="text-sm font-bold text-slate-900">
                    Automated 8-Stage Payroll Execution Engine (Nov 2026)
                  </h2>
                </div>
                <button
                  onClick={() => setCurrentView('payroll')}
                  className="text-xs font-semibold text-[#4361EE] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>Open Full Payroll</span>
                  <ChevronRight size={14} />
                </button>
              </div>

              {/* 8-Stage Visual Stepper */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800">
                  <span className="text-[10px] font-bold block uppercase">Step 1: Bio-Sync</span>
                  <span className="font-extrabold">Completed</span>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800">
                  <span className="text-[10px] font-bold block uppercase">Step 2: LOP & Leaves</span>
                  <span className="font-extrabold">Reconciled</span>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800">
                  <span className="text-[10px] font-bold block uppercase">Step 3: Allowances</span>
                  <span className="font-extrabold">Calculated</span>
                </div>
                <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200 text-[#4361EE]">
                  <span className="text-[10px] font-bold block uppercase">Step 4: PF & TDS</span>
                  <span className="font-extrabold">Verified</span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-slate-800">Bank Transfer Batch File: HDFC_NEFT_NOV2026.txt</p>
                  <p className="text-[11px] text-slate-500">Total Net Disbursal: ₹{currentPayroll.totalNet.toLocaleString('en-IN')}</p>
                </div>
                <button
                  onClick={() => showToast('Encrypted NEFT batch exported for corporate bank portal upload.')}
                  className="px-3 py-1.5 bg-[#4361EE] text-white rounded-lg font-bold hover:bg-blue-700 transition-colors cursor-pointer"
                >
                  Download NEFT Batch
                </button>
              </div>
            </div>
          )}

          {/* Department Attendance Matrix */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Users size={16} className="text-[#4361EE]" />
                <span>Departmental Workforce Distribution</span>
              </h2>
              <button 
                onClick={() => setCurrentView('employees')}
                className="text-xs font-semibold text-[#4361EE] hover:underline cursor-pointer"
              >
                View Roster
              </button>
            </div>

            <div className="mt-3 space-y-3">
              {[
                { name: 'Engineering', count: tenantUsers.filter(u => u.department === 'Engineering').length || 4, pct: 40 },
                { name: 'Design', count: tenantUsers.filter(u => u.department === 'Design').length || 1, pct: 15 },
                { name: 'Marketing', count: tenantUsers.filter(u => u.department === 'Marketing').length || 2, pct: 20 },
                { name: 'Human Resources', count: tenantUsers.filter(u => u.department === 'Human Resources').length || 2, pct: 15 },
                { name: 'Finance & Payroll', count: tenantUsers.filter(u => u.department === 'Finance & Payroll').length || 1, pct: 10 }
              ].map(dept => (
                <div key={dept.name}>
                  <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                    <span>{dept.name}</span>
                    <span className="text-slate-500">{dept.count} Members ({dept.pct}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-[#4361EE] h-1.5 rounded-full" style={{ width: `${dept.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Personal Card, ESS & Security Shield */}
        <div className="space-y-6">
          {/* User Profile Card */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5">
            <h2 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
              <UserCheck size={16} className="text-[#4361EE]" />
              <span>Active Profile Information</span>
            </h2>

            <div className="flex items-center gap-3.5 mt-3">
              <img 
                src={currentUser.avatar} 
                alt={currentUser.name} 
                className="w-12 h-12 rounded-xl object-cover border-2 border-[#4361EE]/40"
              />
              <div>
                <p className="text-sm font-bold text-slate-900">{currentUser.name}</p>
                <p className="text-xs text-slate-500">{currentUser.title}</p>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="text-[10px] bg-slate-100 text-slate-600 font-mono px-1.5 py-0.5 rounded">
                    {currentUser.employeeCode}
                  </span>
                  <span className="text-[10px] bg-blue-50 text-[#4361EE] font-semibold px-1.5 py-0.5 rounded uppercase">
                    {currentUser.role.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>
            </div>

            {/* Leave Balance Counters */}
            <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-100 text-center">
              <div className="bg-slate-50 p-2 rounded-lg">
                <span className="text-[10px] text-slate-400 block font-semibold">Paid Vacation</span>
                <span className="text-sm font-bold text-[#4361EE]">{currentUser.leaveBalances.paid}d</span>
              </div>
              <div className="bg-slate-50 p-2 rounded-lg">
                <span className="text-[10px] text-slate-400 block font-semibold">Sick Leave</span>
                <span className="text-sm font-bold text-emerald-600">{currentUser.leaveBalances.sick}d</span>
              </div>
              <div className="bg-slate-50 p-2 rounded-lg">
                <span className="text-[10px] text-slate-400 block font-semibold">Casual</span>
                <span className="text-sm font-bold text-amber-600">{currentUser.leaveBalances.casual}d</span>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <button
                onClick={() => setCurrentView('leaves')}
                className="w-full py-2 px-3 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center justify-between cursor-pointer"
              >
                <span>Apply for Vacation / Leave</span>
                <ChevronRight size={14} className="text-slate-400" />
              </button>
              <button
                onClick={() => setCurrentView('payroll')}
                className="w-full py-2 px-3 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center justify-between cursor-pointer"
              >
                <span>Download Latest Payslip (PDF)</span>
                <ChevronRight size={14} className="text-slate-400" />
              </button>
            </div>
          </div>

          {/* Cryptographic Multi-Tenant Security Shield */}
          <div className="bg-[#14213D] text-white rounded-xl p-5 shadow-xs space-y-3">
            <div className="flex items-center gap-2">
              <Shield size={18} className="text-[#4361EE]" />
              <span className="text-xs font-bold uppercase tracking-wider text-blue-200">
                Cryptographic Tenant Shield
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Workforce records, employee PII, and payroll calculations are strictly sealed within the <strong>{currentTenant.name}</strong> security partition.
            </p>
            <div className="pt-2 border-t border-slate-700/60 flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                <CheckCircle2 size={12} />
                <span>Isolated DB Active</span>
              </span>
              <span>AES-256 GCM</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
