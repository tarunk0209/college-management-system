import React, { useState, useEffect } from "react";
import { useCollege } from "../utils/GlobalContext";
import api, { backend_url } from "../utils/api";
import { toast } from "react-toastify";
import { FaCheckCircle, FaTimesCircle, FaCalendarAlt, FaUsers } from "react-icons/fa";
import { FaListCheck } from "react-icons/fa6";

const AttendanceTeacher = () => {
  const { students, bearerHeader } = useCollege();
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [attendance, setAttendance] = useState({});
  const [submitting, setSubmitting] = useState({});
  const [submitted, setSubmitted] = useState({});

  // Initialize all students as present by default
  useEffect(() => {
    if (students?.length) {
      const init = {};
      students.forEach(s => { init[s.id] = true; });
      setAttendance(init);
    }
  }, [students]);

  const toggle = (id) => setAttendance(p => ({ ...p, [id]: !p[id] }));

  const markOne = async (studentId) => {
    setSubmitting(p => ({ ...p, [studentId]: true }));
    try {
      await api.post(`/college/mark/${studentId}?present=${attendance[studentId]}`, {}, bearerHeader);
      setSubmitted(p => ({ ...p, [studentId]: true }));
      toast.success(`Attendance marked for student`);
    } catch {
      toast.error("Failed to mark attendance");
    } finally {
      setSubmitting(p => ({ ...p, [studentId]: false }));
    }
  };

  const markAll = async () => {
    if (!students?.length) return;
    setSubmitting({ all: true });
    let success = 0, fail = 0;
    for (const student of students) {
      try {
        await api.post(`/college/mark/${student.id}?present=${attendance[student.id] ?? true}`, {}, bearerHeader);
        setSubmitted(p => ({ ...p, [student.id]: true }));
        success++;
      } catch { fail++; }
    }
    setSubmitting({});
    if (fail === 0) toast.success(`Attendance submitted for all ${success} students!`);
    else toast.warning(`${success} marked, ${fail} failed`);
  };

  const markAllPresent = () => {
    const all = {};
    students?.forEach(s => { all[s.id] = true; });
    setAttendance(all);
  };

  const markAllAbsent = () => {
    const all = {};
    students?.forEach(s => { all[s.id] = false; });
    setAttendance(all);
  };

  const presentCount = Object.values(attendance).filter(Boolean).length;
  const absentCount = (students?.length || 0) - presentCount;

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <FaListCheck className="text-purple-500 w-7 h-7" />
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Post Attendance</h2>
          <p className="text-gray-500 text-sm">{students?.length || 0} students</p>
        </div>
      </div>

      {/* Date + Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
        <div className="sm:col-span-1 bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
          <label className="text-xs font-semibold text-gray-500 mb-1 block flex items-center gap-1"><FaCalendarAlt className="w-3 h-3" /> Date</label>
          <input type="date" value={date} onChange={e => setDate(e.target.value)}
            className="w-full border border-gray-200 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-400" />
        </div>
        {[
          { label: "Total", value: students?.length || 0, color: "text-gray-800", bg: "bg-gray-50" },
          { label: "Present", value: presentCount, color: "text-green-700", bg: "bg-green-50" },
          { label: "Absent", value: absentCount, color: "text-red-700", bg: "bg-red-50" },
        ].map(s => (
          <div key={s.label} className={`${s.bg} rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center gap-3`}>
            <div>
              <p className="text-xs text-gray-500 font-medium">{s.label}</p>
              <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Bulk Actions */}
      <div className="flex flex-wrap gap-3 mb-5">
        <button onClick={markAllPresent} className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white font-semibold px-4 py-2 rounded-xl text-sm transition">
          <FaCheckCircle /> Mark All Present
        </button>
        <button onClick={markAllAbsent} className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white font-semibold px-4 py-2 rounded-xl text-sm transition">
          <FaTimesCircle /> Mark All Absent
        </button>
        <button onClick={markAll} disabled={submitting.all}
          className="flex items-center gap-2 bg-purple-500 hover:bg-purple-600 disabled:opacity-60 text-white font-semibold px-4 py-2 rounded-xl text-sm transition ml-auto">
          {submitting.all
            ? <><svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg> Submitting...</>
            : <><FaListCheck /> Submit All Attendance</>}
        </button>
      </div>

      {/* Student List */}
      {!students?.length ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center text-gray-400">
          <FaUsers className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p className="font-medium">No students found</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr className="text-left text-gray-500 font-semibold">
                <th className="px-5 py-3">#</th>
                <th className="px-5 py-3">Student</th>
                <th className="px-5 py-3">Department</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Toggle</th>
                <th className="px-5 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student, i) => {
                const isPresent = attendance[student.id] ?? true;
                const isDone = submitted[student.id];
                return (
                  <tr key={student.id} className={`border-b last:border-0 transition ${isDone ? "bg-green-50" : "hover:bg-gray-50"}`}>
                    <td className="px-5 py-3 text-gray-400">{i + 1}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <img src={`${backend_url}/images/${student.image}`}
                          onError={e => { e.target.src = "https://cdn-icons-png.flaticon.com/512/149/149071.png"; }}
                          className="w-9 h-9 rounded-full object-cover border border-gray-200" alt="" />
                        <div>
                          <p className="font-medium text-gray-800">{student.name}</p>
                          <p className="text-xs text-gray-400">{student.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-gray-500">{student.department}</td>
                    <td className="px-5 py-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${isPresent ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                        {isPresent ? "Present" : "Absent"}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <button onClick={() => toggle(student.id)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isPresent ? "bg-green-500" : "bg-red-400"}`}>
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${isPresent ? "translate-x-6" : "translate-x-1"}`} />
                      </button>
                    </td>
                    <td className="px-5 py-3">
                      {isDone ? (
                        <span className="flex items-center gap-1 text-green-600 text-xs font-semibold"><FaCheckCircle /> Done</span>
                      ) : (
                        <button onClick={() => markOne(student.id)} disabled={submitting[student.id]}
                          className="bg-purple-500 hover:bg-purple-600 disabled:opacity-60 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition">
                          {submitting[student.id] ? "..." : "Mark"}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AttendanceTeacher;
