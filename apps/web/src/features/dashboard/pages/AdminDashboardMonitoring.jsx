const AdminDashboardMonitoring = ({ activeEventsRatio, adminApprovalRate, handleViewPendingAdmin, pendingAdmins, stats }) => (
<div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6"><p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Approved Admins</p><p className="text-3xl font-black text-slate-900 mt-2">{stats?.totalCollegeAdmins || 0}</p></div>
              <div className="bg-white border border-slate-200 rounded-2xl p-6"><p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Pending Admins</p><p className="text-3xl font-black text-slate-900 mt-2">{stats?.pendingAdmins || 0}</p></div>
              <div className="bg-white border border-slate-200 rounded-2xl p-6"><p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Admin Approval Rate</p><p className="text-3xl font-black text-slate-900 mt-2">{adminApprovalRate}%</p></div>
              <div className="bg-white border border-slate-200 rounded-2xl p-6"><p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Active Events Ratio</p><p className="text-3xl font-black text-slate-900 mt-2">{activeEventsRatio}%</p></div>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <h3 className="font-bold text-slate-900 mb-3">Pending Admin Approvals</h3>
              {pendingAdmins.length === 0 ? <p className="text-sm text-slate-500">No pending admin approvals.</p> : (
                <div className="space-y-2">
                  {pendingAdmins.slice(0, 10).map((admin) => (
                    <div key={admin._id} className="rounded-xl border border-slate-200 p-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{admin.firstName} {admin.lastName}</p>
                        <p className="text-xs text-slate-500">{admin.email}</p>
                      </div>
                      <button onClick={() => handleViewPendingAdmin(admin)} className="text-xs font-semibold text-indigo-600 hover:text-indigo-800">View</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
);

export default AdminDashboardMonitoring;
