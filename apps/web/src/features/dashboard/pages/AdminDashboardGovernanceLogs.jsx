const AdminDashboardGovernanceLogs = ({ formatActivity, majorActivities, timeAgo }) => (
<div className="space-y-6 animate-fade-in">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
              <h3 className="font-bold text-slate-900">Recent Governance Activity</h3>
              {majorActivities.length === 0 && <p className="text-sm text-slate-500">No governance logs in the selected window.</p>}
              {majorActivities.map((activity, idx) => (
                <div key={`${activity._id || idx}`} className="rounded-xl border border-slate-200 p-3">
                  <p className="text-sm font-semibold text-slate-900">{activity.displayMessage || formatActivity(activity.type)}</p>
                  <p className="text-xs text-slate-500 mt-1">{timeAgo(activity.createdAt)}</p>
                </div>
              ))}
            </div>
          </div>
);

export default AdminDashboardGovernanceLogs;
