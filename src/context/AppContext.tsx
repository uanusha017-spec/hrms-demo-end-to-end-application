import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  User, 
  Tenant, 
  UserRole, 
  TenantId, 
  AttendanceRecord, 
  LeaveRequest, 
  PayrollCycle, 
  PayslipItem, 
  JobOpening, 
  Candidate, 
  ExpenseClaim, 
  AuditLog, 
  CompanyAsset, 
  HelpdeskTicket, 
  SaaSCompanyBilling,
  ClientDemoBooking,
  DemoBookingStatus,
  DispatchedClientEmail,
  AppNotification
} from '../types';
import { 
  INITIAL_TENANTS, 
  INITIAL_USERS, 
  INITIAL_ATTENDANCE, 
  INITIAL_LEAVES, 
  INITIAL_PAYROLL_CYCLES, 
  INITIAL_PAYSLIPS, 
  INITIAL_JOBS, 
  INITIAL_CANDIDATES, 
  INITIAL_EXPENSES, 
  INITIAL_AUDIT_LOGS, 
  INITIAL_ASSETS, 
  INITIAL_HELPDESK, 
  INITIAL_SAAS_BILLINGS,
  INITIAL_DEMO_BOOKINGS,
  INITIAL_NOTIFICATIONS
} from '../data/mockData';

export type AppView = 
  | 'public_website' 
  | 'super_admin' 
  | 'dashboard' 
  | 'employees' 
  | 'attendance' 
  | 'leaves' 
  | 'payroll' 
  | 'recruitment' 
  | 'performance' 
  | 'expenses' 
  | 'assets' 
  | 'helpdesk' 
  | 'audit_logs' 
  | 'reports' 
  | 'settings' 
  | 'mobile_preview'
  | 'demo_bookings'
  | 'spec_document';

interface AppContextType {
  // Current session & view
  currentView: AppView;
  setCurrentView: (view: AppView) => void;
  currentUser: User;
  setCurrentUser: (user: User) => void;
  currentTenant: Tenant;
  setCurrentTenant: (tenant: Tenant) => void;
  tenants: Tenant[];
  users: User[];
  
  // Role switcher helper
  switchRole: (role: UserRole) => void;
  switchTenant: (tenantId: TenantId) => void;
  
  // Attendance operations
  attendance: AttendanceRecord[];
  checkInCurrentEmployee: () => void;
  checkOutCurrentEmployee: () => void;
  requestAttendanceCorrection: (date: string, reason: string) => void;
  approveAttendanceCorrection: (recordId: string) => void;
  
  // Leaves
  leaves: LeaveRequest[];
  applyLeave: (leaveType: LeaveRequest['leaveType'], startDate: string, endDate: string, days: number, reason: string) => void;
  updateLeaveStatus: (leaveId: string, status: 'approved' | 'rejected', notes?: string) => void;
  
  // Payroll
  payrollCycles: PayrollCycle[];
  payslips: PayslipItem[];
  runPayrollValidation: (cycleId: string) => void;
  approvePayrollCycle: (cycleId: string) => void;
  publishPayrollCycle: (cycleId: string) => void;
  
  // ATS Recruitment
  jobs: JobOpening[];
  candidates: Candidate[];
  addJobOpening: (job: Omit<JobOpening, 'id' | 'tenantId' | 'applicantsCount' | 'postedDate'>) => void;
  updateCandidateStage: (candidateId: string, newStage: Candidate['stage']) => void;
  
  // Expenses
  expenses: ExpenseClaim[];
  addExpense: (category: ExpenseClaim['category'], amount: number, merchant: string, description: string) => void;
  approveExpense: (id: string) => void;
  
  // Tickets & Assets
  tickets: HelpdeskTicket[];
  addTicket: (category: HelpdeskTicket['category'], subject: string, priority: HelpdeskTicket['priority']) => void;
  assets: CompanyAsset[];
  
  // SaaS Admin Data & Client Tenant Registration
  saasBillings: SaaSCompanyBilling[];
  updateCompanyStatus: (companyId: string, status: SaaSCompanyBilling['status']) => void;
  registerNewTenant: (data: {
    name: string;
    domain: string;
    plan: 'Growth' | 'Professional' | 'Enterprise';
    currency: string;
    timezone: string;
    adminName: string;
    adminEmail: string;
    seatLimit: number;
    initialEmployeesCount: number;
  }) => void;
  
  // Authentication & Security Gate
  isAuthenticated: boolean;
  login: (email: string, role?: UserRole) => boolean;
  logout: () => void;
  
  // Audit Logs
  auditLogs: AuditLog[];
  logAction: (action: string, resource: string, severity?: AuditLog['severity']) => void;

  // Search & Global quick actions
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  notificationsCount: number;
  clearNotifications: () => void;
  notificationsList: AppNotification[];
  addTenantNotification: (notification: { tenantId?: string; title: string; category?: AppNotification['category']; priority?: 'normal' | 'urgent' }) => void;

  // Mobile drawer responsiveness
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;

  // Client Demo Bookings & Genuine Client Verification
  demoBookings: ClientDemoBooking[];
  isBookDemoModalOpen: boolean;
  setIsBookDemoModalOpen: (open: boolean) => void;
  activeDemoRequestForVerification: ClientDemoBooking | null;
  setActiveDemoRequestForVerification: (booking: ClientDemoBooking | null) => void;
  submitDemoBooking: (data: {
    fullName: string;
    workEmail: string;
    phone: string;
    companyName: string;
    companyWebsite: string;
    companySize: '1-20' | '21-50' | '51-200' | '201-1000' | '1000+';
    currentHrms: string;
    selectedModules: string[];
    preferredDate: string;
    preferredTimeSlot: string;
    timezone: string;
    notes?: string;
  }) => ClientDemoBooking;
  verifyDemoBookingEmail: (bookingId: string, token: string) => { success: boolean; message: string };
  resendDemoVerificationEmail: (bookingId: string) => string;
  updateDemoBookingStatus: (bookingId: string, status: DemoBookingStatus, notes?: string) => void;
  deleteDemoBooking: (bookingId: string) => void;

  // Dynamic Email Dispatching with all details
  dispatchedEmails: DispatchedClientEmail[];
  activeDispatchedEmailModal: DispatchedClientEmail | null;
  setActiveDispatchedEmailModal: (email: DispatchedClientEmail | null) => void;
  sendDynamicClientEmail: (data: {
    recipientEmail: string;
    recipientName?: string;
    companyName?: string;
    companySize?: '1-20' | '21-50' | '51-200' | '201-1000' | '1000+';
    primaryModules?: string[];
  }) => DispatchedClientEmail;
  activateDynamicTenantFromEmail: (dispatchedEmailId: string) => void;

  // Toast alert feedback
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tenants, setTenants] = useState<Tenant[]>(() => {
    const saved = localStorage.getItem('nattonflow_tenants');
    return saved ? JSON.parse(saved) : INITIAL_TENANTS;
  });
  
  const [currentTenant, setCurrentTenant] = useState<Tenant>(tenants[0]);
  const [currentView, setCurrentView] = useState<AppView>('dashboard');
  
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('nattonflow_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  // Default login: HR Admin for richest overview, can easily switch via top role bar
  const [currentUser, setCurrentUser] = useState<User>(() => {
    return users.find(u => u.role === 'hr_admin') || users[0];
  });

  const [attendance, setAttendance] = useState<AttendanceRecord[]>(INITIAL_ATTENDANCE);
  const [leaves, setLeaves] = useState<LeaveRequest[]>(INITIAL_LEAVES);
  const [payrollCycles, setPayrollCycles] = useState<PayrollCycle[]>(INITIAL_PAYROLL_CYCLES);
  const [payslips, setPayslips] = useState<PayslipItem[]>(INITIAL_PAYSLIPS);
  const [jobs, setJobs] = useState<JobOpening[]>(INITIAL_JOBS);
  const [candidates, setCandidates] = useState<Candidate[]>(INITIAL_CANDIDATES);
  const [expenses, setExpenses] = useState<ExpenseClaim[]>(INITIAL_EXPENSES);
  const [assets] = useState<CompanyAsset[]>(INITIAL_ASSETS);
  const [tickets, setTickets] = useState<HelpdeskTicket[]>(INITIAL_HELPDESK);
  const [saasBillings, setSaasBillings] = useState<SaaSCompanyBilling[]>(INITIAL_SAAS_BILLINGS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);
  
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const saved = localStorage.getItem('nattonflow_auth');
    return saved !== null ? JSON.parse(saved) : true;
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [demoBookings, setDemoBookings] = useState<ClientDemoBooking[]>(() => {
    const saved = localStorage.getItem('nattonflow_demo_bookings');
    return saved ? JSON.parse(saved) : INITIAL_DEMO_BOOKINGS;
  });

  useEffect(() => {
    localStorage.setItem('nattonflow_demo_bookings', JSON.stringify(demoBookings));
  }, [demoBookings]);

  const [isBookDemoModalOpen, setIsBookDemoModalOpen] = useState(false);
  const [activeDemoRequestForVerification, setActiveDemoRequestForVerification] = useState<ClientDemoBooking | null>(null);
  
  const [dispatchedEmails, setDispatchedEmails] = useState<DispatchedClientEmail[]>(() => {
    const saved = localStorage.getItem('nattonflow_dispatched_emails');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'mail-initial-1',
        recipientName: 'Victoria Sterling',
        recipientEmail: 'victoria.sterling@meridianfintech.com',
        companyName: 'Meridian FinTech Solutions',
        companyDomain: 'meridianfintech.com',
        workspaceUrl: 'https://meridian-fintech.nattonflow.hr/workspace',
        assignedArchitect: 'Marcus Vance (Enterprise Solutions Architect)',
        assignedArchitectEmail: 'marcus.vance@nattonflow.com',
        plan: 'Enterprise',
        seatsAllocated: 250,
        verificationToken: '582914',
        activeModules: ['Automated 8-Stage Payroll', 'Biometric Attendance', 'Time Off & Leave', 'Performance & OKRs'],
        sentAt: '2026-11-10T14:20:00Z',
        status: 'sent',
        tenantId: 'tenant-acme'
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('nattonflow_dispatched_emails', JSON.stringify(dispatchedEmails));
  }, [dispatchedEmails]);

  const [activeDispatchedEmailModal, setActiveDispatchedEmailModal] = useState<DispatchedClientEmail | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [allNotifications, setAllNotifications] = useState<AppNotification[]>(() => {
    try {
      const saved = localStorage.getItem('nattonflow_notifications_v2');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_NOTIFICATIONS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('nattonflow_notifications_v2', JSON.stringify(allNotifications));
    } catch (e) {}
  }, [allNotifications]);

  // Dynamic Multi-Tenant Isolation: strictly isolate notifications to the active company workspace
  const tenantNotifications = allNotifications.filter(n => 
    currentUser.role === 'super_admin' ? (n.tenantId === currentTenant.id || !n.tenantId) : (n.tenantId === currentTenant.id)
  );

  const notificationsCount = tenantNotifications.filter(n => !n.read).length;

  const clearNotifications = () => {
    setAllNotifications(prev => prev.map(n => n.tenantId === currentTenant.id ? { ...n, read: true } : n));
    showToast(`Marked ${currentTenant.name} notifications as read.`);
  };

  const addTenantNotification = (data: { tenantId?: string; title: string; category?: AppNotification['category']; priority?: 'normal' | 'urgent' }) => {
    const targetTenantId = data.tenantId || currentTenant.id;
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      tenantId: targetTenantId,
      title: data.title,
      time: 'Just now',
      read: false,
      category: data.category || 'security',
      priority: data.priority || 'normal'
    };
    setAllNotifications(prev => [newNotif, ...prev]);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const logAction = (action: string, resource: string, severity: AuditLog['severity'] = 'low') => {
    const newLog: AuditLog = {
      id: `aud-${Date.now()}`,
      tenantId: currentTenant.id,
      actorName: currentUser.name,
      actorRole: currentUser.role.replace('_', ' ').toUpperCase(),
      action,
      resource,
      ipAddress: '198.51.100.' + Math.floor(Math.random() * 50 + 10),
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      severity
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const switchRole = (role: UserRole) => {
    const match = users.find(u => u.role === role);
    if (match) {
      setCurrentUser(match);
      logAction('USER_ROLE_SWITCHED', `Switched context to ${role}`, 'low');
      showToast(`Switched active profile to ${match.name} (${match.role.replace('_', ' ')})`);
      
      // Auto-route super_admin to super_admin platform view
      if (role === 'super_admin') {
        setCurrentView('super_admin');
      } else if (currentView === 'super_admin') {
        setCurrentView('dashboard');
      }
    }
  };

  const switchTenant = (tenantId: TenantId) => {
    const target = tenants.find(t => t.id === tenantId);
    if (target) {
      setCurrentTenant(target);
      logAction('TENANT_SWITCHED', `Switched active company to ${target.name}`, 'medium');
      showToast(`Active organization set to: ${target.name}`);
    }
  };

  const checkInCurrentEmployee = () => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const todayStr = now.toISOString().split('T')[0];

    // Check if record exists
    const existing = attendance.find(a => a.employeeId === currentUser.id && a.date === todayStr);
    if (existing) {
      showToast('You are already checked in for today!');
      return;
    }

    const newRecord: AttendanceRecord = {
      id: `att-${Date.now()}`,
      tenantId: currentTenant.id,
      employeeId: currentUser.id,
      employeeName: currentUser.name,
      department: currentUser.department,
      date: todayStr,
      checkIn: timeStr,
      checkOut: null,
      status: 'present',
      workHours: 0.1,
      location: 'Web Portal (Secure Geo-Fence)',
      ipAddress: '198.51.100.22'
    };

    setAttendance(prev => [newRecord, ...prev]);
    logAction('EMPLOYEE_CHECKED_IN', `Check-in recorded at ${timeStr}`, 'low');
    addTenantNotification({
      tenantId: currentTenant.id,
      category: 'attendance',
      title: `${currentUser.name} clocked in at ${timeStr} (Geo-verified)`
    });
    showToast(`Checked in successfully at ${timeStr}! Have a great day.`);
  };

  const checkOutCurrentEmployee = () => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const todayStr = now.toISOString().split('T')[0];

    let found = false;
    setAttendance(prev => prev.map(rec => {
      if (rec.employeeId === currentUser.id && (!rec.checkOut || rec.checkOut === '-')) {
        found = true;
        return {
          ...rec,
          checkOut: timeStr,
          workHours: Math.max(rec.workHours, 8.2)
        };
      }
      return rec;
    }));

    if (found) {
      logAction('EMPLOYEE_CHECKED_OUT', `Check-out recorded at ${timeStr}`, 'low');
      addTenantNotification({
        tenantId: currentTenant.id,
        category: 'attendance',
        title: `${currentUser.name} clocked out at ${timeStr}`
      });
      showToast(`Checked out successfully at ${timeStr}!`);
    } else {
      showToast('No active check-in session found for checkout.');
    }
  };

  const requestAttendanceCorrection = (date: string, reason: string) => {
    setAttendance(prev => prev.map(rec => {
      if (rec.employeeId === currentUser.id && (rec.date === date || !date)) {
        return {
          ...rec,
          correctionRequested: true,
          correctionReason: reason,
          correctionStatus: 'pending'
        };
      }
      return rec;
    }));
    logAction('ATTENDANCE_CORRECTION_REQUESTED', `Date: ${date}, Reason: ${reason}`, 'low');
    addTenantNotification({
      tenantId: currentTenant.id,
      category: 'attendance',
      title: `${currentUser.name} submitted attendance regularization request (${date || 'Today'})`
    });
    showToast('Attendance regularization request submitted to your reporting manager.');
  };

  const approveAttendanceCorrection = (recordId: string) => {
    setAttendance(prev => prev.map(rec => {
      if (rec.id === recordId) {
        return {
          ...rec,
          status: 'present',
          correctionStatus: 'approved'
        };
      }
      return rec;
    }));
    logAction('ATTENDANCE_CORRECTION_APPROVED', `Record ID: ${recordId}`, 'medium');
    addTenantNotification({
      tenantId: currentTenant.id,
      category: 'attendance',
      title: `Attendance regularization approved for staff member`
    });
    showToast('Attendance regularization approved and synchronized to payroll.');
  };

  const applyLeave = (
    leaveType: LeaveRequest['leaveType'], 
    startDate: string, 
    endDate: string, 
    days: number, 
    reason: string
  ) => {
    const newLeave: LeaveRequest = {
      id: `lv-${Date.now()}`,
      tenantId: currentTenant.id,
      employeeId: currentUser.id,
      employeeName: currentUser.name,
      department: currentUser.department,
      leaveType,
      startDate,
      endDate,
      days,
      reason,
      status: 'pending',
      appliedOn: new Date().toISOString().split('T')[0],
      approverId: currentUser.managerId || 'usr-mgr-1',
      approverName: currentUser.managerName || 'Rachel K. Albright'
    };

    setLeaves(prev => [newLeave, ...prev]);
    logAction('LEAVE_APPLICATION_SUBMITTED', `${days} days ${leaveType} (${startDate} to ${endDate})`, 'low');
    addTenantNotification({
      tenantId: currentTenant.id,
      category: 'leave',
      title: `${currentUser.name} applied for ${days} days ${leaveType} (${currentUser.department})`
    });
    showToast(`Leave request for ${days} day(s) submitted for manager approval.`);
  };

  const updateLeaveStatus = (leaveId: string, status: 'approved' | 'rejected', notes?: string) => {
    setLeaves(prev => prev.map(lv => {
      if (lv.id === leaveId) {
        return {
          ...lv,
          status,
          approvalNotes: notes || (status === 'approved' ? 'Approved by Manager' : 'Declined due to coverage constraints')
        };
      }
      return lv;
    }));
    logAction(`LEAVE_${status.toUpperCase()}`, `Leave request #${leaveId} set to ${status}`, 'medium');
    addTenantNotification({
      tenantId: currentTenant.id,
      category: 'leave',
      title: `Leave request #${leaveId.slice(-4)} was ${status} by ${currentUser.name}`
    });
    showToast(`Leave request ${status} successfully.`);
  };

  const runPayrollValidation = (cycleId: string) => {
    setPayrollCycles(prev => prev.map(cycle => {
      if (cycle.id === cycleId) {
        return {
          ...cycle,
          status: 'validated',
          warningsCount: 1
        };
      }
      return cycle;
    }));
    logAction('PAYROLL_VALIDATION_COMPLETED', `Engine verified 10 active employee ledger rows.`, 'medium');
    addTenantNotification({
      tenantId: currentTenant.id,
      category: 'payroll',
      title: `Payroll checks passed: 8-stage calculation synchronized`
    });
    showToast('Automated payroll checks passed! 1 non-blocking notice flagged for review.');
  };

  const approvePayrollCycle = (cycleId: string) => {
    setPayrollCycles(prev => prev.map(cycle => {
      if (cycle.id === cycleId) {
        return {
          ...cycle,
          status: 'approved'
        };
      }
      return cycle;
    }));
    logAction('PAYROLL_APPROVED_BY_ADMIN', `Cycle #${cycleId} authorized for release.`, 'high');
    addTenantNotification({
      tenantId: currentTenant.id,
      category: 'payroll',
      priority: 'urgent',
      title: `Payroll authorized by Finance Admin for disbursement`
    });
    showToast('Payroll authorized! Ready for one-click publishing and bank ACH export.');
  };

  const publishPayrollCycle = (cycleId: string) => {
    setPayrollCycles(prev => prev.map(cycle => {
      if (cycle.id === cycleId) {
        return {
          ...cycle,
          status: 'published',
          processedAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
        };
      }
      return cycle;
    }));

    setPayslips(prev => prev.map(slip => {
      if (slip.payrollCycleId === cycleId) {
        return { ...slip, status: 'published' };
      }
      return slip;
    }));

    logAction('PAYROLL_PUBLISHED_TO_EMPLOYEES', `Direct deposits released and payslips sent to ESS.`, 'high');
    addTenantNotification({
      tenantId: currentTenant.id,
      category: 'payroll',
      priority: 'urgent',
      title: `Official payslips published and released to ${currentTenant.name} employees`
    });
    showToast('Payroll published! Employees can now download official digital payslips.');
  };

  const addJobOpening = (jobData: Omit<JobOpening, 'id' | 'tenantId' | 'applicantsCount' | 'postedDate'>) => {
    const newJob: JobOpening = {
      ...jobData,
      id: `job-${Date.now()}`,
      tenantId: currentTenant.id,
      applicantsCount: 0,
      postedDate: new Date().toISOString().split('T')[0]
    };
    setJobs(prev => [newJob, ...prev]);
    logAction('JOB_REQUISITION_POSTED', `Job: ${jobData.title} in ${jobData.department}`, 'medium');
    addTenantNotification({
      tenantId: currentTenant.id,
      category: 'recruitment',
      title: `New job opened: ${jobData.title} (${jobData.department})`
    });
    showToast(`Job listing "${jobData.title}" published to careers board.`);
  };

  const updateCandidateStage = (candidateId: string, newStage: Candidate['stage']) => {
    const matching = candidates.find(c => c.id === candidateId);
    setCandidates(prev => prev.map(cand => {
      if (cand.id === candidateId) {
        return { ...cand, stage: newStage };
      }
      return cand;
    }));
    logAction('CANDIDATE_PIPELINE_MOVED', `Candidate #${candidateId} advanced to ${newStage}`, 'low');
    addTenantNotification({
      tenantId: currentTenant.id,
      category: 'recruitment',
      title: `${matching?.name || 'Candidate'} advanced to stage: ${newStage.toUpperCase()}`
    });
    showToast(`Candidate moved to ${newStage}.`);
  };

  const addExpense = (category: ExpenseClaim['category'], amount: number, merchant: string, description: string) => {
    const newExp: ExpenseClaim = {
      id: `exp-${Date.now()}`,
      tenantId: currentTenant.id,
      employeeId: currentUser.id,
      employeeName: currentUser.name,
      department: currentUser.department,
      category,
      amount,
      merchant,
      date: new Date().toISOString().split('T')[0],
      status: 'pending',
      description
    };
    setExpenses(prev => [newExp, ...prev]);
    logAction('EXPENSE_SUBMITTED', `$${amount} for ${merchant} (${category})`, 'low');
    showToast(`Expense claim for $${amount} submitted for reimbursement.`);
  };

  const approveExpense = (id: string) => {
    setExpenses(prev => prev.map(exp => {
      if (exp.id === id) {
        return { ...exp, status: 'approved' };
      }
      return exp;
    }));
    logAction('EXPENSE_CLAIM_APPROVED', `Claim #${id} approved for payment processing.`, 'low');
    showToast('Expense claim approved.');
  };

  const addTicket = (category: HelpdeskTicket['category'], subject: string, priority: HelpdeskTicket['priority']) => {
    const newTkt: HelpdeskTicket = {
      id: `tkt-${Date.now()}`,
      tenantId: currentTenant.id,
      employeeId: currentUser.id,
      employeeName: currentUser.name,
      category,
      subject,
      status: 'open',
      priority,
      createdAt: new Date().toISOString().split('T')[0]
    };
    setTickets(prev => [newTkt, ...prev]);
    logAction('HELPDESK_TICKET_CREATED', `Category: ${category}, Subject: ${subject}`, 'low');
    showToast('HR Helpdesk ticket submitted. Average response time: < 4 hours.');
  };

  const updateCompanyStatus = (companyId: string, status: SaaSCompanyBilling['status']) => {
    setSaasBillings(prev => prev.map(comp => {
      if (comp.id === companyId) {
        return { ...comp, status };
      }
      return comp;
    }));
    logAction('SAAS_TENANT_STATUS_MODIFIED', `Company #${companyId} status altered to ${status}`, 'critical');
    showToast(`Tenant status updated to ${status}.`);
  };

  const login = (email: string, role?: UserRole): boolean => {
    let matchedUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!matchedUser && role) {
      matchedUser = users.find(u => u.role === role);
    }
    if (!matchedUser) {
      matchedUser = users.find(u => u.role === 'hr_admin') || users[0];
    }
    
    if (matchedUser) {
      setCurrentUser(matchedUser);
      const userTenant = tenants.find(t => t.id === matchedUser!.tenantId) || tenants[0];
      setCurrentTenant(userTenant);
      setIsAuthenticated(true);
      localStorage.setItem('nattonflow_auth', 'true');
      logAction('USER_AUTHENTICATED', `User ${matchedUser.email} logged in with verified 2FA`, 'low');
      showToast(`Welcome back, ${matchedUser.name}!`);
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
    localStorage.setItem('nattonflow_auth', 'false');
    logAction('USER_LOGGED_OUT', `User ${currentUser.email} ended active session`, 'low');
    showToast('You have been logged out securely.');
  };

  const registerNewTenant = (data: {
    name: string;
    domain: string;
    plan: 'Growth' | 'Professional' | 'Enterprise';
    currency: string;
    timezone: string;
    adminName: string;
    adminEmail: string;
    seatLimit: number;
    initialEmployeesCount: number;
  }) => {
    const slug = data.name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');
    const newTenantId = `tenant-${slug.slice(0, 15)}-${Date.now().toString().slice(-4)}`;

    const monthlyCost = data.plan === 'Enterprise' ? 2500 : data.plan === 'Professional' ? 1200 : 500;

    const newTenant: Tenant = {
      id: newTenantId,
      name: data.name,
      slug,
      domain: data.domain,
      plan: data.plan,
      status: 'active',
      currency: data.currency,
      timezone: data.timezone,
      totalEmployees: data.initialEmployeesCount || 1,
      createdAt: new Date().toISOString().split('T')[0],
      monthlyBilling: monthlyCost,
      securitySettings: {
        enforceMfa: true,
        ipWhitelistEnabled: false,
        sessionTimeoutMinutes: 30,
        auditLogsRetentionDays: 365
      }
    };

    // Create Company Owner Admin for this new client tenant
    const newOwnerUser: User = {
      id: `usr-owner-${Date.now()}`,
      tenantId: newTenantId,
      name: data.adminName || `${data.name} Admin`,
      email: data.adminEmail || `admin@${data.domain}`,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      role: 'company_owner',
      title: 'Managing Director & Client Administrator',
      department: 'Executive Leadership',
      employeeCode: `${data.name.slice(0, 3).toUpperCase()}-001`,
      phone: '+91 98765 43210',
      joinDate: new Date().toISOString().split('T')[0],
      salaryBase: data.currency.includes('INR') ? 175000 : 15000,
      leaveBalances: { paid: 25, sick: 12, casual: 6, unpaid: 0 },
      status: 'active'
    };

    // Create SaaS Billing ledger entry
    const newBillingEntry: SaaSCompanyBilling = {
      id: `bill-${Date.now()}`,
      companyName: data.name,
      plan: data.plan,
      status: 'active',
      activeSeats: data.initialEmployeesCount || 1,
      seatLimit: data.seatLimit || 50,
      monthlyRevenue: monthlyCost,
      renewalDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
      mfaCompliance: 100,
      storageUsedGb: 2.5
    };

    setTenants(prev => [newTenant, ...prev]);
    setUsers(prev => [newOwnerUser, ...prev]);
    setSaasBillings(prev => [newBillingEntry, ...prev]);

    // Automatically switch active tenant to the newly registered client
    setCurrentTenant(newTenant);
    logAction('TENANT_PROVISIONED', `New client organization ${data.name} created under ${data.plan} plan`, 'critical');
    showToast(`Client Organization "${data.name}" provisioned successfully!`);
  };

  const submitDemoBooking = (data: {
    fullName: string;
    workEmail: string;
    phone: string;
    companyName: string;
    companyWebsite: string;
    companySize: '1-20' | '21-50' | '51-200' | '201-1000' | '1000+';
    currentHrms: string;
    selectedModules: string[];
    preferredDate: string;
    preferredTimeSlot: string;
    timezone: string;
    notes?: string;
  }) => {
    const emailDomain = data.workEmail.split('@')[1]?.toLowerCase().trim() || '';
    const disposableDomains = ['tempmail.com', 'tempmail.ninja', 'mailinator.com', '10minutemail.com', 'guerrillamail.com', 'trashmail.com', 'yopmail.com', 'test.com', 'dummy.com', 'example.com'];
    const freePersonalDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'icloud.com', 'aol.com', 'zoho.com', 'proton.me'];
    
    const isDisposable = disposableDomains.includes(emailDomain);
    const isFree = freePersonalDomains.includes(emailDomain);
    const isCorporate = !isDisposable && !isFree && emailDomain.includes('.') && emailDomain.length > 3;

    // Intelligent Genuine Client Lead Scoring (0-100)
    let score = 50;
    if (isCorporate) score += 30;
    else if (!isDisposable) score += 8;
    else score = 15; // penalize disposable dummy accounts

    if (data.companySize === '1000+') score += 15;
    else if (data.companySize === '201-1000') score += 12;
    else if (data.companySize === '51-200') score += 8;
    else score += 4;

    score += Math.min(10, data.selectedModules.length * 2);
    if (data.companyWebsite && data.companyWebsite.length > 5) score += 5;
    score = Math.max(10, Math.min(99, score));

    // 6-digit verification OTP token
    const token = Math.floor(100000 + Math.random() * 900000).toString();
    const companySlug = data.companyName.toLowerCase().replace(/[^a-z0-9]/g, '-').slice(0, 15);
    const meetingLink = `https://meet.nattonflow.com/demo-${companySlug}-${Math.random().toString(36).substring(2, 6)}`;

    const newBooking: ClientDemoBooking = {
      id: `demo-req-${Date.now()}`,
      ...data,
      status: isDisposable ? 'rejected_dummy' : 'pending_verification',
      verificationToken: token,
      verificationSentAt: new Date().toISOString(),
      leadScore: score,
      isCorporateEmail: isCorporate,
      meetingLink,
      assignedSalesEngineer: data.timezone.includes('America') 
        ? 'Marcus Vance (Enterprise Solutions Architect)' 
        : data.timezone.includes('Europe') 
          ? 'David Chen (Senior Enterprise Architect)' 
          : 'Elena Rostova (Lead HR Tech Specialist)',
      createdAt: new Date().toISOString(),
      clientIp: '198.51.100.82'
    };

    setDemoBookings(prev => [newBooking, ...prev]);
    setActiveDemoRequestForVerification(newBooking);
    logAction('DEMO_REQUEST_RECEIVED', `Live demo requested by ${data.fullName} at ${data.companyName} (${data.workEmail})`, 'medium');
    showToast(`Verification code sent to ${data.workEmail}. Check your inbox!`);
    return newBooking;
  };

  const verifyDemoBookingEmail = (bookingId: string, token: string) => {
    const booking = demoBookings.find(b => b.id === bookingId);
    if (!booking) {
      return { success: false, message: 'Booking request not found' };
    }

    if (booking.verificationToken.trim() === token.trim()) {
      const updated: ClientDemoBooking = {
        ...booking,
        status: 'scheduled',
        verifiedAt: new Date().toISOString(),
        leadScore: Math.min(100, booking.leadScore + 10)
      };
      setDemoBookings(prev => prev.map(b => b.id === bookingId ? updated : b));
      setActiveDemoRequestForVerification(updated);
      logAction('CLIENT_EMAIL_VERIFIED', `Verified genuine client email for ${booking.workEmail} (${booking.companyName})`, 'low');
      showToast(`Email verified! Demo session confirmed with ${updated.assignedSalesEngineer}.`);
      return { success: true, message: 'Verification successful! Demo confirmed.' };
    } else {
      return { success: false, message: 'Invalid 6-digit verification code. Please check the code in your simulated email inbox.' };
    }
  };

  const resendDemoVerificationEmail = (bookingId: string) => {
    const newToken = Math.floor(100000 + Math.random() * 900000).toString();
    setDemoBookings(prev => prev.map(b => {
      if (b.id === bookingId) {
        return {
          ...b,
          verificationToken: newToken,
          verificationSentAt: new Date().toISOString()
        };
      }
      return b;
    }));
    const updated = demoBookings.find(b => b.id === bookingId);
    if (updated) {
      setActiveDemoRequestForVerification({ 
        ...updated, 
        verificationToken: newToken, 
        verificationSentAt: new Date().toISOString() 
      });
    }
    showToast(`New 6-digit verification code dispatched to email.`);
    return newToken;
  };

  const updateDemoBookingStatus = (bookingId: string, status: DemoBookingStatus, notes?: string) => {
    setDemoBookings(prev => prev.map(b => {
      if (b.id === bookingId) {
        return {
          ...b,
          status,
          notes: notes ? `${b.notes || ''} [Update: ${notes}]` : b.notes
        };
      }
      return b;
    }));
    logAction('DEMO_STATUS_UPDATED', `Demo booking ${bookingId} status changed to ${status}`, 'low');
    showToast(`Demo booking status updated to ${status.replace('_', ' ').toUpperCase()}`);
  };

  const deleteDemoBooking = (bookingId: string) => {
    setDemoBookings(prev => prev.filter(b => b.id !== bookingId));
    showToast('Demo request record removed.');
  };

  const sendDynamicClientEmail = (data: {
    recipientEmail: string;
    recipientName?: string;
    companyName?: string;
    companySize?: '1-20' | '21-50' | '51-200' | '201-1000' | '1000+';
    primaryModules?: string[];
  }): DispatchedClientEmail => {
    const email = data.recipientEmail.trim().toLowerCase();
    const parts = email.split('@');
    const username = parts[0] || 'User';
    const domain = parts[1] || 'company.com';

    // 1. Dynamic derivation of Person Name if not explicitly provided
    let derivedName = data.recipientName?.trim();
    if (!derivedName) {
      const cleanUsername = username.replace(/[0-9_]/g, '');
      if (cleanUsername.includes('.')) {
        derivedName = cleanUsername
          .split('.')
          .map(w => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ');
      } else if (cleanUsername.length > 2) {
        if (cleanUsername.startsWith('u') && cleanUsername.length > 4) {
          const stripped = cleanUsername.substring(1);
          derivedName = stripped.charAt(0).toUpperCase() + stripped.slice(1);
        } else {
          derivedName = cleanUsername.charAt(0).toUpperCase() + cleanUsername.slice(1);
        }
      } else {
        derivedName = 'Valued Client';
      }
    }

    // 2. Dynamic derivation of Company Name if not explicitly provided
    let derivedCompany = data.companyName?.trim();
    if (!derivedCompany) {
      const freeProviders = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'icloud.com'];
      if (!freeProviders.includes(domain)) {
        const domainBase = domain.split('.')[0].replace(/[^a-zA-Z0-9]/g, ' ');
        derivedCompany = domainBase
          .split(' ')
          .filter(Boolean)
          .map(w => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ') + ' Enterprise';
      } else {
        derivedCompany = `${derivedName}'s Organization`;
      }
    }

    const companySlug = derivedCompany.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').slice(0, 20);
    const newTenantId = `tenant-${companySlug}-${Date.now().toString(36)}`;
    const workspaceUrl = `https://${companySlug}.nattonflow.hr/workspace`;
    const token = Math.floor(100000 + Math.random() * 900000).toString();

    // Assigned solutions architect dynamically tailored
    const architect = domain.endsWith('.in') || domain.includes('asia') || email.includes('anusha')
      ? { name: 'Elena Rostova (Lead HR Solutions Specialist)', email: 'elena.rostova@nattonflow.com' }
      : domain.endsWith('.eu') || domain.endsWith('.uk') || domain.endsWith('.fr')
        ? { name: 'David Chen (Senior Enterprise Architect)', email: 'david.chen@nattonflow.com' }
        : { name: 'Marcus Vance (Enterprise Solutions Architect)', email: 'marcus.vance@nattonflow.com' };

    const modules = data.primaryModules && data.primaryModules.length > 0 
      ? data.primaryModules 
      : [
          'Automated 8-Stage Payroll & Tax Slabs',
          'Smart Biometric & Geofenced Attendance',
          'Time Off & Leave Approvals',
          'Candidate ATS & Recruitment Kanban',
          'Performance Appraisals & OKRs',
          'Expense Claims & Reimbursements'
        ];

    const seats = data.companySize === '1000+' ? 1500 : data.companySize === '201-1000' ? 500 : 250;

    // 3. Provision real dynamic Tenant for this company
    const newTenant: Tenant = {
      id: newTenantId,
      name: derivedCompany,
      slug: companySlug,
      domain: domain,
      plan: 'Enterprise',
      status: 'trial',
      currency: domain.endsWith('.in') || email.includes('anusha') ? 'INR (₹)' : 'USD ($)',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/New_York (EST)',
      totalEmployees: seats,
      createdAt: new Date().toISOString().split('T')[0],
      monthlyBilling: 0,
      securitySettings: {
        enforceMfa: true,
        ipWhitelistEnabled: false,
        sessionTimeoutMinutes: 60,
        auditLogsRetentionDays: 365
      }
    };

    // 4. Provision dedicated Admin user for this person
    const newAdminUser: User = {
      id: `usr-${Date.now()}`,
      tenantId: newTenantId,
      name: derivedName,
      email: email,
      avatar: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200`,
      role: 'hr_admin',
      title: 'VP of Human Resources / Workspace Admin',
      department: 'Human Resources',
      employeeCode: 'ADM-001',
      phone: '+1 (555) 019-2834',
      joinDate: new Date().toISOString().split('T')[0],
      salaryBase: 125000,
      leaveBalances: { paid: 25, sick: 12, casual: 6, unpaid: 0 },
      status: 'active'
    };

    // 5. Create Dispatched Email Record with all dynamic details
    const dispatchedMail: DispatchedClientEmail = {
      id: `mail-${Date.now()}`,
      recipientName: derivedName,
      recipientEmail: email,
      companyName: derivedCompany,
      companyDomain: domain,
      workspaceUrl,
      assignedArchitect: architect.name,
      assignedArchitectEmail: architect.email,
      plan: 'Enterprise',
      seatsAllocated: seats,
      verificationToken: token,
      activeModules: modules,
      sentAt: new Date().toISOString(),
      status: 'sent',
      tenantId: newTenantId
    };

    // 6. Update state & persistence
    setTenants(prev => [newTenant, ...prev.filter(t => t.id !== newTenantId)]);
    setUsers(prev => [newAdminUser, ...prev.filter(u => u.email !== email)]);
    setDispatchedEmails(prev => [dispatchedMail, ...prev]);

    // Also register in demo bookings for unified leads registry
    const demoLead: ClientDemoBooking = {
      id: `demo-lead-${Date.now()}`,
      fullName: derivedName,
      workEmail: email,
      phone: '+1 (555) 019-2834',
      companyName: derivedCompany,
      companyWebsite: `https://${domain}`,
      companySize: (data.companySize as any) || '51-200',
      currentHrms: 'Dynamic Onboarding Request',
      selectedModules: modules,
      preferredDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
      preferredTimeSlot: '10:00 AM - 10:45 AM',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/New_York (EST)',
      status: 'email_verified',
      verificationToken: token,
      verificationSentAt: new Date().toISOString(),
      verifiedAt: new Date().toISOString(),
      leadScore: 96,
      isCorporateEmail: !['gmail.com', 'yahoo.com', 'hotmail.com'].includes(domain),
      meetingLink: `https://meet.nattonflow.com/workspace-${companySlug}`,
      assignedSalesEngineer: architect.name,
      createdAt: new Date().toISOString(),
      clientIp: '198.51.100.82'
    };
    setDemoBookings(prev => [demoLead, ...prev]);

    // Log in audit trail
    logAction('CLIENT_EMAIL_DISPATCHED', `Dynamic enterprise onboarding email and credentials dispatched to ${derivedName} <${email}> from ${derivedCompany}`, 'medium');

    // Automatically open the dynamic email inspector modal so user can view the full sent mail
    setActiveDispatchedEmailModal(dispatchedMail);

    showToast(`Personalized email dispatched to ${email}! View mail details below.`);
    return dispatchedMail;
  };

  const activateDynamicTenantFromEmail = (dispatchedEmailId: string) => {
    const mail = dispatchedEmails.find(m => m.id === dispatchedEmailId);
    if (!mail) return;

    const targetTenant = tenants.find(t => t.id === mail.tenantId);
    if (targetTenant) {
      setCurrentTenant(targetTenant);
    }
    const targetUser = users.find(u => u.email === mail.recipientEmail && u.tenantId === mail.tenantId) 
      || users.find(u => u.email === mail.recipientEmail) 
      || users.find(u => u.role === 'hr_admin') 
      || users[0];
      
    if (targetUser) {
      setCurrentUser(targetUser);
    }
    
    // Mark email as activated
    setDispatchedEmails(prev => prev.map(m => m.id === dispatchedEmailId ? { ...m, status: 'activated' } : m));
    setActiveDispatchedEmailModal(null);
    setCurrentView('dashboard');
    showToast(`Welcome to ${mail.companyName}! Active as ${mail.recipientName} (${targetUser.role.replace('_', ' ').toUpperCase()}).`);
  };

  return (
    <AppContext.Provider
      value={{
        currentView,
        setCurrentView,
        currentUser,
        setCurrentUser,
        currentTenant,
        setCurrentTenant,
        tenants,
        users,
        switchRole,
        switchTenant,
        attendance,
        checkInCurrentEmployee,
        checkOutCurrentEmployee,
        requestAttendanceCorrection,
        approveAttendanceCorrection,
        leaves,
        applyLeave,
        updateLeaveStatus,
        payrollCycles,
        payslips,
        runPayrollValidation,
        approvePayrollCycle,
        publishPayrollCycle,
        jobs,
        candidates,
        addJobOpening,
        updateCandidateStage,
        expenses,
        addExpense,
        approveExpense,
        tickets,
        addTicket,
        assets,
        saasBillings,
        updateCompanyStatus,
        registerNewTenant,
        isAuthenticated,
        login,
        logout,
        auditLogs,
        logAction,
        searchQuery,
        setSearchQuery,
        notificationsCount,
        clearNotifications,
        notificationsList: tenantNotifications,
        addTenantNotification,
        mobileMenuOpen,
        setMobileMenuOpen,
        demoBookings,
        isBookDemoModalOpen,
        setIsBookDemoModalOpen,
        activeDemoRequestForVerification,
        setActiveDemoRequestForVerification,
        submitDemoBooking,
        verifyDemoBookingEmail,
        resendDemoVerificationEmail,
        updateDemoBookingStatus,
        deleteDemoBooking,
        dispatchedEmails,
        activeDispatchedEmailModal,
        setActiveDispatchedEmailModal,
        sendDynamicClientEmail,
        activateDynamicTenantFromEmail,
        toastMessage,
        showToast
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
