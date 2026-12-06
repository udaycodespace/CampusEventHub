import { Calendar } from "lucide-react";

const CollegeAdminDashboardEvents = ({ eventSearch, eventStatusCounts, eventStatusFilter, feedbackByEvent, filteredMyEvents, getEventStatusClass, getEventStatusLabel, navigate, setEventSearch, setEventStatusFilter }) => (
<div className="space-y-8 animate-fade-in">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h3 className="text-2xl font-black text-slate-900 italic">My Events</h3>
                <p className="text-sm text-slate-500 font-medium">All events you've created</p>
              </div>
              <button onClick={() => navigate('/create-event')} className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-colors">
                New Event
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 p-4 md:p-5 flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
              <div className="w-full lg:max-w-sm">
                <input
                  type="text"
                  value={eventSearch}
                  onChange={(e) => setEventSearch(e.target.value)}
                  placeholder="Search events..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-indigo-100"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  { key: 'all', label: 'All' },
                  { key: 'live', label: 'Live' },
                  { key: 'pending', label: 'Pending' },
                  { key: 'paused', label: 'Paused' },
                  { key: 'rejected', label: 'Rejected' },
                ].map((pill) => (
                  <button
                    key={pill.key}
                    onClick={() => setEventStatusFilter(pill.key)}
                    className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest transition-all border ${eventStatusFilter === pill.key ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'}`}
                  >
                    {pill.label}
                    <span className={`ml-2 px-1.5 py-0.5 rounded-full text-[9px] ${eventStatusFilter === pill.key ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>
                      {eventStatusCounts[pill.key] || 0}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {filteredMyEvents.length === 0 ? (
              <div className="bg-white rounded-[2.5rem] border border-slate-100 p-16 text-center">
                <Calendar className="w-14 h-14 mx-auto text-slate-300 mb-4" />
                <h4 className="text-xl font-black text-slate-900 mb-2">No events yet.</h4>
                <p className="text-sm text-slate-500 mb-8">Create your first event to get started.</p>
                <button onClick={() => navigate('/create-event')} className="px-6 py-3 rounded-xl bg-slate-900 text-white text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-colors">
                  Create Event
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredMyEvents.map((event) => {
                  const currentParticipants = Number(event.currentParticipants || event.registrationsCount || 0);
                  const hasUnlimited = Number(event.maxParticipants) === 0 || event.maxParticipants === null;
                  const maxParticipants = hasUnlimited ? 0 : Number(event.maxParticipants || 0);
                  const progress = hasUnlimited || maxParticipants === 0 ? 0 : Math.min(100, Math.round((currentParticipants / maxParticipants) * 100));
                  const summary = feedbackByEvent[String(event._id)];

                  return (
                    <article key={event._id} className="bg-white rounded-[2rem] border border-slate-100 overflow-hidden shadow-sm hover:shadow-lg transition-all">
                      <div className="relative h-40 bg-gradient-to-r from-indigo-100 to-slate-200 overflow-hidden">
                        {event.bannerImage ? (
                          <img src={event.bannerImage} alt={event.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-indigo-200 via-indigo-100 to-slate-100" />
                        )}
                        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-white/90 text-slate-700">
                          {event.category}
                        </span>
                      </div>

                      <div className="p-4 space-y-3">
                        <h4 className="font-black text-slate-900 line-clamp-1">{event.title}</h4>
                        <p className="text-xs text-slate-500 line-clamp-1">
                          {new Date(event.startDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} | {event.location || 'Location TBA'}
                        </p>

                        <div className="space-y-1">
                          <p className="text-xs font-bold text-slate-600">
                            {hasUnlimited ? 'Unlimited' : `${currentParticipants} / ${maxParticipants} registered`}
                          </p>
                          <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                            <div className="h-full bg-indigo-500" style={{ width: `${progress}%` }} />
                          </div>
                        </div>

                        <span className={`inline-flex text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest ${getEventStatusClass(event)}`}>
                          {getEventStatusLabel(event)}
                        </span>

                        <p className="text-xs font-bold text-slate-600">
                          {summary ? `${Number(summary.avgRating).toFixed(1)} / 5` : 'No feedback yet'}
                        </p>
                      </div>

                      <div className="border-t border-slate-100 p-4 flex items-center justify-between gap-2">
                        <button
                          onClick={() => navigate(`/edit-event/${event._id}`)}
                          disabled={event.hasPendingUpdate}
                          title={event.hasPendingUpdate ? 'Update under review' : 'Edit event'}
                          className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors ${event.hasPendingUpdate ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'}`}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => navigate(`/event-registrations/${event._id}`)}
                          className="px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest bg-slate-900 text-white hover:bg-slate-800 transition-colors"
                        >
                          Registrations
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
);

export default CollegeAdminDashboardEvents;
