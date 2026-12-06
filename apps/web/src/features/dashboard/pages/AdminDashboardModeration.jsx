const AdminDashboardModeration = ({ eventAcceptanceRate, handleRemoveComment, handleViewPendingEvent, moderationComments, navigate, pendingEvents }) => (
<div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6"><p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Pending Events</p><p className="text-3xl font-black text-slate-900 mt-2">{pendingEvents.length}</p></div>
              <div className="bg-white border border-slate-200 rounded-2xl p-6"><p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Event Acceptance Rate</p><p className="text-3xl font-black text-slate-900 mt-2">{eventAcceptanceRate}%</p></div>
              <div className="bg-white border border-slate-200 rounded-2xl p-6"><p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Comments in Queue</p><p className="text-3xl font-black text-slate-900 mt-2">{moderationComments.length}</p></div>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <h3 className="font-bold text-slate-900 mb-3">Pending Event Queue</h3>
              {pendingEvents.length === 0 ? <p className="text-sm text-slate-500">No events pending moderation.</p> : (
                <div className="space-y-2">
                  {pendingEvents.slice(0, 10).map((event) => (
                    <div key={event._id} className="rounded-xl border border-slate-200 p-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{event.title}</p>
                        <p className="text-xs text-slate-500">{event.college?.name || "Unknown college"}</p>
                      </div>
                      <button onClick={() => handleViewPendingEvent(event._id)} className="text-xs font-semibold text-indigo-600 hover:text-indigo-800">Review</button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <h3 className="font-bold text-slate-900 mb-3">Comment Moderation Queue</h3>
              {moderationComments.length === 0 ? <p className="text-sm text-slate-500">No comments in moderation queue.</p> : (
                <div className="space-y-2">
                  {moderationComments.slice(0, 12).map((comment) => (
                    <div key={comment._id} className="rounded-xl border border-slate-200 p-3 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs text-slate-500">{comment.eventId?.title || "Unknown event"} | {comment.userId?.firstName || "Student"}</p>
                        <p className="text-sm font-semibold text-slate-900 mt-1 line-clamp-2">{comment.message}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => navigate(`/event/${comment.eventId?._id}`)} className="text-xs font-semibold text-indigo-600 hover:text-indigo-800">Open</button>
                        <button onClick={() => handleRemoveComment(comment._id)} className="text-xs font-semibold text-rose-600 hover:text-rose-800">Remove</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
);

export default AdminDashboardModeration;
