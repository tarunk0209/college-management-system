import React, { useState, useEffect } from "react";
import { FaBriefcase, FaPlus, FaTrash, FaBuilding, FaRupeeSign, FaCalendarAlt, FaCheckCircle } from "react-icons/fa";
import { toast } from "react-toastify";

const DEFAULT_JOBS = [
  { id: 1, company: "TCS", role: "Software Engineer", package: "3.5 LPA", location: "Hyderabad", deadline: "2025-03-30", eligibility: "60% aggregate", type: "On-Campus", status: "Open", appliedBy: [] },
  { id: 2, company: "Infosys", role: "Systems Engineer", package: "4.0 LPA", location: "Bangalore", deadline: "2025-04-15", eligibility: "65% aggregate", type: "On-Campus", status: "Open", appliedBy: [] },
  { id: 3, company: "Wipro", role: "Project Engineer", package: "3.8 LPA", location: "Chennai", deadline: "2025-02-28", eligibility: "60% aggregate", type: "Off-Campus", status: "Closed", appliedBy: [] },
];

const typeColors = { "On-Campus": "bg-blue-100 text-blue-700", "Off-Campus": "bg-purple-100 text-purple-700", Internship: "bg-teal-100 text-teal-700" };
const statusColors = { Open: "bg-green-100 text-green-700", Closed: "bg-red-100 text-red-700" };

const STORAGE_KEY = "cms_placement_jobs";

const PlacementManagement = ({ isAdmin }) => {
  const [jobs, setJobs] = useState(() => {
    try { const s = localStorage.getItem(STORAGE_KEY); return s ? JSON.parse(s) : DEFAULT_JOBS; } catch { return DEFAULT_JOBS; }
  });
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState("All");
  const [form, setForm] = useState({ company: "", role: "", package: "", location: "", deadline: "", eligibility: "", type: "On-Campus", status: "Open" });

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs)); }, [jobs]);

  const filtered = filter === "All" ? jobs : jobs.filter((j) => j.status === filter || j.type === filter);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.company || !form.role) { toast.error("Fill required fields"); return; }
    setJobs((p) => [...p, { ...form, id: Date.now(), appliedBy: [] }]);
    setForm({ company: "", role: "", package: "", location: "", deadline: "", eligibility: "", type: "On-Campus", status: "Open" });
    setShowForm(false);
    toast.success("Job posted successfully");
  };

  const applyJob = (id) => {
    setJobs((p) => p.map((j) => j.id === id ? { ...j, appliedBy: [...(j.appliedBy || []), "me"] } : j));
    toast.success("Application submitted successfully!");
  };

  const deleteJob = (id) => {
    if (window.confirm("Delete this job posting?")) {
      setJobs((p) => p.filter((j) => j.id !== id));
      toast.success("Job deleted");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <FaBriefcase className="text-indigo-500 w-7 h-7" />
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Placement Management</h2>
            <p className="text-gray-500 text-sm">{jobs.filter((j) => j.status === "Open").length} active opportunities</p>
          </div>
        </div>
        {isAdmin && <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-indigo-500 hover:bg-indigo-600 text-white font-semibold px-4 py-2 rounded-xl transition text-sm"><FaPlus /> Post Job</button>}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Jobs", value: jobs.length, color: "bg-indigo-50 border-indigo-200 text-indigo-700" },
          { label: "Open", value: jobs.filter((j) => j.status === "Open").length, color: "bg-green-50 border-green-200 text-green-700" },
          { label: "On-Campus", value: jobs.filter((j) => j.type === "On-Campus").length, color: "bg-blue-50 border-blue-200 text-blue-700" },
          { label: "Applications", value: jobs.reduce((s, j) => s + (j.appliedBy?.length || 0), 0), color: "bg-purple-50 border-purple-200 text-purple-700" },
        ].map((s) => (
          <div key={s.label} className={`${s.color} border rounded-2xl p-4 text-center`}>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-xs font-medium mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-2 flex-wrap mb-5">
        {["All", "Open", "Closed", "On-Campus", "Off-Campus", "Internship"].map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`px-4 py-1.5 rounded-full text-sm font-semibold transition ${filter === f ? "bg-indigo-500 text-white" : "bg-white border border-gray-200 text-gray-600 hover:border-indigo-300"}`}>{f}</button>
        ))}
      </div>

      {showForm && isAdmin && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
          <h3 className="font-bold text-gray-700 mb-4">Post New Job</h3>
          <form onSubmit={handleAdd} className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {[["company", "Company *"], ["role", "Role *"], ["package", "Package"], ["location", "Location"], ["deadline", "Deadline"], ["eligibility", "Eligibility"]].map(([k, l]) => (
              <div key={k}>
                <label className="text-xs font-semibold text-gray-600 mb-1 block">{l}</label>
                <input type={k === "deadline" ? "date" : "text"} value={form[k]} onChange={(e) => setForm((p) => ({ ...p, [k]: e.target.value }))} placeholder={l}
                  className="w-full border border-gray-200 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
              </div>
            ))}
            {[["type", "Type", ["On-Campus", "Off-Campus", "Internship"]], ["status", "Status", ["Open", "Closed"]]].map(([k, l, opts]) => (
              <div key={k}>
                <label className="text-xs font-semibold text-gray-600 mb-1 block">{l}</label>
                <select value={form[k]} onChange={(e) => setForm((p) => ({ ...p, [k]: e.target.value }))} className="w-full border border-gray-200 px-3 py-2 rounded-xl text-sm focus:outline-none">
                  {opts.map((o) => <option key={o}>{o}</option>)}
                </select>
              </div>
            ))}
            <div className="col-span-2 sm:col-span-3 flex gap-3">
              <button type="submit" className="bg-indigo-500 hover:bg-indigo-600 text-white font-semibold px-6 py-2 rounded-xl text-sm">Post Job</button>
              <button type="button" onClick={() => setShowForm(false)} className="bg-gray-100 text-gray-700 font-semibold px-6 py-2 rounded-xl text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((job) => (
          <div key={job.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center font-bold text-indigo-700 text-sm">{job.company[0]}</div>
                <div>
                  <h3 className="font-bold text-gray-800">{job.company}</h3>
                  <p className="text-sm text-gray-500">{job.role}</p>
                </div>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${statusColors[job.status]}`}>{job.status}</span>
            </div>
            <div className="space-y-1.5 mb-4">
              <div className="flex items-center gap-2 text-sm text-gray-600"><FaRupeeSign className="text-green-500 w-3 h-3" />{job.package}</div>
              <div className="flex items-center gap-2 text-sm text-gray-600"><FaBuilding className="text-gray-400 w-3 h-3" />{job.location}</div>
              <div className="flex items-center gap-2 text-sm text-gray-600"><FaCalendarAlt className="text-red-400 w-3 h-3" />Deadline: {job.deadline}</div>
            </div>
            <div className="flex items-center gap-2 mb-4">
              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${typeColors[job.type]}`}>{job.type}</span>
              <span className="text-xs text-gray-500">{job.eligibility}</span>
            </div>
            {isAdmin ? (
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">{job.appliedBy?.length || 0} applications</span>
                <button onClick={() => deleteJob(job.id)} className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700"><FaTrash className="w-3 h-3" /> Remove</button>
              </div>
            ) : job.appliedBy?.includes("me") ? (
              <div className="flex items-center gap-2 text-green-600 text-sm font-semibold"><FaCheckCircle /> Applied</div>
            ) : job.status === "Open" ? (
              <button onClick={() => applyJob(job.id)} className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-semibold py-2 rounded-xl text-sm transition">Apply Now</button>
            ) : (
              <p className="text-xs text-gray-400 text-center">Applications closed</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default PlacementManagement;
