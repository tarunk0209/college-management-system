import React, { useState, useEffect, useRef } from "react";
import { useCollege } from "../utils/GlobalContext";
import api from "../utils/api";
import { FaCalendarAlt, FaCheckCircle, FaTimesCircle, FaChartBar } from "react-icons/fa";

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

const StudentAttendanceCalendar = () => {
  const { bearerHeader } = useCollege();
  const [allAttendance, setAllAttendance] = useState([]); // store ALL records, never filter this
  const [loading, setLoading] = useState(true);
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth()); // 0-indexed
  const [year, setYear] = useState(now.getFullYear());
  const years = Array.from({ length: 5 }, (_, i) => now.getFullYear() - i);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get("/college/student/get/his/attendance", bearerHeader);
        if (res.data.success) {
          const formatted = res.data.attendance.map(e => ({
            date: new Date(e.date).toISOString().split("T")[0],
            present: e.present,
          }));
          setAllAttendance(formatted);
        }
      } catch { setAllAttendance([]); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  // Get status for a specific date string YYYY-MM-DD
  const getStatus = (dateStr) => {
    const rec = allAttendance.find(a => a.date === dateStr);
    if (!rec) return null;
    return rec.present ? "present" : "absent";
  };

  // Build calendar grid
  const firstDay = new Date(year, month, 1).getDay(); // 0=Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = Array(firstDay).fill(null).concat(Array.from({ length: daysInMonth }, (_, i) => i + 1));
  // pad to complete last row
  while (cells.length % 7 !== 0) cells.push(null);

  // Stats for current month
  const monthStr = `${year}-${String(month + 1).padStart(2, "0")}`;
  const monthRecords = allAttendance.filter(a => a.date.startsWith(monthStr));
  const presentDays = monthRecords.filter(a => a.present).length;
  const absentDays = monthRecords.filter(a => !a.present).length;
  const totalMarked = monthRecords.length;
  const pct = totalMarked ? Math.round((presentDays / totalMarked) * 100) : 0;

  // Overall stats
  const totalPresent = allAttendance.filter(a => a.present).length;
  const totalAbsent = allAttendance.filter(a => !a.present).length;
  const overallPct = allAttendance.length ? Math.round((totalPresent / allAttendance.length) * 100) : 0;

  const today = now.toISOString().split("T")[0];

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <FaCalendarAlt className="text-blue-500 w-7 h-7" />
        <div>
          <h2 className="text-2xl font-bold text-gray-800">My Attendance</h2>
          <p className="text-gray-500 text-sm">Track your daily attendance record</p>
        </div>
      </div>

      {/* Overall Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Overall %", value: `${overallPct}%`, color: overallPct >= 75 ? "text-green-700" : "text-red-600", bg: overallPct >= 75 ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200" },
          { label: "Total Present", value: totalPresent, color: "text-green-700", bg: "bg-green-50 border-green-200" },
          { label: "Total Absent", value: totalAbsent, color: "text-red-700", bg: "bg-red-50 border-red-200" },
          { label: "This Month %", value: `${pct}%`, color: pct >= 75 ? "text-blue-700" : "text-orange-600", bg: "bg-blue-50 border-blue-200" },
        ].map(s => (
          <div key={s.label} className={`${s.bg} border rounded-2xl p-4 text-center`}>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 font-medium mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Attendance Warning */}
      {overallPct < 75 && allAttendance.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-5 flex items-center gap-3">
          <FaTimesCircle className="text-red-500 w-5 h-5 flex-shrink-0" />
          <p className="text-sm text-red-700 font-medium">⚠️ Your attendance is below 75%. You need to attend more classes to be eligible for exams.</p>
        </div>
      )}
      {overallPct >= 75 && allAttendance.length > 0 && (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-4 mb-5 flex items-center gap-3">
          <FaCheckCircle className="text-green-500 w-5 h-5 flex-shrink-0" />
          <p className="text-sm text-green-700 font-medium">✅ Great! Your attendance is {overallPct}% — you meet the 75% requirement.</p>
        </div>
      )}

      {/* Calendar */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        {/* Month/Year Selector */}
        <div className="flex items-center justify-between mb-5">
          <button onClick={() => { if (month === 0) { setMonth(11); setYear(y => y - 1); } else setMonth(m => m - 1); }}
            className="p-2 rounded-xl hover:bg-gray-100 transition text-gray-600 font-bold text-lg">‹</button>
          <div className="flex items-center gap-3">
            <select value={month} onChange={e => setMonth(parseInt(e.target.value))}
              className="border border-gray-200 px-3 py-1.5 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-400">
              {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
            </select>
            <select value={year} onChange={e => setYear(parseInt(e.target.value))}
              className="border border-gray-200 px-3 py-1.5 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-400">
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <button onClick={() => { if (month === 11) { setMonth(0); setYear(y => y + 1); } else setMonth(m => m + 1); }}
            className="p-2 rounded-xl hover:bg-gray-100 transition text-gray-600 font-bold text-lg">›</button>
        </div>

        {/* Month Stats Bar */}
        <div className="flex items-center gap-3 mb-5 bg-gray-50 rounded-xl p-3">
          <FaChartBar className="text-blue-400 w-4 h-4" />
          <span className="text-sm text-gray-600">{MONTHS[month]} {year}:</span>
          <span className="text-sm font-bold text-green-600">{presentDays} Present</span>
          <span className="text-sm font-bold text-red-500">{absentDays} Absent</span>
          <div className="flex-1 bg-gray-200 rounded-full h-2 ml-2">
            <div className="bg-green-500 h-2 rounded-full transition-all" style={{ width: `${pct}%` }} />
          </div>
          <span className="text-sm font-bold text-gray-700">{pct}%</span>
        </div>

        {loading ? (
          <div className="flex justify-center py-10"><svg className="animate-spin h-8 w-8 text-blue-500" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg></div>
        ) : (
          <>
            {/* Day Headers */}
            <div className="grid grid-cols-7 mb-2">
              {DAYS.map(d => (
                <div key={d} className="text-center text-xs font-bold text-gray-500 py-2">{d}</div>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1">
              {cells.map((day, idx) => {
                if (!day) return <div key={idx} />;
                const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                const status = getStatus(dateStr);
                const isToday = dateStr === today;
                const isFuture = dateStr > today;
                return (
                  <div key={idx} className={`relative rounded-xl p-1 text-center transition ${
                    isToday ? "ring-2 ring-blue-400" : ""
                  } ${
                    status === "present" ? "bg-green-100" :
                    status === "absent" ? "bg-red-100" :
                    isFuture ? "bg-gray-50" : "bg-gray-100"
                  }`}>
                    <p className={`text-xs font-bold mb-1 ${isToday ? "text-blue-600" : "text-gray-700"}`}>{day}</p>
                    {status === "present" && <FaCheckCircle className="w-4 h-4 text-green-500 mx-auto" />}
                    {status === "absent" && <FaTimesCircle className="w-4 h-4 text-red-500 mx-auto" />}
                    {!status && !isFuture && <div className="w-4 h-4 mx-auto rounded-full bg-gray-300" />}
                    {isFuture && <div className="w-4 h-4 mx-auto" />}
                  </div>
                );
              })}
            </div>

            {/* Legend */}
            <div className="flex gap-4 mt-4 justify-center">
              {[["bg-green-100","text-green-600","Present"],["bg-red-100","text-red-500","Absent"],["bg-gray-100","text-gray-400","Not Marked"]].map(([bg,tc,l]) => (
                <div key={l} className="flex items-center gap-1.5 text-xs text-gray-500">
                  <div className={`w-4 h-4 rounded ${bg}`} />
                  <span>{l}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default StudentAttendanceCalendar;
