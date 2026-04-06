import React, { useEffect, useState } from "react";
import api from "../utils/api";
import { useCollege } from "../utils/GlobalContext";
import { FaTrophy, FaMedal, FaChartBar } from "react-icons/fa";

const gradePoints = { O: 10, "A+": 9, A: 8, "B+": 7, B: 6, C: 5, F: 0 };
const gradeColors = { O: "bg-purple-100 text-purple-700", "A+": "bg-blue-100 text-blue-700", A: "bg-green-100 text-green-700", "B+": "bg-teal-100 text-teal-700", B: "bg-yellow-100 text-yellow-700", C: "bg-orange-100 text-orange-700", F: "bg-red-100 text-red-700" };

const ViewResults = () => {
  const { bearerHeader } = useCollege();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSem, setActiveSem] = useState("All");

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get("/college/result/my", bearerHeader);
        setResults(res.data.results || []);
      } catch { setResults([]); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  const semesters = ["All", ...new Set(results.map(r => r.semester).filter(Boolean))];
  const filtered = activeSem === "All" ? results : results.filter(r => r.semester === activeSem);

  const cgpa = results.length ? (results.reduce((s, r) => s + (gradePoints[r.grade] || 0), 0) / results.length).toFixed(2) : "N/A";
  const passCount = results.filter(r => r.status === "Pass").length;
  const failCount = results.filter(r => r.status === "Fail").length;
  const avgPct = results.length ? Math.round(results.reduce((s, r) => s + (r.marksObtained / r.totalMarks) * 100, 0) / results.length) : 0;

  if (loading) return <div className="flex items-center justify-center py-20"><svg className="animate-spin h-8 w-8 text-blue-500" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg></div>;

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <FaTrophy className="text-yellow-500 w-7 h-7" />
        <div>
          <h2 className="text-2xl font-bold text-gray-800">My Results</h2>
          <p className="text-gray-500 text-sm">Your semester-wise academic performance</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: "CGPA", value: cgpa, icon: <FaMedal className="text-yellow-500 w-5 h-5" />, color: "bg-yellow-50 border-yellow-200" },
          { label: "Avg %", value: `${avgPct}%`, icon: <FaChartBar className="text-blue-500 w-5 h-5" />, color: "bg-blue-50 border-blue-200" },
          { label: "Passed", value: passCount, icon: <span className="text-green-500 font-bold text-lg">✓</span>, color: "bg-green-50 border-green-200" },
          { label: "Failed", value: failCount, icon: <span className="text-red-500 font-bold text-lg">✗</span>, color: "bg-red-50 border-red-200" },
        ].map(c => (
          <div key={c.label} className={`${c.color} border rounded-2xl p-4 flex items-center gap-3`}>
            {c.icon}
            <div>
              <p className="text-xs text-gray-500 font-medium">{c.label}</p>
              <p className="text-2xl font-bold text-gray-800">{c.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Semester Tabs */}
      <div className="flex gap-2 flex-wrap mb-5">
        {semesters.map(s => (
          <button key={s} onClick={() => setActiveSem(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition ${activeSem === s ? "bg-blue-500 text-white shadow-md" : "bg-white border border-gray-200 text-gray-600 hover:border-blue-300"}`}>
            {s}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center text-gray-400">
          <FaTrophy className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p className="font-medium">No results published yet</p>
          <p className="text-sm">Your results will appear here once published by admin.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr className="text-left text-gray-500 font-semibold">
                <th className="px-5 py-3">#</th>
                <th className="px-5 py-3">Subject</th>
                <th className="px-5 py-3">Code</th>
                <th className="px-5 py-3">Semester</th>
                <th className="px-5 py-3">Marks</th>
                <th className="px-5 py-3">%</th>
                <th className="px-5 py-3">Grade</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Published</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r, i) => (
                <tr key={r.id} className="border-b last:border-0 hover:bg-gray-50 transition">
                  <td className="px-5 py-3 text-gray-400">{i + 1}</td>
                  <td className="px-5 py-3 font-medium text-gray-800">{r.subjectName}</td>
                  <td className="px-5 py-3 text-gray-500">{r.subjectCode || "—"}</td>
                  <td className="px-5 py-3 text-gray-500">{r.semester}</td>
                  <td className="px-5 py-3 font-bold text-gray-700">{r.marksObtained}/{r.totalMarks}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-gray-200 rounded-full h-1.5">
                        <div className={`h-1.5 rounded-full ${r.marksObtained / r.totalMarks >= 0.4 ? "bg-green-500" : "bg-red-500"}`} style={{ width: `${(r.marksObtained / r.totalMarks) * 100}%` }} />
                      </div>
                      <span className="text-xs text-gray-600">{Math.round((r.marksObtained / r.totalMarks) * 100)}%</span>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${gradeColors[r.grade] || "bg-gray-100 text-gray-600"}`}>{r.grade}</span>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${r.status === "Pass" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{r.status}</span>
                  </td>
                  <td className="px-5 py-3 text-gray-400 text-xs">{r.publishedDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ViewResults;
