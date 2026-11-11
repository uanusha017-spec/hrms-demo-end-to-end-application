import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Calendar, 
  Search, 
  Filter, 
  Download, 
  ExternalLink, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Building2, 
  Mail, 
  Phone, 
  Trash2, 
  RefreshCw, 
  ShieldCheck, 
  UserCheck, 
  Sparkles, 
  FileText,
  Video,
  Plus,
  X
} from 'lucide-react';
import { ClientDemoBooking, DemoBookingStatus } from '../types';

export const DemoBookingsView: React.FC = () => {
  const { 
    demoBookings, 
    updateDemoBookingStatus, 
    deleteDemoBooking, 
    resendDemoVerificationEmail,
    setIsBookDemoModalOpen,
    setActiveDemoRequestForVerification,
    dispatchedEmails,
    setActiveDispatchedEmailModal,
    setCurrentView,
    showToast 
  } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedBookingForEmailModal, setSelectedBookingForEmailModal] = useState<ClientDemoBooking | null>(null);

  const filteredBookings = demoBookings.filter(b => {
    const matchesSearch = 
      b.fullName.toLowerCase().includes(search.toLowerCase()) ||
      b.companyName.toLowerCase().includes(search.toLowerCase()) ||
      b.workEmail.toLowerCase().includes(search.toLowerCase()) ||
      b.assignedSalesEngineer.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const verifiedCount = demoBookings.filter(b => b.status === 'scheduled' || b.status === 'email_verified').length;
  const pendingCount = demoBookings.filter(b => b.status === 'pending_verification').length;
  const dummyCount = demoBookings.filter(b => b.status === 'rejected_dummy').length;
  const avgLeadScore = demoBookings.length 
    ? Math.round(demoBookings.reduce((acc, curr) => acc + curr.leadScore, 0) / demoBookings.length) 
    : 0;

  const exportLeadsCsv = () => {
    const headers = [
      'ID',
      'Client Name',
      'Corporate Email',
      'Phone',
      'Company Name',
      'Workforce Size',
      'Current HRMS',
      'Selected Modules',
      'Preferred Date',
      'Slot',
      'Status',
      'Lead Score',
      'Assigned Solutions Architect',
      'Created At'
    ];

    const rows = filteredBookings.map(b => [
      `"${b.id}"`,
      `"${b.fullName}"`,
      `"${b.workEmail}"`,
      `"${b.phone}"`,
      `"${b.companyName}"`,
      `"${b.companySize}"`,
      `"${b.currentHrms}"`,
      `"${b.selectedModules.join(', ')}"`,
      `"${b.preferredDate}"`,
      `"${b.preferredTimeSlot}"`,
      `"${b.status}"`,
      b.leadScore,
      `"${b.assignedSalesEngineer}"`,
      `"${b.createdAt}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `NattonFlow_Verified_Client_Leads_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Client demo leads exported to CSV.');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Calendar className="text-[#4361EE]" size={22} />
              <span>Client Demo Requests & Verified Leads Registry</span>
            </h1>
            <span className="bg-blue-100 text-[#4361EE] text-[11px] font-bold px-2 py-0.5 rounded-full border border-blue-200">
              Persistent Storage
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Where public demo bookings are stored, verified against dummy spambots, scored, and allocated to solutions architects.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setCurrentView('spec_document')}
            className="px-3.5 py-2 text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
          >
            <FileText size={14} className="text-[#4361EE]" />
            <span>View RSD Spec</span>
          </button>

          <button
            onClick={exportLeadsCsv}
            className="px-3.5 py-2 text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Download size={14} className="text-slate-500" />
            <span>Export Leads CSV</span>
          </button>

          <button
            onClick={() => setIsBookDemoModalOpen(true)}
            className="px-4 py-2 text-xs font-bold bg-[#4361EE] hover:bg-blue-700 text-white rounded-xl shadow-sm transition-all flex items-center gap-1.5"
          >
            <Plus size={14} />
            <span>Book Live Demo</span>
          </button>
        </div>
      </div>

      {/* Dispatched Enterprise Client Emails Banner */}
      {dispatchedEmails.length > 0 && (
        <div className="bg-gradient-to-r from-[#14213D] to-[#1e325c] rounded-2xl p-5 text-white shadow-md flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#4361EE] flex items-center justify-center text-white flex-shrink-0">
              <Mail size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold">Dynamic Client Emails Dispatched ({dispatchedEmails.length})</h3>
                <span className="text-[10px] font-bold bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30">
                  SMTP Live Manifest
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Personalized emails dispatched to specific clients from their respective organizations with dedicated workspace links.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {dispatchedEmails.slice(0, 3).map(m => (
              <button
                key={m.id}
                onClick={() => setActiveDispatchedEmailModal(m)}
                className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-semibold border border-white/15 flex items-center gap-1.5 transition-colors"
                title={`Inspect dynamic email sent to ${m.recipientName} from ${m.companyName}`}
              >
                <Mail size={12} className="text-[#4361EE]" />
                <span className="truncate max-w-[140px]">{m.recipientName} ({m.companyName.split(' ')[0]})</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Total Demo Requests</span>
            <Calendar size={16} className="text-[#4361EE]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{demoBookings.length}</span>
            <span className="text-[11px] text-emerald-600 font-semibold">Active Pipeline</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Verified Genuine Clients</span>
            <ShieldCheck size={16} className="text-emerald-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{verifiedCount}</span>
            <span className="text-[11px] text-emerald-600 font-semibold">
              {demoBookings.length ? Math.round((verifiedCount / demoBookings.length) * 100) : 0}% Conversion
            </span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Pending Email OTP</span>
            <Clock size={16} className="text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{pendingCount}</span>
            <span className="text-[11px] text-slate-400">Awaiting token input</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Average Lead Quality Score</span>
            <Sparkles size={16} className="text-purple-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{avgLeadScore}</span>
            <span className="text-[11px] text-purple-600 font-bold">/ 100 Quality</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-96">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by client name, corporate domain, company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs pl-9 pr-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-[#4361EE] bg-[#F7F9FC]"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <span className="text-xs font-semibold text-slate-500 flex items-center gap-1 whitespace-nowrap">
            <Filter size={13} />
            <span>Status:</span>
          </span>
          {[
            { id: 'all', label: 'All Requests' },
            { id: 'scheduled', label: 'Scheduled' },
            { id: 'email_verified', label: 'Verified' },
            { id: 'pending_verification', label: 'Pending OTP' },
            { id: 'rejected_dummy', label: 'Dummy / Blocked' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-colors whitespace-nowrap ${
                statusFilter === tab.id 
                  ? 'bg-[#14213D] text-white shadow-xs' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Leads Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <th className="py-3 px-4">Client & Organization</th>
                <th className="py-3 px-4">Corporate Email & Domain</th>
                <th className="py-3 px-4">Team Size & HRMS</th>
                <th className="py-3 px-4">Requested Demo Slot</th>
                <th className="py-3 px-4">Lead Quality Score</th>
                <th className="py-3 px-4">Verification Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No demo bookings found matching the current search filters.
                  </td>
                </tr>
              ) : (
                filteredBookings.map(b => (
                  <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* Client & Organization */}
                    <td className="py-3.5 px-4">
                      <div>
                        <p className="font-bold text-slate-900">{b.fullName}</p>
                        <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                          <Building2 size={12} className="text-slate-400" />
                          <span>{b.companyName}</span>
                        </p>
                      </div>
                    </td>

                    {/* Corporate Email */}
                    <td className="py-3.5 px-4">
                      <div>
                        <p className="font-medium text-slate-800 flex items-center gap-1.5">
                          <Mail size={12} className="text-slate-400" />
                          <span>{b.workEmail}</span>
                        </p>
                        <div className="mt-1">
                          {b.isCorporateEmail ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                              <CheckCircle2 size={10} />
                              Verified Corporate Domain
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                              <AlertTriangle size={10} />
                              Personal / Unverified Domain
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Team Size & Current HRMS */}
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-800">{b.companySize} employees</p>
                      <p className="text-[11px] text-slate-500">From: {b.currentHrms}</p>
                    </td>

                    {/* Slot */}
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-slate-900 flex items-center gap-1">
                        <Calendar size={12} className="text-slate-400" />
                        <span>{b.preferredDate}</span>
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                        <Clock size={11} className="text-slate-400" />
                        <span>{b.preferredTimeSlot}</span>
                      </p>
                    </td>

                    {/* Lead Score */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-10 text-right font-black text-xs">
                          <span className={
                            b.leadScore >= 90 ? 'text-emerald-600' :
                            b.leadScore >= 70 ? 'text-blue-600' :
                            b.leadScore >= 50 ? 'text-amber-600' : 'text-rose-600'
                          }>
                            {b.leadScore}
                          </span>
                          <span className="text-[10px] text-slate-400">/100</span>
                        </div>
                        <div className="w-16 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${
                              b.leadScore >= 90 ? 'bg-emerald-500' :
                              b.leadScore >= 70 ? 'bg-blue-500' :
                              b.leadScore >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                            }`}
                            style={{ width: `${b.leadScore}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    {/* Status Badge */}
                    <td className="py-3.5 px-4">
                      {b.status === 'scheduled' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 size={12} />
                          Scheduled & Confirmed
                        </span>
                      )}
                      {b.status === 'email_verified' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                          <ShieldCheck size={12} />
                          Email Verified
                        </span>
                      )}
                      {b.status === 'pending_verification' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          <Clock size={12} />
                          Pending OTP ({b.verificationToken})
                        </span>
                      )}
                      {b.status === 'rejected_dummy' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                          <AlertTriangle size={12} />
                          Blocked Dummy Lead
                        </span>
                      )}
                      {b.status === 'completed' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                          Completed
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* If pending OTP, allow quick email preview or resend */}
                        {b.status === 'pending_verification' && (
                          <button
                            onClick={() => {
                              setActiveDemoRequestForVerification(b);
                              setIsBookDemoModalOpen(true);
                            }}
                            title="Open verification dialog to enter OTP code"
                            className="px-2.5 py-1 text-[11px] font-bold text-[#4361EE] bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition-colors"
                          >
                            Enter OTP
                          </button>
                        )}

                        {/* View simulated email dispatch */}
                        <button
                          onClick={() => setSelectedBookingForEmailModal(b)}
                          title="View transactional verification email preview"
                          className="p-1.5 text-slate-500 hover:text-[#4361EE] hover:bg-slate-100 rounded-lg transition-colors"
                        >
                          <Mail size={15} />
                        </button>

                        {/* Meeting Link if scheduled */}
                        {b.meetingLink && (
                          <a
                            href={b.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Launch video meeting"
                            className="p-1.5 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                          >
                            <Video size={15} />
                          </a>
                        )}

                        {/* Delete booking */}
                        <button
                          onClick={() => deleteDemoBooking(b.id)}
                          title="Delete demo request record"
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transactional Email Inspector Modal */}
      {selectedBookingForEmailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden">
            <div className="bg-[#14213D] text-white px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mail size={18} className="text-[#4361EE]" />
                <span className="text-xs font-bold">Transactional Verification Email Audit</span>
              </div>
              <button 
                onClick={() => setSelectedBookingForEmailModal(null)}
                className="text-slate-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs text-slate-700">
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-1">
                <p><span className="font-semibold text-slate-900">Recipient:</span> {selectedBookingForEmailModal.fullName} &lt;{selectedBookingForEmailModal.workEmail}&gt;</p>
                <p><span className="font-semibold text-slate-900">Subject:</span> Action Required: Confirm Your Live Demo Booking (Code: {selectedBookingForEmailModal.verificationToken})</p>
                <p><span className="font-semibold text-slate-900">Sent At:</span> {selectedBookingForEmailModal.verificationSentAt}</p>
                <p><span className="font-semibold text-slate-900">Domain Classification:</span> {selectedBookingForEmailModal.isCorporateEmail ? 'Verified Corporate Business' : 'Personal / Disposable'}</p>
              </div>

              <div className="border border-blue-200 bg-blue-50/50 rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#4361EE] text-white flex items-center justify-center font-bold">
                    NF
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">NattonFlow HR Enterprise Team</p>
                    <p className="text-[10px] text-slate-500">demos@nattonflow.com</p>
                  </div>
                </div>

                <p>Hello {selectedBookingForEmailModal.fullName},</p>
                <p>
                  We have received your demo request for <strong>{selectedBookingForEmailModal.companyName}</strong>. 
                  To protect our enterprise sales architects from dummy bots and reserve your 45-minute interactive walkthrough, please use the verification code below:
                </p>

                <div className="py-2 text-center">
                  <div className="inline-block bg-[#14213D] text-white font-mono text-2xl font-black px-6 py-2 rounded-xl tracking-widest shadow-md">
                    {selectedBookingForEmailModal.verificationToken}
                  </div>
                </div>

                <div className="bg-white p-3 rounded-lg border border-slate-200 space-y-1 text-[11px]">
                  <p><strong>Preferred Slot:</strong> {selectedBookingForEmailModal.preferredDate} ({selectedBookingForEmailModal.preferredTimeSlot})</p>
                  <p><strong>Assigned Architect:</strong> {selectedBookingForEmailModal.assignedSalesEngineer}</p>
                  <p><strong>Requested Modules:</strong> {selectedBookingForEmailModal.selectedModules.join(', ')}</p>
                </div>
              </div>

              <div className="flex justify-between items-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const token = resendDemoVerificationEmail(selectedBookingForEmailModal.id);
                    setSelectedBookingForEmailModal({
                      ...selectedBookingForEmailModal,
                      verificationToken: token
                    });
                  }}
                  className="px-3 py-1.5 text-xs font-bold text-[#4361EE] bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors flex items-center gap-1"
                >
                  <RefreshCw size={12} />
                  <span>Resend New Code</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    updateDemoBookingStatus(selectedBookingForEmailModal.id, 'scheduled', 'Manually verified by admin');
                    setSelectedBookingForEmailModal(null);
                  }}
                  className="px-4 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors flex items-center gap-1"
                >
                  <CheckCircle2 size={13} />
                  <span>Manually Approve & Schedule</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
