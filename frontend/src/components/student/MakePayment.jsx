import React, { useState, useEffect } from "react";
import api from "../utils/api";
import { useCollege } from "../utils/GlobalContext";
import { toast } from "react-toastify";
import { FaCreditCard, FaMobileAlt, FaUniversity, FaMoneyBillWave, FaCheckCircle, FaReceipt } from "react-icons/fa";

const methods = [
  { key: "UPI", icon: <FaMobileAlt className="w-5 h-5" />, color: "text-green-500" },
  { key: "Credit Card", icon: <FaCreditCard className="w-5 h-5" />, color: "text-blue-500" },
  { key: "Net Banking", icon: <FaUniversity className="w-5 h-5" />, color: "text-purple-500" },
  { key: "Cash", icon: <FaMoneyBillWave className="w-5 h-5" />, color: "text-yellow-500" },
];

const MakePayment = () => {
  const { bearerHeader, getPayments } = useCollege();
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("UPI");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState(null);
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    api.get("/college/fee/summary", bearerHeader)
      .then(res => { if (res.data.success) setSummary(res.data); })
      .catch(() => {});
  }, [receipt]);

  const handlePay = async (e) => {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (!amount || isNaN(amt) || amt <= 0) { toast.error("Enter a valid amount"); return; }
    if (summary && amt > parseFloat(summary.dueAmount)) {
      toast.error(`Amount cannot exceed due amount ₹${parseFloat(summary.dueAmount).toLocaleString()}`);
      return;
    }
    if (summary && parseFloat(summary.dueAmount) === 0) {
      toast.info("No dues pending. All fees are paid!");
      return;
    }
    setLoading(true);
    try {
      const res = await api.post("/college/payment/direct",
        { amount: amt, paymentMethod: method, description, status: "Paid" },
        bearerHeader
      );
      toast.success(`Payment of ₹${amt.toLocaleString()} successful!`);
      setReceipt({ amount: amt, method, transactionId: res.data.transactionId, date: new Date().toLocaleDateString("en-IN") });
      setAmount("");
      setDescription("");
      getPayments?.();
    } catch (err) {
      toast.error(err.response?.data?.err || "Payment failed. Please try again.");
    } finally {
      setLoading(false); }
  };

  if (receipt) return (
    <div className="max-w-md mx-auto">
      <div className="bg-white rounded-2xl border border-green-200 shadow-sm p-8 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <FaCheckCircle className="text-green-500 w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-1">Payment Successful!</h2>
        <p className="text-gray-500 text-sm mb-6">Your payment has been processed successfully.</p>
        <div className="bg-gray-50 rounded-xl p-5 text-left space-y-3 mb-6">
          <div className="flex justify-between text-sm"><span className="text-gray-500">Amount Paid</span><span className="font-bold text-green-600 text-lg">₹{parseFloat(receipt.amount).toLocaleString()}</span></div>
          <div className="flex justify-between text-sm"><span className="text-gray-500">Payment Method</span><span className="font-semibold text-gray-800">{receipt.method}</span></div>
          <div className="flex justify-between text-sm"><span className="text-gray-500">Transaction ID</span><span className="font-mono text-xs text-gray-700 bg-gray-200 px-2 py-0.5 rounded">{receipt.transactionId}</span></div>
          <div className="flex justify-between text-sm"><span className="text-gray-500">Date</span><span className="font-semibold text-gray-800">{receipt.date}</span></div>
        </div>
        <button onClick={() => setReceipt(null)} className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 rounded-xl transition">
          Make Another Payment
        </button>
      </div>
    </div>
  );

  return (
    <div className="max-w-lg mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Fee Payment</h2>
        <p className="text-gray-500 text-sm mt-1">Pay your college fees securely.</p>
      </div>

      {/* Fee Summary */}
      {summary && (
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: "Total Fee", value: `₹${parseFloat(summary.totalFee).toLocaleString()}`, color: "bg-gray-50 border-gray-200 text-gray-700" },
            { label: "Paid", value: `₹${parseFloat(summary.totalPaid).toLocaleString()}`, color: "bg-green-50 border-green-200 text-green-700" },
            { label: "Due", value: `₹${parseFloat(summary.dueAmount).toLocaleString()}`, color: parseFloat(summary.dueAmount) > 0 ? "bg-red-50 border-red-200 text-red-700" : "bg-green-50 border-green-200 text-green-700" },
          ].map(s => (
            <div key={s.label} className={`${s.color} border rounded-2xl p-4 text-center`}>
              <p className="text-xs font-medium mb-1">{s.label}</p>
              <p className="text-lg font-bold">{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {summary && parseFloat(summary.dueAmount) === 0 ? (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-8 text-center">
          <FaCheckCircle className="text-green-500 w-10 h-10 mx-auto mb-3" />
          <h3 className="font-bold text-gray-800 text-lg">All Fees Paid!</h3>
          <p className="text-gray-500 text-sm mt-1">You have no pending dues.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
          <form onSubmit={handlePay} className="space-y-5">
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-1 block">Amount (₹) {summary && <span className="text-xs text-gray-400 font-normal">Max: ₹{parseFloat(summary.dueAmount).toLocaleString()}</span>}</label>
              <input type="number" value={amount} onChange={e => setAmount(e.target.value)}
                placeholder="Enter amount" min="1" max={summary?.dueAmount}
                className="w-full border border-gray-200 px-4 py-3 rounded-xl text-lg font-bold focus:outline-none focus:ring-2 focus:ring-blue-400" />
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">Payment Method</label>
              <div className="grid grid-cols-2 gap-3">
                {methods.map(m => (
                  <button key={m.key} type="button" onClick={() => setMethod(m.key)}
                    className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold transition ${method === m.key ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-600 hover:border-blue-300"}`}>
                    <span className={m.color}>{m.icon}</span> {m.key}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 mb-1 block">Description (optional)</label>
              <input type="text" value={description} onChange={e => setDescription(e.target.value)}
                placeholder="e.g. Semester 1 tuition fee"
                className="w-full border border-gray-200 px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
            </div>

            {amount && parseFloat(amount) > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <p className="text-sm text-gray-600">You are paying</p>
                <p className="text-2xl font-bold text-blue-700">₹{parseFloat(amount).toLocaleString()}</p>
                <p className="text-xs text-gray-500 mt-1">via {method}</p>
              </div>
            )}

            <button type="submit" disabled={loading}
              className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-60 text-white font-bold py-3 rounded-xl transition shadow-md flex items-center justify-center gap-2">
              {loading
                ? <><svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg> Processing...</>
                : <><FaReceipt className="w-4 h-4" /> Pay Now</>}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default MakePayment;
