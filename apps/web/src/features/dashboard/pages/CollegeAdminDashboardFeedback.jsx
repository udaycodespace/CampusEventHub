import { TrendingUp, Star, MessageSquare } from "lucide-react";
import { StarIcon } from "../components/CollegeDashboardWidgets.jsx";

const CollegeAdminDashboardFeedback = ({ averageRating, expandedFeedbackId, feedbackMeta, feedbackRows, feedbackSummaries, renderStars, setExpandedFeedbackId }) => (
<div className="space-y-10 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-black uppercase tracking-widest text-slate-400">Total Reviews</p>
                  <MessageSquare className="w-5 h-5 text-indigo-500" />
                </div>
                <p className="mt-4 text-3xl font-black text-slate-900">{feedbackRows.length}</p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-black uppercase tracking-widest text-slate-400">Average Rating</p>
                  <Star className="w-5 h-5 text-amber-500" />
                </div>
                <p className="mt-4 text-3xl font-black text-slate-900">{averageRating ? `${averageRating.toFixed(1)} / 5` : '-'}</p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-black uppercase tracking-widest text-slate-400">Feedback Response Rate</p>
                  <TrendingUp className="w-5 h-5 text-emerald-500" />
                </div>
                <p className="mt-4 text-3xl font-black text-slate-900">{feedbackMeta.responseRate || 0}%</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-3">
                <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Rating Distribution</h4>
                {[5, 4, 3, 2, 1].map((score) => {
                  const count = Number(feedbackMeta.ratingDistribution?.[score] || 0);
                  const total = Number(feedbackRows.length || 0);
                  const width = total > 0 ? Math.round((count / total) * 100) : 0;
                  return (
                    <div key={score} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <p className="font-bold text-slate-700">{score} Star</p>
                        <p className="text-slate-500">{count}</p>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div className="h-full bg-amber-500" style={{ width: `${width}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-3">
                <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Top Issues</h4>
                {(feedbackMeta.topIssues || []).length === 0 && (
                  <p className="text-sm text-slate-500">No recurring issue terms detected yet.</p>
                )}
                {(feedbackMeta.topIssues || []).slice(0, 8).map((issue) => (
                  <div key={issue.term} className="rounded-xl border border-slate-200 px-3 py-2 flex items-center justify-between">
                    <p className="text-sm font-semibold text-slate-800">{issue.term}</p>
                    <p className="text-xs font-bold text-slate-500">{issue.count}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {feedbackSummaries.map((item) => (
                <div key={item.eventId} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                  <h4 className="font-black text-slate-900 truncate mb-4">{item.eventTitle}</h4>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-amber-500">
                      <StarIcon filled className="w-4 h-4" />
                      <span className="text-xl font-black text-slate-900">{Number(item.avgRating).toFixed(1)}</span>
                    </div>
                    <span className="text-xs font-bold text-slate-400">{item.count} reviews | {item.responseRate || 0}%</span>
                  </div>
                </div>
              ))}
            </div>

            <section className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm">
              <div className="px-8 py-6 border-b border-slate-50 bg-slate-50/50">
                <h3 className="font-black text-slate-900 text-lg italic">All Feedback</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="text-[10px] text-slate-400 uppercase tracking-widest bg-slate-50/20 border-b border-slate-50">
                    <tr>
                      <th className="px-8 py-5 font-bold">Event</th>
                      <th className="px-8 py-5 font-bold">Student</th>
                      <th className="px-8 py-5 font-bold">Rating</th>
                      <th className="px-8 py-5 font-bold">Comment</th>
                      <th className="px-8 py-5 font-bold">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {feedbackRows.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="px-8 py-20 text-center text-slate-400">
                          <p className="text-sm font-black">No feedback yet.</p>
                          <p className="text-xs mt-2">Feedback appears after events end and students submit ratings.</p>
                        </td>
                      </tr>
                    ) : (
                      feedbackRows.map(row => {
                        const isExpanded = expandedFeedbackId === row._id;
                        const fullComment = row.comment || "";
                        const shortComment = fullComment.length > 80 ? `${fullComment.slice(0, 80)}...` : fullComment;

                        return (
                          <tr key={row._id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-8 py-5 text-sm font-bold text-slate-800">{row.eventId?.title}</td>
                            <td className="px-8 py-5 text-sm font-bold text-slate-700">{row.userId?.firstName || "Student"}</td>
                            <td className="px-8 py-5 text-sm font-black text-slate-900">{renderStars(row.rating)} <span className="text-xs text-slate-400 ml-1">({row.rating}/5)</span></td>
                            <td className="px-8 py-5 max-w-sm text-xs text-slate-600 font-medium leading-relaxed">
                              <button
                                onClick={() => setExpandedFeedbackId(isExpanded ? null : row._id)}
                                className="text-left hover:text-slate-900"
                              >
                                {isExpanded ? fullComment : shortComment}
                              </button>
                            </td>
                            <td className="px-8 py-5 text-xs font-medium text-slate-500">{new Date(row.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
);

export default CollegeAdminDashboardFeedback;
