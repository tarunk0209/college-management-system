import React from "react";
import { useCollege } from "../utils/GlobalContext";
import { FaMoneyBillWave } from "react-icons/fa";

const ViewTransactionAdmin = () => {
  const { allPayments } = useCollege();
  const total = allPayments?.reduce((sum, p) => sum + (p.amount || 0), 0) ?? 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">All Transactions</h2>
          <p className="text-gray-500 text-sm mt-1">{allPayments?.length ?? 0} transactions recorded</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-xl px-5 py-3 flex items-center gap-3">
          <FaMoneyBillWave className="text-green-600 w-5 h-5" />
          <div>
            <p className="text-xs text-gray-500">Total Revenue</p>
            <p className="text-lg font-bold text-green-700">₹{total.toLocaleString()}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr className="text-left text-gray-500 font-semibold">
              <th className="px-5 py-3">#</th>
              <th className="px-5 py-3">Transaction ID</th>
              <th className="px-5 py-3">Method</th>
              <th className="px-5 py-3">Amount</th>
              <th className="px-5 py-3">Date</th>
              <th className="px-5 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {!allPayments?.length && (
              <tr><td colSpan={6} className="text-center py-10 text-gray-400">No transactions found.</td></tr>
            )}
            {allPayments?.map((item, index) => (
              <tr key={item.id} className="border-b last:border-0 hover:bg-gray-50 transition">
                <td className="px-5 py-3 text-gray-400">{index + 1}</td>
                <td className="px-5 py-3 text-gray-500 font-mono">#{item.id}</td>
                <td className="px-5 py-3 font-medium text-gray-800">{item.paymentMethod}</td>
                <td className="px-5 py-3 font-bold text-green-600">₹{item.amount?.toLocaleString()}</td>
                <td className="px-5 py-3 text-gray-500">{item.paymentDate}</td>
                <td className="px-5 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${item.status === "Paid" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                    {item.status ?? "Pending"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ViewTransactionAdmin;
