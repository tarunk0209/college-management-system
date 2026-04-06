import React from "react";
import { FaBook, FaUser, FaMoneyBillWave, FaFileAlt } from "react-icons/fa";
import { FaBookOpenReader, FaUserGraduate, FaChalkboardUser } from "react-icons/fa6";
import { useCollege } from "../utils/GlobalContext";

const StatCard = ({ icon, label, value, color }) => (
  <div className={`bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center gap-5 hover:shadow-md transition`}>
    <div className={`${color} rounded-xl p-4 flex-shrink-0`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-gray-500 font-medium">{label}</p>
      <p className="text-3xl font-bold text-gray-800 mt-1">{value ?? <span className="text-gray-300 text-xl">Loading...</span>}</p>
    </div>
  </div>
);

const OverViewAnalytics = () => {
  const { students, teachers, academics, allBooks, allMaterial, allPayments } = useCollege();

  const totalRevenue = allPayments?.reduce((sum, p) => sum + (p.amount || 0), 0) ?? 0;

  const stats = [
    { icon: <FaUserGraduate className="text-white w-7 h-7" />, label: "Total Students", value: students?.length, color: "bg-blue-500" },
    { icon: <FaChalkboardUser className="text-white w-7 h-7" />, label: "Total Teachers", value: teachers?.length, color: "bg-purple-500" },
    { icon: <FaBookOpenReader className="text-white w-7 h-7" />, label: "Total Courses", value: academics?.length, color: "bg-emerald-500" },
    { icon: <FaBook className="text-white w-7 h-7" />, label: "Library Books", value: allBooks?.length, color: "bg-orange-500" },
    { icon: <FaFileAlt className="text-white w-7 h-7" />, label: "Study Materials", value: allMaterial?.length, color: "bg-teal-500" },
    { icon: <FaMoneyBillWave className="text-white w-7 h-7" />, label: "Total Revenue", value: `₹${totalRevenue.toLocaleString()}`, color: "bg-green-600" },
  ];

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Overview & Analytics</h2>
        <p className="text-gray-500 text-sm mt-1">A quick summary of your institution's data.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      {/* Quick Summary Table */}
      <div className="mt-8 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-700 mb-4">Recent Transactions</h3>
        {allPayments?.length === 0 || !allPayments ? (
          <p className="text-gray-400 text-sm">No transactions found.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b">
                <th className="pb-2">ID</th>
                <th className="pb-2">Method</th>
                <th className="pb-2">Amount</th>
                <th className="pb-2">Date</th>
                <th className="pb-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {allPayments?.slice(0, 5).map((p) => (
                <tr key={p.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="py-2 text-gray-400">#{p.id}</td>
                  <td className="py-2 font-medium">{p.paymentMethod}</td>
                  <td className="py-2 text-green-600 font-bold">₹{p.amount}</td>
                  <td className="py-2 text-gray-500">{p.paymentDate}</td>
                  <td className="py-2">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${p.status === "Paid" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default OverViewAnalytics;
