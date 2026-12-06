const AdminDashboardAlerts = ({ navigate, platformAlerts, platformSignals, signalsLoading, stats, totalApprovalQueue }) => (
<div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Pending Actions</p>
                <p className="text-3xl font-black text-slate-900 mt-2">{totalApprovalQueue}</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Deadline Alerts</p>
                <p className="text-3xl font-black text-slate-900 mt-2">{stats?.deadlineAlerts?.length || 0}</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Capacity Alerts</p>
                <p className="text-3xl font-black text-slate-900 mt-2">{stats?.capacityAlerts?.length || 0}</p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
              <h3 className="font-bold text-slate-900">Live Alerts</h3>
              {platformAlerts.length === 0 && <p className="text-sm text-slate-500">No live alerts currently.</p>}
              {platformAlerts.map((alert, index) => (
                <div key={`${alert.kind}-${index}`} className="rounded-xl border border-slate-200 p-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{alert.title}</p>
                    <p className="text-xs text-slate-500 mt-1">{alert.detail}</p>
                  </div>
                  <button onClick={() => navigate(alert.target)} className="text-xs font-semibold text-indigo-600 hover:text-indigo-800">Open</button>
                </div>
              ))}
            </div>

            {                              }
            {signalsLoading ? (
              <div className="flex items-center justify-center py-10">
                <div className="w-8 h-8 border-4 border-slate-100 border-t-indigo-600 rounded-full animate-spin" />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {                       }
                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                    <h4 className="font-bold text-sm text-slate-900">Low Rating Alerts</h4>
                    <span className="ml-auto text-[10px] font-black text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">{platformSignals.lowRatingAlerts.length}</span>
                  </div>
                  <div className="p-4 space-y-2">
                    {platformSignals.lowRatingAlerts.length === 0 ? (
                      <p className="text-xs text-slate-400">No low-rated events detected.</p>
                    ) : platformSignals.lowRatingAlerts.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs py-1 border-b border-slate-50 last:border-0">
                        <div>
                          <p className="font-semibold text-slate-800">{item.eventTitle}</p>
                          <p className="text-slate-400">{item.collegeName} · {item.reviewCount} reviews</p>
                        </div>
                        <span className="font-black text-rose-600">{item.avgRating}/5</span>
                      </div>
                    ))}
                  </div>
                </div>

                {                         }
                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                    <h4 className="font-bold text-sm text-slate-900">High No-Show Events</h4>
                    <span className="ml-auto text-[10px] font-black text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">{platformSignals.highNoShowEvents.length}</span>
                  </div>
                  <div className="p-4 space-y-2">
                    {platformSignals.highNoShowEvents.length === 0 ? (
                      <p className="text-xs text-slate-400">No high no-show events detected.</p>
                    ) : platformSignals.highNoShowEvents.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs py-1 border-b border-slate-50 last:border-0">
                        <div>
                          <p className="font-semibold text-slate-800">{item.eventTitle}</p>
                          <p className="text-slate-400">{item.collegeName} · {item.total} checked</p>
                        </div>
                        <span className="font-black text-amber-600">{item.noShowRate}% no-show</span>
                      </div>
                    ))}
                  </div>
                </div>

                {                          }
                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0" />
                    <h4 className="font-bold text-sm text-slate-900">Frequent Event Edits</h4>
                    <span className="ml-auto text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">{platformSignals.frequentEditEvents.length}</span>
                  </div>
                  <div className="p-4 space-y-2">
                    {platformSignals.frequentEditEvents.length === 0 ? (
                      <p className="text-xs text-slate-400">No frequently edited events detected.</p>
                    ) : platformSignals.frequentEditEvents.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs py-1 border-b border-slate-50 last:border-0">
                        <div>
                          <p className="font-semibold text-slate-800">{item.eventTitle}</p>
                          <p className="text-slate-400">{item.collegeName}</p>
                        </div>
                        <span className="font-black text-indigo-600">{item.editCount} edits</span>
                      </div>
                    ))}
                  </div>
                </div>

                {                        }
                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-violet-500 shrink-0" />
                    <h4 className="font-bold text-sm text-slate-900">Capacity Anomalies</h4>
                    <span className="ml-auto text-[10px] font-black text-violet-600 bg-violet-50 px-2 py-0.5 rounded-full">{platformSignals.capacityAnomalies.length}</span>
                  </div>
                  <div className="p-4 space-y-2">
                    {platformSignals.capacityAnomalies.length === 0 ? (
                      <p className="text-xs text-slate-400">No capacity anomalies detected.</p>
                    ) : platformSignals.capacityAnomalies.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs py-1 border-b border-slate-50 last:border-0">
                        <div>
                          <p className="font-semibold text-slate-800">{item.eventTitle}</p>
                          <p className="text-slate-400">{item.collegeName} · cap: {item.maxParticipants}</p>
                        </div>
                        <span className={`font-black px-1.5 py-0.5 rounded ${item.anomalyType === 'very_low_cap' ? 'text-violet-600 bg-violet-50' : 'text-slate-600 bg-slate-100'}`}>
                          {item.anomalyType === 'very_low_cap' ? 'Very small' : 'Very large'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
);

export default AdminDashboardAlerts;
