import { Calendar } from "lucide-react";

const AdminDashboardEvents = ({ allEvents, eventSearch, eventSort, handleToggleVisibility, setEventSearch, setEventSort }) => (
<div className="space-y-8 animate-fade-in">
            <section className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="px-8 py-6 border-b border-slate-50 bg-slate-50/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h3 className="font-bold text-xl text-slate-900 flex items-center gap-3"><Calendar className="w-5 h-5 text-indigo-600" />Global Event Registry</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Status and visibility control for all platform events</p>
                </div>
                <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                  <div className="relative flex-1 md:w-64">
                    <input
                      type="text"
                      placeholder="Search global events..."
                      className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-xs font-medium focus:ring-2 focus:ring-indigo-100 placeholder:text-slate-400"
                      value={eventSearch}
                      onChange={(e) => setEventSearch(e.target.value)}
                    />
                  </div>
                  <select
                    value={eventSort}
                    onChange={(e) => setEventSort(e.target.value)}
                    className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-[10px] font-black uppercase tracking-widest text-slate-500 focus:ring-2 focus:ring-indigo-100 outline-none"
                  >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="popularity">By Popularity</option>
                    <option value="startDate">Upcoming</option>
                  </select>
                  <span className="text-[10px] font-black bg-indigo-600 text-white px-3 py-1.5 rounded-full">{allEvents.length} Events</span>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="text-[10px] text-slate-400 uppercase tracking-widest bg-slate-50/20 border-b border-slate-50">
                    <tr>
                      <th className="px-8 py-5 font-bold">Event</th>
                      <th className="px-8 py-5 font-bold">Organizer</th>
                      <th className="px-8 py-5 font-bold">Status</th>
                      <th className="px-8 py-5 font-bold">Audience</th>
                      <th className="px-8 py-5 font-bold">Visibility</th>
                      <th className="px-8 py-5 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {allEvents.map(event => (
                      <tr key={event._id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-8 py-5">
                          <div className="flex flex-col">
                            <span className="font-bold text-slate-900 text-sm">{event.title}</span>
                            <span className="text-[10px] text-slate-400 font-bold uppercase">{event.category}</span>
                          </div>
                        </td>
                        <td className="px-8 py-5">
                          <span className="text-xs text-slate-500 font-medium">{event.college?.name || 'External'}</span>
                        </td>
                        <td className="px-8 py-5">
                          <span className={`text-[9px] font-black px-2.5 py-1 rounded-lg uppercase ${event.status === 'approved' ? 'bg-emerald-50 text-emerald-600' :
                            event.status === 'paused' ? 'bg-amber-50 text-amber-600' :
                              'bg-slate-100 text-slate-500'
                            }`}>{event.status}</span>
                        </td>
                        <td className="px-8 py-5">
                          <span className={`text-[9px] font-black px-2.5 py-1 rounded-lg uppercase ${event.audience === 'all_colleges' ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-500'}`}>
                            {event.audience === 'all_colleges' ? 'Global' : 'Local'}
                          </span>
                        </td>
                        <td className="px-8 py-5">
                          <span className={`text-[9px] font-black px-2.5 py-1 rounded-lg uppercase ${event.isVisible ? 'bg-indigo-50 text-indigo-600' : 'bg-rose-50 text-rose-600'}`}>
                            {event.isVisible ? 'Visible' : 'Hidden'}
                          </span>
                        </td>
                        <td className="px-8 py-5 text-right">
                          <button
                            onClick={() => handleToggleVisibility(event._id, event.isVisible)}
                            className={`text-[10px] font-black uppercase px-3 py-1.5 rounded-xl transition-all ${event.isVisible ? 'bg-rose-50 text-rose-600 hover:bg-rose-100' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
                              }`}
                          >
                            {event.isVisible ? 'Hide' : 'Show'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
);

export default AdminDashboardEvents;
