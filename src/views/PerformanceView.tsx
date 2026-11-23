import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  TrendingUp,
  Target,
  Plus,
  Trash2,
  X
} from 'lucide-react';

export const PerformanceView: React.FC = () => {
  const {
    users,
    currentUser,
    currentTenant,
    performanceGoals,
    addPerformanceGoal,
    updatePerformanceGoalProgress,
    deletePerformanceGoal
  } = useApp();

  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [cycle, setCycle] = useState('Q4 2026');
  const [progress, setProgress] = useState('25');

  const tenantUsers = users.filter(u => u.tenantId === currentTenant.id && !u.isAppOwner);
  const tenantGoals = performanceGoals.filter(g => g.tenantId === currentTenant.id);

  const avgProgress = tenantGoals.length > 0
    ? Math.round(tenantGoals.reduce((sum, g) => sum + g.progress, 0) / tenantGoals.length)
    : 0;
  const completedCount = tenantGoals.filter(g => g.progress >= 100).length;
  const onTrackCount = tenantGoals.filter(g => g.progress >= 70).length;

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addPerformanceGoal({
      title: title.trim(),
      ownerName: ownerName.trim() || currentUser.name,
      department,
      cycle,
      progress: Number(progress) || 0
    });
    setShowAddModal(false);
    setTitle('');
    setOwnerName('');
    setProgress('25');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <TrendingUp className="text-[#4361EE]" size={22} />
            <span>Performance Reviews, OKRs & Growth</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Live quarterly goal tracking and OKRs for <strong className="text-slate-700">{currentTenant.name}</strong>, synced across all devices.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-3.5 py-2 text-xs font-semibold text-white bg-[#4361EE] hover:bg-blue-700 rounded-lg flex items-center gap-1.5 shadow-sm cursor-pointer"
        >
          <Plus size={15} />
          <span>Add OKR / Goal</span>
        </button>
      </div>

      {/* Dynamic KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 text-xs">
          <span className="text-slate-400 font-semibold uppercase">Active Corporate OKRs</span>
          <p className="text-xl font-bold text-slate-900 mt-1">{tenantGoals.length} Goals</p>
          <p className="text-[11px] text-emerald-600 mt-0.5">
            {onTrackCount} on-track (70%+) in {currentTenant.name}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 text-xs">
          <span className="text-slate-400 font-semibold uppercase">Average Goal Completion</span>
          <p className="text-xl font-bold text-emerald-600 mt-1">{avgProgress}%</p>
          <p className="text-[11px] text-slate-400 mt-0.5">{completedCount} completed at 100%</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 text-xs">
          <span className="text-slate-400 font-semibold uppercase">Active Staff Covered</span>
          <p className="text-xl font-bold text-[#4361EE] mt-1">{tenantUsers.length}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Members in {currentTenant.name}</p>
        </div>
      </div>

      {/* Dynamic OKRs & Goals Section */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center justify-between">
          <span>Strategic Departmental OKRs ({currentTenant.name})</span>
          <span className="text-xs text-slate-400">{tenantGoals.length} tracked</span>
        </h3>

        {tenantGoals.length === 0 ? (
          <div className="py-10 text-center text-slate-400">
            <Target size={28} className="mx-auto text-slate-300 mb-2" />
            <p className="text-xs font-bold text-slate-700">No OKRs or goals added yet for {currentTenant.name}</p>
            <p className="text-[11px] text-slate-400 mt-1">
              Click "Add OKR / Goal" above to create live goals that sync across all devices.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {tenantGoals.map((g) => (
              <div key={g.id} className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/70 space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div>
                    <span className="font-bold text-slate-900">{g.title}</span>
                    <span className="ml-2 text-[10px] font-semibold bg-blue-50 text-[#4361EE] px-2 py-0.5 rounded">
                      {g.department}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#4361EE] font-mono">{g.progress}%</span>
                    <button
                      type="button"
                      onClick={() => deletePerformanceGoal(g.id)}
                      title="Delete goal"
                      className="p-1 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      g.progress === 100 ? 'bg-emerald-500' : 'bg-[#4361EE]'
                    }`}
                    style={{ width: `${g.progress}%` }}
                  />
                </div>
                <div className="flex items-center justify-between flex-wrap gap-2 text-[11px] text-slate-500">
                  <span>Accountable: <strong className="text-slate-700">{g.ownerName}</strong> • {g.cycle}</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={g.progress}
                      onChange={(e) => updatePerformanceGoalProgress(g.id, Number(e.target.value))}
                      className="w-24 accent-[#4361EE] cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add OKR Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <form onSubmit={handleCreateGoal} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Create OKR / Performance Goal</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Objective / Goal Title *</label>
              <input
                type="text"
                required
                placeholder="e.g. Launch mobile self-service attendance rollout"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-200"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Owner</label>
                <input
                  type="text"
                  list="tenant-owners-list"
                  placeholder={currentUser.name}
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-200"
                />
                <datalist id="tenant-owners-list">
                  {tenantUsers.map(u => (
                    <option key={u.id} value={u.name} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-200"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Review Cycle</label>
                <input
                  type="text"
                  value={cycle}
                  onChange={(e) => setCycle(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Initial Progress (%)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={progress}
                  onChange={(e) => setProgress(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-200"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#4361EE] hover:bg-blue-700 rounded-lg shadow-sm cursor-pointer"
              >
                Save Goal
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
