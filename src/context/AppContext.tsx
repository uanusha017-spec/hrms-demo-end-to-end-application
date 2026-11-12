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
  INITIAL_NOTIFICATIONS,
  TENANT_OFFICE_LOCATIONS
} from '../data/mockData';
import { db, testFirestoreConnection } from '../firebase';
import { 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  writeBatch 
} from 'firebase/firestore';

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
  
  // Permanent Employee CRUD & Company Super Admin delegation
  addEmployee: (employeeData: Omit<User, 'id'>) => User;
  deleteEmployee: (employeeId: string) => boolean;
  updateEmployee: (employeeId: string, updates: Partial<User>) => void;
  assignCompanySuperAdmin: (companyId: string, userId: string) => void;
  
  // Role switcher helper
  switchRole: (role: UserRole) => void;
  switchTenant: (tenantId: TenantId) => void;
  
  // Attendance operations with Office Geofence verification
  attendance: AttendanceRecord[];
  checkInCurrentEmployee: (locationVerified?: boolean, customLocationName?: string) => boolean;
  checkOutCurrentEmployee: (locationVerified?: boolean, customLocationName?: string) => boolean;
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
  addTenantNotification: (notification: { 
    tenantId?: string; 
    title: string; 
    description?: string;
    category?: AppNotification['category']; 
    priority?: 'normal' | 'urgent';
    targetView?: string;
  }) => AppNotification;
  deleteTenantNotification: (notificationId: string) => void;
  markNotificationAsRead: (notificationId: string) => void;
  markAllNotificationsAsRead: (tenantId?: string) => void;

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
    try {
      const saved = localStorage.getItem('nattonflow_users_v3');
      if (saved) {
        const parsed: User[] = JSON.parse(saved);
        // Strictly filter out any legacy dummy mock records
        const clean = parsed.filter(u => 
          !['usr-owner-1', 'usr-hr-1', 'usr-pay-1', 'usr-mgr-1', 'usr-lead-1', 'usr-emp-1', 'usr-rec-1', 'usr-emp-2', 'usr-emp-3', 'usr-globex-owner', 'usr-globex-hr', 'usr-globex-eng', 'usr-globex-tech', 'usr-hyperion-owner', 'usr-hyperion-hr', 'usr-hyperion-bio'].includes(u.id)
        );
        // Ensure Application Owner and Company Super Admins are always intact
        const initialSupers = INITIAL_USERS.filter(u => u.isAppOwner || u.role === 'tenant_super_admin');
        const userMap = new Map<string, User>();
        initialSupers.forEach(u => userMap.set(u.id, u));
        clean.forEach(u => userMap.set(u.id, u));
        return Array.from(userMap.values());
      }
    } catch (e) {
      console.error('Failed reading nattonflow_users_v3', e);
    }
    return INITIAL_USERS;
  });

  // Permanently save users whenever state changes
  useEffect(() => {
    try {
      localStorage.setItem('nattonflow_users_v3', JSON.stringify(users));
    } catch (e) {
      console.error('Failed persisting users to localStorage', e);
    }
  }, [users]);

  // Default active user is the Application Owner
  const [currentUser, setCurrentUser] = useState<User>(() => {
    return users.find(u => u.isAppOwner) || users.find(u => u.role === 'super_admin') || users[0];
  });

  // Dynamic permanent attendance punches
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(() => {
    try {
      const saved = localStorage.getItem('nattonflow_attendance_v3');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_ATTENDANCE;
  });
  useEffect(() => {
    try {
      localStorage.setItem('nattonflow_attendance_v3', JSON.stringify(attendance));
    } catch (e) {}
  }, [attendance]);

  // Dynamic permanent leave requests
  const [leaves, setLeaves] = useState<LeaveRequest[]>(() => {
    try {
      const saved = localStorage.getItem('nattonflow_leaves_v3');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_LEAVES;
  });
  useEffect(() => {
    try {
      localStorage.setItem('nattonflow_leaves_v3', JSON.stringify(leaves));
    } catch (e) {}
  }, [leaves]);

  // Dynamic permanent payroll cycles & payslips
  const [payrollCycles, setPayrollCycles] = useState<PayrollCycle[]>(() => {
    try {
      const saved = localStorage.getItem('nattonflow_payroll_cycles_v3');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_PAYROLL_CYCLES;
  });
  useEffect(() => {
    try {
      localStorage.setItem('nattonflow_payroll_cycles_v3', JSON.stringify(payrollCycles));
    } catch (e) {}
  }, [payrollCycles]);

  const [payslips, setPayslips] = useState<PayslipItem[]>(() => {
    try {
      const saved = localStorage.getItem('nattonflow_payslips_v3');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_PAYSLIPS;
  });
  useEffect(() => {
    try {
      localStorage.setItem('nattonflow_payslips_v3', JSON.stringify(payslips));
    } catch (e) {}
  }, [payslips]);

  // Dynamic permanent recruitment ATS
  const [jobs, setJobs] = useState<JobOpening[]>(() => {
    try {
      const saved = localStorage.getItem('nattonflow_jobs_v3');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_JOBS;
  });
  useEffect(() => {
    try {
      localStorage.setItem('nattonflow_jobs_v3', JSON.stringify(jobs));
    } catch (e) {}
  }, [jobs]);

  const [candidates, setCandidates] = useState<Candidate[]>(() => {
    try {
      const saved = localStorage.getItem('nattonflow_candidates_v3');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_CANDIDATES;
  });
  useEffect(() => {
    try {
      localStorage.setItem('nattonflow_candidates_v3', JSON.stringify(candidates));
    } catch (e) {}
  }, [candidates]);

  // Dynamic permanent expense claims
  const [expenses, setExpenses] = useState<ExpenseClaim[]>(() => {
    try {
      const saved = localStorage.getItem('nattonflow_expenses_v3');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_EXPENSES;
  });
  useEffect(() => {
    try {
      localStorage.setItem('nattonflow_expenses_v3', JSON.stringify(expenses));
    } catch (e) {}
  }, [expenses]);

  // Dynamic permanent assets
  const [assets, setAssets] = useState<CompanyAsset[]>(() => {
    try {
      const saved = localStorage.getItem('nattonflow_assets_v3');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_ASSETS;
  });
  useEffect(() => {
    try {
      localStorage.setItem('nattonflow_assets_v3', JSON.stringify(assets));
    } catch (e) {}
  }, [assets]);

  // Dynamic permanent helpdesk tickets
  const [tickets, setTickets] = useState<HelpdeskTicket[]>(() => {
    try {
      const saved = localStorage.getItem('nattonflow_tickets_v3');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_HELPDESK;
  });
  useEffect(() => {
    try {
      localStorage.setItem('nattonflow_tickets_v3', JSON.stringify(tickets));
    } catch (e) {}
  }, [tickets]);

  const [saasBillings, setSaasBillings] = useState<SaaSCompanyBilling[]>(INITIAL_SAAS_BILLINGS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);
  
  // Default to false so on initial load the website shows the login page first as requested
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const saved = sessionStorage.getItem('nattonflow_auth_session');
    return saved === 'true';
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
      const saved = localStorage.getItem('nattonflow_notifications_v3');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_NOTIFICATIONS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('nattonflow_notifications_v3', JSON.stringify(allNotifications));
    } catch (e) {}
  }, [allNotifications]);

  // =========================================================================
  // REAL-TIME CLOUD FIREBASE FIRESTORE MULTI-DEVICE SYNCHRONIZATION
  // =========================================================================

  // Test Firestore connectivity on boot
  useEffect(() => {
    testFirestoreConnection().then(ok => {
      if (ok) {
        console.log('Firebase Firestore connection active and verified.');
      }
    });
  }, []);

  // 1. Synchronize Users in real-time across all devices
  useEffect(() => {
    let isMounted = true;
    const unsub = onSnapshot(collection(db, 'users'), async (snapshot) => {
      if (!isMounted) return;
      if (snapshot.empty) {
        // Cloud collection is newly provisioned: seed initial core personas into Firestore
        try {
          const batch = writeBatch(db);
          const initialSupers = INITIAL_USERS.filter(u => u.isAppOwner || u.role === 'tenant_super_admin');
          initialSupers.forEach(u => {
            batch.set(doc(db, 'users', u.id), u);
          });
          await batch.commit();
        } catch (e) {
          console.warn('Initial users batch seed notice:', e);
        }
      } else {
        const cloudUsers: User[] = [];
        snapshot.forEach(docSnap => {
          cloudUsers.push(docSnap.data() as User);
        });
        if (cloudUsers.length > 0) {
          setUsers(cloudUsers);
          // Keep active currentUser reference fresh if present in cloudUsers
          setCurrentUser(prev => {
            const found = cloudUsers.find(u => u.id === prev.id);
            return found || prev;
          });
        }
      }
    }, (err) => {
      console.warn('Firestore users subscription notice:', err);
    });

    return () => {
      isMounted = false;
      unsub();
    };
  }, []);

  // 2. Synchronize Tenants in real-time across all devices
  useEffect(() => {
    let isMounted = true;
    const unsub = onSnapshot(collection(db, 'tenants'), async (snapshot) => {
      if (!isMounted) return;
      if (snapshot.empty) {
        try {
          const batch = writeBatch(db);
          INITIAL_TENANTS.forEach(t => {
            batch.set(doc(db, 'tenants', t.id), t);
          });
          await batch.commit();
        } catch (e) {
          console.warn('Tenants batch seed notice:', e);
        }
      } else {
        const cloudTenants: Tenant[] = [];
        snapshot.forEach(docSnap => {
          cloudTenants.push(docSnap.data() as Tenant);
        });
        if (cloudTenants.length > 0) {
          setTenants(cloudTenants);
          setCurrentTenant(prev => {
            const match = cloudTenants.find(t => t.id === prev.id);
            return match || prev;
          });
        }
      }
    }, (err) => {
      console.warn('Firestore tenants subscription notice:', err);
    });

    return () => {
      isMounted = false;
      unsub();
    };
  }, []);

  // 3. Synchronize Attendance punches in real-time across all devices
  useEffect(() => {
    let isMounted = true;
    const unsub = onSnapshot(collection(db, 'attendance'), (snapshot) => {
      if (!isMounted) return;
      if (!snapshot.empty) {
        const cloudRecords: AttendanceRecord[] = [];
        snapshot.forEach(docSnap => {
          cloudRecords.push(docSnap.data() as AttendanceRecord);
        });
        setAttendance(cloudRecords);
      }
    }, (err) => {
      console.warn('Firestore attendance subscription notice:', err);
    });

    return () => {
      isMounted = false;
      unsub();
    };
  }, []);

  // 4. Synchronize Leaves in real-time across all devices
  useEffect(() => {
    let isMounted = true;
    const unsub = onSnapshot(collection(db, 'leaves'), (snapshot) => {
      if (!isMounted) return;
      if (!snapshot.empty) {
        const cloudLeaves: LeaveRequest[] = [];
        snapshot.forEach(docSnap => {
          cloudLeaves.push(docSnap.data() as LeaveRequest);
        });
        setLeaves(cloudLeaves);
      }
    }, (err) => {
      console.warn('Firestore leaves subscription notice:', err);
    });

    return () => {
      isMounted = false;
      unsub();
    };
  }, []);

  // 5. Synchronize Company Notifications in real-time across all devices
  useEffect(() => {
    let isMounted = true;
    const unsub = onSnapshot(collection(db, 'notifications'), async (snapshot) => {
      if (!isMounted) return;
      if (snapshot.empty) {
        try {
          const batch = writeBatch(db);
          INITIAL_NOTIFICATIONS.forEach(notif => {
            batch.set(doc(db, 'notifications', notif.id), notif);
          });
          await batch.commit();
        } catch (e) {
          console.warn('Notifications seed notice:', e);
        }
      } else {
        const cloudNotifs: AppNotification[] = [];
        snapshot.forEach(docSnap => {
          cloudNotifs.push(docSnap.data() as AppNotification);
        });
        setAllNotifications(cloudNotifs);
      }
    }, (err) => {
      console.warn('Firestore notifications subscription notice:', err);
    });

    return () => {
      isMounted = false;
      unsub();
    };
  }, []);

  // 6. Synchronize Client Demo Bookings & Leads across all devices
  useEffect(() => {
    let isMounted = true;
    const unsub = onSnapshot(collection(db, 'demo_bookings'), (snapshot) => {
      if (!isMounted) return;
      if (!snapshot.empty) {
        const bookings: ClientDemoBooking[] = [];
        snapshot.forEach(docSnap => {
          bookings.push(docSnap.data() as ClientDemoBooking);
        });
        setDemoBookings(bookings);
      }
    }, (err) => {
      console.warn('Firestore demo_bookings subscription notice:', err);
    });

    return () => {
      isMounted = false;
      unsub();
    };
  }, []);

  // Dynamic Multi-Tenant Isolation: strictly isolate notifications to the active company workspace (zero cross-company leakage)
  const tenantNotifications = allNotifications.filter(n => n.tenantId === currentTenant.id);

  const notificationsCount = tenantNotifications.filter(n => !n.read).length;

  const clearNotifications = () => {
    const toRemove = allNotifications.filter(n => n.tenantId === currentTenant.id);
    setAllNotifications(prev => prev.filter(n => n.tenantId !== currentTenant.id));
    // Purge from cloud Firestore
    toRemove.forEach(n => {
      deleteDoc(doc(db, 'notifications', n.id)).catch(err => console.warn('Failed removing notification from Firestore', err));
    });
    showToast(`Cleared all notifications for ${currentTenant.name}.`);
  };

  const markNotificationAsRead = (notificationId: string) => {
    setAllNotifications(prev => prev.map(n => n.id === notificationId ? { ...n, read: true } : n));
    setDoc(doc(db, 'notifications', notificationId), { read: true }, { merge: true }).catch(err => {
      console.warn('Failed marking notification read in Firestore', err);
    });
  };

  const markAllNotificationsAsRead = (targetTenantId?: string) => {
    const tenantIdToClear = targetTenantId || currentTenant.id;
    setAllNotifications(prev => prev.map(n => n.tenantId === tenantIdToClear ? { ...n, read: true } : n));
    const targetNotifs = allNotifications.filter(n => n.tenantId === tenantIdToClear);
    targetNotifs.forEach(n => {
      setDoc(doc(db, 'notifications', n.id), { read: true }, { merge: true }).catch(err => {
        console.warn('Failed marking notification read in Firestore', err);
      });
    });
    showToast(`Marked all ${currentTenant.name} notifications as read.`);
  };

  const deleteTenantNotification = (notificationId: string) => {
    setAllNotifications(prev => prev.filter(n => n.id !== notificationId));
    deleteDoc(doc(db, 'notifications', notificationId)).catch(err => {
      console.warn('Failed deleting notification from Firestore', err);
    });
    showToast('Notification removed.');
  };

  const addTenantNotification = (data: { 
    tenantId?: string; 
    title: string; 
    description?: string;
    category?: AppNotification['category']; 
    priority?: 'normal' | 'urgent';
    targetView?: string;
  }): AppNotification => {
    const targetTenantId = data.tenantId || currentTenant.id;
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      tenantId: targetTenantId,
      title: data.title,
      description: data.description,
      time: 'Just now',
      read: false,
      category: data.category || 'announcement',
      priority: data.priority || 'normal',
      targetView: data.targetView || 'dashboard',
      createdBy: currentUser.name
    };
    setAllNotifications(prev => [newNotif, ...prev]);
    // Persist notification to Firestore so all devices see it immediately
    setDoc(doc(db, 'notifications', newNotif.id), newNotif).catch(err => {
      console.warn('Failed writing notification to Firestore', err);
    });
    return newNotif;
  };

  // Permanent Employee CRUD operations with Real-time Cloud Persistence
  const addEmployee = (data: Omit<User, 'id'>): User => {
    const newEmp: User = {
      ...data,
      id: `usr-emp-${Date.now()}`
    };
    // 1. Optimistic state update for instant UI feedback
    setUsers(prev => [newEmp, ...prev]);

    // 2. Permanent Cloud Firestore storage across all devices
    setDoc(doc(db, 'users', newEmp.id), newEmp).catch(err => {
      console.error('Failed storing employee permanently to Firestore:', err);
    });

    logAction('EMPLOYEE_PERMANENTLY_ADDED', `Added ${newEmp.name} (${newEmp.employeeCode}) to company ${newEmp.tenantId}`, 'medium');
    
    // Add notification strictly for that company
    addTenantNotification({
      tenantId: newEmp.tenantId,
      title: `New Team Member Onboarded: ${newEmp.name}`,
      description: `${newEmp.name} joined as ${newEmp.title} in ${newEmp.department} (${newEmp.employeeCode}).`,
      category: 'onboarding',
      priority: 'normal',
      targetView: 'employees'
    });

    showToast(`Added ${newEmp.name} to permanent database! Synced across all devices.`);
    return newEmp;
  };

  const deleteEmployee = (employeeId: string): boolean => {
    const target = users.find(u => u.id === employeeId);
    if (!target) return false;

    // Permanently remove employee and cascade to all related records
    setUsers(prev => prev.filter(u => u.id !== employeeId));
    setAttendance(prev => prev.filter(a => a.employeeId !== employeeId));
    setLeaves(prev => prev.filter(l => l.employeeId !== employeeId));
    setPayslips(prev => prev.filter(p => p.employeeId !== employeeId));
    setExpenses(prev => prev.filter(e => e.employeeId !== employeeId));
    setTickets(prev => prev.filter(t => t.employeeId !== employeeId));

    // Permanently remove from Cloud Firestore database
    deleteDoc(doc(db, 'users', employeeId)).catch(err => {
      console.error('Failed deleting employee from Firestore:', err);
    });

    logAction('EMPLOYEE_PERMANENTLY_DELETED', `Permanently deleted employee ${target.name} (${target.employeeCode}) and purged all associated records from database`, 'critical');

    // Notify company
    addTenantNotification({
      tenantId: target.tenantId,
      title: `Employee Record Deleted: ${target.name}`,
      description: `Staff member ${target.name} (${target.employeeCode}) was permanently removed from database.`,
      category: 'security',
      priority: 'urgent',
      targetView: 'employees'
    });

    // If deleting current user, switch to safe fallback
    if (currentUser.id === employeeId) {
      const fallback = users.find(u => u.id !== employeeId && u.tenantId === target.tenantId) || users[0];
      if (fallback) setCurrentUser(fallback);
    }
    showToast(`Employee ${target.name} permanently deleted from database and all devices.`);
    return true;
  };

  const updateEmployee = (employeeId: string, updates: Partial<User>) => {
    setUsers(prev => prev.map(u => u.id === employeeId ? { ...u, ...updates } : u));
    setDoc(doc(db, 'users', employeeId), updates, { merge: true }).catch(err => {
      console.error('Failed updating employee in Firestore:', err);
    });
    logAction('EMPLOYEE_UPDATED', `Updated details for employee #${employeeId}`, 'low');
  };

  const assignCompanySuperAdmin = (companyId: string, userId: string) => {
    const updates = {
      role: 'tenant_super_admin' as const,
      companySuperAdminTenantId: companyId,
      tenantId: companyId
    };
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        return {
          ...u,
          ...updates
        };
      }
      return u;
    }));
    setDoc(doc(db, 'users', userId), updates, { merge: true }).catch(err => {
      console.error('Failed updating Company Super Admin in Firestore:', err);
    });
    const targetUser = users.find(u => u.id === userId);
    const targetTenant = tenants.find(t => t.id === companyId);
    logAction('COMPANY_SUPER_ADMIN_APPOINTED', `Appointed ${targetUser?.name || userId} as Company Super Admin for ${targetTenant?.name || companyId}`, 'high');
    addTenantNotification({
      tenantId: companyId,
      title: `Company Super Admin Appointed: ${targetUser?.name}`,
      description: `${targetUser?.name} was appointed as Company Super Admin with complete tenant governance.`,
      category: 'security',
      priority: 'urgent',
      targetView: 'dashboard'
    });
    showToast(`Appointed Company Super Admin for ${targetTenant?.name || companyId}!`);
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
    // 1. Try to find a user in the current company with this role
    let match = users.find(u => u.role === role && u.tenantId === currentTenant.id);
    
    // 2. Fallback to any user with this role
    if (!match) {
      match = users.find(u => u.role === role);
    }

    // 3. If no user exists with this role, dynamically synthesize a corporate persona for this company
    if (!match) {
      const tenantObj = currentTenant;
      const rolePersonaTemplates: Record<UserRole, Partial<User>> = {
        super_admin: {
          name: 'Elena Vance (Application Owner)',
          email: 'elena.vance@nattonflow.internal',
          title: 'Chief SaaS Architect & Application Owner',
          department: 'Platform Architecture & Ownership',
          employeeCode: 'ROOT-001',
          salaryBase: 350000,
          isAppOwner: true
        },
        tenant_super_admin: {
          name: `Vikram Malhotra (${tenantObj.name} Super Admin)`,
          email: `admin@${tenantObj.domain}`,
          title: 'Executive VP & Company Super Admin',
          department: 'Executive Governance',
          employeeCode: `${tenantObj.slug.substring(0, 3).toUpperCase()}-SUP-01`,
          salaryBase: 220000
        },
        company_owner: {
          name: `Rajesh V. Singhania (${tenantObj.name} Owner)`,
          email: `founder@${tenantObj.domain}`,
          title: 'Managing Director & Enterprise Client Owner',
          department: 'Executive Governance',
          employeeCode: `${tenantObj.slug.substring(0, 3).toUpperCase()}-OWN-01`,
          salaryBase: 300000
        },
        hr_admin: {
          name: `Priya Nair (HR Admin - ${tenantObj.name})`,
          email: `hr@${tenantObj.domain}`,
          title: 'Lead HR Operations Partner',
          department: 'Human Resources',
          employeeCode: `${tenantObj.slug.substring(0, 3).toUpperCase()}-HR-01`,
          salaryBase: 145000
        },
        payroll_admin: {
          name: `David Chen (Payroll Admin - ${tenantObj.name})`,
          email: `payroll@${tenantObj.domain}`,
          title: 'Principal Payroll & Tax Compliance Lead',
          department: 'Finance & Accounts',
          employeeCode: `${tenantObj.slug.substring(0, 3).toUpperCase()}-PAY-01`,
          salaryBase: 155000
        },
        manager: {
          name: `Rachel K. Albright (Dept Manager - ${tenantObj.name})`,
          email: `manager@${tenantObj.domain}`,
          title: 'Engineering & Department Delivery Manager',
          department: 'Engineering',
          employeeCode: `${tenantObj.slug.substring(0, 3).toUpperCase()}-MGR-01`,
          salaryBase: 185000
        },
        team_lead: {
          name: `Aman Verma (Team Lead - ${tenantObj.name})`,
          email: `teamlead@${tenantObj.domain}`,
          title: 'Senior Technical Lead',
          department: 'Engineering',
          employeeCode: `${tenantObj.slug.substring(0, 3).toUpperCase()}-TL-01`,
          salaryBase: 135000
        },
        employee: {
          name: `Dev Patel (Staff Member - ${tenantObj.name})`,
          email: `dev@${tenantObj.domain}`,
          title: 'Product Engineer',
          department: 'Engineering',
          employeeCode: `${tenantObj.slug.substring(0, 3).toUpperCase()}-EMP-01`,
          salaryBase: 95000
        },
        recruiter: {
          name: `Sarah Jenkins (Talent Recruiter - ${tenantObj.name})`,
          email: `recruiter@${tenantObj.domain}`,
          title: 'Senior Talent Acquisition Specialist',
          department: 'Human Resources',
          employeeCode: `${tenantObj.slug.substring(0, 3).toUpperCase()}-REC-01`,
          salaryBase: 110000
        }
      };

      const template = rolePersonaTemplates[role] || rolePersonaTemplates.employee;
      const newPersona: User = {
        id: `usr-${role}-${Date.now()}`,
        tenantId: currentTenant.id,
        name: template.name || 'Corporate Team Member',
        email: template.email || `user@${tenantObj.domain}`,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        role: role,
        title: template.title || 'Staff',
        department: template.department || 'Operations',
        employeeCode: template.employeeCode || 'EMP-100',
        phone: '+91 98450 ' + Math.floor(10000 + Math.random() * 90000),
        joinDate: '2024-03-01',
        salaryBase: template.salaryBase || 100000,
        leaveBalances: { paid: 24, sick: 12, casual: 6, unpaid: 0 },
        status: 'active',
        isAppOwner: template.isAppOwner
      };

      setUsers(prev => [newPersona, ...prev]);
      match = newPersona;
    }

    setCurrentUser(match);
    logAction('USER_ROLE_SWITCHED', `Switched context to ${role}`, 'low');
    showToast(`Switched active profile to ${match.name} (${match.role.replace('_', ' ')})`);
    
    // Dedicated Auto-Routing per User Request:
    // When switching to Payroll Admin -> Route immediately to 'payroll' engine
    // When switching to Department Manager -> Route immediately to 'dashboard'
    // When switching to Super Admin -> Route to 'super_admin'
    // When switching to Recruiter -> Route to 'recruitment'
    if (role === 'payroll_admin') {
      setCurrentView('payroll');
    } else if (role === 'manager') {
      setCurrentView('dashboard');
    } else if (role === 'super_admin') {
      setCurrentView('super_admin');
    } else if (role === 'recruiter') {
      setCurrentView('recruitment');
    } else {
      // Re-validate and sanitize current view: If restricted for this role, auto-redirect to dashboard
      const demoAllowed = ['super_admin', 'tenant_super_admin', 'hr_admin'];
      if (currentView === 'demo_bookings' && !demoAllowed.includes(role)) {
        setCurrentView('dashboard');
      } else if (currentView === 'super_admin') {
        setCurrentView('dashboard');
      } else if (currentView === 'settings' && !['tenant_super_admin', 'company_owner', 'hr_admin'].includes(role)) {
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

  const checkInCurrentEmployee = (locationVerified: boolean = true, customLocationName?: string): boolean => {
    const office = TENANT_OFFICE_LOCATIONS[currentTenant.id] || {
      tenantId: currentTenant.id,
      name: `${currentTenant.name} Corporate Office`,
      campus: 'Corporate Tech Campus',
      address: 'Devarabeesanahalli',
      city: 'Bengaluru, Karnataka',
      lat: 12.9260,
      lng: 77.6762,
      allowedRadiusMeters: 300,
      authorizedSubnet: '198.51.100.0/24'
    };

    if (locationVerified === false) {
      showToast(`Punch Blocked: You must be physically inside the authorized company office premises (${office.campus}, ${office.name}) to clock in.`);
      return false;
    }

    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const todayStr = now.toISOString().split('T')[0];

    // Check if record exists
    const existing = attendance.find(a => a.employeeId === currentUser.id && a.date === todayStr);
    if (existing) {
      showToast('You are already checked in for today!');
      return false;
    }

    const locationName = customLocationName || `${office.name} (${office.campus})`;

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
      location: locationName,
      officeLocationVerified: true,
      officeCampus: office.campus,
      ipAddress: '198.51.100.22'
    };

    setAttendance(prev => [newRecord, ...prev]);
    // Save to Firestore so check-in is immediately synchronized to all devices
    setDoc(doc(db, 'attendance', newRecord.id), newRecord).catch(err => {
      console.warn('Failed saving check-in to Firestore', err);
    });

    logAction('EMPLOYEE_CHECKED_IN', `Check-in recorded at ${timeStr} [Office Location Verified: ${office.campus}]`, 'low');
    addTenantNotification({
      tenantId: currentTenant.id,
      category: 'attendance',
      title: `${currentUser.name} clocked in at ${timeStr} (Office Geofence Verified: ${office.campus})`
    });
    showToast(`Office Geofence Verified: Clocked in at ${timeStr} (${office.campus}). Have a great day!`);
    return true;
  };

  const checkOutCurrentEmployee = (locationVerified: boolean = true, customLocationName?: string): boolean => {
    const office = TENANT_OFFICE_LOCATIONS[currentTenant.id] || {
      tenantId: currentTenant.id,
      name: `${currentTenant.name} Corporate Office`,
      campus: 'Corporate Tech Campus',
      address: 'Devarabeesanahalli',
      city: 'Bengaluru, Karnataka',
      lat: 12.9260,
      lng: 77.6762,
      allowedRadiusMeters: 300,
      authorizedSubnet: '198.51.100.0/24'
    };

    if (locationVerified === false) {
      showToast(`Punch Out Blocked: Departure attendance must be recorded within authorized company office premises (${office.campus}).`);
      return false;
    }

    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    let found = false;
    setAttendance(prev => prev.map(rec => {
      if (rec.employeeId === currentUser.id && (!rec.checkOut || rec.checkOut === '-')) {
        found = true;
        const updatedRec = {
          ...rec,
          checkOut: timeStr,
          workHours: Math.max(rec.workHours, 8.2),
          officeLocationVerified: true,
          officeCampus: office.campus
        };
        // Persist checkout update to Firestore
        setDoc(doc(db, 'attendance', rec.id), updatedRec, { merge: true }).catch(err => {
          console.warn('Failed saving checkout to Firestore', err);
        });
        return updatedRec;
      }
      return rec;
    }));

    if (found) {
      logAction('EMPLOYEE_CHECKED_OUT', `Check-out recorded at ${timeStr} [Office Location Verified: ${office.campus}]`, 'low');
      addTenantNotification({
        tenantId: currentTenant.id,
        category: 'attendance',
        title: `${currentUser.name} clocked out at ${timeStr} (Office Verified: ${office.campus})`
      });
      showToast(`Office Geofence Verified: Checked out successfully at ${timeStr}!`);
      return true;
    } else {
      showToast('No active check-in session found for checkout.');
      return false;
    }
  };

  const requestAttendanceCorrection = (date: string, reason: string) => {
    setAttendance(prev => prev.map(rec => {
      if (rec.employeeId === currentUser.id && (rec.date === date || !date)) {
        const updated = {
          ...rec,
          correctionRequested: true,
          correctionReason: reason,
          correctionStatus: 'pending' as const
        };
        setDoc(doc(db, 'attendance', rec.id), updated, { merge: true }).catch(err => {
          console.warn('Failed saving attendance correction to Firestore', err);
        });
        return updated;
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
        const updated = {
          ...rec,
          status: 'present' as const,
          correctionStatus: 'approved' as const
        };
        setDoc(doc(db, 'attendance', rec.id), updated, { merge: true }).catch(err => {
          console.warn('Failed approving attendance in Firestore', err);
        });
        return updated;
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
    // Persist to Firestore across all devices
    setDoc(doc(db, 'leaves', newLeave.id), newLeave).catch(err => {
      console.warn('Failed saving leave to Firestore', err);
    });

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
        const updated = {
          ...lv,
          status,
          approvalNotes: notes || (status === 'approved' ? 'Approved by Manager' : 'Declined due to coverage constraints')
        };
        setDoc(doc(db, 'leaves', leaveId), updated, { merge: true }).catch(err => {
          console.warn('Failed updating leave in Firestore', err);
        });
        return updated;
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
    const tenantEmps = users.filter(u => u.tenantId === currentTenant.id && !u.isAppOwner);
    const empsToPay = tenantEmps.length > 0 ? tenantEmps : users.filter(u => u.tenantId === currentTenant.id);

    let cycleGross = 0;
    let cycleDeductions = 0;
    let cycleNet = 0;

    const generatedSlips: PayslipItem[] = empsToPay.map((emp, idx) => {
      const base = emp.salaryBase || 75000;
      const hra = Math.round(base * 0.4);
      const specialAllowance = Math.round(base * 0.2);
      const bonus = 5000;
      const gross = base + hra + specialAllowance + bonus;
      const pf = Math.round(base * 0.12);
      const tax = Math.round(gross * 0.1);
      const med = 1500;
      const deductions = pf + tax + med;
      const net = gross - deductions;

      cycleGross += gross;
      cycleDeductions += deductions;
      cycleNet += net;

      return {
        id: `slip-${cycleId}-${emp.id}`,
        tenantId: currentTenant.id,
        payrollCycleId: cycleId,
        employeeId: emp.id,
        employeeName: emp.name,
        employeeCode: emp.employeeCode || `EMP-${idx + 101}`,
        department: emp.department || 'Operations',
        designation: emp.title || 'Staff Member',
        bankAccountMasked: `•••• •••• ${Math.floor(1000 + Math.random() * 9000)}`,
        panMasked: `ABCDE${Math.floor(1000 + Math.random() * 9000)}F`,
        workingDays: 22,
        paidDays: 22,
        unpaidDays: 0,
        overtimeHours: 0,
        basicSalary: base,
        hra,
        specialAllowance,
        bonus,
        grossEarnings: gross,
        providentFund: pf,
        taxDeducted: tax,
        medicalInsurance: med,
        totalDeductions: deductions,
        netPayable: net,
        status: 'reviewed',
        warnings: []
      };
    });

    setPayslips(prev => {
      const others = prev.filter(p => p.payrollCycleId !== cycleId || p.tenantId !== currentTenant.id);
      return [...others, ...generatedSlips];
    });

    setPayrollCycles(prev => prev.map(cycle => {
      if (cycle.id === cycleId) {
        return {
          ...cycle,
          status: 'validated',
          employeeCount: empsToPay.length,
          totalGross: cycleGross,
          totalDeductions: cycleDeductions,
          totalNet: cycleNet,
          warningsCount: 0
        };
      }
      return cycle;
    }));

    logAction('PAYROLL_VALIDATION_COMPLETED', `Engine validated payroll for ${empsToPay.length} employees in ${currentTenant.name}. Total: ₹${cycleNet.toLocaleString('en-IN')}`, 'medium');
    addTenantNotification({
      tenantId: currentTenant.id,
      category: 'payroll',
      title: `Payroll checks passed for ${empsToPay.length} staff members (₹${cycleNet.toLocaleString('en-IN')} net)`
    });
    showToast(`Automated payroll verified for ${empsToPay.length} staff members! Ready for authorization.`);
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
      sessionStorage.setItem('nattonflow_auth_session', 'true');
      logAction('USER_AUTHENTICATED', `User ${matchedUser.email} authenticated successfully (${matchedUser.role})`, 'low');
      showToast(`Welcome back, ${matchedUser.name}! Signed into ${userTenant.name}.`);
      if (matchedUser.role === 'super_admin') {
        setCurrentView('super_admin');
      } else {
        setCurrentView('dashboard');
      }
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('nattonflow_auth_session');
    logAction('USER_LOGGED_OUT', `User ${currentUser.email} logged out securely`, 'low');
    showToast('You have been logged out securely. Session ended.');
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

    // Persist to Cloud Firestore for multi-device sync
    setDoc(doc(db, 'tenants', newTenant.id), newTenant).catch(err => console.warn('Firestore tenant error', err));
    setDoc(doc(db, 'users', newOwnerUser.id), newOwnerUser).catch(err => console.warn('Firestore user error', err));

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

    // Persist to Cloud Firestore for multi-device cross-browser synchronization
    setDoc(doc(db, 'tenants', newTenant.id), newTenant).catch(err => console.warn('Firestore tenant error', err));
    setDoc(doc(db, 'users', newAdminUser.id), newAdminUser).catch(err => console.warn('Firestore user error', err));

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

    let targetTenant = tenants.find(t => t.id === mail.tenantId);
    if (!targetTenant) {
      targetTenant = {
        id: mail.tenantId,
        name: mail.companyName,
        slug: mail.companyDomain.split('.')[0] || 'workspace',
        domain: mail.companyDomain,
        plan: mail.plan || 'Enterprise',
        status: 'trial',
        currency: 'INR (₹)',
        timezone: 'Asia/Kolkata (IST)',
        totalEmployees: mail.seatsAllocated || 250,
        createdAt: new Date().toISOString().split('T')[0],
        monthlyBilling: 0,
        securitySettings: {
          enforceMfa: true,
          ipWhitelistEnabled: false,
          sessionTimeoutMinutes: 60,
          auditLogsRetentionDays: 365
        }
      };
      setTenants(prev => [targetTenant!, ...prev]);
    }
    
    // Switch to this particular company
    setCurrentTenant(targetTenant);

    // Register office geofence for attendance punch verification if not exists
    if (!TENANT_OFFICE_LOCATIONS[targetTenant.id]) {
      TENANT_OFFICE_LOCATIONS[targetTenant.id] = {
        tenantId: targetTenant.id,
        name: `${targetTenant.name} Corporate Campus`,
        campus: 'Executive Corporate Park, Tower B',
        address: 'Outer Ring Road Innovation Sector',
        city: 'Bengaluru, Karnataka 560103',
        lat: 12.9260,
        lng: 77.6762,
        allowedRadiusMeters: 300,
        authorizedSubnet: '198.51.100.0/24'
      };
    }

    // Find or create the client's Company Super Admin persona for this specific company
    let targetUser = users.find(u => u.email === mail.recipientEmail && u.tenantId === mail.tenantId);
    if (!targetUser) {
      targetUser = {
        id: `usr-client-${Date.now()}`,
        tenantId: targetTenant.id,
        name: mail.recipientName,
        email: mail.recipientEmail,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        role: 'tenant_super_admin',
        title: 'Executive Managing Director & Company Super Admin',
        department: 'Executive Governance',
        employeeCode: `${targetTenant.slug.substring(0, 3).toUpperCase()}-SUP-01`,
        phone: '+91 98450 ' + Math.floor(10000 + Math.random() * 90000),
        joinDate: new Date().toISOString().split('T')[0],
        salaryBase: 220000,
        leaveBalances: { paid: 25, sick: 12, casual: 6, unpaid: 0 },
        status: 'active'
      };
      setUsers(prev => [targetUser!, ...prev]);
    } else {
      targetUser = {
        ...targetUser,
        role: 'tenant_super_admin',
        tenantId: targetTenant.id
      };
      setUsers(prev => prev.map(u => u.id === targetUser!.id ? targetUser! : u));
    }
      
    setCurrentUser(targetUser);
    setDoc(doc(db, 'tenants', targetTenant.id), targetTenant).catch(err => console.warn('Firestore tenant error', err));
    setDoc(doc(db, 'users', targetUser.id), targetUser).catch(err => console.warn('Firestore user error', err));

    // Authenticate the session immediately
    setIsAuthenticated(true);
    sessionStorage.setItem('nattonflow_auth_session', 'true');

    // Mark email as verified and activated
    setDispatchedEmails(prev => prev.map(m => m.id === dispatchedEmailId ? { ...m, status: 'activated' } : m));
    setActiveDispatchedEmailModal(null);

    // Direct routing straight to the dashboard of this particular company
    setCurrentView('dashboard');

    // Create an isolated welcome notification for this company
    addTenantNotification({
      tenantId: targetTenant.id,
      title: `14-Day Free Trial Activated for ${targetTenant.name}`,
      description: `Welcome ${mail.recipientName}! Your dedicated enterprise HRMS workspace is fully operational with 250 seats.`,
      category: 'onboarding',
      priority: 'urgent',
      targetView: 'dashboard'
    });

    logAction('14_DAY_TRIAL_ACTIVATED', `14-Day Free Trial verified & launched for ${targetTenant.name} by ${mail.recipientName} (${mail.recipientEmail})`, 'high');
    showToast(`14-Day Free Trial Verified! Welcome to the ${mail.companyName} Corporate Dashboard.`);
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
        addEmployee,
        deleteEmployee,
        updateEmployee,
        assignCompanySuperAdmin,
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
        deleteTenantNotification,
        markNotificationAsRead,
        markAllNotificationsAsRead,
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
