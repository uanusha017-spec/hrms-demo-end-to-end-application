import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  X, 
  Mail, 
  CheckCircle2, 
  Building2, 
  User, 
  Lock, 
  ExternalLink, 
  ArrowRight, 
  Download, 
  Copy, 
  Calendar, 
  ShieldCheck, 
  Sparkles, 
  RefreshCw,
  Send,
  Inbox,
  Check
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const DispatchedEmailModal: React.FC = () => {
  const { 
    activeDispatchedEmailModal, 
    setActiveDispatchedEmailModal, 
    activateDynamicTenantFromEmail,
    showToast 
  } = useApp();

  const [copied, setCopied] = useState(false);

  if (!activeDispatchedEmailModal) return null;

  const mail = activeDispatchedEmailModal;

  const handleCopyCredentials = () => {
    const creds = `NattonFlow HR Enterprise Workspace Credentials
Recipient: ${mail.recipientName}
Email: ${mail.recipientEmail}
Company: ${mail.companyName}
Workspace URL: ${mail.workspaceUrl}
Access Token (OTP): ${mail.verificationToken}
Assigned Solutions Architect: ${mail.assignedArchitect}`;

    navigator.clipboard.writeText(creds);
    setCopied(true);
    showToast('Credentials copied to clipboard!');
    setTimeout(() => setCopied(false), 2500);
  };

  const handleActivateWorkspace = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 }
      });
    } catch (e) {}
    activateDynamicTenantFromEmail(mail.id);
  };

  const handleDownloadIcs = () => {
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//NattonFlow HR//Enterprise Onboarding//EN
BEGIN:VEVENT
SUMMARY:NattonFlow HR Enterprise Setup for ${mail.companyName}
DESCRIPTION:1-on-1 enterprise onboarding walkthrough with ${mail.assignedArchitect}. Dedicated workspace: ${mail.workspaceUrl}
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `NattonFlow_HR_${mail.companyName.replace(/\s+/g, '_')}_Invite.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Calendar invite downloaded.');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl max-h-[92vh] flex flex-col bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        
        {/* Top Window Bar */}
        <div className="bg-[#14213D] text-white px-5 py-3.5 flex items-center justify-between border-b border-[#1e2f52] flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#4361EE] flex items-center justify-center text-white">
              <Mail size={16} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white tracking-tight">
                  Dynamic Email Dispatched to Recipient
                </h3>
                <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1">
                  <CheckCircle2 size={10} />
                  <span>Delivered via SMTP Gateway</span>
                </span>
              </div>
              <p className="text-[11px] text-slate-300">
                Personalized email with all company credentials and dynamic workspace provisioning
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveDispatchedEmailModal(null)}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Email Client Metadata Header */}
        <div className="bg-slate-50 px-6 py-3 border-b border-slate-200 text-xs space-y-1.5 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-400 w-16">From:</span>
              <span className="font-bold text-slate-800">
                NattonFlow HR Enterprise &lt;onboarding@nattonflow.com&gt;
              </span>
            </div>
            <span className="text-[11px] text-slate-400 font-mono">TLS 1.3 Verified</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-400 w-16">To:</span>
            <span className="font-bold text-[#4361EE] bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
              {mail.recipientName} &lt;{mail.recipientEmail}&gt;
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-400 w-16">Subject:</span>
            <span className="font-semibold text-slate-800">
              🚀 Welcome to NattonFlow HR! Dedicated Enterprise Workspace for {mail.companyName} is Active
            </span>
          </div>
        </div>

        {/* Email Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5 bg-[#FDFDFE]">
          
          {/* Branded Email Header */}
          <div className="border border-slate-200 rounded-2xl p-5 bg-white shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <img 
                  src="/assets/aistudio/NattonFlow_HR_Team_Logo_cabe3d63.png" 
                  alt="Logo" 
                  className="w-12 h-12 object-contain rounded-xl p-0.5 bg-slate-50 border border-slate-200 shadow-2xs"
                />
                <div>
                  <h4 className="text-sm font-black text-slate-900">NattonFlow HR Enterprise</h4>
                  <p className="text-[11px] text-slate-500">Dedicated Multi-Tenant Cloud Partition</p>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full border border-purple-200">
                  {mail.plan} Tier • 14-Day Full Access
                </span>
                <p className="text-[10px] text-slate-400 mt-1">Tenant ID: {mail.tenantId}</p>
              </div>
            </div>

            {/* Email Greeting */}
            <div className="space-y-2 text-xs text-slate-700 leading-relaxed">
              <p className="font-bold text-slate-900 text-sm">
                Dear {mail.recipientName},
              </p>
              <p>
                Welcome to NattonFlow HR! Your dedicated high-security corporate workspace for <strong className="text-slate-900">{mail.companyName}</strong> has been provisioned and is ready for team deployment.
              </p>
              <p className="text-slate-600">
                Below are your official access credentials, assigned solutions director, and single sign-on access token:
              </p>
            </div>

            {/* Dynamic Credentials Table */}
            <div className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden text-xs">
              <div className="bg-[#14213D] text-white px-4 py-2 text-[11px] font-bold uppercase tracking-wider flex items-center justify-between">
                <span>Enterprise Provisioning Manifest</span>
                <span className="text-emerald-400">Status: Active & Verified</span>
              </div>

              <div className="p-4 space-y-2.5 divide-y divide-slate-200/60">
                <div className="flex justify-between items-center pt-1">
                  <span className="text-slate-500 font-medium">Authorized Workspace Admin</span>
                  <span className="font-bold text-slate-900 flex items-center gap-1.5">
                    <User size={13} className="text-[#4361EE]" />
                    <span>{mail.recipientName}</span>
                  </span>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <span className="text-slate-500 font-medium">Corporate Email</span>
                  <span className="font-bold text-[#4361EE]">{mail.recipientEmail}</span>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <span className="text-slate-500 font-medium">Organization / Company</span>
                  <span className="font-bold text-slate-900 flex items-center gap-1.5">
                    <Building2 size={13} className="text-slate-400" />
                    <span>{mail.companyName}</span>
                  </span>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <span className="text-slate-500 font-medium">Dedicated Workspace URL</span>
                  <span className="font-mono font-bold text-blue-700 bg-blue-50/80 px-2 py-0.5 rounded border border-blue-200">
                    {mail.workspaceUrl}
                  </span>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <span className="text-slate-500 font-medium">Licensed Seats Allotment</span>
                  <span className="font-semibold text-slate-800">{mail.seatsAllocated} Full-Access Seats</span>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <span className="text-slate-500 font-medium">Assigned Solutions Architect</span>
                  <span className="font-semibold text-slate-900">{mail.assignedArchitect}</span>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <span className="text-slate-500 font-medium">Single Sign-On Security Token (OTP)</span>
                  <span className="font-mono text-base font-black text-white bg-[#14213D] px-3 py-1 rounded-lg tracking-widest shadow-xs">
                    {mail.verificationToken}
                  </span>
                </div>
              </div>
            </div>

            {/* Active Modules Included */}
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Active Modules Enabled for {mail.companyName}:
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {mail.activeModules.map((mod, idx) => (
                  <div key={idx} className="flex items-center gap-1.5 text-xs text-slate-700 bg-emerald-50/60 border border-emerald-200/80 px-2.5 py-1.5 rounded-lg">
                    <CheckCircle2 size={13} className="text-emerald-600 flex-shrink-0" />
                    <span className="truncate">{mod}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Direct Instant Action in Email */}
            <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-amber-500" />
                <p className="text-xs font-bold text-slate-900">
                  Ready to explore your customized HRMS workspace?
                </p>
              </div>
              <p className="text-[11px] text-slate-600">
                Click below to auto-login as <strong className="text-slate-800">{mail.recipientName} (HR Admin)</strong> and launch the {mail.companyName} workspace immediately.
              </p>

              <button
                type="button"
                onClick={handleActivateWorkspace}
                className="w-full py-3 bg-[#4361EE] hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
              >
                <span>1-Click Activate & Enter {mail.companyName} Workspace</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>

          {/* Quick Utility Actions */}
          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={handleCopyCredentials}
              className="px-3 py-2 text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl transition-colors flex items-center gap-1.5"
            >
              {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
              <span>{copied ? 'Copied!' : 'Copy Credentials'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadIcs}
              className="px-3 py-2 text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl transition-colors flex items-center gap-1.5"
            >
              <Download size={14} className="text-slate-500" />
              <span>Download .ICS Calendar</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
