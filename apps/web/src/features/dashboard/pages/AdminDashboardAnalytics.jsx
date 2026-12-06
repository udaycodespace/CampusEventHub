import { PieChart as PieChartIcon, Building2 } from "lucide-react";
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, Legend } from "recharts";
import { AdminDashboardTooltip } from "../components/DashboardTooltips.jsx";

const AdminDashboardAnalytics = ({ COLORS, analytics, feedbackAnalytics }) => (
<div className="space-y-8 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Total Events</p>
                <p className="text-3xl font-black text-slate-900 mt-2">{feedbackAnalytics.summary?.totalEvents || 0}</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Total Registrations</p>
                <p className="text-3xl font-black text-slate-900 mt-2">{feedbackAnalytics.summary?.totalRegistrations || 0}</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Total Feedback</p>
                <p className="text-3xl font-black text-slate-900 mt-2">{feedbackAnalytics.summary?.totalFeedback || 0}</p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100">
                <h3 className="font-bold text-slate-900">Per-College Analytics</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="text-[10px] text-slate-400 uppercase tracking-widest bg-slate-50/20 border-b border-slate-50">
                    <tr>
                      <th className="px-6 py-4 font-bold">College</th>
                      <th className="px-6 py-4 font-bold">Events</th>
                      <th className="px-6 py-4 font-bold">Avg Rating</th>
                      <th className="px-6 py-4 font-bold">Registrations</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {(feedbackAnalytics.perCollege || []).length === 0 ? (
                      <tr>
                        <td colSpan="4" className="px-6 py-12 text-sm text-slate-500 text-center">No analytics data yet.</td>
                      </tr>
                    ) : (
                      (feedbackAnalytics.perCollege || []).map((row) => (
                        <tr key={row.collegeId}>
                          <td className="px-6 py-4 text-sm font-semibold text-slate-800">{row.collegeName}</td>
                          <td className="px-6 py-4 text-sm text-slate-600">{row.eventsCount}</td>
                          <td className="px-6 py-4 text-sm text-slate-600">{row.avgRating || 0}</td>
                          <td className="px-6 py-4 text-sm text-slate-600">{row.registrationsCount}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="greta-card greta-card-hover">
                <h3 className="font-bold text-slate-900 mb-8 flex items-center gap-2">
                  <PieChartIcon className="w-5 h-5 text-indigo-500" />
                  Event Categories
                </h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={analytics?.categoryDistribution}
                        dataKey="count"
                        nameKey="_id"
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        innerRadius={75}
                        paddingAngle={8}
                      >
                        {analytics?.categoryDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip content={<AdminDashboardTooltip />} />
                      <Legend verticalAlign="bottom" height={36} iconType="circle" />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="greta-card greta-card-hover">
                <h3 className="font-bold text-slate-900 mb-8 flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-indigo-500" />
                  Top Colleges
                </h3>
                {analytics?.collegeParticipation?.length ? (
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics?.collegeParticipation} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                        <XAxis type="number" hide />
                        <YAxis dataKey="name" type="category" width={140} tick={{ fontSize: 10, fontBold: 'bold', fill: '#64748b' }} axisLine={false} tickLine={false} />
                        <Tooltip cursor={{ fill: '#f8fafc' }} content={<AdminDashboardTooltip />} />
                        <Bar dataKey="count" fill="#6366f1" radius={[0, 8, 8, 0]} barSize={24} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-80 rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 flex items-center justify-center text-center px-8">
                    <p className="text-xs font-bold uppercase tracking-widest text-slate-400">No participation data yet. College ranking will appear after registrations start.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
);

export default AdminDashboardAnalytics;
