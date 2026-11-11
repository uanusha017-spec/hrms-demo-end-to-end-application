import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  X, 
  Calendar, 
  Clock, 
  Building2, 
  Mail, 
  User, 
  Phone, 
  Globe, 
  Users, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldCheck, 
  Sparkles, 
  ArrowRight, 
  ExternalLink, 
  RefreshCw,
  Video,
  Inbox,
  Lock,
  Download
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const BookDemoModal: React.FC = () => {
  const { 
    isBookDemoModalOpen, 
    setIsBookDemoModalOpen, 
    submitDemoBooking, 
    verifyDemoBookingEmail, 
    resendDemoVerificationEmail,
    activeDemoRequestForVerification,
    setActiveDemoRequestForVerification,
    setCurrentView,
    showToast 
  } = useApp();

  const [step, setStep] = useState<'form' | 'verify' | 'confirmed'>('form');

  // Form State
  const [fullName, setFullName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [companySize, setCompanySize] = useState<'1-20' | '21-50' | '51-200' | '201-1000' | '1000+'>('51-200');
  const [currentHrms, setCurrentHrms] = useState('Spreadsheets / Excel');
  const [selectedModules, setSelectedModules] = useState<string[]>([
    'Automated Payroll',
    'Biometric Attendance',
    'Time Off & Leave'
  ]);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [selectedTimezone, setSelectedTimezone] = useState('Asia/Kolkata (IST - Indian Standard Time)');

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const [preferredDate, setPreferredDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1); // Next business day by default
    return d.toISOString().split('T')[0];
  });
  const [preferredTimeSlot, setPreferredTimeSlot] = useState('11:30 AM - 12:15 PM IST (Morning Session)');
  const [notes, setNotes] = useState('');

  // Verification State
  const [otpCode, setOtpCode] = useState('');
  const [verifyError, setVerifyError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [showInboxSimulation, setShowInboxSimulation] = useState(true);

  // Auto-detect email domain health
  const emailDomain = workEmail.includes('@') ? workEmail.split('@')[1]?.toLowerCase().trim() : '';
  const disposableDomains = ['tempmail.com', 'tempmail.ninja', 'mailinator.com', '10minutemail.com', 'guerrillamail.com', 'trashmail.com', 'yopmail.com', 'test.com'];
  const freePersonalDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'icloud.com', 'aol.com'];
  const isDisposable = disposableDomains.includes(emailDomain);
  const isFreePersonal = freePersonalDomains.includes(emailDomain);
  const isCorporateDomain = emailDomain && !isDisposable && !isFreePersonal && emailDomain.includes('.') && emailDomain.length > 3;

  useEffect(() => {
    if (activeDemoRequestForVerification) {
      if (activeDemoRequestForVerification.status === 'scheduled') {
        setStep('confirmed');
      } else if (activeDemoRequestForVerification.status === 'pending_verification') {
        setStep('verify');
      }
    }
  }, [activeDemoRequestForVerification]);

  if (!isBookDemoModalOpen) return null;

  const handleModuleToggle = (moduleName: string) => {
    if (selectedModules.includes(moduleName)) {
      if (selectedModules.length > 1) {
        setSelectedModules(selectedModules.filter(m => m !== moduleName));
      }
    } else {
      setSelectedModules([...selectedModules, moduleName]);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !workEmail || !companyName) {
      showToast('Please fill in all required fields.');
      return;
    }

    const booking = submitDemoBooking({
      fullName,
      workEmail,
      phone: phone || '+1 (555) 000-0000',
      companyName,
      companyWebsite: companyWebsite || `https://${companyName.toLowerCase().replace(/\s+/g, '')}.com`,
      companySize,
      currentHrms,
      selectedModules,
      preferredDate,
      preferredTimeSlot,
      timezone: selectedTimezone,
      notes
    });

    setStep('verify');
    setOtpCode('');
    setVerifyError('');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDemoRequestForVerification) return;
    setIsVerifying(true);
    setVerifyError('');

    setTimeout(() => {
      const res = verifyDemoBookingEmail(activeDemoRequestForVerification.id, otpCode);
      setIsVerifying(false);
      if (res.success) {
        setStep('confirmed');
        try {
          confetti({
            particleCount: 90,
            spread: 70,
            origin: { y: 0.6 }
          });
        } catch (e) {}
      } else {
        setVerifyError(res.message);
      }
    }, 400);
  };

  const handleResend = () => {
    if (!activeDemoRequestForVerification) return;
    resendDemoVerificationEmail(activeDemoRequestForVerification.id);
  };

  const closeModal = () => {
    setIsBookDemoModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl max-h-[92vh] flex flex-col bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        
        {/* Header Bar */}
        <div className="bg-[#14213D] text-white px-6 py-4 flex items-center justify-between border-b border-[#1e2f52] flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#4361EE] flex items-center justify-center text-white shadow-md">
              <Calendar size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white tracking-tight">
                  Book Live Enterprise HRMS Demo
                </h2>
                <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                  Live Consultation
                </span>
              </div>
              <p className="text-xs text-slate-300">
                1-on-1 walkthrough tailored to your workforce, payroll requirements, and team size
              </p>
            </div>
          </div>
          <button
            onClick={closeModal}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Progress Breadcrumb */}
        <div className="bg-slate-50 px-6 py-2.5 border-b border-slate-200 flex items-center justify-between text-xs font-semibold text-slate-600 flex-shrink-0">
          <div className="flex items-center gap-2">
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold ${
              step === 'form' ? 'bg-[#4361EE] text-white' : 'bg-emerald-500 text-white'
            }`}>
              {step !== 'form' ? '✓' : '1'}
            </span>
            <span className={step === 'form' ? 'text-[#4361EE] font-bold' : ''}>Client & Company Details</span>
          </div>

          <div className="h-0.5 w-10 bg-slate-200 hidden sm:block"></div>

          <div className="flex items-center gap-2">
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold ${
              step === 'verify' ? 'bg-[#4361EE] text-white' : step === 'confirmed' ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-600'
            }`}>
              {step === 'confirmed' ? '✓' : '2'}
            </span>
            <span className={step === 'verify' ? 'text-[#4361EE] font-bold' : ''}>Genuine Client Verification</span>
          </div>

          <div className="h-0.5 w-10 bg-slate-200 hidden sm:block"></div>

          <div className="flex items-center gap-2">
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold ${
              step === 'confirmed' ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-600'
            }`}>
              3
            </span>
            <span className={step === 'confirmed' ? 'text-emerald-600 font-bold' : ''}>Meeting Confirmed</span>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          
          {/* STEP 1: CLIENT DETAILS FORM */}
          {step === 'form' && (
            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3.5 flex items-start gap-3">
                <ShieldCheck size={18} className="text-[#4361EE] flex-shrink-0 mt-0.5" />
                <div className="text-xs text-slate-700 flex-1">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <p className="font-bold text-slate-900">Anti-Spam & Dedicated Solutions Architect Allocation</p>
                    <span className="text-[10px] font-mono font-bold bg-white px-2 py-0.5 rounded border border-blue-200 text-[#4361EE] flex items-center gap-1.5 shadow-2xs w-fit">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      <span>Live Time: {currentTime.toLocaleTimeString()} IST</span>
                    </span>
                  </div>
                  <p className="text-slate-600 mt-0.5">
                    We connect you with a senior HR systems architect. Please use your corporate business email to verify genuine client identity and receive immediate priority scheduling.
                  </p>
                </div>
              </div>

              {/* Form Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Full Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Your Full Name & Designation *
                  </label>
                  <div className="relative">
                    <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sarah Jenkins (VP of People)"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full text-xs pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-[#4361EE] focus:ring-1 focus:ring-[#4361EE] bg-white"
                    />
                  </div>
                </div>

                {/* Corporate Work Email */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Corporate Work Email *
                  </label>
                  <div className="relative">
                    <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      placeholder="name@company.com"
                      value={workEmail}
                      onChange={(e) => setWorkEmail(e.target.value)}
                      className={`w-full text-xs pl-9 pr-3 py-2.5 rounded-lg border focus:outline-none focus:ring-1 bg-white ${
                        isDisposable 
                          ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-400' 
                          : isCorporateDomain 
                            ? 'border-emerald-400 focus:border-emerald-500 focus:ring-emerald-400' 
                            : 'border-slate-300 focus:border-[#4361EE] focus:ring-[#4361EE]'
                      }`}
                    />
                  </div>
                  {/* Real-time Domain Feedback */}
                  {workEmail && (
                    <div className="mt-1 text-[11px]">
                      {isDisposable && (
                        <p className="text-rose-600 font-semibold flex items-center gap-1">
                          <AlertTriangle size={12} />
                          Temporary / dummy email detected. Demos will not be confirmed for disposable domains.
                        </p>
                      )}
                      {isFreePersonal && (
                        <p className="text-amber-700 font-medium">
                          Note: Free personal email (@{emailDomain}) detected. Please use corporate domain if possible for automated approval.
                        </p>
                      )}
                      {isCorporateDomain && (
                        <p className="text-emerald-700 font-semibold flex items-center gap-1">
                          <CheckCircle2 size={12} />
                          Verified corporate domain: <span className="font-bold">@{emailDomain}</span> (Priority Scheduling Qualified)
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Company Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Company / Organization Name *
                  </label>
                  <div className="relative">
                    <Building2 size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Acme Technologies Inc."
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full text-xs pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-[#4361EE] bg-white"
                    />
                  </div>
                </div>

                {/* Phone Number */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Direct Phone / WhatsApp
                  </label>
                  <div className="relative">
                    <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="tel"
                      placeholder="+1 (415) 555-0192"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full text-xs pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-[#4361EE] bg-white"
                    />
                  </div>
                </div>

                {/* Company Size */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Total Workforce / Company Size *
                  </label>
                  <div className="relative">
                    <Users size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <select
                      value={companySize}
                      onChange={(e: any) => setCompanySize(e.target.value)}
                      className="w-full text-xs pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-[#4361EE] bg-white text-slate-800"
                    >
                      <option value="1-20">1 - 20 employees (Growth)</option>
                      <option value="21-50">21 - 50 employees (Growth Plus)</option>
                      <option value="51-200">51 - 200 employees (Professional)</option>
                      <option value="201-1000">201 - 1,000 employees (Mid-Enterprise)</option>
                      <option value="1000+">1,000+ employees (Global Enterprise)</option>
                    </select>
                  </div>
                </div>

                {/* Current HRMS */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Current HR / Payroll Setup
                  </label>
                  <select
                    value={currentHrms}
                    onChange={(e) => setCurrentHrms(e.target.value)}
                    className="w-full text-xs px-3 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-[#4361EE] bg-white text-slate-800"
                  >
                    <option value="Spreadsheets / Excel">Manual Spreadsheets / Excel</option>
                    <option value="BambooHR">BambooHR</option>
                    <option value="Darwinbox">Darwinbox</option>
                    <option value="Workday">Workday</option>
                    <option value="Gusto / Rippling">Gusto / Rippling</option>
                    <option value="Other / In-house">Other In-house Software</option>
                  </select>
                </div>

                {/* Preferred Date */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-700">
                      Preferred Demo Date *
                    </label>
                    <span className="text-[10px] text-slate-400 font-medium">Business Days</span>
                  </div>
                  <div className="relative">
                    <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="date"
                      required
                      min={new Date().toISOString().split('T')[0]}
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full text-xs pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-[#4361EE] bg-white text-slate-800"
                    />
                  </div>
                </div>

                {/* Preferred Time Slot */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-700">
                      Actual Consultation Slot *
                    </label>
                    <span className="text-[10px] text-emerald-600 font-bold">Real-Time Available</span>
                  </div>
                  <div className="relative">
                    <Clock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <select
                      value={preferredTimeSlot}
                      onChange={(e) => setPreferredTimeSlot(e.target.value)}
                      className="w-full text-xs pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-[#4361EE] bg-white text-slate-800"
                    >
                      <option value="10:00 AM - 10:45 AM IST (Morning Slot)">10:00 AM - 10:45 AM IST (Morning Slot)</option>
                      <option value="11:30 AM - 12:15 PM IST (Pre-Lunch Session)">11:30 AM - 12:15 PM IST (Pre-Lunch Session)</option>
                      <option value="02:00 PM - 02:45 PM IST (Afternoon Slot)">02:00 PM - 02:45 PM IST (Afternoon Slot)</option>
                      <option value="03:30 PM - 04:15 PM IST (Technical Architecture Deep-Dive)">03:30 PM - 04:15 PM IST (Technical Deep-Dive)</option>
                      <option value="05:00 PM - 05:45 PM IST (Executive Leadership Q&A)">05:00 PM - 05:45 PM IST (Executive Q&A)</option>
                      <option value="06:30 PM - 07:15 PM IST (Evening Session)">06:30 PM - 07:15 PM IST (Evening Session)</option>
                    </select>
                  </div>
                </div>

                {/* Timezone Selection */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Client Timezone
                  </label>
                  <div className="relative">
                    <Globe size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <select
                      value={selectedTimezone}
                      onChange={(e) => setSelectedTimezone(e.target.value)}
                      className="w-full text-xs pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-[#4361EE] bg-white text-slate-800"
                    >
                      <option value="Asia/Kolkata (IST - Indian Standard Time)">Asia/Kolkata (IST - Indian Standard Time, UTC+5:30)</option>
                      <option value="Asia/Dubai (GST - Gulf Standard Time)">Asia/Dubai (GST, UTC+4:00)</option>
                      <option value="Asia/Singapore (SGT)">Asia/Singapore (SGT, UTC+8:00)</option>
                      <option value="Europe/London (GMT / BST)">Europe/London (GMT/BST, UTC+0/1)</option>
                      <option value="America/New_York (EST / EDT)">America/New_York (EST/EDT, UTC-5/4)</option>
                      <option value="America/Los_Angeles (PST / PDT)">America/Los_Angeles (PST/PDT, UTC-8/7)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Modules of Interest Checkbox Cluster */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Specific HR Modules to Cover in Live Demo (Select all that apply):
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    'Automated Payroll',
                    'Biometric Attendance',
                    'Time Off & Leave',
                    'Recruitment ATS',
                    'Performance & OKRs',
                    'Expenses & Claims',
                    'IT Asset Tracking',
                    'Role-Based Access (RBAC)'
                  ].map(mod => {
                    const isSelected = selectedModules.includes(mod);
                    return (
                      <button
                        type="button"
                        key={mod}
                        onClick={() => handleModuleToggle(mod)}
                        className={`text-left text-xs px-3 py-2 rounded-lg border transition-all flex items-center justify-between ${
                          isSelected 
                            ? 'bg-blue-50 border-[#4361EE] text-[#4361EE] font-bold shadow-xs' 
                            : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        <span className="truncate">{mod}</span>
                        {isSelected && <CheckCircle2 size={13} className="text-[#4361EE] flex-shrink-0 ml-1" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Requirements Notes */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Key Business Pain Points or Specific Demo Requests (Optional):
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Need to integrate biometric thumb scanner logs with monthly statutory tax deductions, and test manager approval workflows."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full text-xs p-3 rounded-lg border border-slate-300 focus:outline-none focus:border-[#4361EE] bg-white placeholder:text-slate-400"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                <p className="text-[11px] text-slate-400">
                  Step 1 of 3 • Verification token will be sent to confirm genuine identity
                </p>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#4361EE] hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-2"
                >
                  <span>Proceed to Email Verification</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </form>
          )}

          {/* STEP 2: GENUINE CLIENT EMAIL VERIFICATION GATE */}
          {step === 'verify' && activeDemoRequestForVerification && (
            <div className="space-y-5 animate-in fade-in">
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                <AlertTriangle size={20} className="text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="text-xs text-slate-700">
                  <h4 className="font-bold text-slate-900">Genuine Client Verification Gate (Anti-Dummy Filter)</h4>
                  <p className="text-slate-600 mt-1">
                    To prevent automated spambots and dummy reservations from blocking sales engineer calendars, a 6-digit confirmation code has been dispatched to{' '}
                    <span className="font-bold text-slate-900">{activeDemoRequestForVerification.workEmail}</span>.
                  </p>
                </div>
              </div>

              {/* Simulated Corporate Email Inbox View (Allows instant testing without external mail server setup) */}
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                <div className="bg-slate-200 px-4 py-2 flex items-center justify-between text-xs font-bold text-slate-700">
                  <div className="flex items-center gap-2">
                    <Inbox size={15} className="text-[#4361EE]" />
                    <span>Simulated Client Corporate Email Inbox</span>
                  </div>
                  <span className="text-[11px] bg-white px-2 py-0.5 rounded text-slate-600 border border-slate-300">
                    Live Email Dispatch Simulation
                  </span>
                </div>

                <div className="p-4 bg-white space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 text-xs">
                    <div>
                      <p className="font-bold text-slate-800">
                        From: <span className="text-[#4361EE]">NattonFlow Demos &lt;demos@nattonflow.com&gt;</span>
                      </p>
                      <p className="text-slate-600">
                        To: <span className="font-medium text-slate-900">{activeDemoRequestForVerification.workEmail}</span>
                      </p>
                    </div>
                    <span className="text-[10px] text-slate-400">Just now</span>
                  </div>

                  <div className="text-xs text-slate-700 space-y-2">
                    <p className="font-semibold text-slate-900">
                      Subject: Confirm Your Live Demo Booking with NattonFlow Enterprise
                    </p>
                    <p>
                      Hello {activeDemoRequestForVerification.fullName},
                    </p>
                    <p className="text-slate-600">
                      Thank you for requesting a live product demonstration of NattonFlow HR for{' '}
                      <span className="font-semibold text-slate-800">{activeDemoRequestForVerification.companyName}</span>. 
                      To complete your booking and assign our Enterprise Solutions Architect, please use your one-time verification code below:
                    </p>

                    {/* Prominent Verification OTP Badge */}
                    <div className="py-2 flex items-center gap-3">
                      <div className="bg-[#14213D] text-white px-5 py-2.5 rounded-xl font-mono text-xl font-black tracking-widest shadow-inner">
                        {activeDemoRequestForVerification.verificationToken}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setOtpCode(activeDemoRequestForVerification.verificationToken);
                          showToast('Verification code copied and auto-filled!');
                        }}
                        className="px-3 py-1.5 text-xs font-bold text-[#4361EE] bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition-colors"
                      >
                        1-Click Auto-Fill Code
                      </button>
                    </div>

                    <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-[11px] text-slate-500 space-y-0.5">
                      <p><span className="font-semibold text-slate-700">Requested Slot:</span> {activeDemoRequestForVerification.preferredDate} at {activeDemoRequestForVerification.preferredTimeSlot}</p>
                      <p><span className="font-semibold text-slate-700">Company Size:</span> {activeDemoRequestForVerification.companySize} Employees</p>
                      <p><span className="font-semibold text-slate-700">Assigned Solutions Architect:</span> {activeDemoRequestForVerification.assignedSalesEngineer}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* OTP Form */}
              <form onSubmit={handleVerifyOtp} className="space-y-4 pt-2">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    Enter the 6-Digit Verification Code:
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="text"
                      maxLength={6}
                      required
                      placeholder="e.g. 582914"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, ''))}
                      className="w-48 text-center font-mono text-lg font-bold tracking-widest px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-[#4361EE] focus:ring-2 focus:ring-[#4361EE]/20 bg-white"
                    />
                    <button
                      type="submit"
                      disabled={isVerifying || otpCode.length < 6}
                      className="px-6 py-2.5 bg-[#4361EE] hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-2"
                    >
                      {isVerifying ? (
                        <>
                          <RefreshCw size={14} className="animate-spin" />
                          <span>Verifying Client Identity...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 size={15} />
                          <span>Verify & Confirm Demo Slot</span>
                        </>
                      )}
                    </button>
                  </div>
                  {verifyError && (
                    <p className="text-xs text-rose-600 font-semibold mt-1.5 flex items-center gap-1">
                      <AlertTriangle size={13} />
                      <span>{verifyError}</span>
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setStep('form')}
                    className="text-slate-600 hover:text-slate-900 underline"
                  >
                    ← Edit Client Details
                  </button>
                  <div className="flex items-center gap-2">
                    <span>Didn't receive the email?</span>
                    <button
                      type="button"
                      onClick={handleResend}
                      className="text-[#4361EE] font-bold hover:underline flex items-center gap-1"
                    >
                      <RefreshCw size={12} />
                      <span>Resend Verification Code</span>
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* STEP 3: DEMO CONFIRMED & STORAGE SUMMARY */}
          {step === 'confirmed' && activeDemoRequestForVerification && (
            <div className="text-center py-6 space-y-5 animate-in zoom-in-95 duration-200">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle2 size={36} />
              </div>

              <div>
                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                  Client Verified • Status: Scheduled & Stored
                </span>
                <h3 className="text-2xl font-black text-slate-900 mt-2">
                  Live Demo Confirmed for {activeDemoRequestForVerification.companyName}!
                </h3>
                <p className="text-xs text-slate-600 max-w-md mx-auto mt-1">
                  Your corporate identity has been verified. The booking is securely stored in the NattonFlow Leads Registry and synced to our solutions calendar.
                </p>
              </div>

              {/* Booking Summary Box */}
              <div className="bg-[#F7F9FC] border border-slate-200 rounded-xl p-5 text-left max-w-lg mx-auto space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="text-xs font-semibold text-slate-500">Verified Client</span>
                  <span className="text-xs font-bold text-slate-900">{activeDemoRequestForVerification.fullName}</span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="text-xs font-semibold text-slate-500">Work Email</span>
                  <span className="text-xs font-bold text-[#4361EE]">{activeDemoRequestForVerification.workEmail}</span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="text-xs font-semibold text-slate-500">Date & Slot</span>
                  <span className="text-xs font-bold text-slate-900">
                    {activeDemoRequestForVerification.preferredDate} ({activeDemoRequestForVerification.preferredTimeSlot})
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="text-xs font-semibold text-slate-500">Solutions Architect</span>
                  <span className="text-xs font-bold text-slate-900">{activeDemoRequestForVerification.assignedSalesEngineer}</span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="text-xs font-semibold text-slate-500">Client Lead Score</span>
                  <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    {activeDemoRequestForVerification.leadScore}/100 (High-Priority Corporate)
                  </span>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-semibold text-slate-500">Video Meeting Link</span>
                  <a
                    href={activeDemoRequestForVerification.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-[#4361EE] hover:underline flex items-center gap-1"
                  >
                    <Video size={13} />
                    <span>Launch Video Room</span>
                    <ExternalLink size={12} />
                  </a>
                </div>
              </div>

              {/* Storage Confirmation & Next Steps */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    closeModal();
                    setCurrentView('demo_bookings');
                    showToast('Viewing verified client demo bookings in Admin Registry.');
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 bg-[#14213D] hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <Building2 size={14} className="text-[#4361EE]" />
                  <span>View in Admin Leads Registry</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    closeModal();
                    setCurrentView('dashboard');
                    showToast('Entering interactive live HRMS workspace demo!');
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 bg-[#4361EE] hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <span>Explore Sandbox Workspace</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
