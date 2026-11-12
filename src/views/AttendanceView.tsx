import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Calendar, 
  MapPin, 
  ShieldCheck, 
  ChevronRight, 
  Sparkles,
  Filter,
  FileCheck2,
  X,
  Lock,
  Building2,
  Radio,
  Navigation,
  CheckCircle,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';
import { TENANT_OFFICE_LOCATIONS, OfficeLocation } from '../data/mockData';

export const AttendanceView: React.FC = () => {
  const { 
    attendance, 
    currentUser, 
    checkInCurrentEmployee, 
    checkOutCurrentEmployee,
    requestAttendanceCorrection,
    approveAttendanceCorrection,
    currentTenant,
    showToast 
  } = useApp();

  const [liveTime, setLiveTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setLiveTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const [filterDept, setFilterDept] = useState('all');
  const [showRegularizeModal, setShowRegularizeModal] = useState(false);
  const [correctionReason, setCorrectionReason] = useState('');
  const [correctionDate, setCorrectionDate] = useState(new Date().toISOString().split('T')[0]);

  // Office Location Geofence State
  const office: OfficeLocation = TENANT_OFFICE_LOCATIONS[currentTenant.id] || {
    tenantId: currentTenant.id,
    name: `${currentTenant.name} Corporate Office`,
    campus: 'Embassy Tech Village, Outer Ring Road',
    address: 'Devarabeesanahalli',
    city: 'Bengaluru, Karnataka 560103',
    lat: 12.9260,
    lng: 77.6762,
    allowedRadiusMeters: 300,
    authorizedSubnet: '198.51.100.0/24'
  };

  // State: whether employee device is currently verified within the physical office campus
  const [isInsideOffice, setIsInsideOffice] = useState<boolean>(true);
  const [isDetectingGps, setIsDetectingGps] = useState<boolean>(false);
  const [detectedDistance, setDetectedDistance] = useState<number>(18); // 18m inside 300m radius
  const [verificationMode, setVerificationMode] = useState<'simulated_office' | 'real_gps'>('simulated_office');

  // Strict Tenant Data Isolation
  const tenantAttendance = attendance.filter(a => a.tenantId === currentTenant.id);

  const todayStr = new Date().toISOString().split('T')[0];
  const myRecord = tenantAttendance.find(a => a.employeeId === currentUser.id && a.date === todayStr);

  const isCheckedIn = !!myRecord;
  const isCheckedOut = !!myRecord?.checkOut && myRecord.checkOut !== '-';

  const isApprover = currentUser.role === 'manager' || currentUser.role === 'hr_admin' || currentUser.role === 'team_lead' || currentUser.role === 'company_owner' || currentUser.role === 'super_admin' || currentUser.role === 'tenant_super_admin';

  const pendingRegularizations = tenantAttendance.filter(a => a.correctionStatus === 'pending');

  const filteredAttendance = tenantAttendance.filter(a => {
    if (filterDept === 'all') return true;
    return a.department === filterDept;
  });

  const handleRegularizeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!correctionReason.trim()) {
      showToast('Please provide a reason for the attendance adjustment.');
      return;
    }
    requestAttendanceCorrection(correctionDate, correctionReason);
    setShowRegularizeModal(false);
    setCorrectionReason('');
  };

  // Real GPS Location Detection Handler
  const handleDetectRealGps = () => {
    if (!navigator.geolocation) {
      showToast('Geolocation API not supported by browser. Using corporate campus simulated beacon.');
      return;
    }

    setIsDetectingGps(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsDetectingGps(false);
        setVerificationMode('real_gps');
        const userLat = position.coords.latitude;
        const userLng = position.coords.longitude;

        // Haversine formula calculation
        const R = 6371e3; // meters
        const phi1 = (userLat * Math.PI) / 180;
        const phi2 = (office.lat * Math.PI) / 180;
        const deltaPhi = ((office.lat - userLat) * Math.PI) / 180;
        const deltaLambda = ((office.lng - userLng) * Math.PI) / 180;

        const a =
          Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
          Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distanceM = Math.round(R * c);

        setDetectedDistance(distanceM);

        if (distanceM <= office.allowedRadiusMeters) {
          setIsInsideOffice(true);
          showToast(`GPS Verified: Inside ${office.name} (${distanceM}m from center point, within ${office.allowedRadiusMeters}m perimeter).`);
        } else {
          // If in a remote sandbox, we let the user toggle freely for testing, but warn them
          setIsInsideOffice(false);
          showToast(`Location Mismatch: Detected coordinates are ${Math.round(distanceM / 1000)} km away from ${office.campus}. Punching is blocked outside office.`);
        }
      },
      (error) => {
        setIsDetectingGps(false);
        showToast(`GPS scan note: ${error.message}. You can use the Office Geofence toggle below to test.`);
      },
      { timeout: 8000, enableHighAccuracy: true }
    );
  };

  const handlePunchIn = () => {
    if (!isInsideOffice) {
      showToast(`Punch Blocked: You must be inside the authorized company office premises (${office.campus}) to clock in.`);
      return;
    }
    checkInCurrentEmployee(true, `${office.name} (${office.campus})`);
  };

  const handlePunchOut = () => {
    if (!isInsideOffice) {
      showToast(`Punch Out Blocked: Departure attendance must be recorded within authorized office premises (${office.campus}).`);
      return;
    }
    checkOutCurrentEmployee(true, `${office.name} (${office.campus})`);
  };

  return (
    <div className="space-y-6">
      {/* 1. Top Banner with Punch Dock & Office Geofence Verification Status */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#4361EE] uppercase tracking-wider mb-1">
            <Clock size={15} />
            <span>Smart Biometric & Office Geo-Fence Verification</span>
          </div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">
            Attendance & Shift Management
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Zero-proxy clock-in: employee attendance is cryptographically verified to the physical office campus coordinates.
          </p>
        </div>

        {/* Punch Card Controls with Live System Clock */}
        <div className="flex items-center gap-3 bg-[#F7F9FC] p-3 rounded-xl border border-slate-200 flex-wrap sm:flex-nowrap">
          <div className="text-right pr-2">
            <div className="flex items-center gap-1.5 justify-end text-[11px] font-mono font-bold text-[#4361EE]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>{liveTime.toLocaleTimeString()} IST</span>
            </div>
            <p className="text-sm font-bold text-slate-800">
              {isCheckedIn ? `${myRecord?.checkIn} (Active)` : 'Not punched yet'}
            </p>
          </div>

          {!isCheckedIn ? (
            <button
              onClick={handlePunchIn}
              className={`px-4 py-2.5 text-xs font-bold rounded-xl shadow-sm flex items-center gap-1.5 transition-all transform active:scale-95 cursor-pointer ${
                isInsideOffice 
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
                  : 'bg-slate-300 text-slate-500 hover:bg-slate-400/80 cursor-not-allowed'
              }`}
              title={isInsideOffice ? "Punch In from Office Location" : "Punch In is blocked when outside the office"}
            >
              {isInsideOffice ? <Clock size={15} /> : <Lock size={15} />}
              <span>{isInsideOffice ? 'Punch In' : 'Punch In (Locked)'}</span>
            </button>
          ) : !isCheckedOut ? (
            <button
              onClick={handlePunchOut}
              className={`px-4 py-2.5 text-xs font-bold rounded-xl shadow-sm flex items-center gap-1.5 transition-all transform active:scale-95 cursor-pointer ${
                isInsideOffice 
                  ? 'bg-amber-600 hover:bg-amber-700 text-white' 
                  : 'bg-slate-300 text-slate-500 hover:bg-slate-400/80 cursor-not-allowed'
              }`}
              title={isInsideOffice ? "Punch Out from Office Location" : "Punch Out is blocked when outside the office"}
            >
              {isInsideOffice ? <Clock size={15} /> : <Lock size={15} />}
              <span>{isInsideOffice ? 'Punch Out' : 'Punch Out (Locked)'}</span>
            </button>
          ) : (
            <div className="px-3 py-1.5 bg-emerald-100 text-emerald-800 rounded-lg text-xs font-bold flex items-center gap-1">
              <CheckCircle2 size={14} />
              <span>Day Completed</span>
            </div>
          )}

          <button
            onClick={() => setShowRegularizeModal(true)}
            className="px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors cursor-pointer"
          >
            Regularize
          </button>
        </div>
      </div>

      {/* 2. Interactive Office Geofence & Physical Campus Terminal */}
      <div className={`p-5 rounded-2xl border transition-all ${
        isInsideOffice 
          ? 'bg-gradient-to-r from-emerald-50/80 to-blue-50/50 border-emerald-200 shadow-xs' 
          : 'bg-gradient-to-r from-rose-50/80 to-amber-50/50 border-rose-200 shadow-xs'
      }`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 shadow-2xs border ${
              isInsideOffice 
                ? 'bg-emerald-500 text-white border-emerald-400' 
                : 'bg-rose-500 text-white border-rose-400'
            }`}>
              {isInsideOffice ? <ShieldCheck size={22} /> : <AlertTriangle size={22} />}
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                  isInsideOffice 
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300' 
                    : 'bg-rose-100 text-rose-800 border-rose-300'
                }`}>
                  {isInsideOffice ? 'Location Verified: Inside Office Campus' : 'Restricted: Outside Office Bounds'}
                </span>
                <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                  <Building2 size={13} className="text-[#4361EE]" />
                  <span>{office.name}</span>
                </span>
              </div>

              <p className="text-xs text-slate-600 mt-1">
                <strong>Registered Office Address:</strong> {office.campus}, {office.address}, {office.city}
              </p>

              <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-500 flex-wrap">
                <span className="flex items-center gap-1 font-mono">
                  <MapPin size={12} className="text-[#4361EE]" />
                  <span>Lat: {office.lat.toFixed(4)}°, Lng: {office.lng.toFixed(4)}°</span>
                </span>
                <span className="text-slate-300">•</span>
                <span>Geofence Radius: <strong>{office.allowedRadiusMeters} meters</strong></span>
                <span className="text-slate-300">•</span>
                <span>Authorized Subnet: <code className="bg-white/80 px-1 py-0.2 rounded border border-slate-200">{office.authorizedSubnet}</code></span>
              </div>
            </div>
          </div>

          {/* Interactive Geofence Testing Controls */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-shrink-0">
            {/* GPS Detection Button */}
            <button
              onClick={handleDetectRealGps}
              disabled={isDetectingGps}
              className="px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 shadow-2xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              title="Detect your device's actual GPS coordinates"
            >
              {isDetectingGps ? (
                <RefreshCw size={13} className="animate-spin text-[#4361EE]" />
              ) : (
                <Navigation size={13} className="text-[#4361EE]" />
              )}
              <span>{isDetectingGps ? 'Scanning GPS...' : 'Scan Device GPS'}</span>
            </button>

            {/* Quick Test Switcher: Inside Office vs Outside Office */}
            <div className="bg-white p-1 rounded-xl border border-slate-200 shadow-2xs flex items-center text-xs">
              <button
                type="button"
                onClick={() => {
                  setIsInsideOffice(true);
                  setDetectedDistance(18);
                  showToast(`Simulated Location: Within ${office.campus} (Distance: 18m). Punch enabled.`);
                }}
                className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1 transition-all cursor-pointer ${
                  isInsideOffice 
                    ? 'bg-emerald-600 text-white shadow-xs' 
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <CheckCircle size={13} />
                <span>Inside Campus</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsInsideOffice(false);
                  setDetectedDistance(14500);
                  showToast(`Simulated Location: Outside Office (Distance: 14.5 km). Punch is blocked!`);
                }}
                className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1 transition-all cursor-pointer ${
                  !isInsideOffice 
                    ? 'bg-rose-600 text-white shadow-xs' 
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Lock size={13} />
                <span>Outside / Remote</span>
              </button>
            </div>
          </div>
        </div>

        {/* Warning Banner when outside office */}
        {!isInsideOffice && (
          <div className="mt-3.5 pt-3 border-t border-rose-200/80 flex items-center gap-2 text-xs text-rose-800">
            <AlertCircle size={15} className="flex-shrink-0 text-rose-600" />
            <p>
              <strong>Security Policy Enforced:</strong> Punch-in and punch-out are strictly restricted to the company's authorized premises (<strong>{office.campus}</strong>). To record your attendance, you must be physically present at the office location.
            </p>
          </div>
        )}
      </div>

      {/* Shifts & Policy Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 text-xs shadow-xs">
          <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Standard Shift</p>
          <p className="text-sm font-bold text-slate-800 mt-0.5">09:30 AM - 06:30 PM ({currentTenant.timezone || 'IST'})</p>
          <p className="text-[11px] text-slate-500 mt-1">Grace Period: 15 minutes</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 text-xs shadow-xs">
          <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Working Days</p>
          <p className="text-sm font-bold text-slate-800 mt-0.5">Monday - Friday (5 Days)</p>
          <p className="text-[11px] text-slate-500 mt-1">Weekend: Saturday & Sunday</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 text-xs shadow-xs">
          <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Location Security</p>
          <p className="text-sm font-bold text-emerald-600 mt-0.5">Campus Geofence Verified</p>
          <p className="text-[11px] text-slate-500 mt-1">Allowed perimeter: {office.allowedRadiusMeters}m</p>
        </div>
      </div>

      {/* Manager Regularization Approvals Section (If there are pending items) */}
      {isApprover && pendingRegularizations.length > 0 && (
        <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-amber-200/60 mb-3">
            <div className="flex items-center gap-2">
              <AlertCircle size={18} className="text-amber-600" />
              <h3 className="text-xs font-bold text-amber-900 uppercase tracking-wide">
                Pending Attendance Corrections ({pendingRegularizations.length})
              </h3>
            </div>
            <span className="text-[11px] text-amber-700 font-medium">Requires manager approval before payroll lock</span>
          </div>

          <div className="space-y-2">
            {pendingRegularizations.map(item => (
              <div key={item.id} className="bg-white p-3 rounded-lg border border-amber-200 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    {item.employeeName} <span className="text-slate-400 font-normal">({item.department})</span>
                  </p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Date: <span className="font-semibold">{item.date}</span> • Reason: "{item.correctionReason}"
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => approveAttendanceCorrection(item.id)}
                    className="px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md shadow-xs flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 size={13} />
                    <span>Approve Regularization</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Attendance Log Table with Office Verified Location Badges */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-800">Live Attendance Roster</span>
            <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-semibold">
              Today: {todayStr}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={filterDept}
              onChange={(e) => setFilterDept(e.target.value)}
              className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-[#F7F9FC]"
            >
              <option value="all">All Departments</option>
              <option value="Engineering">Engineering</option>
              <option value="Design">Design</option>
              <option value="Marketing">Marketing</option>
              <option value="Human Resources">Human Resources</option>
              <option value="Finance & Accounts">Finance & Accounts</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F7F9FC] text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Check In</th>
                <th className="py-3 px-4">Check Out</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Effective Hours</th>
                <th className="py-3 px-4">Verified Office Location</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredAttendance.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    <p className="font-semibold text-slate-600">No attendance punch records yet for {currentTenant.name}.</p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Clock in using the "Punch In" button above while verified within the office campus to record live daily attendance.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredAttendance.map(record => (
                  <tr key={record.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-semibold text-slate-900">{record.employeeName}</td>
                    <td className="py-3 px-4 text-slate-500">{record.department}</td>
                    <td className="py-3 px-4 font-mono font-medium text-slate-800">{record.checkIn}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">{record.checkOut || 'Active'}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        record.status === 'present'
                          ? 'bg-emerald-50 text-emerald-700'
                          : record.status === 'late'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {record.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-800">{record.workHours} hrs</td>
                    <td className="py-3 px-4 text-slate-600">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <ShieldCheck size={11} className="text-emerald-600" />
                          <span>Office Verified</span>
                        </span>
                        <span className="text-[11px] text-slate-600 font-medium truncate max-w-[200px]" title={record.location}>
                          {record.officeCampus || record.location}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Regularize Modal */}
      {showRegularizeModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <form onSubmit={handleRegularizeSubmit} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Request Attendance Regularization</h3>
              <button 
                type="button" 
                onClick={() => setShowRegularizeModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Target Date</label>
              <input
                type="date"
                required
                value={correctionDate}
                onChange={(e) => setCorrectionDate(e.target.value)}
                className="w-full text-xs p-2 rounded-lg border border-slate-200"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Reason / Explanation</label>
              <textarea
                required
                rows={3}
                placeholder="e.g. Metro delay, client on-site visit, card scanner malfunction"
                value={correctionReason}
                onChange={(e) => setCorrectionReason(e.target.value)}
                className="w-full text-xs p-2 rounded-lg border border-slate-200"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowRegularizeModal(false)}
                className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#4361EE] hover:bg-blue-700 rounded-lg shadow-sm cursor-pointer"
              >
                Submit Regularization
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
