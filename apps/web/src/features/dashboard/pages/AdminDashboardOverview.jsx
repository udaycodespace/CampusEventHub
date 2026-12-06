import { ArrowRight } from "lucide-react";
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import { AdminDashboardTooltip } from "../components/DashboardTooltips.jsx";

const AdminDashboardOverview = ({ analytics, formatActivity, lowRatedColleges, majorActivities, navigate, overviewHealth, overviewStats, platformAlerts, stats, timeAgo, topCollegeRows, totalApprovalQueue }) => (
<div className="space-y-8">
            <section className="admin-panel px-6 py-6 md:px-8">
              <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
                <div className="max-w-3xl space-y-3">
                  <p className="admin-kicker">Platform oversight</p>
                  <h2 className="text-3xl font-bold tracking-tight text-slate-900 md:text-[2.5rem]">
                    One place to review platform health, approval pressure, and institutional performance.
                  </h2>
                  <p className="max-w-2xl text-sm leading-6 text-slate-600 md:text-[15px]">
                    This view prioritizes approval load, operational signals, and adoption momentum so the next action is obvious without digging through tabs.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    onClick={() => navigate("/superadmin?tab=approvals")}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-left transition-colors hover:border-indigo-300 hover:bg-indigo-50/40"
                  >
                    <p className="text-xs font-semibold text-slate-500">Approval queue</p>
                    <p className="mt-1 text-sm font-semibold text-slate-900">Review admins and event proposals</p>
                  </button>
                  <button
                    onClick={() => navigate("/superadmin?tab=alerts")}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-left transition-colors hover:border-indigo-300 hover:bg-indigo-50/40"
                  >
                    <p className="text-xs font-semibold text-slate-500">Risk watch</p>
                    <p className="mt-1 text-sm font-semibold text-slate-900">Open live alerts and anomalies</p>
                  </button>
                </div>
              </div>
            </section>

            <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {overviewStats.map((item) => {
                const Icon = item.icon;
                const toneClass = item.tone === "rose"
                  ? "border-rose-200 bg-rose-50 text-rose-700"
                  : item.tone === "amber"
                    ? "border-amber-200 bg-amber-50 text-amber-700"
                    : item.tone === "slate"
                      ? "border-slate-200 bg-slate-100 text-slate-700"
                      : "border-indigo-200 bg-indigo-50 text-indigo-700";

                return (
                  <button
                    key={item.label}
                    onClick={item.action}
                    className="admin-panel group px-5 py-5 text-left transition-all hover:border-indigo-300 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold text-slate-500">{item.label}</p>
                        <p className="admin-metric-value mt-3">{item.value}</p>
                      </div>
                      <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${toneClass}`}>
                        <Icon className="h-5 w-5" />
                      </span>
                    </div>
                    <div className="mt-5 flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-600">{item.meta}</p>
                      <ArrowRight className="h-4 w-4 text-slate-300 transition-colors group-hover:text-indigo-600" />
                    </div>
                  </button>
                );
              })}
            </section>

            <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {overviewHealth.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="admin-panel px-5 py-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold text-slate-500">{item.label}</p>
                        <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">{item.value}</p>
                      </div>
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-700">
                        <Icon className="h-5 w-5" />
                      </span>
                    </div>
                    <p className="mt-4 text-sm text-slate-500">{item.detail}</p>
                  </div>
                );
              })}
            </section>

            <section className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(320px,0.95fr)]">
              <div className="space-y-6">
                <div className="admin-panel overflow-hidden">
                  <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
                    <div>
                      <p className="admin-kicker">Growth</p>
                      <h3 className="admin-section-title mt-1">Registration momentum</h3>
                    </div>
                    <button
                      onClick={() => navigate("/superadmin?tab=analytics")}
                      className="text-sm font-semibold text-indigo-600 transition-colors hover:text-indigo-700"
                    >
                      Open analytics
                    </button>
                  </div>
                  <div className="px-4 py-5 md:px-6">
                    <div className="h-[320px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={analytics?.registrationTrend || []}>
                          <defs>
                            <linearGradient id="adminOverviewRegistrations" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#4f46e5" stopOpacity={0.18} />
                              <stop offset="100%" stopColor="#4f46e5" stopOpacity={0.02} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="2 4" />
                          <XAxis dataKey="_id" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#64748b" }} dy={10} />
                          <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#64748b" }} dx={-10} />
                          <Tooltip content={<AdminDashboardTooltip />} />
                          <Area
                            type="monotone"
                            dataKey="count"
                            name="Registrations"
                            stroke="#4f46e5"
                            strokeWidth={2.5}
                            fill="url(#adminOverviewRegistrations)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                <div className="admin-panel overflow-hidden">
                  <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
                    <div>
                      <p className="admin-kicker">Institutions</p>
                      <h3 className="admin-section-title mt-1">Top college performance</h3>
                    </div>
                    <button
                      onClick={() => navigate("/superadmin?tab=feedback-insights")}
                      className="text-sm font-semibold text-indigo-600 transition-colors hover:text-indigo-700"
                    >
                      View insights
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="min-w-full">
                      <thead className="border-b border-slate-200 bg-slate-50/80">
                        <tr className="text-left">
                          <th className="px-6 py-4 text-xs font-semibold text-slate-500">College</th>
                          <th className="px-6 py-4 text-xs font-semibold text-slate-500">Events</th>
                          <th className="px-6 py-4 text-xs font-semibold text-slate-500">Registrations</th>
                          <th className="px-6 py-4 text-xs font-semibold text-slate-500">Rating</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {topCollegeRows.map((college) => (
                          <tr key={college.collegeId} className="bg-white">
                            <td className="px-6 py-4">
                              <div>
                                <p className="text-sm font-semibold text-slate-900">{college.collegeName}</p>
                                <p className="mt-1 text-xs text-slate-500">Operational footprint across approved activity</p>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-sm font-semibold text-slate-700">{college.eventsCount || 0}</td>
                            <td className="px-6 py-4">
                              <span className="inline-flex rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                                {college.registrationsCount || 0}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm font-semibold text-slate-700">{Number(college.avgRating || 0).toFixed(1)}</td>
                          </tr>
                        ))}
                        {topCollegeRows.length === 0 && (
                          <tr>
                            <td colSpan="4" className="px-6 py-12 text-center text-sm text-slate-500">
                              No college performance data is available yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="admin-panel overflow-hidden">
                  <div className="border-b border-slate-200 px-6 py-5">
                    <p className="admin-kicker">Attention</p>
                    <h3 className="admin-section-title mt-1">Queue and alerts</h3>
                  </div>
                  <div className="space-y-4 px-6 py-5">
                    <div className="admin-panel-muted px-4 py-4">
                      <p className="text-xs font-semibold text-slate-500">Open approvals</p>
                      <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{totalApprovalQueue}</p>
                      <p className="mt-2 text-sm text-slate-600">
                        {stats.pendingAdmins || 0} admin requests and {stats.pendingEvents || 0} event proposals waiting.
                      </p>
                    </div>
                    <div className="space-y-3">
                      {platformAlerts.slice(0, 4).map((alert, index) => (
                        <button
                          key={`${alert.kind}-${index}`}
                          onClick={() => navigate(alert.target)}
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-4 text-left transition-colors hover:border-indigo-300 hover:bg-indigo-50/30"
                        >
                          <p className="text-sm font-semibold text-slate-900">{alert.title}</p>
                          <p className="mt-1 text-sm text-slate-600">{alert.detail}</p>
                        </button>
                      ))}
                      {platformAlerts.length === 0 && (
                        <div className="rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500">
                          No active platform alerts right now.
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="admin-panel overflow-hidden">
                  <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
                    <div>
                      <p className="admin-kicker">Activity</p>
                      <h3 className="admin-section-title mt-1">Recent changes</h3>
                    </div>
                    <button
                      onClick={() => navigate("/superadmin?tab=governance-logs")}
                      className="text-sm font-semibold text-indigo-600 transition-colors hover:text-indigo-700"
                    >
                      Governance logs
                    </button>
                  </div>
                  <div className="space-y-4 px-6 py-5">
                    {majorActivities.map((activity, idx) => (
                      <div key={idx} className="flex gap-3">
                        <div className="mt-0.5 h-2.5 w-2.5 rounded-full bg-indigo-500" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium leading-6 text-slate-900">
                            {activity.displayMessage || formatActivity(activity.type)}
                          </p>
                          <p className="mt-1 text-xs font-medium text-slate-500">{timeAgo(activity.createdAt)}</p>
                        </div>
                      </div>
                    ))}
                    {majorActivities.length === 0 && (
                      <div className="rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500">
                        No major platform activity has been recorded yet.
                      </div>
                    )}
                  </div>
                </div>

                <div className="admin-panel overflow-hidden">
                  <div className="border-b border-slate-200 px-6 py-5">
                    <p className="admin-kicker">Quality</p>
                    <h3 className="admin-section-title mt-1">Colleges to review</h3>
                  </div>
                  <div className="space-y-3 px-6 py-5">
                    {lowRatedColleges.slice(0, 4).map((college) => (
                      <div key={college.collegeId} className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 px-4 py-4">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{college.collegeName}</p>
                          <p className="mt-1 text-sm text-slate-600">{college.feedbackCount || 0} responses contributing to current score</p>
                        </div>
                        <span className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700">
                          {Number(college.avgRating || 0).toFixed(1)}
                        </span>
                      </div>
                    ))}
                    {lowRatedColleges.length === 0 && (
                      <div className="rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500">
                        No low-rated colleges require review at the moment.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>
          </div>
);

export default AdminDashboardOverview;
