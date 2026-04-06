import React, { useState } from "react";
import { useCollege } from "../utils/GlobalContext";
import api from "../utils/api";
import { toast } from "react-toastify";
import { FaTrash, FaTrophy, FaSearch } from "react-icons/fa";
import { MdPublish } from "react-icons/md";

const gradeColors = { O: "bg-purple-100 text-purple-700", "A+": "bg-blue-100 text-blue-700", A: "bg-green-100 text-green-700", "B+": "bg-teal-100 text-teal-700", B: "bg-yellow-100 text-yellow-700", C: "bg-orange-100 text-orange-700", F: "bg-red-100 text-red-700" };

const PostResults = () => {
  const { students, bearerHeader } = useCollege();
  const [selectedStudent, setSelectedStudent] = useState("");
  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);
  const [allResults, setAllResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ subjectName: "", subjectCode: "", marksObtained: "", totalMarks: "", semester: "", academicYear: "" });

  const filteredStudents = students?.filter(s => s.name?.toLowerCase().includes(search.toLowerCase()) || s.email?.toLowerCase().includes(search.toLowerCase()));

  const loadResults = async (id) => {
    try {
      const res = await api.get(`/college/result/student/${id}`, bearerHeader);
      setResults(res.data.results || []);
    } catch { setResults([]); }
  };

  const loadAllResults = async () => {
    try {
      const res = await api.get("/college/result/all", bearerHeader);
      setAllResults(res.data.results || []);
    } catch { setAllResults([]); }
  };

  React.useEffect(() => { loadAllResults(); }, []);

  const handleSelect = (id) => { setSelectedStudent(id); loadResults(id); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedStudent) { toast.error("Please select a student"); return; }
    if (!form.subjectName || !form.marksObtained || !form.totalMarks || !form.semester) { toast.error("Fill all required fields"); return; }
    setLoading(true);
    try {
      await api.post(`/college/result/add/${selectedStudent}`, { ...form, marksObtained: parseInt(form.marksObtained), totalMarks: parseInt(form.totalMarks) }, bearerHeader);
      toast.success("Result published!");
      setForm({ subjectName: "", subjectCode: "", marksObtained: "", totalMarks: "", semester: "", academicYear: "" });
      loadResults(selectedStudent);
      loadAllResults();
    } catch { toast.error("Failed to publish result"); }
    finally { setLoading(false); }
  };

  const deleteResult = async (id) => {
    if (!window.confirm("Delete this result?")) return;
    try {
      await api.delete(`/college/result/delete/${id}`, bearerHeader);
      toast.success("Deleted");
      loadResults(selectedStudent);
      loadAllResults();
    } catch { toast.error("Failed to delete"); }
  };

  const pct = (m, t) => t ? Math.round((m / t) * 100) : 0;

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <FaTrophy className="text-yellow-500 w-7 h-7" />
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Semester Results</h2>
          <p className="text-gray-500 text-sm">Publish and manage student results</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Student selector */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h3 className="font-bold text-gray-700 mb-3">Select Student</h3>
          <div className="relative mb-3">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-3 h-3" />
            <input type="text" placeholder="Search student..." value={search} onChange={e => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
          </div>
          <div className="space-y-1 max-h-64 overflow-y-auto">
            {filteredStudents?.map(s => (
              <button key={s.id} onClick={() => handleSelect(s.id)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition flex items-center gap-2 ${selectedStudent == s.id ? "bg-emerald-500 text-white" : "hover:bg-gray-50 text-gray-700"}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${selectedStudent == s.id ? "bg-white/20 text-white" : "bg-emerald-100 text-emerald-700"}`}>
                  {s.name?.[0]}
                </div>
                <div className="min-w-0">
                  <p className="font-medium truncate">{s.name}</p>
                  <p className={`text-xs truncate ${selectedStudent == s.id ? "text-white/70" : "text-gray-400"}`}>{s.department}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Middle: Form */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h3 className="font-bold text-gray-700 mb-4">Publish Result</h3>
          <form onSubmit={handleSubmit} className="space-y-3">
            {[["subjectName", "Subject Name *", "e.g. Mathematics"], ["subjectCode", "Subject Code", "e.g. MATH101"], ["semester", "Semester *", "e.g. Semester 3"], ["academicYear", "Academic Year", "e.g. 2024-25"]].map(([key, label, ph]) => (
              <div key={key}>
                <label className="text-xs font-semibold text-gray-600 mb-1 block">{label}</label>
                <input type="text" value={form[key]} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))} placeholder={ph}
                  className="w-full border border-gray-200 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
              </div>
            ))}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-gray-600 mb-1 block">Marks Obtained *</label>
                <input type="number" value={form.marksObtained} onChange={e => setForm(p => ({ ...p, marksObtained: e.target.value }))} placeholder="e.g. 78"
                  className="w-full border border-gray-200 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600 mb-1 block">Total Marks *</label>
                <input type="number" value={form.totalMarks} onChange={e => setForm(p => ({ ...p, totalMarks: e.target.value }))} placeholder="e.g. 100"
                  className="w-full border border-gray-200 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
              </div>
            </div>
            {form.marksObtained && form.totalMarks && (
              <div className="bg-gray-50 rounded-xl p-3 text-sm">
                <span className="text-gray-500">Percentage: </span>
                <span className="font-bold text-gray-800">{pct(form.marksObtained, form.totalMarks)}%</span>
                <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-bold ${pct(form.marksObtained, form.totalMarks) >= 40 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                  {pct(form.marksObtained, form.totalMarks) >= 40 ? "Pass" : "Fail"}
                </span>
              </div>
            )}
            <button type="submit" disabled={loading}
              className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2 transition">
              {loading ? <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg> : <MdPublish />}
              {loading ? "Publishing..." : "Publish Result"}
            </button>
          </form>
        </div>

        {/* Right: Student results */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h3 className="font-bold text-gray-700 mb-4">{selectedStudent ? `Results (${results.length})` : "All Recent Results"}</h3>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {(selectedStudent ? results : allResults.slice(0, 10)).map(r => (
              <div key={r.id} className="flex items-center justify-between bg-gray-50 rounded-xl px-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-gray-800 truncate">{r.subjectName}</p>
                  <p className="text-xs text-gray-400">{r.semester} • {r.student?.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs font-bold text-gray-700">{r.marksObtained}/{r.totalMarks}</span>
                    <span className="text-xs text-gray-500">({pct(r.marksObtained, r.totalMarks)}%)</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${gradeColors[r.grade] || "bg-gray-100 text-gray-600"}`}>{r.grade}</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${r.status === "Pass" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{r.status}</span>
                  </div>
                </div>
                <button onClick={() => deleteResult(r.id)} className="ml-2 p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 flex-shrink-0">
                  <FaTrash className="w-3 h-3" />
                </button>
              </div>
            ))}
            {(selectedStudent ? results : allResults).length === 0 && (
              <p className="text-center text-gray-400 text-sm py-8">No results found</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostResults;
