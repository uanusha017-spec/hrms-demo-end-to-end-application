import { 
  Tenant, 
  User, 
  AttendanceRecord, 
  LeaveRequest, 
  PayrollCycle, 
  PayslipItem, 
  JobOpening, 
  Candidate, 
  ExpenseClaim, 
  PerformanceReview, 
  AuditLog, 
  CompanyAsset, 
  HelpdeskTicket, 
  SaaSCompanyBilling,
  TenantId,
  ClientDemoBooking,
  RoleMenuPermission,
  AppNotification
} from '../types';

export const INITIAL_TENANTS: Tenant[] = [
  {
    id: 'tenant-acme',
    name: 'Acme Cloud Technologies',
    slug: 'acme-tech',
    domain: 'acmecloud.io',
    plan: 'Enterprise',
    status: 'active',
    currency: 'INR (₹)',
    timezone: 'Asia/Kolkata (IST)',
    totalEmployees: 142,
    createdAt: '2025-02-15',
    monthlyBilling: 85200,
    securitySettings: {
      enforceMfa: true,
      ipWhitelistEnabled: true,
      sessionTimeoutMinutes: 30,
      auditLogsRetentionDays: 365
    }
  },
  {
    id: 'tenant-globex',
    name: 'Globex Robotics Corp',
    slug: 'globex-robotics',
    domain: 'globex.ai',
    plan: 'Professional',
    status: 'active',
    currency: 'INR (₹)',
    timezone: 'Asia/Kolkata (IST)',
    totalEmployees: 68,
    createdAt: '2025-07-20',
    monthlyBilling: 40800,
    securitySettings: {
      enforceMfa: true,
      ipWhitelistEnabled: false,
      sessionTimeoutMinutes: 60,
      auditLogsRetentionDays: 180
    }
  },
  {
    id: 'tenant-hyperion',
    name: 'Hyperion BioPharma Labs',
    slug: 'hyperion-labs',
    domain: 'hyperionbio.com',
    plan: 'Enterprise',
    status: 'trial',
    currency: 'INR (₹)',
    timezone: 'Asia/Kolkata (IST)',
    totalEmployees: 34,
    createdAt: '2026-10-01',
    monthlyBilling: 20400,
    securitySettings: {
      enforceMfa: true,
      ipWhitelistEnabled: true,
      sessionTimeoutMinutes: 15,
      auditLogsRetentionDays: 730
    }
  }
];

export const INITIAL_USERS: User[] = [
  // Platform Owner / Root Super Admin
  {
    id: 'usr-super-1',
    tenantId: 'tenant-acme',
    name: 'Elena Vance (Application Owner)',
    email: 'elena.vance@nattonflow.internal',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    role: 'super_admin',
    isAppOwner: true,
    title: 'Chief SaaS Architect & Application Owner',
    department: 'Platform Architecture & Ownership',
    employeeCode: 'ROOT-001',
    phone: '+91 98450 11223',
    joinDate: '2024-01-10',
    salaryBase: 350000,
    leaveBalances: { paid: 30, sick: 15, casual: 10, unpaid: 0 },
    status: 'active'
  },
  // Company Super Admins (Appointed by Application Owner per company)
  {
    id: 'usr-acme-super-admin',
    tenantId: 'tenant-acme',
    companySuperAdminTenantId: 'tenant-acme',
    name: 'Vikram Malhotra (Acme Super Admin)',
    email: 'vikram.m@acmecloud.io',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
    role: 'tenant_super_admin',
    title: 'Executive VP & Company Super Admin',
    department: 'Executive Governance',
    employeeCode: 'ACM-SUP-01',
    phone: '+91 98201 99882',
    joinDate: '2022-02-01',
    salaryBase: 210000,
    leaveBalances: { paid: 26, sick: 12, casual: 6, unpaid: 0 },
    status: 'active'
  },
  {
    id: 'usr-globex-super-admin',
    tenantId: 'tenant-globex',
    companySuperAdminTenantId: 'tenant-globex',
    name: 'Sunita Sharma (Globex Super Admin)',
    email: 'sunita.s@globex.ai',
    avatar: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=150&auto=format&fit=crop&q=80',
    role: 'tenant_super_admin',
    title: 'Director of Operations & Company Super Admin',
    department: 'Executive Governance',
    employeeCode: 'GLB-SUP-01',
    phone: '+91 98202 77665',
    joinDate: '2023-03-15',
    salaryBase: 195000,
    leaveBalances: { paid: 24, sick: 10, casual: 5, unpaid: 0 },
    status: 'active'
  },
  {
    id: 'usr-hyperion-super-admin',
    tenantId: 'tenant-hyperion',
    companySuperAdminTenantId: 'tenant-hyperion',
    name: 'Dr. Arjun Nambiar (Hyperion Super Admin)',
    email: 'arjun.n@hyperionbio.com',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    role: 'tenant_super_admin',
    title: 'Chief Governance Officer & Super Admin',
    department: 'Executive Governance',
    employeeCode: 'HYP-SUP-01',
    phone: '+91 98450 33441',
    joinDate: '2023-07-01',
    salaryBase: 225000,
    leaveBalances: { paid: 28, sick: 12, casual: 6, unpaid: 0 },
    status: 'active'
  },
  // Company Owner / Admin
  {
    id: 'usr-owner-1',
    tenantId: 'tenant-acme',
    name: 'Marcus Sterling',
    email: 'marcus.s@acmecloud.io',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    role: 'company_owner',
    title: 'Managing Director & Founder',
    department: 'Executive Leadership',
    employeeCode: 'ACM-001',
    phone: '+1 (555) 234-8901',
    joinDate: '2021-03-01',
    salaryBase: 22000,
    leaveBalances: { paid: 28, sick: 10, casual: 5, unpaid: 0 },
    status: 'active'
  },
  // HR Admin
  {
    id: 'usr-hr-1',
    tenantId: 'tenant-acme',
    name: 'Sophia Reynolds',
    email: 'sophia.r@acmecloud.io',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    role: 'hr_admin',
    title: 'Head of People & Culture',
    department: 'Human Resources',
    employeeCode: 'ACM-008',
    phone: '+1 (555) 443-1290',
    joinDate: '2022-06-15',
    salaryBase: 12500,
    leaveBalances: { paid: 18, sick: 8, casual: 4, unpaid: 0 },
    status: 'active'
  },
  // Payroll Admin
  {
    id: 'usr-pay-1',
    tenantId: 'tenant-acme',
    name: 'David Chen, CPA',
    email: 'david.chen@acmecloud.io',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    role: 'payroll_admin',
    title: 'Lead Compensation & Benefits Specialist',
    department: 'Finance & Payroll',
    employeeCode: 'ACM-014',
    phone: '+1 (555) 891-4421',
    joinDate: '2023-01-20',
    salaryBase: 11200,
    leaveBalances: { paid: 16, sick: 9, casual: 3, unpaid: 0 },
    status: 'active'
  },
  // Manager
  {
    id: 'usr-mgr-1',
    tenantId: 'tenant-acme',
    name: 'Rachel K. Albright',
    email: 'rachel.a@acmecloud.io',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    role: 'manager',
    title: 'VP of Engineering',
    department: 'Engineering',
    employeeCode: 'ACM-022',
    phone: '+1 (555) 772-9011',
    joinDate: '2022-09-01',
    salaryBase: 16500,
    leaveBalances: { paid: 20, sick: 10, casual: 5, unpaid: 0 },
    status: 'active'
  },
  // Team Lead
  {
    id: 'usr-lead-1',
    tenantId: 'tenant-acme',
    name: 'Tariq Al-Mansoor',
    email: 'tariq.m@acmecloud.io',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    role: 'team_lead',
    title: 'Staff Frontend Lead',
    department: 'Engineering',
    employeeCode: 'ACM-045',
    phone: '+1 (555) 304-7712',
    joinDate: '2023-04-12',
    managerId: 'usr-mgr-1',
    managerName: 'Rachel K. Albright',
    salaryBase: 13800,
    leaveBalances: { paid: 14, sick: 6, casual: 4, unpaid: 0 },
    status: 'active'
  },
  // Employee
  {
    id: 'usr-emp-1',
    tenantId: 'tenant-acme',
    name: 'Maya Lin',
    email: 'maya.lin@acmecloud.io',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    role: 'employee',
    title: 'Senior Product Designer',
    department: 'Design',
    employeeCode: 'ACM-088',
    phone: '+1 (555) 902-1144',
    joinDate: '2023-11-01',
    managerId: 'usr-mgr-1',
    managerName: 'Rachel K. Albright',
    salaryBase: 9800,
    leaveBalances: { paid: 14, sick: 7, casual: 3, unpaid: 0 },
    status: 'active'
  },
  // Recruiter
  {
    id: 'usr-rec-1',
    tenantId: 'tenant-acme',
    name: 'Liam O’Connor',
    email: 'liam.o@acmecloud.io',
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
    role: 'recruiter',
    title: 'Senior Talent Acquisition Partner',
    department: 'Human Resources',
    employeeCode: 'ACM-062',
    phone: '+1 (555) 601-3829',
    joinDate: '2024-02-15',
    managerId: 'usr-hr-1',
    managerName: 'Sophia Reynolds',
    salaryBase: 8900,
    leaveBalances: { paid: 15, sick: 8, casual: 2, unpaid: 0 },
    status: 'active'
  },
  // Additional Employees for realistic enterprise dataset
  {
    id: 'usr-emp-2',
    tenantId: 'tenant-acme',
    name: 'Carlos Mendez',
    email: 'carlos.m@acmecloud.io',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
    role: 'employee',
    title: 'DevOps Engineer',
    department: 'Engineering',
    employeeCode: 'ACM-092',
    phone: '+1 (555) 412-8819',
    joinDate: '2024-05-10',
    managerId: 'usr-mgr-1',
    managerName: 'Rachel K. Albright',
    salaryBase: 10400,
    leaveBalances: { paid: 12, sick: 5, casual: 2, unpaid: 0 },
    status: 'active'
  },
  {
    id: 'usr-emp-3',
    tenantId: 'tenant-acme',
    name: 'Aisha Patel',
    email: 'aisha.p@acmecloud.io',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    role: 'employee',
    title: 'Growth Marketing Manager',
    department: 'Marketing',
    employeeCode: 'ACM-104',
    phone: '+1 (555) 789-3211',
    joinDate: '2024-08-01',
    salaryBase: 92000,
    leaveBalances: { paid: 16, sick: 6, casual: 3, unpaid: 0 },
    status: 'on_leave'
  },
  // Globex Robotics Isolated Staff
  {
    id: 'usr-globex-owner',
    tenantId: 'tenant-globex',
    name: 'Anand Verma',
    email: 'anand.v@globex.ai',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    role: 'company_owner',
    title: 'Chief Executive Officer',
    department: 'Executive Leadership',
    employeeCode: 'GLB-001',
    phone: '+91 98201 44552',
    joinDate: '2023-01-15',
    salaryBase: 260000,
    leaveBalances: { paid: 25, sick: 10, casual: 6, unpaid: 0 },
    status: 'active'
  },
  {
    id: 'usr-globex-hr',
    tenantId: 'tenant-globex',
    name: 'Kavita Reddy',
    email: 'kavita.r@globex.ai',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    role: 'hr_admin',
    title: 'Head of People & Robotics Talent',
    department: 'Human Resources',
    employeeCode: 'GLB-012',
    phone: '+91 98202 88991',
    joinDate: '2023-04-01',
    salaryBase: 135000,
    leaveBalances: { paid: 20, sick: 8, casual: 4, unpaid: 0 },
    status: 'active'
  },
  {
    id: 'usr-globex-eng',
    tenantId: 'tenant-globex',
    name: 'Rohan Desai',
    email: 'rohan.d@globex.ai',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    role: 'manager',
    title: 'Lead Robotics Software Architect',
    department: 'Engineering',
    employeeCode: 'GLB-035',
    phone: '+91 98203 77112',
    joinDate: '2023-08-10',
    salaryBase: 175000,
    leaveBalances: { paid: 18, sick: 7, casual: 5, unpaid: 0 },
    status: 'active'
  },
  {
    id: 'usr-globex-tech',
    tenantId: 'tenant-globex',
    name: 'Priya Nair',
    email: 'priya.n@globex.ai',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    role: 'employee',
    title: 'Automation & Sensor Specialist',
    department: 'Hardware R&D',
    employeeCode: 'GLB-058',
    phone: '+91 98204 33221',
    joinDate: '2024-02-01',
    salaryBase: 105000,
    leaveBalances: { paid: 15, sick: 6, casual: 3, unpaid: 0 },
    status: 'active'
  },
  // Hyperion BioPharma Isolated Staff
  {
    id: 'usr-hyperion-owner',
    tenantId: 'tenant-hyperion',
    name: 'Dr. Vikram Joshi',
    email: 'vikram.j@hyperionbio.com',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
    role: 'company_owner',
    title: 'Principal Scientific Officer',
    department: 'Executive Leadership',
    employeeCode: 'HYP-001',
    phone: '+91 99100 55667',
    joinDate: '2024-01-05',
    salaryBase: 310000,
    leaveBalances: { paid: 30, sick: 12, casual: 6, unpaid: 0 },
    status: 'active'
  },
  {
    id: 'usr-hyperion-hr',
    tenantId: 'tenant-hyperion',
    name: 'Pooja Iyer',
    email: 'pooja.i@hyperionbio.com',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    role: 'hr_admin',
    title: 'HR Director - Clinical Trials',
    department: 'Human Resources',
    employeeCode: 'HYP-015',
    phone: '+91 99101 22334',
    joinDate: '2024-03-12',
    salaryBase: 140000,
    leaveBalances: { paid: 22, sick: 8, casual: 5, unpaid: 0 },
    status: 'active'
  },
  {
    id: 'usr-hyperion-bio',
    tenantId: 'tenant-hyperion',
    name: 'Aditya Sen',
    email: 'aditya.s@hyperionbio.com',
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
    role: 'employee',
    title: 'Senior Clinical Bioinformatician',
    department: 'BioInformatics',
    employeeCode: 'HYP-044',
    phone: '+91 99102 99887',
    joinDate: '2024-06-20',
    salaryBase: 120000,
    leaveBalances: { paid: 16, sick: 6, casual: 2, unpaid: 0 },
    status: 'active'
  }
];

export const INITIAL_ATTENDANCE: AttendanceRecord[] = [
  {
    id: 'att-1',
    tenantId: 'tenant-acme',
    employeeId: 'usr-emp-1',
    employeeName: 'Maya Lin',
    department: 'Design',
    date: '2026-11-11',
    checkIn: '09:02 AM',
    checkOut: null,
    status: 'present',
    workHours: 5.5,
    location: 'Headquarters - Floor 4',
    ipAddress: '198.51.100.24'
  },
  {
    id: 'att-2',
    tenantId: 'tenant-acme',
    employeeId: 'usr-lead-1',
    employeeName: 'Tariq Al-Mansoor',
    department: 'Engineering',
    date: '2026-11-11',
    checkIn: '08:45 AM',
    checkOut: null,
    status: 'present',
    workHours: 5.8,
    location: 'Remote (Verified VPN)',
    ipAddress: '203.0.113.88'
  },
  {
    id: 'att-3',
    tenantId: 'tenant-acme',
    employeeId: 'usr-mgr-1',
    employeeName: 'Rachel K. Albright',
    department: 'Engineering',
    date: '2026-11-11',
    checkIn: '08:55 AM',
    checkOut: null,
    status: 'present',
    workHours: 5.7,
    location: 'Headquarters - Executive Wing',
    ipAddress: '198.51.100.12'
  },
  {
    id: 'att-4',
    tenantId: 'tenant-acme',
    employeeId: 'usr-emp-2',
    employeeName: 'Carlos Mendez',
    department: 'Engineering',
    date: '2026-11-11',
    checkIn: '09:48 AM',
    checkOut: null,
    status: 'late',
    workHours: 4.8,
    location: 'Headquarters - Lab B',
    ipAddress: '198.51.100.35',
    correctionRequested: true,
    correctionReason: 'Metro signal failure delayed arrival by 30 mins',
    correctionStatus: 'pending'
  },
  {
    id: 'att-5',
    tenantId: 'tenant-acme',
    employeeId: 'usr-emp-3',
    employeeName: 'Aisha Patel',
    department: 'Marketing',
    date: '2026-11-11',
    checkIn: '-',
    checkOut: null,
    status: 'on_leave',
    workHours: 0,
    location: 'N/A',
    ipAddress: '-'
  },
  {
    id: 'att-6',
    tenantId: 'tenant-acme',
    employeeId: 'usr-hr-1',
    employeeName: 'Sophia Reynolds',
    department: 'Human Resources',
    date: '2026-11-11',
    checkIn: '08:50 AM',
    checkOut: null,
    status: 'present',
    workHours: 5.8,
    location: 'Headquarters - Floor 3',
    ipAddress: '198.51.100.18'
  },
  // Globex Robotics Isolated Attendance
  {
    id: 'att-glb-1',
    tenantId: 'tenant-globex',
    employeeId: 'usr-globex-eng',
    employeeName: 'Rohan Desai',
    department: 'Engineering',
    date: '2026-11-11',
    checkIn: '09:15 AM',
    checkOut: null,
    status: 'present',
    workHours: 5.2,
    location: 'Pune Robotics Lab - Bay 2',
    ipAddress: '103.21.244.12'
  },
  {
    id: 'att-glb-2',
    tenantId: 'tenant-globex',
    employeeId: 'usr-globex-tech',
    employeeName: 'Priya Nair',
    department: 'Hardware R&D',
    date: '2026-11-11',
    checkIn: '08:58 AM',
    checkOut: null,
    status: 'present',
    workHours: 5.5,
    location: 'Pune Robotics Lab - Cleanroom',
    ipAddress: '103.21.244.15'
  },
  // Hyperion BioPharma Isolated Attendance
  {
    id: 'att-hyp-1',
    tenantId: 'tenant-hyperion',
    employeeId: 'usr-hyperion-bio',
    employeeName: 'Aditya Sen',
    department: 'BioInformatics',
    date: '2026-11-11',
    checkIn: '09:05 AM',
    checkOut: null,
    status: 'present',
    workHours: 5.4,
    location: 'Hyderabad Genome Center',
    ipAddress: '182.72.10.45'
  }
];

export const INITIAL_LEAVES: LeaveRequest[] = [
  {
    id: 'lv-101',
    tenantId: 'tenant-acme',
    employeeId: 'usr-emp-1',
    employeeName: 'Maya Lin',
    department: 'Design',
    leaveType: 'Paid Annual',
    startDate: '2026-11-20',
    endDate: '2026-11-23',
    days: 4,
    reason: 'Family wedding and travel commitment',
    status: 'pending',
    appliedOn: '2026-11-09',
    approverId: 'usr-mgr-1',
    approverName: 'Rachel K. Albright'
  },
  {
    id: 'lv-102',
    tenantId: 'tenant-acme',
    employeeId: 'usr-emp-3',
    employeeName: 'Aisha Patel',
    department: 'Marketing',
    leaveType: 'Casual',
    startDate: '2026-11-10',
    endDate: '2026-11-12',
    days: 3,
    reason: 'Personal urgent family work',
    status: 'approved',
    appliedOn: '2026-11-05',
    approverId: 'usr-hr-1',
    approverName: 'Sophia Reynolds',
    approvalNotes: 'Approved. Marketing campaign sync handed to lead.'
  },
  {
    id: 'lv-103',
    tenantId: 'tenant-acme',
    employeeId: 'usr-emp-2',
    employeeName: 'Carlos Mendez',
    department: 'Engineering',
    leaveType: 'Sick Leave',
    startDate: '2026-10-18',
    endDate: '2026-10-19',
    days: 2,
    reason: 'Fever and physician-advised rest',
    status: 'approved',
    appliedOn: '2026-10-18',
    approverId: 'usr-mgr-1',
    approverName: 'Rachel K. Albright',
    approvalNotes: 'Rest well Carlos.'
  }
];

export const INITIAL_PAYROLL_CYCLES: PayrollCycle[] = [
  {
    id: 'cycle-nov-2026',
    tenantId: 'tenant-acme',
    month: 'November 2026',
    periodStart: '2026-11-01',
    periodEnd: '2026-11-30',
    status: 'draft',
    totalGross: 1354000,
    totalDeductions: 243720,
    totalNet: 1110280,
    employeeCount: 10,
    warningsCount: 2
  },
  {
    id: 'cycle-oct-2026',
    tenantId: 'tenant-acme',
    month: 'October 2026',
    periodStart: '2026-10-01',
    periodEnd: '2026-10-31',
    status: 'published',
    totalGross: 1332000,
    totalDeductions: 239760,
    totalNet: 1092240,
    employeeCount: 10,
    warningsCount: 0,
    processedAt: '2026-10-30 18:24'
  },
  // Globex Robotics Isolated Payroll
  {
    id: 'cycle-glb-nov-2026',
    tenantId: 'tenant-globex',
    month: 'November 2026',
    periodStart: '2026-11-01',
    periodEnd: '2026-11-30',
    status: 'draft',
    totalGross: 675000,
    totalDeductions: 121500,
    totalNet: 553500,
    employeeCount: 4,
    warningsCount: 0
  },
  // Hyperion BioPharma Isolated Payroll
  {
    id: 'cycle-hyp-nov-2026',
    tenantId: 'tenant-hyperion',
    month: 'November 2026',
    periodStart: '2026-11-01',
    periodEnd: '2026-11-30',
    status: 'validated',
    totalGross: 570000,
    totalDeductions: 102600,
    totalNet: 467400,
    employeeCount: 3,
    warningsCount: 1
  }
];

export const INITIAL_PAYSLIPS: PayslipItem[] = [
  {
    id: 'slip-1',
    tenantId: 'tenant-acme',
    payrollCycleId: 'cycle-nov-2026',
    employeeId: 'usr-emp-1',
    employeeName: 'Maya Lin',
    employeeCode: 'ACM-088',
    department: 'Design',
    designation: 'Senior Product Designer',
    bankAccountMasked: '•••• •••• 4912',
    panMasked: 'ABCPL•••4K',
    workingDays: 22,
    paidDays: 22,
    unpaidDays: 0,
    overtimeHours: 4,
    basicSalary: 5200,
    hra: 2600,
    specialAllowance: 1500,
    bonus: 500,
    grossEarnings: 9800,
    providentFund: 624,
    taxDeducted: 980,
    medicalInsurance: 160,
    totalDeductions: 1764,
    netPayable: 8036,
    status: 'reviewed',
    warnings: []
  },
  {
    id: 'att-slip-2',
    tenantId: 'tenant-acme',
    payrollCycleId: 'cycle-nov-2026',
    employeeId: 'usr-emp-2',
    employeeName: 'Carlos Mendez',
    employeeCode: 'ACM-092',
    department: 'Engineering',
    designation: 'DevOps Engineer',
    bankAccountMasked: '•••• •••• 8109',
    panMasked: 'DEFCM•••9J',
    workingDays: 22,
    paidDays: 21.5,
    unpaidDays: 0.5,
    overtimeHours: 2,
    basicSalary: 5500,
    hra: 2750,
    specialAllowance: 1650,
    bonus: 500,
    grossEarnings: 10400,
    providentFund: 660,
    taxDeducted: 1040,
    medicalInsurance: 160,
    totalDeductions: 1860,
    netPayable: 8540,
    status: 'reviewed',
    warnings: ['Pending late attendance regularization request on Nov 11']
  },
  {
    id: 'slip-3',
    tenantId: 'tenant-acme',
    payrollCycleId: 'cycle-nov-2026',
    employeeId: 'usr-lead-1',
    employeeName: 'Tariq Al-Mansoor',
    employeeCode: 'ACM-045',
    department: 'Engineering',
    designation: 'Staff Frontend Lead',
    bankAccountMasked: '•••• •••• 7733',
    panMasked: 'GHJTM•••2M',
    workingDays: 22,
    paidDays: 22,
    unpaidDays: 0,
    overtimeHours: 0,
    basicSalary: 7300,
    hra: 3650,
    specialAllowance: 2250,
    bonus: 600,
    grossEarnings: 13800,
    providentFund: 876,
    taxDeducted: 1518,
    medicalInsurance: 180,
    totalDeductions: 2574,
    netPayable: 11226,
    status: 'reviewed',
    warnings: []
  }
];

export const INITIAL_JOBS: JobOpening[] = [
  // Acme Cloud Technologies Requisitions
  {
    id: 'job-1',
    tenantId: 'tenant-acme',
    title: 'Senior Distributed Systems Engineer',
    department: 'Engineering',
    location: 'Bengaluru, India / Hybrid',
    type: 'Full-time',
    applicantsCount: 34,
    status: 'published',
    postedDate: '2026-10-15',
    salaryRange: '₹28 LPA - ₹38 LPA'
  },
  {
    id: 'job-2',
    tenantId: 'tenant-acme',
    title: 'Enterprise Customer Success Director',
    department: 'Customer Experience',
    location: 'Mumbai, India / Hybrid',
    type: 'Hybrid',
    applicantsCount: 19,
    status: 'published',
    postedDate: '2026-10-22',
    salaryRange: '₹22 LPA - ₹30 LPA'
  },
  {
    id: 'job-3',
    tenantId: 'tenant-acme',
    title: 'Senior Product Marketing Lead',
    department: 'Marketing',
    location: 'Remote (India)',
    type: 'Remote',
    applicantsCount: 28,
    status: 'published',
    postedDate: '2026-11-01',
    salaryRange: '₹18 LPA - ₹24 LPA'
  },
  // Globex Robotics Corp Isolated Requisitions
  {
    id: 'job-glb-1',
    tenantId: 'tenant-globex',
    title: 'Autonomous Robotics Firmware Engineer',
    department: 'Hardware R&D',
    location: 'Pune, India / On-site',
    type: 'Full-time',
    applicantsCount: 16,
    status: 'published',
    postedDate: '2026-11-02',
    salaryRange: '₹20 LPA - ₹32 LPA'
  },
  {
    id: 'job-glb-2',
    tenantId: 'tenant-globex',
    title: 'Computer Vision AI Specialist',
    department: 'Engineering',
    location: 'Bengaluru, India / Hybrid',
    type: 'Full-time',
    applicantsCount: 22,
    status: 'published',
    postedDate: '2026-11-05',
    salaryRange: '₹25 LPA - ₹40 LPA'
  },
  // Hyperion BioPharma Isolated Requisitions
  {
    id: 'job-hyp-1',
    tenantId: 'tenant-hyperion',
    title: 'Principal Clinical Data Scientist',
    department: 'BioInformatics',
    location: 'Hyderabad, India / Hybrid',
    type: 'Full-time',
    applicantsCount: 11,
    status: 'published',
    postedDate: '2026-11-04',
    salaryRange: '₹30 LPA - ₹45 LPA'
  }
];

export const INITIAL_CANDIDATES: Candidate[] = [
  // Acme Candidates
  {
    id: 'cand-1',
    tenantId: 'tenant-acme',
    jobId: 'job-1',
    jobTitle: 'Senior Distributed Systems Engineer',
    name: 'Sergei Voronov',
    email: 'sergei.v@example.com',
    phone: '+91 98112 33445',
    stage: 'Technical',
    rating: 5,
    experienceYears: 8,
    appliedDate: '2026-10-28',
    resumeUrl: 'sergei_voronov_resume.pdf'
  },
  {
    id: 'cand-2',
    tenantId: 'tenant-acme',
    jobId: 'job-1',
    jobTitle: 'Senior Distributed Systems Engineer',
    name: 'Chloe Dupont',
    email: 'c.dupont@example.org',
    phone: '+91 98223 44556',
    stage: 'Offered',
    rating: 5,
    experienceYears: 7,
    appliedDate: '2026-10-20',
    resumeUrl: 'chloe_dupont_cv.pdf'
  },
  {
    id: 'cand-3',
    tenantId: 'tenant-acme',
    jobId: 'job-2',
    jobTitle: 'Enterprise Customer Success Director',
    name: 'Marcus Brody',
    email: 'm.brody@example.com',
    phone: '+91 98334 55667',
    stage: 'HR Interview',
    rating: 4,
    experienceYears: 10,
    appliedDate: '2026-11-03',
    resumeUrl: 'marcus_brody_resume.pdf'
  },
  // Globex Candidates
  {
    id: 'cand-glb-1',
    tenantId: 'tenant-globex',
    jobId: 'job-glb-1',
    jobTitle: 'Autonomous Robotics Firmware Engineer',
    name: 'Tarun Mehra',
    email: 'tarun.m@roboticsmail.in',
    phone: '+91 98445 66778',
    stage: 'Screening',
    rating: 4,
    experienceYears: 5,
    appliedDate: '2026-11-06',
    resumeUrl: 'tarun_mehra_cv.pdf'
  },
  {
    id: 'cand-glb-2',
    tenantId: 'tenant-globex',
    jobId: 'job-glb-2',
    jobTitle: 'Computer Vision AI Specialist',
    name: 'Deepika S.',
    email: 'deepika.s@aimail.in',
    phone: '+91 98556 77889',
    stage: 'Technical',
    rating: 5,
    experienceYears: 6,
    appliedDate: '2026-11-07',
    resumeUrl: 'deepika_vision_resume.pdf'
  },
  // Hyperion Candidates
  {
    id: 'cand-hyp-1',
    tenantId: 'tenant-hyperion',
    jobId: 'job-hyp-1',
    jobTitle: 'Principal Clinical Data Scientist',
    name: 'Dr. Neha Kulkarni',
    email: 'neha.k@bioresearch.org',
    phone: '+91 98667 88990',
    stage: 'HR Interview',
    rating: 5,
    experienceYears: 9,
    appliedDate: '2026-11-05',
    resumeUrl: 'neha_kulkarni_phd.pdf'
  }
];

export const INITIAL_EXPENSES: ExpenseClaim[] = [
  {
    id: 'exp-1',
    tenantId: 'tenant-acme',
    employeeId: 'usr-emp-1',
    employeeName: 'Maya Lin',
    department: 'Design',
    category: 'Software & Tools',
    amount: 144,
    merchant: 'Figma Annual Design Token plugin',
    date: '2026-11-04',
    status: 'pending',
    description: 'Annual license for design systems plugin'
  },
  {
    id: 'exp-2',
    tenantId: 'tenant-acme',
    employeeId: 'usr-lead-1',
    employeeName: 'Tariq Al-Mansoor',
    department: 'Engineering',
    category: 'Travel',
    amount: 480,
    merchant: 'Delta Airlines - Tech Summit',
    date: '2026-10-29',
    status: 'approved',
    description: 'Round-trip flight to React Global Summit'
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'aud-1',
    tenantId: 'tenant-acme',
    actorName: 'David Chen, CPA',
    actorRole: 'Payroll Admin',
    action: 'PAYROLL_VALIDATION_TRIGGERED',
    resource: 'Cycle Nov 2026 (10 employees checked)',
    ipAddress: '198.51.100.14',
    timestamp: '2026-11-11 09:15:22',
    severity: 'medium'
  },
  {
    id: 'aud-2',
    tenantId: 'tenant-acme',
    actorName: 'Rachel K. Albright',
    actorRole: 'Manager',
    action: 'LEAVE_APPROVAL_GRANTED',
    resource: 'Leave #lv-103 (Carlos Mendez)',
    ipAddress: '198.51.100.12',
    timestamp: '2026-10-18 10:04:12',
    severity: 'low'
  },
  {
    id: 'aud-3',
    tenantId: 'tenant-acme',
    actorName: 'Sophia Reynolds',
    actorRole: 'HR Admin',
    action: 'SALARY_STRUCTURE_MODIFIED',
    resource: 'Employee Code ACM-092 Base Adjusted',
    ipAddress: '198.51.100.18',
    timestamp: '2026-10-12 14:32:00',
    severity: 'high'
  },
  {
    id: 'aud-4',
    tenantId: 'tenant-acme',
    actorName: 'System Security Daemon',
    actorRole: 'Security Bot',
    action: 'MFA_CHALLENGE_VERIFIED',
    resource: 'User usr-super-1 logged in from authorized subnet',
    ipAddress: '198.51.100.1',
    timestamp: '2026-11-11 08:30:11',
    severity: 'low'
  }
];

export const INITIAL_ASSETS: CompanyAsset[] = [
  {
    id: 'ast-1',
    tenantId: 'tenant-acme',
    name: 'MacBook Pro 16" M3 Max 64GB',
    serialNumber: 'C02-K9812-NFLW',
    type: 'Laptop',
    assignedTo: 'usr-emp-1',
    assignedToName: 'Maya Lin',
    status: 'allocated'
  },
  {
    id: 'ast-2',
    tenantId: 'tenant-acme',
    name: 'Dell UltraSharp 32" 4K USB-C Monitor',
    serialNumber: 'DL-8821-4K',
    type: 'Monitor',
    assignedTo: 'usr-emp-1',
    assignedToName: 'Maya Lin',
    status: 'allocated'
  },
  {
    id: 'ast-3',
    tenantId: 'tenant-acme',
    name: 'MacBook Pro 14" M3 Pro 36GB',
    serialNumber: 'C02-L4420-NFLW',
    type: 'Laptop',
    assignedTo: 'usr-lead-1',
    assignedToName: 'Tariq Al-Mansoor',
    status: 'allocated'
  },
  {
    id: 'ast-4',
    tenantId: 'tenant-acme',
    name: 'ThinkPad X1 Carbon Gen 12',
    serialNumber: 'TP-9943-GEN12',
    type: 'Laptop',
    status: 'available'
  }
];

export const INITIAL_HELPDESK: HelpdeskTicket[] = [
  {
    id: 'tkt-1',
    tenantId: 'tenant-acme',
    employeeId: 'usr-emp-1',
    employeeName: 'Maya Lin',
    category: 'Payroll Query',
    subject: 'Tax exemption certificate update for 2026',
    status: 'in_progress',
    priority: 'medium',
    createdAt: '2026-11-08'
  },
  {
    id: 'tkt-2',
    tenantId: 'tenant-acme',
    employeeId: 'usr-emp-2',
    employeeName: 'Carlos Mendez',
    category: 'IT Support',
    subject: 'Request for secondary YubiKey 5C NFC backup',
    status: 'open',
    priority: 'high',
    createdAt: '2026-11-10'
  }
];

export const INITIAL_SAAS_BILLINGS: SaaSCompanyBilling[] = [
  {
    id: 'bill-1',
    companyName: 'Acme Cloud Technologies',
    plan: 'Enterprise',
    status: 'active',
    activeSeats: 142,
    seatLimit: 200,
    monthlyRevenue: 85200,
    renewalDate: '2026-12-15',
    mfaCompliance: 98,
    storageUsedGb: 42.4
  },
  {
    id: 'bill-2',
    companyName: 'Globex Robotics Corp',
    plan: 'Professional',
    status: 'active',
    activeSeats: 68,
    seatLimit: 75,
    monthlyRevenue: 40800,
    renewalDate: '2026-11-20',
    mfaCompliance: 92,
    storageUsedGb: 18.2
  },
  {
    id: 'bill-3',
    companyName: 'Hyperion BioPharma Labs',
    plan: 'Enterprise',
    status: 'trial',
    activeSeats: 310,
    seatLimit: 500,
    monthlyRevenue: 62000,
    renewalDate: '2026-11-25',
    mfaCompliance: 100,
    storageUsedGb: 88.6
  },
  {
    id: 'bill-4',
    companyName: 'Nextera FinTech Global',
    plan: 'Enterprise',
    status: 'active',
    activeSeats: 215,
    seatLimit: 250,
    monthlyRevenue: 3440,
    renewalDate: '2027-01-10',
    mfaCompliance: 100,
    storageUsedGb: 61.0
  }
];

export const HOLIDAY_CALENDAR = [
  { date: '2026-11-26', name: 'Thanksgiving Day', type: 'Mandatory Public' },
  { date: '2026-11-27', name: 'Day After Thanksgiving', type: 'Company Holiday' },
  { date: '2026-12-25', name: 'Christmas Day', type: 'Mandatory Public' },
  { date: '2027-01-01', name: 'New Year’s Day', type: 'Mandatory Public' },
  { date: '2027-01-18', name: 'Martin Luther King Jr. Day', type: 'Federal Observance' }
];

export const INITIAL_DEMO_BOOKINGS: ClientDemoBooking[] = [
  {
    id: 'demo-req-101',
    fullName: 'Victoria Sterling',
    workEmail: 'victoria.sterling@meridianfintech.com',
    phone: '+1 (415) 883-9201',
    companyName: 'Meridian FinTech Solutions',
    companyWebsite: 'https://meridianfintech.com',
    companySize: '201-1000',
    currentHrms: 'Legacy BambooHR & Excel',
    selectedModules: ['Automated Payroll', 'Biometric Attendance', 'Time Off & Leave', 'Performance & OKRs'],
    preferredDate: '2026-11-16',
    preferredTimeSlot: '10:00 AM - 10:45 AM EST',
    timezone: 'America/New_York (EST)',
    notes: 'Looking to replace disconnected payroll with automated bank ACH integration and real-time attendance clock-in for 450 hybrid staff.',
    status: 'scheduled',
    verificationToken: '582914',
    verificationSentAt: '2026-11-10T14:20:00Z',
    verifiedAt: '2026-11-10T14:23:12Z',
    leadScore: 98,
    isCorporateEmail: true,
    meetingLink: 'https://meet.nattonflow.com/demo-meridian-fintech',
    assignedSalesEngineer: 'Marcus Vance (Enterprise Solutions Architect)',
    createdAt: '2026-11-10T14:18:32Z',
    clientIp: '198.51.100.44'
  },
  {
    id: 'demo-req-102',
    fullName: 'Rajesh K. Nambiar',
    workEmail: 'rajesh.n@cognitivescale.io',
    phone: '+1 (650) 412-8876',
    companyName: 'CognitiveScale Systems',
    companyWebsite: 'https://cognitivescale.io',
    companySize: '51-200',
    currentHrms: 'Darwinbox',
    selectedModules: ['Biometric Attendance', 'Recruitment ATS', 'HR Helpdesk & Query'],
    preferredDate: '2026-11-17',
    preferredTimeSlot: '02:00 PM - 02:45 PM PST',
    timezone: 'America/Los_Angeles (PST)',
    notes: 'Urgent requirement to streamline candidate screening pipeline and geo-fenced mobile attendance for multi-location engineering hubs.',
    status: 'scheduled',
    verificationToken: '739105',
    verificationSentAt: '2026-11-11T01:10:00Z',
    verifiedAt: '2026-11-11T01:14:45Z',
    leadScore: 94,
    isCorporateEmail: true,
    meetingLink: 'https://meet.nattonflow.com/demo-cognitivescale',
    assignedSalesEngineer: 'Elena Rostova (Lead HR Tech Specialist)',
    createdAt: '2026-11-11T01:09:12Z',
    clientIp: '203.0.113.88'
  },
  {
    id: 'demo-req-103',
    fullName: 'Claire Fontaine',
    workEmail: 'c.fontaine@lumiere-biotech.fr',
    phone: '+33 1 42 68 55 00',
    companyName: 'Lumière BioSciences',
    companyWebsite: 'https://lumiere-biotech.fr',
    companySize: '21-50',
    currentHrms: 'Spreadsheets',
    selectedModules: ['Automated Payroll', 'Expenses & Claims', 'IT Assets & Hardware'],
    preferredDate: '2026-11-18',
    preferredTimeSlot: '11:30 AM - 12:15 PM CET',
    timezone: 'Europe/Paris (CET)',
    notes: 'Transitioning from seed to Series A. Need clean payslips generation and hardware asset tracking for scientific staff.',
    status: 'email_verified',
    verificationToken: '448291',
    verificationSentAt: '2026-11-11T07:45:00Z',
    verifiedAt: '2026-11-11T07:48:30Z',
    leadScore: 89,
    isCorporateEmail: true,
    meetingLink: 'https://meet.nattonflow.com/demo-lumiere-bio',
    assignedSalesEngineer: 'David Chen (Senior Enterprise Architect)',
    createdAt: '2026-11-11T07:44:11Z',
    clientIp: '195.154.122.19'
  },
  {
    id: 'demo-req-104',
    fullName: 'Alex Vance',
    workEmail: 'alextest9999@tempmail.ninja',
    phone: '+1 (555) 019-2834',
    companyName: 'Test Dummy Ltd',
    companyWebsite: 'http://localhost:3000',
    companySize: '1-20',
    currentHrms: 'None',
    selectedModules: ['Automated Payroll'],
    preferredDate: '2026-11-14',
    preferredTimeSlot: '09:00 AM - 09:30 AM EST',
    timezone: 'America/New_York (EST)',
    notes: 'Testing bot dummy request',
    status: 'rejected_dummy',
    verificationToken: '110293',
    verificationSentAt: '2026-11-09T18:00:00Z',
    leadScore: 12,
    isCorporateEmail: false,
    meetingLink: '',
    assignedSalesEngineer: 'Automated Spam Filter',
    createdAt: '2026-11-09T17:59:40Z',
    clientIp: '45.142.120.10'
  }
];

export const ROLE_PERMISSIONS_MATRIX: Record<string, RoleMenuPermission[]> = {
  super_admin: [
    { module: 'SaaS Multi-Tenant Hub', viewId: 'super_admin', canView: true, canCreate: true, canEdit: true, canDelete: true, canApprove: true, canExport: true, scope: 'global', description: 'Complete platform provisioning, tenant lifecycle, plans, and database partition oversight.' },
    { module: 'Demo Bookings & Leads', viewId: 'demo_bookings', canView: true, canCreate: true, canEdit: true, canDelete: true, canApprove: true, canExport: true, scope: 'global', description: 'Manage corporate demo requests, verify client domains, view lead scores, and schedule meetings.' },
    { module: 'Global Billing & ARR', viewId: 'super_admin', canView: true, canCreate: true, canEdit: true, canDelete: false, canApprove: true, canExport: true, scope: 'global', description: 'Monitor MRR/ARR, payment gateways, and plan upgrades across all client tenants.' },
    { module: 'Privacy & Audit Vault', viewId: 'audit_logs', canView: true, canCreate: false, canEdit: false, canDelete: false, canApprove: false, canExport: true, scope: 'global', description: 'Immutable SOC-2 security audit logs and tenant API access history.' },
    { module: 'Requirements Spec (RSD)', viewId: 'spec_document', canView: true, canCreate: true, canEdit: true, canDelete: false, canApprove: true, canExport: true, scope: 'global', description: 'Full architectural and workflow specification document for the HRMS platform.' }
  ],
  company_owner: [
    { module: 'Executive KPI Dashboard', viewId: 'dashboard', canView: true, canCreate: false, canEdit: false, canDelete: false, canApprove: true, canExport: true, scope: 'global', description: 'High-level headcount, total payroll expenditure, retention rates, and department budgets.' },
    { module: 'People & Teams', viewId: 'employees', canView: true, canCreate: true, canEdit: true, canDelete: false, canApprove: true, canExport: true, scope: 'global', description: 'Company-wide directory, org hierarchy, and executive promotions.' },
    { module: 'Payroll Summary', viewId: 'payroll', canView: true, canCreate: false, canEdit: false, canDelete: false, canApprove: true, canExport: true, scope: 'global', description: 'Executive compensation approval and high-level expenditure auditing.' },
    { module: 'Executive Reports', viewId: 'reports', canView: true, canCreate: false, canEdit: false, canDelete: false, canApprove: false, canExport: true, scope: 'global', description: 'Cross-functional workforce analytics, attrition curves, and financial summaries.' },
    { module: 'Org & Policy Settings', viewId: 'settings', canView: true, canCreate: true, canEdit: true, canDelete: false, canApprove: true, canExport: true, scope: 'global', description: 'Corporate policies, holiday calendars, and department structures.' },
    { module: 'Requirements Spec (RSD)', viewId: 'spec_document', canView: true, canCreate: false, canEdit: false, canDelete: false, canApprove: false, canExport: true, scope: 'global', description: 'View system specification and role permission matrices.' }
  ],
  hr_admin: [
    { module: 'HR Overview', viewId: 'dashboard', canView: true, canCreate: false, canEdit: false, canDelete: false, canApprove: false, canExport: true, scope: 'global', description: 'Daily attendance alerts, active leaves, pending onboarding, and urgent tickets.' },
    { module: 'People & Directory', viewId: 'employees', canView: true, canCreate: true, canEdit: true, canDelete: true, canApprove: true, canExport: true, scope: 'global', description: 'Full employee profile lifecycle, documentation, bank details, and compensation setup.' },
    { module: 'Attendance & Shifts', viewId: 'attendance', canView: true, canCreate: true, canEdit: true, canDelete: false, canApprove: true, canExport: true, scope: 'global', description: 'Biometric punches, shift assignments, and missing punch regularizations.' },
    { module: 'Time Off & Leaves', viewId: 'leaves', canView: true, canCreate: true, canEdit: true, canDelete: false, canApprove: true, canExport: true, scope: 'global', description: 'Company leave policies, balance quotas, and multi-level leave approvals.' },
    { module: 'Payroll & Salaries', viewId: 'payroll', canView: true, canCreate: true, canEdit: true, canDelete: false, canApprove: true, canExport: true, scope: 'global', description: 'Monthly payroll run, tax slab deductions, and digital payslip dispatch.' },
    { module: 'Talent Acquisition (ATS)', viewId: 'recruitment', canView: true, canCreate: true, canEdit: true, canDelete: true, canApprove: true, canExport: true, scope: 'global', description: 'Job openings, resume parsing, Kanban candidate pipeline, and offer letters.' },
    { module: 'Performance & Goals', viewId: 'performance', canView: true, canCreate: true, canEdit: true, canDelete: false, canApprove: true, canExport: true, scope: 'global', description: 'Appraisal review cycles, 360-degree feedback, and department OKR tracking.' },
    { module: 'Expenses & Claims', viewId: 'expenses', canView: true, canCreate: true, canEdit: true, canDelete: false, canApprove: true, canExport: true, scope: 'global', description: 'Company expense claim audit and reimbursement clearance.' },
    { module: 'IT Assets & Hardware', viewId: 'assets', canView: true, canCreate: true, canEdit: true, canDelete: false, canApprove: true, canExport: true, scope: 'global', description: 'Laptops, monitors, and security access cards assignment register.' },
    { module: 'HR Helpdesk', viewId: 'helpdesk', canView: true, canCreate: true, canEdit: true, canDelete: false, canApprove: true, canExport: true, scope: 'global', description: 'Resolve employee policy queries, payroll disputes, and workplace requests.' },
    { module: 'Demo Bookings & Leads', viewId: 'demo_bookings', canView: true, canCreate: false, canEdit: true, canDelete: false, canApprove: true, canExport: true, scope: 'global', description: 'Review prospective client demo inquiries and schedule discovery sessions.' },
    { module: 'Requirements Spec (RSD)', viewId: 'spec_document', canView: true, canCreate: false, canEdit: false, canDelete: false, canApprove: false, canExport: true, scope: 'global', description: 'View system specifications and workflow validation criteria.' }
  ],
  payroll_admin: [
    { module: 'Payroll Engine & Ledger', viewId: 'payroll', canView: true, canCreate: true, canEdit: true, canDelete: false, canApprove: true, canExport: true, scope: 'global', description: '8-stage automated payroll calculation, statutory compliance, and salary slips.' },
    { module: 'Bank ACH Batch Export', viewId: 'payroll', canView: true, canCreate: true, canEdit: false, canDelete: false, canApprove: true, canExport: true, scope: 'global', description: 'Generate NACHA/ACH direct deposit file for banking disbursement.' },
    { module: 'Attendance Reconciliation', viewId: 'attendance', canView: true, canCreate: false, canEdit: false, canDelete: false, canApprove: false, canExport: true, scope: 'global', description: 'Audit working hours, overtime hours, and unpaid days before salary finalization.' },
    { module: 'Expense Reimbursements', viewId: 'expenses', canView: true, canCreate: false, canEdit: true, canDelete: false, canApprove: true, canExport: true, scope: 'global', description: 'Audit receipts and add approved claims into the upcoming payroll cycle.' },
    { module: 'Financial Audit Vault', viewId: 'audit_logs', canView: true, canCreate: false, canEdit: false, canDelete: false, canApprove: false, canExport: true, scope: 'global', description: 'Verify financial changes and salary adjustments compliance.' }
  ],
  manager: [
    { module: 'Department Cockpit', viewId: 'dashboard', canView: true, canCreate: false, canEdit: false, canDelete: false, canApprove: false, canExport: false, scope: 'department_team', description: 'Team productivity, who is out today, and pending subordinate approvals.' },
    { module: 'My Team Members', viewId: 'employees', canView: true, canCreate: false, canEdit: false, canDelete: false, canApprove: false, canExport: false, scope: 'department_team', description: 'View subordinate profiles, designations, and contact details only.' },
    { module: 'Team Attendance & Punches', viewId: 'attendance', canView: true, canCreate: false, canEdit: true, canDelete: false, canApprove: true, canExport: true, scope: 'department_team', description: 'Approve subordinate biometric punch corrections and shift adjustments.' },
    { module: 'Team Leave Approvals', viewId: 'leaves', canView: true, canCreate: true, canEdit: true, canDelete: false, canApprove: true, canExport: false, scope: 'department_team', description: 'Review and approve/reject department members time-off requests.' },
    { module: 'Performance & OKR Reviews', viewId: 'performance', canView: true, canCreate: true, canEdit: true, canDelete: false, canApprove: true, canExport: true, scope: 'department_team', description: 'Conduct quarterly appraisals and assign goals for reporting staff.' },
    { module: 'Team Expense Approvals', viewId: 'expenses', canView: true, canCreate: true, canEdit: true, canDelete: false, canApprove: true, canExport: false, scope: 'department_team', description: 'Approve project travel and meal expenses submitted by team.' }
  ],
  team_lead: [
    { module: 'Squad Overview', viewId: 'dashboard', canView: true, canCreate: false, canEdit: false, canDelete: false, canApprove: false, canExport: false, scope: 'department_team', description: 'Daily squad presence, active tasks, and team availability.' },
    { module: 'Squad Attendance', viewId: 'attendance', canView: true, canCreate: false, canEdit: false, canDelete: false, canApprove: false, canExport: false, scope: 'department_team', description: 'Daily presence tracking for sprint coordination.' },
    { module: 'Squad Leave Calendar', viewId: 'leaves', canView: true, canCreate: true, canEdit: false, canDelete: false, canApprove: false, canExport: false, scope: 'department_team', description: 'Plan sprints around team planned vacations.' },
    { module: 'Peer Feedback & OKRs', viewId: 'performance', canView: true, canCreate: true, canEdit: true, canDelete: false, canApprove: false, canExport: false, scope: 'department_team', description: 'Submit peer reviews and collaborate on sprint key results.' }
  ],
  employee: [
    { module: 'My Employee Portal', viewId: 'dashboard', canView: true, canCreate: false, canEdit: false, canDelete: false, canApprove: false, canExport: false, scope: 'self_only', description: 'Personal summary, leave balance, upcoming holidays, and announcements.' },
    { module: 'Clock-In & Attendance', viewId: 'attendance', canView: true, canCreate: true, canEdit: false, canDelete: false, canApprove: false, canExport: false, scope: 'self_only', description: 'One-click web punch-in/out, view daily hours, and request correction.' },
    { module: 'My Leaves & Apply', viewId: 'leaves', canView: true, canCreate: true, canEdit: false, canDelete: true, canApprove: false, canExport: false, scope: 'self_only', description: 'Apply for paid/sick leave, track approval status, and view holiday calendar.' },
    { module: 'My Digital Payslips', viewId: 'payroll', canView: true, canCreate: false, canEdit: false, canDelete: false, canApprove: false, canExport: true, scope: 'self_only', description: 'View and download own monthly salary breakdown and tax computations.' },
    { module: 'My Goals & Self-Review', viewId: 'performance', canView: true, canCreate: true, canEdit: true, canDelete: false, canApprove: false, canExport: false, scope: 'self_only', description: 'Update progress on quarterly OKRs and submit self-appraisal.' },
    { module: 'My Expense Claims', viewId: 'expenses', canView: true, canCreate: true, canEdit: true, canDelete: true, canApprove: false, canExport: false, scope: 'self_only', description: 'Upload receipts and submit business expense claims for reimbursement.' },
    { module: 'Assigned IT Assets', viewId: 'assets', canView: true, canCreate: false, canEdit: false, canDelete: false, canApprove: false, canExport: false, scope: 'self_only', description: 'View details and serial numbers of company laptop and equipment.' },
    { module: 'Helpdesk & Support', viewId: 'helpdesk', canView: true, canCreate: true, canEdit: false, canDelete: false, canApprove: false, canExport: false, scope: 'self_only', description: 'Raise tickets to HR or IT for support and policy queries.' }
  ],
  recruiter: [
    { module: 'Recruiter Dashboard', viewId: 'dashboard', canView: true, canCreate: false, canEdit: false, canDelete: false, canApprove: false, canExport: false, scope: 'global', description: 'Active job openings, candidate pipeline metrics, and interview schedules.' },
    { module: 'Talent Acquisition (ATS)', viewId: 'recruitment', canView: true, canCreate: true, canEdit: true, canDelete: true, canApprove: true, canExport: true, scope: 'global', description: 'Drag-and-drop Kanban pipeline from Applied to Hired, add job listings, and ratings.' },
  ]
};

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  // Acme Cloud Technologies (tenant-acme)
  {
    id: 'notif-acme-1',
    tenantId: 'tenant-acme',
    title: 'Acme Cloud: November 2026 payroll validation completed (₹14,92,000 net)',
    category: 'payroll',
    time: '12m ago',
    read: false,
    priority: 'urgent'
  },
  {
    id: 'notif-acme-2',
    tenantId: 'tenant-acme',
    title: 'Maya Lin applied for 4 days Paid Vacation (Engineering)',
    category: 'leave',
    time: '45m ago',
    read: false
  },
  {
    id: 'notif-acme-3',
    tenantId: 'tenant-acme',
    title: 'Carlos Mendez submitted biometric regularization (Late Check-in)',
    category: 'attendance',
    time: '2h ago',
    read: false
  },
  {
    id: 'notif-acme-4',
    tenantId: 'tenant-acme',
    title: 'Candidate Sergei Voronov advanced to Senior Backend Tech Round',
    category: 'recruitment',
    time: '4h ago',
    read: true
  },

  // Globex Robotics Corp (tenant-globex)
  {
    id: 'notif-globex-1',
    tenantId: 'tenant-globex',
    title: 'Globex Robotics: 3 new applicants for Robotics Firmware Lead (₹25 LPA - ₹40 LPA)',
    category: 'recruitment',
    time: '8m ago',
    read: false,
    priority: 'urgent'
  },
  {
    id: 'notif-globex-2',
    tenantId: 'tenant-globex',
    title: 'Elena Rostova punched in from Pune Robotics Center (Geo-verified)',
    category: 'attendance',
    time: '25m ago',
    read: false
  },
  {
    id: 'notif-globex-3',
    tenantId: 'tenant-globex',
    title: 'October 2026 NEFT direct bank batch processed (₹5,53,500 total)',
    category: 'payroll',
    time: '3h ago',
    read: true
  },
  {
    id: 'notif-globex-4',
    tenantId: 'tenant-globex',
    title: 'Quarterly hardware security audit compliance cleared',
    category: 'security',
    time: '1d ago',
    read: true
  },

  // Hyperion BioPharma Labs (tenant-hyperion)
  {
    id: 'notif-hyperion-1',
    tenantId: 'tenant-hyperion',
    title: 'Hyperion BioPharma: Dr. Aris Thorne shortlisted for Clinical Data Scientist',
    category: 'recruitment',
    time: '15m ago',
    read: false,
    priority: 'urgent'
  },
  {
    id: 'notif-hyperion-2',
    tenantId: 'tenant-hyperion',
    title: 'Marcus Vance applied for Medical Conference Leave (3 days)',
    category: 'leave',
    time: '1h ago',
    read: false
  },
  {
    id: 'notif-hyperion-3',
    tenantId: 'tenant-hyperion',
    title: 'Hyperion statutory PF & ESI filing batch validated (₹4,67,400 net)',
    category: 'payroll',
    time: '5h ago',
    read: true
  },
  {
    id: 'notif-hyperion-4',
    tenantId: 'tenant-hyperion',
    title: 'Bio-lab shift regularization approved by Laboratory Director',
    category: 'attendance',
    time: '1d ago',
    read: true
  }
];

