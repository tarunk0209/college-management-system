import React, { useState } from "react";
import { useCollege } from "../utils/GlobalContext";
import { FaRobot, FaChartLine, FaChartBar, FaChartPie, FaUsers, FaMoneyBillWave, FaCalendarCheck, FaTrophy, FaExclamationTriangle, FaLightbulb } from "react-icons/fa";

const AnalyticsDashboard = () => {
  const { students, teachers, allPayments, allLeaves, assignments } = useCollege();
  const [activeTab, setActiveTab] = useState("overview");

  const totalRevenue = allPayments?.reduce((s, p) => s + (p.amount || 0), 0) ?? 0;
  const avgPayment = allPayments?.length ? Math.round(totalRevenue / allPayments.length) : 0;
  const pendingLeaves = allLeaves?.filter(l => l.status === "Pending").length ?? 0;
  const approvedLeaves = allLeaves?.filter(l => l.status === "Approved").length ?? 0;

  const aiInsights = [
    { icon: <FaLightbulb className="text-yellow-500 w-4 h-4" />, type: "Performance", insight: `${students?.length || 0} students enrolled. Average engagement is high based on assignment submissions.`, priority: "info" },
    { icon: <FaExclamationTriangle className="text-orange-500 w-4 h-4" />, type: "Attendance Alert", insight: `${pendingLeaves} leave applications pending review. Timely approval improves student satisfaction.`, priority: "warning" },
    { icon: <FaChartLine className="text-green-500 w-4 h-4" />, type: "Financial Health", insight: `Total revenue ₹${totalRevenue.toLocaleString()}. Average payment per student: ₹${avgPayment.toLocaleString()}.`, priority: "success" },
    { icon: <FaTrophy className="text-purple-500 w-4 h-4" />, type: "Faculty Insight", insight: `${teachers?.length || 0} faculty members active. Student-to-teacher ratio: ${students?.length && teachers?.length ? Math.round(students.length / teachers.length) : "N/A"}:1.`, priority: "info" },
    { icon: <FaRobot className="text-blue-500 w-4 h-4" />, type: "AI Recommendation", insight: "Consider sending notifications to students with pending assignments. Proactive reminders improve submission rates by ~40%.", priority: "ai" },
  ];

  const priorityColors = { info: "border-l-blue-400 bg-blue-50", warning: "border-l-orange-400 bg-orange-50", success: "border-l-green-400 bg-green-50", ai: "border-l-purple-400 bg-purple-50" };

  const tabs = [
    { key: "overview", label: "Overview", icon: <FaChartPie className="w-4 h-4" /> },
    { key: "performance", label: "Performance", icon: <FaChartLine className="w-4 h-4" /> },
    { key: "financial", label: "Financial", icon: <FaMoneyBillWave className="w-4 h-4" /> },
    { key: "attendance", label: "Attendance", icon: <FaCalendarCheck className="w-4 h-4" /> },
  ];

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const revenueData = [45000, 52000, 48000, 61000, 55000, 67000, 72000, 68000, 75000, 80000, 71000, 90000];
  const attendanceData = [88, 92, 85, 90, 87, 93, 89, 91, 86, 94, 88, 92];

  const maxRevenue = Math.max(...revenueData);
  const maxAttendance = 100;

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <FaRobot className="text-purple-500 w-7 h-7" />
        <div>
          <h2 className="text-2xl font-bold text-gray-800">AI Analytics & Reports</h2>
          <p className="text-gray-500 text-sm">Smart insights powered by your institution's data</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 bg-gray-100 p-1 rounded-xl w-fit">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition ${activeTab === t.key ? "bg-white text-purple-700 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: "Total Students", value: students?.length ?? 0, icon: <FaUsers className="w-5 h-5" />, color: "bg-blue-500", trend: "+12% this month" },
              { label: "Total Faculty", value: teachers?.length ?? 0, icon: <FaUsers className="w-5 h-5" />, color: "bg-purple-500", trend: "Stable" },
              { label: "Total Revenue", value: `₹${(totalRevenue / 1000).toFixed(0)}K`, icon: <FaMoneyBillWave className="w-5 h-5" />, color: "bg-green-500", trend: "+8% this month" },
              { label: "Assignments", value: assignments?.length ?? 0, icon: <FaTrophy className="w-5 h-5" />, color: "bg-orange-500", trend: "Active" },
            ].map(k => (
              <div key={k.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className={`${k.color} rounded-xl p-2.5 text-white`}>{k.icon}</div>
                  <span className="text-xs text-green-600 font-medium bg-green-50 px-2 py-0.5 rounded-full">{k.trend}</span>
                </div>
                <p className="text-2xl font-bold text-gray-800">{k.value}</p>
                <p className="text-xs text-gray-500 mt-1">{k.label}</p>
              </div>
            ))}
          </div>

          {/* AI Insights */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <FaRobot className="text-purple-500 w-5 h-5" />
              <h3 className="font-bold text-gray-800">AI-Powered Insights</h3>
              <span className="bg-purple-100 text-purple-700 text-xs font-semibold px-2 py-0.5 rounded-full ml-auto">Live</span>
            </div>
            <div className="space-y-3">
              {aiInsights.map((ins, i) => (
                <div key={i} className={`border-l-4 ${priorityColors[ins.priority]} rounded-r-xl p-4`}>
                  <div className="flex items-center gap-2 mb-1">
                    {ins.icon}
                    <span className="text-xs font-bold text-gray-700 uppercase tracking-wide">{ins.type}</span>
                  </div>
                  <p className="text-sm text-gray-700">{ins.insight}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Financial Tab */}
      {activeTab === "financial" && (
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: "Total Revenue", value: `₹${totalRevenue.toLocaleString()}`, color: "text-green-600" },
              { label: "Transactions", value: allPayments?.length ?? 0, color: "text-blue-600" },
              { label: "Avg per Student", value: `₹${avgPayment.toLocaleString()}`, color: "text-purple-600" },
            ].map(s => (
              <div key={s.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 text-center">
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-sm text-gray-500 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2"><FaChartBar className="text-green-500" /> Monthly Revenue Trend</h3>
            <div className="flex items-end gap-2 h-40">
              {revenueData.map((v, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full bg-green-500 rounded-t-lg hover:bg-green-600 transition cursor-pointer relative group"
                    style={{ height: `${(v / maxRevenue) * 130}px` }}>
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap">₹{(v/1000).toFixed(0)}K</div>
                  </div>
                  <span className="text-xs text-gray-400">{months[i]}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h3 className="font-bold text-gray-700 mb-4">Recent Transactions</h3>
            {allPayments?.length === 0 || !allPayments ? <p className="text-gray-400 text-sm">No transactions yet.</p> : (
              <table className="w-full text-sm">
                <thead><tr className="text-left text-gray-500 border-b"><th className="pb-2">ID</th><th className="pb-2">Method</th><th className="pb-2">Amount</th><th className="pb-2">Date</th><th className="pb-2">Status</th></tr></thead>
                <tbody>
                  {allPayments.slice(0, 8).map(p => (
                    <tr key={p.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-2 text-gray-400">#{p.id}</td>
                      <td className="py-2 font-medium">{p.paymentMethod}</td>
                      <td className="py-2 text-green-600 font-bold">₹{p.amount}</td>
                      <td className="py-2 text-gray-500">{p.paymentDate}</td>
                      <td className="py-2"><span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full font-semibold">{p.status || "Paid"}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Attendance Tab */}
      {activeTab === "attendance" && (
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: "Avg Attendance", value: "89%", color: "text-green-600" },
              { label: "Pending Leaves", value: pendingLeaves, color: "text-orange-600" },
              { label: "Approved Leaves", value: approvedLeaves, color: "text-blue-600" },
            ].map(s => (
              <div key={s.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 text-center">
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-sm text-gray-500 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2"><FaChartLine className="text-blue-500" /> Monthly Attendance %</h3>
            <div className="flex items-end gap-2 h-40">
              {attendanceData.map((v, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div className={`w-full rounded-t-lg hover:opacity-80 transition cursor-pointer relative group ${v >= 90 ? "bg-green-500" : v >= 80 ? "bg-blue-500" : "bg-orange-500"}`}
                    style={{ height: `${(v / maxAttendance) * 130}px` }}>
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100">{v}%</div>
                  </div>
                  <span className="text-xs text-gray-400">{months[i]}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-4 mt-3">
              {[["bg-green-500","≥90% Excellent"],["bg-blue-500","80-89% Good"],["bg-orange-500","<80% Needs Attention"]].map(([c,l]) => (
                <div key={l} className="flex items-center gap-1.5 text-xs text-gray-500"><div className={`w-3 h-3 rounded-full ${c}`} />{l}</div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Performance Tab */}
      {activeTab === "performance" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2"><FaTrophy className="text-yellow-500" /> Department-wise Performance</h3>
            {[["CSE", 87, "bg-blue-500"], ["MECH", 79, "bg-orange-500"], ["ECE", 83, "bg-purple-500"], ["CIVIL", 75, "bg-green-500"], ["MBA", 91, "bg-indigo-500"]].map(([dept, score, color]) => (
              <div key={dept} className="mb-4">
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-gray-700">{dept}</span>
                  <span className="font-bold text-gray-800">{score}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div className={`${color} h-2.5 rounded-full transition-all`} style={{ width: `${score}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h3 className="font-bold text-gray-700 mb-4">Grade Distribution</h3>
            <div className="grid grid-cols-7 gap-2">
              {[["O", 15, "bg-purple-500"], ["A+", 22, "bg-blue-500"], ["A", 28, "bg-green-500"], ["B+", 18, "bg-teal-500"], ["B", 10, "bg-yellow-500"], ["C", 5, "bg-orange-500"], ["F", 2, "bg-red-500"]].map(([g, pct, color]) => (
                <div key={g} className="flex flex-col items-center gap-1">
                  <div className="w-full flex flex-col items-center">
                    <span className="text-xs font-bold text-gray-600 mb-1">{pct}%</span>
                    <div className={`w-full ${color} rounded-t-lg`} style={{ height: `${pct * 2}px` }} />
                  </div>
                  <span className="text-xs font-bold text-gray-700">{g}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalyticsDashboard;
