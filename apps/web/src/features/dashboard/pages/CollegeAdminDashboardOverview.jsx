import { Users, Calendar, UserCheck, ClipboardList, Activity, PieChart as PieIcon, Star } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from "recharts";
import { CollegeDashboardTooltip } from "../components/DashboardTooltips.jsx";
import { EmptyState, MetricCard } from "../components/CollegeDashboardWidgets.jsx";

const CollegeAdminDashboardOverview = ({ COLORS, analytics, feedbackRows, filteredActivity, getEventStatusClass, getEventStatusLabel, navigate, pendingRegistrations, pendingStudents, ratingDisplay, recentEvents, registrationsThisMonth, stats, timeAgo }) => (
<div className="space-y-6">
            <section className="admin-panel px-6 py-6 md:px-8">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-3xl">
                  <p className="admin-kicker">Operations overview</p>
                  <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Manage events, student approvals, and registration momentum from one dashboard.</h2>
                  <p className="mt-2 text-sm text-slate-600 leading-6">Today&apos;s priority: keep the approval queue clear, monitor live event health, and protect participation quality.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button onClick={() => navigate('/admin?tab=approvals')} className="text-left rounded-xl border border-slate-200 bg-white px-4 py-3 hover:border-indigo-300 hover:bg-indigo-50/50 transition-colors">
                    <p className="text-xs font-semibold text-slate-500">Student approvals</p>
                    <p className="mt-1 text-sm font-semibold text-slate-900">{pendingStudents.length} pending review</p>
                  </button>
                  <button onClick={() => navigate('/admin?tab=registrations')} className="text-left rounded-xl border border-slate-200 bg-white px-4 py-3 hover:border-indigo-300 hover:bg-indigo-50/50 transition-colors">
                    <p className="text-xs font-semibold text-slate-500">Registrations</p>
                    <p className="mt-1 text-sm font-semibold text-slate-900">{pendingRegistrations.length} pending actions</p>
                  </button>
                </div>
              </div>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
              <MetricCard icon={Calendar} label="Live Events" value={stats.totalEvents || 0} trend={`${stats.pendingApprovalCount || 0} pending approval`} trendTone="info" accent="text-indigo-600 bg-indigo-50 border-indigo-100" />
              <MetricCard icon={Users} label="Total Registrations" value={stats.totalRegistrations || 0} trend={`${registrationsThisMonth} this month`} trendTone="success" accent="text-emerald-600 bg-emerald-50 border-emerald-100" />
              <MetricCard icon={UserCheck} label="Pending Students" value={pendingStudents.length} trend="Needs review" trendTone={pendingStudents.length > 0 ? "warning" : "neutral"} accent="text-amber-600 bg-amber-50 border-amber-100" />
              <MetricCard icon={ClipboardList} label="Pending Registrations" value={pendingRegistrations.length} trend="Needs review" trendTone={pendingRegistrations.length > 0 ? "warning" : "neutral"} accent="text-orange-600 bg-orange-50 border-orange-100" />
              <MetricCard icon={Star} label="Avg Rating" value={ratingDisplay} trend={`${feedbackRows.length} reviews`} trendTone="warning" accent="text-yellow-600 bg-yellow-50 border-yellow-100" />
            </div>

            <div className="flex flex-col xl:flex-row gap-6">
              <section className="flex-[3] admin-panel p-6">
                <h3 className="font-bold text-xl text-slate-900 tracking-tight">Registration Activity</h3>
                <p className="text-sm text-slate-600 font-medium mt-1 mb-6">Registrations over the last 30 days</p>
                <div className="min-h-[300px] h-[320px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={analytics?.registrationTrend || []}>
                      <defs>
                        <linearGradient id="colorReg" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15} />
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0.01} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="_id" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontBold: 'bold', fill: '#94a3b8' }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontBold: 'bold', fill: '#94a3b8' }} dx={-10} />
                      <Tooltip content={<CollegeDashboardTooltip />} cursor={{ stroke: '#6366f1', strokeWidth: 1 }} />
                      <Area type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={4} fillOpacity={1} fill="url(#colorReg)" dot={{ r: 4, fill: '#6366f1', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6, strokeWidth: 0 }} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </section>

              <section className="flex-[2] admin-panel p-6 flex flex-col">
                <h3 className="font-bold text-lg text-slate-900 tracking-tight">Recent Activity</h3>
                <div className="space-y-5 mt-6 flex-1">
                  {filteredActivity.length > 0 ? (
                    filteredActivity.map((activity, index) => (
                      <div key={activity._id || index} className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-500 text-lg">
                          {activity.icon || "*"}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-slate-900 line-clamp-2">{activity.displayMessage || activity.message}</p>
                          <p className="text-xs text-slate-400 mt-1">{timeAgo(activity.createdAt)}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <EmptyState
                      icon={Activity}
                      title="No recent activity"
                      description="Activity updates will appear here when students apply, registrations change, or events are updated."
                    />
                  )}
                </div>
                <button onClick={() => navigate('/admin?tab=registrations')} className="mt-6 text-xs font-semibold tracking-widest text-indigo-600 hover:text-indigo-700 text-left">
                  View all
                </button>
              </section>
            </div>

            <div className="flex flex-col xl:flex-row gap-8">
              <section className="flex-[3] admin-panel p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-extrabold text-lg text-slate-900 tracking-tight">Recent Events</h3>
                </div>

                {recentEvents.length === 0 ? (
                  <EmptyState
                    icon={Calendar}
                    title="No events created yet"
                    description="Create your first event to start registrations and collect feedback."
                    actionLabel="Create Event"
                    onAction={() => navigate('/create-event')}
                  />
                ) : (
                  <div className="space-y-4">
                    {recentEvents.map((event) => (
                      <div key={event._id} className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl border border-slate-100 bg-slate-50/40">
                        <div className="min-w-0">
                          <p className="text-sm font-black text-slate-900 truncate">{event.title}</p>
                          <p className="text-xs text-slate-500 mt-1">{new Date(event.startDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-full tracking-widest ${getEventStatusClass(event)}`}>
                            {getEventStatusLabel(event)}
                          </span>
                          <span className="text-xs font-bold text-slate-600">{event.registrationsCount || 0} regs</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <button onClick={() => navigate('/admin?tab=events')} className="mt-6 text-xs font-semibold tracking-widest text-indigo-600 hover:text-indigo-700">
                  View all events &gt;
                </button>
              </section>

              <section className="flex-[2] space-y-6">
                <div className="admin-panel p-6">
                  <h3 className="font-bold text-lg text-slate-900 tracking-tight mb-4">Quick Actions</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <button onClick={() => navigate('/create-event')} className="p-4 rounded-2xl bg-slate-900 text-white text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-colors">Create Event</button>
                    <button onClick={() => navigate('/admin?tab=events')} className="p-4 rounded-2xl bg-white border border-slate-200 text-slate-600 text-xs font-black uppercase tracking-widest hover:bg-slate-50 transition-colors">Manage Events</button>
                    <button onClick={() => navigate('/admin?tab=approvals')} className="p-4 rounded-2xl bg-amber-50 text-amber-600 text-xs font-black uppercase tracking-widest hover:bg-amber-100 transition-colors">Student Approvals</button>
                    <button onClick={() => navigate('/manage-events')} className="p-4 rounded-2xl bg-emerald-50 text-emerald-600 text-xs font-black uppercase tracking-widest hover:bg-emerald-100 transition-colors">Export Data</button>
                  </div>
                </div>

                <div className="admin-panel p-6">
                  <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2 text-xs">
                    <PieIcon className="w-4 h-4 text-indigo-500" />
                    Events by Category
                  </h3>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={analytics?.categoryDistribution || []}
                          dataKey="count"
                          nameKey="_id"
                          innerRadius={50}
                          outerRadius={70}
                          paddingAngle={8}
                        >
                          {analytics?.categoryDistribution?.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="rgba(255,255,255,0.1)" strokeWidth={2} />
                          ))}
                        </Pie>
                        <Tooltip content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="bg-slate-900 text-white p-3 rounded-xl shadow-2xl text-[10px] font-black uppercase tracking-widest">
                                {payload[0].name}: {payload[0].value} Events
                              </div>
                            );
                          }
                          return null;
                        }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </section>
            </div>
          </div>
);

export default CollegeAdminDashboardOverview;
