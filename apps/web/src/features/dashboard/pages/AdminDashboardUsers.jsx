import { Users, Activity, Info } from "lucide-react";

const AdminDashboardUsers = ({ ROLE_LABEL, allUsers, fetchUsers, handleViewUser, setUserRoleFilter, setUserSearch, userRoleFilter, userSearch, usersLoading }) => (
<div className="space-y-8 animate-fade-in">
            <section className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="px-8 py-6 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-xl text-slate-900 flex items-center gap-3"><Users className="w-5 h-5 text-indigo-600" />All Users</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Platform-wide user directory</p>
                </div>
                <button onClick={fetchUsers} className="p-2 hover:bg-slate-100 rounded-lg transition-colors"><Activity className="w-4 h-4 text-slate-400" /></button>
              </div>
              <div className="px-8 py-4 border-b border-slate-50 flex items-center gap-4 flex-wrap">
                <div className="max-w-sm flex-1">
                  <input className="w-full px-4 py-2.5 bg-slate-50 rounded-xl text-sm border-none outline-none" placeholder="Search by name or email..." value={userSearch} onChange={(e) => setUserSearch(e.target.value)} />
                </div>
                <div className="flex items-center gap-2">
                  {['all', 'student', 'college_admin'].map(r => (
                    <button key={r} onClick={() => setUserRoleFilter(r)} className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${userRoleFilter === r ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}>
                      {r === 'all' ? 'All' : r === 'student' ? 'Students' : 'Admins'}
                    </button>
                  ))}
                </div>
              </div>
              {usersLoading ? (
                <div className="flex justify-center items-center py-20"><div className="w-10 h-10 border-4 border-slate-100 border-t-indigo-600 rounded-full animate-spin" /></div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="text-[10px] text-slate-400 uppercase tracking-widest bg-slate-50/20 border-b border-slate-50">
                      <tr>
                        <th className="px-8 py-5 font-bold">User</th>
                        <th className="px-8 py-5 font-bold">Role</th>
                        <th className="px-8 py-5 font-bold">College</th>
                        <th className="px-8 py-5 font-bold">Status</th>
                        <th className="px-8 py-5 font-bold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {allUsers
                        .filter(u => userRoleFilter === 'all' || u.role === userRoleFilter)
                        .filter(u => !userSearch || `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(userSearch.toLowerCase()))
                        .map(u => (
                          <tr key={u._id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-8 py-5">
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-black text-xs">
                                  {u.firstName?.[0]}{u.lastName?.[0]}
                                </div>
                                <div>
                                  <p className="font-bold text-slate-900 text-sm">{u.firstName} {u.lastName}</p>
                                  <p className="text-xs text-slate-400">{u.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-8 py-5">
                              <span className={`text-[9px] font-black px-2.5 py-1 rounded-lg uppercase ${u.role === 'college_admin' ? 'bg-indigo-50 text-indigo-600' : u.role === 'admin' ? 'bg-slate-900 text-white' : 'bg-emerald-50 text-emerald-600'}`}>
                                {ROLE_LABEL[u.role] || u.role}
                              </span>
                            </td>
                            <td className="px-8 py-5"><span className="text-xs text-slate-500 font-medium">{u.college?.name || '-'}</span></td>
                            <td className="px-8 py-5">
                              <span className={`text-[9px] font-black px-2.5 py-1 rounded-lg uppercase ${u.isApproved ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                                {u.isApproved ? 'Approved' : 'Pending'}
                              </span>
                            </td>
                            <td className="px-8 py-5 text-right">
                              <button onClick={() => handleViewUser(u)} className="p-2 border border-slate-100 text-slate-400 rounded-xl hover:bg-slate-50 hover:text-indigo-600 transition-all">
                                <Info className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      {allUsers.length === 0 && !usersLoading && (
                        <tr><td colSpan="4" className="px-8 py-20 text-center"><p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No users found.</p></td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
);

export default AdminDashboardUsers;
