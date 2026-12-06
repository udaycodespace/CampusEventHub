import { CheckCircle } from "lucide-react";

const CollegeAdminDashboardRegistrations = ({ filteredRegistrations, myEvents, navigate, participationStyleLabel, regEventFilter, regSearch, regStatusFilter, registrationCounts, registrationEmptyLabel, setRegEventFilter, setRegSearch, setRegStatusFilter, timeAgo }) => (
<div className="space-y-8 animate-fade-in">
            <section className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm">
              <div className="px-8 py-6 border-b border-slate-50 bg-slate-50/50 flex flex-col md:flex-row justify-between gap-4 md:items-end">
                <div className="flex flex-col">
                  <h3 className="font-black text-slate-900 text-2xl italic">Registrations</h3>
                  <p className="text-sm text-slate-500 font-medium mt-1">View event registrations and attendance progress</p>
                </div>
                <div className="px-3 py-1.5 rounded-full bg-slate-900 text-white text-[11px] font-black uppercase tracking-widest w-fit">
                  {registrationCounts.all} total | {registrationCounts.pending} pending
                </div>
              </div>

              <div className="px-8 py-4 border-b border-slate-50 flex flex-col xl:flex-row gap-4 bg-slate-50/20 xl:items-center xl:justify-between">
                <div className="flex flex-col md:flex-row gap-3 w-full xl:max-w-2xl">
                  <input
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-100 transition-all font-medium"
                    placeholder="Search by student or event..."
                    value={regSearch}
                    onChange={(e) => setRegSearch(e.target.value)}
                  />
                  <select
                    value={regEventFilter}
                    onChange={(e) => setRegEventFilter(e.target.value)}
                    className="w-full md:w-64 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-indigo-100"
                  >
                    <option value="all">All events</option>
                    {myEvents.map((event) => (
                      <option key={event._id} value={String(event._id)}>{event.title}</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  {[
                    { id: "all", label: "All" },
                    { id: "pending", label: "Pending" },
                    { id: "approved", label: "Approved" },
                    { id: "rejected", label: "Rejected" },
                  ].map((status) => (
                    <button
                      key={status.id}
                      onClick={() => setRegStatusFilter(status.id)}
                      className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all border ${regStatusFilter === status.id ? 'bg-slate-900 text-white border-slate-900' : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'}`}
                    >
                      {status.label}
                      <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-[9px] ${regStatusFilter === status.id ? 'bg-white/20 text-white' : 'bg-indigo-600 text-white'}`}>
                        {registrationCounts[status.id] || 0}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="text-[10px] text-slate-400 uppercase tracking-widest bg-slate-50/20 border-b border-slate-50">
                    <tr>
                      <th className="px-8 py-5 font-bold">Student</th>
                      <th className="px-8 py-5 font-bold">Event</th>
                      <th className="px-8 py-5 font-bold">Registered On</th>
                      <th className="px-8 py-5 font-bold">Style</th>
                      <th className="px-8 py-5 font-bold">Status</th>
                      <th className="px-8 py-5 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredRegistrations.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="px-8 py-16 text-center">
                          <CheckCircle className="w-10 h-10 mx-auto mb-3 text-slate-300" />
                          <p className="text-sm font-semibold text-slate-700">{registrationEmptyLabel}</p>
                          <p className="text-xs text-slate-500 mt-1">Try changing filters or selecting another event.</p>
                        </td>
                      </tr>
                    ) : (
                      filteredRegistrations.map(reg => (
                          <tr key={reg._id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-8 py-5">
                              <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-[10px]">
                                  {reg.user?.firstName?.[0]}{reg.user?.lastName?.[0]}
                                </div>
                                <div>
                                  <p className="font-black text-slate-900 text-sm">{reg.user?.firstName} {reg.user?.lastName}</p>
                                  <p className="text-xs text-slate-400">{reg.user?.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-8 py-5">
                              <div className="flex flex-col">
                                <span className="text-sm text-slate-800 font-bold line-clamp-1">{reg.event?.title}</span>
                                <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest bg-indigo-50 px-1.5 py-0.5 rounded w-fit mt-1">{reg.event?.category}</span>
                              </div>
                            </td>
                            <td className="px-8 py-5">
                              <p className="text-sm font-bold text-slate-700">{new Date(reg.createdAt || reg.registrationDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                              <p className="text-xs text-slate-400 mt-0.5">{timeAgo(reg.createdAt || reg.registrationDate)}</p>
                            </td>
                            <td className="px-8 py-5">
                              <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                                {participationStyleLabel(reg)}
                              </span>
                            </td>
                            <td className="px-8 py-5">
                              <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full ${reg.normalizedStatus === 'pending' ? 'bg-amber-50 text-amber-600 border border-amber-100' : reg.normalizedStatus === 'approved' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : reg.normalizedStatus === 'rejected' ? 'bg-rose-50 text-rose-600 border border-rose-100' : reg.normalizedStatus === 'attended' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' : reg.normalizedStatus === 'waitlisted' ? 'bg-orange-50 text-orange-600 border border-orange-100' : 'bg-slate-100 text-slate-600 border border-slate-200'}`}>
                                {reg.normalizedStatus === 'pending' && 'Pending'}
                                {reg.normalizedStatus === 'approved' && 'Approved'}
                                {reg.normalizedStatus === 'rejected' && 'Rejected'}
                                {reg.normalizedStatus === 'attended' && 'Attended'}
                                {reg.normalizedStatus === 'waitlisted' && 'Waitlist'}
                                {!['pending', 'approved', 'rejected', 'attended', 'waitlisted'].includes(reg.normalizedStatus) && reg.normalizedStatus}
                              </span>
                            </td>
                            <td className="px-8 py-5 text-right">
                              <div className="flex items-center justify-end gap-3">
                                {reg.normalizedStatus === 'approved' ? (
                                  <button onClick={() => navigate(`/event-registrations/${reg.event?._id}`)} className="px-4 py-2 bg-indigo-600 text-white text-[10px] font-black uppercase rounded-xl hover:bg-indigo-700 transition-colors">
                                    Mark Attended
                                  </button>
                                ) : reg.normalizedStatus === 'waitlisted' ? (
                                  <span className="text-xs font-bold text-slate-400">Waiting</span>
                                ) : reg.normalizedStatus === 'pending' ? (
                                  <span className="text-xs font-bold text-slate-400">Auto-processing</span>
                                ) : (
                                  <span className="text-xs font-bold text-slate-400">Done</span>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
);

export default CollegeAdminDashboardRegistrations;
