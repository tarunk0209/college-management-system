import React from "react";
import { useCollege } from "../utils/GlobalContext";
import { FaMoneyBillWave, FaReceipt } from "react-icons/fa";
import { Link } from "react-router-dom";

const ViewTransactionStudent = () => {
  const { payments } = useCollege();
  const total = payments?.reduce((s, p) => s + (p.amount || 0), 0) ?? 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">My Transactions</h2>
          <p className="text-gray-500 text-sm mt-1">{payments?.length ?? 0} payments made</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-2 flex items-center gap-2">
            <FaMoneyBillWave className="text-green-600 w-4 h-4" />
            <div>
              <p className="text-xs text-gray-500">Total Paid</p>
              <p className="text-base font-bold text-green-700">₹{total.toLocaleString()}</p>
            </div>
          </div>
          <Link to="/student/make-payment" className="bg-blue-500 hover:bg-blue-600 text-white font-semibold px-4 py-2 rounded-xl text-sm transition flex items-center gap-2">
            <FaMoneyBillWave className="w-4 h-4" /> Pay Now
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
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
            {!payments?.length && <tr><td colSpan={6} className="text-center py-10 text-gray-400">No transactions yet. <Link to="/student/make-payment" className="text-blue-500 underline">Make a payment</Link></td></tr>}
            {payments?.map((item, i) => (
              <tr key={item.id} className="border-b last:border-0 hover:bg-gray-50 transition">
                <td className="px-5 py-3 text-gray-400">{i + 1}</td>
                <td className="px-5 py-3 font-mono text-gray-500">#{item.id}</td>
                <td className="px-5 py-3 font-medium text-gray-800">{item.paymentMethod}</td>
                <td className="px-5 py-3 font-bold text-green-600">₹{item.amount?.toLocaleString()}</td>
                <td className="px-5 py-3 text-gray-500">{item.paymentDate}</td>
                <td className="px-5 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${item.status === "Paid" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>{item.status ?? "Paid"}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ViewTransactionStudent;
