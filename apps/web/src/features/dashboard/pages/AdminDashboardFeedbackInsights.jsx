const AdminDashboardFeedbackInsights = ({ feedbackAnalytics }) => (
<div className="space-y-8 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6"><p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Total Feedback</p><p className="text-3xl font-black text-slate-900 mt-2">{feedbackAnalytics.summary?.totalFeedback || 0}</p></div>
              <div className="bg-white border border-slate-200 rounded-2xl p-6"><p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Platform Avg Rating</p><p className="text-3xl font-black text-slate-900 mt-2">{feedbackAnalytics.summary?.platformAverageRating || 0}</p></div>
              <div className="bg-white border border-slate-200 rounded-2xl p-6"><p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Feedback Response Rate</p><p className="text-3xl font-black text-slate-900 mt-2">{feedbackAnalytics.summary?.responseRate || 0}%</p></div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
              <h3 className="font-bold text-slate-900">Lowest Rated Events</h3>
              {(feedbackAnalytics.lowestRatedEvents || []).length === 0 && <p className="text-sm text-slate-500">No rated events found yet.</p>}
              {(feedbackAnalytics.lowestRatedEvents || []).map((event, index) => (
                <div key={`${event.eventId || index}`} className="rounded-xl border border-slate-200 p-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{event.eventTitle}</p>
                    <p className="text-xs text-slate-500 mt-1">{event.collegeName} | {event.feedbackCount || 0} reviews</p>
                  </div>
                  <p className="text-sm font-black text-rose-600">{event.avgRating || 0} / 5</p>
                </div>
              ))}
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100"><h3 className="font-bold text-slate-900">College Feedback Overview</h3></div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="text-[10px] text-slate-400 uppercase tracking-widest bg-slate-50/20 border-b border-slate-50"><tr><th className="px-6 py-4 font-bold">College</th><th className="px-6 py-4 font-bold">Avg Rating</th><th className="px-6 py-4 font-bold">Feedback</th><th className="px-6 py-4 font-bold">Registrations</th></tr></thead>
                  <tbody className="divide-y divide-slate-50">
                    {(feedbackAnalytics.perCollege || []).length === 0 ? <tr><td colSpan="4" className="px-6 py-12 text-sm text-slate-500 text-center">No feedback analytics data yet.</td></tr> : (feedbackAnalytics.perCollege || []).map((row) => (
                      <tr key={row.collegeId}><td className="px-6 py-4 text-sm font-semibold text-slate-800">{row.collegeName}</td><td className="px-6 py-4 text-sm text-slate-600">{row.avgRating || 0}</td><td className="px-6 py-4 text-sm text-slate-600">{row.feedbackCount || 0}</td><td className="px-6 py-4 text-sm text-slate-600">{row.registrationsCount || 0}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
);

export default AdminDashboardFeedbackInsights;
