import React, { useState } from "react";
import { useCollege } from "../utils/GlobalContext";
import { FaMoneyBillWave, FaSearch, FaFilter } from "react-icons/fa";

const ViewTransactionAdmin = () => {
  const { allPayments, students } = useCollege();
  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const branches = ["All", ...new Set(students?.map((s) => s.department).filter(Boolean))];

  const getStudent = (studentId) => students?.find((s) => s.id === studentId);

  const filtered = allPayments?.filter((p) => {
    const student = getStudent(p.studentId);
    const matchSearch =
      student?.name?.toLowerCase().includes(search.toLowerCase()) ||
      String(p.id).includes(search);
    const matchBranch = branchFilter === "All" || student?.department === branchFilter;
    const matchStatus = statusFilter === "All" || p.status === statusFilter;
    return matchSearch && matchBranch && matchStatus;
  });

  const total = filtered?.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0) ?? 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">All Transactions</h2>
          <p className="text-gray-500 text-sm mt-1">{filtered?.length ?? 0} transactions</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-xl px-5 py-3 flex items-center gap-3">
          <FaMoneyBillWave className="text-green-600 w-5 h-5" />
          <div>
            <p className="text-xs text-gray-500">Filtered Revenue</p>
            <p className="text-lg font-bold text-green-700">₹{total.toLocaleString()}</p>
          </div>
        </div>
      </div>

      <div className="flex gap-3 mb-5 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-3 h-3" />
          <input type="text" placeholder="Search by student name or ID..." value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
        </div>
        <div className="relative">
          <FaFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-3 h-3" />
          <select value={branchFilter} onChange={(e) => setBranchFilter(e.target.value)}
            className="pl-8 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none bg-white">
            {branches.map((b) => <option key={b}>{b}</option>)}
          </select>
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none bg-white">
          {["All", "Paid", "Pending", "Failed"].map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr className="text-left text-gray-500 font-semibold">
              <th className="px-5 py-3">#</th>
              <th className="px-5 py-3">Student</th>
              <th className="px-5 py-3">Branch</th>
              <th className="px-5 py-3">Method</th>
              <th className="px-5 py-3">Amount</th>
              <th className="px-5 py-3">Date</th>
              <th className="px-5 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {!filtered?.length && (
              <tr><td colSpan={7} className="text-center py-10 text-gray-400">No transactions found.</td></tr>
            )}
            {filtered?.map((item, index) => {
              const student = getStudent(item.studentId);
              return (
                <tr key={item.id} className="border-b last:border-0 hover:bg-gray-50 transition">
                  <td className="px-5 py-3 text-gray-400">{index + 1}</td>
                  <td className="px-5 py-3">
                    <p className="font-medium text-gray-800">{student?.name || `Student #${item.studentId}`}</p>
                    <p className="text-xs text-gray-400 font-mono">#{item.id}</p>
                  </td>
                  <td className="px-5 py-3"><span className="bg-blue-100 text-blue-700 text-xs font-semibold px-2 py-0.5 rounded-full">{student?.department || "—"}</span></td>
                  <td className="px-5 py-3 font-medium text-gray-800">{item.paymentMethod}</td>
                  <td className="px-5 py-3 font-bold text-green-600">₹{parseFloat(item.amount)?.toLocaleString()}</td>
                  <td className="px-5 py-3 text-gray-500">{item.paymentDate}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${item.status === "Paid" ? "bg-green-100 text-green-700" : item.status === "Failed" ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"}`}>
                      {item.status ?? "Pending"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ViewTransactionAdmin;
