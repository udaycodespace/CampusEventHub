import { Building2, Plus, Phone, Mail } from "lucide-react";

const AdminDashboardColleges = ({ allColleges, collegeForm, collegeSearch, collegesLoading, creatingCollege, fetchColleges, handleCreateCollege, setCollegeForm, setCollegeSearch }) => (
<div className="space-y-8 animate-fade-in">
            {                      }
            <section className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="px-8 py-6 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-xl text-slate-900 flex items-center gap-3"><Building2 className="w-5 h-5 text-indigo-600" />Colleges</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Manage all registered institutions</p>
                </div>
                <span className="text-[10px] font-black bg-indigo-600 text-white px-3 py-1 rounded-full">{allColleges.length} Total</span>
              </div>
              <div className="p-8 border-b border-slate-50">
                <p className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2"><Plus className="w-4 h-4 text-indigo-600" />Add New College</p>
                <form onSubmit={async (e) => { e.preventDefault(); await handleCreateCollege(e); fetchColleges(); }} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium outline-none focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100" placeholder="College Name" value={collegeForm.name} onChange={(e) => setCollegeForm(p => ({ ...p, name: e.target.value }))} required />
                  <input className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium outline-none focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100" placeholder="Code (e.g. IOT)" value={collegeForm.code} onChange={(e) => setCollegeForm(p => ({ ...p, code: e.target.value }))} required />
                  <input className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium outline-none focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100" placeholder="Official Email" value={collegeForm.email} onChange={(e) => setCollegeForm(p => ({ ...p, email: e.target.value }))} required />
                  <input className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium outline-none focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100" placeholder="Phone" value={collegeForm.phone} onChange={(e) => setCollegeForm(p => ({ ...p, phone: e.target.value }))} />
                  <button type="submit" disabled={creatingCollege} className="rounded-2xl bg-slate-900 px-6 py-3 text-xs font-black uppercase tracking-widest text-white disabled:opacity-60 flex items-center gap-2 justify-center">
                    <Plus className="w-4 h-4" />{creatingCollege ? 'Creating...' : 'Add College'}
                  </button>
                </form>
              </div>
              {            }
              <div className="px-8 py-4 border-b border-slate-50">
                <div className="max-w-sm">
                  <input className="w-full px-4 py-2.5 bg-slate-50 rounded-xl text-sm border-none outline-none" placeholder="Search colleges..." value={collegeSearch} onChange={(e) => setCollegeSearch(e.target.value)} />
                </div>
              </div>
              {collegesLoading ? (
                <div className="flex justify-center items-center py-20"><div className="w-10 h-10 border-4 border-slate-100 border-t-indigo-600 rounded-full animate-spin" /></div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="text-[10px] text-slate-400 uppercase tracking-widest bg-slate-50/20 border-b border-slate-50">
                      <tr>
                        <th className="px-8 py-5 font-bold">Institution</th>
                        <th className="px-8 py-5 font-bold">Code</th>
                        <th className="px-8 py-5 font-bold">Contact</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {allColleges.filter(c => !collegeSearch || c.name.toLowerCase().includes(collegeSearch.toLowerCase()) || c.code.toLowerCase().includes(collegeSearch.toLowerCase())).map(college => (
                        <tr key={college._id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-8 py-5">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center"><Building2 className="w-5 h-5 text-indigo-600" /></div>
                              <span className="font-bold text-slate-900">{college.name}</span>
                            </div>
                          </td>
                          <td className="px-8 py-5"><span className="text-[10px] font-black text-indigo-500 bg-indigo-50 px-2.5 py-1 rounded-lg uppercase">{college.code}</span></td>
                          <td className="px-8 py-5">
                            <div className="flex flex-col gap-1">
                              <span className="text-xs text-slate-500 flex items-center gap-1"><Mail className="w-3 h-3" />{college.email || '-'}</span>
                              <span className="text-xs text-slate-500 flex items-center gap-1"><Phone className="w-3 h-3" />{college.phone || '-'}</span>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {allColleges.length === 0 && !collegesLoading && (
                        <tr><td colSpan="4" className="px-8 py-20 text-center"><p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No colleges yet. Add one above.</p></td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
);

export default AdminDashboardColleges;
