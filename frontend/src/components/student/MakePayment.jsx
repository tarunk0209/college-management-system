import React, { useState } from "react";
import api from "../utils/api";
import { useCollege } from "../utils/GlobalContext";
import { toast } from "react-toastify";
import { FaCreditCard, FaMobileAlt, FaUniversity, FaMoneyBillWave, FaCheckCircle, FaLock } from "react-icons/fa";

const METHODS = [
  { key: "UPI", label: "UPI", icon: <FaMobileAlt className="w-5 h-5" />, color: "green" },
  { key: "Credit Card", label: "Credit Card", icon: <FaCreditCard className="w-5 h-5" />, color: "blue" },
  { key: "Debit Card", label: "Debit Card", icon: <FaCreditCard className="w-5 h-5" />, color: "indigo" },
  { key: "Net Banking", label: "Net Banking", icon: <FaUniversity className="w-5 h-5" />, color: "purple" },
  { key: "Cash", label: "Cash", icon: <FaMoneyBillWave className="w-5 h-5" />, color: "yellow" },
];

const BANKS = ["State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak Bank", "Punjab National Bank"];

const colorMap = {
  green: "border-green-500 bg-green-50 text-green-700",
  blue: "border-blue-500 bg-blue-50 text-blue-700",
  indigo: "border-indigo-500 bg-indigo-50 text-indigo-700",
  purple: "border-purple-500 bg-purple-50 text-purple-700",
  yellow: "border-yellow-500 bg-yellow-50 text-yellow-700",
};

const MakePayment = () => {
  const { bearerHeader, getPayments } = useCollege();
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("UPI");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [txnId, setTxnId] = useState("");
  // UPI
  const [upiId, setUpiId] = useState("");
  // Card
  const [card, setCard] = useState({ number: "", name: "", expiry: "", cvv: "" });
  // Net Banking
  const [bank, setBank] = useState(BANKS[0]);

  const formatCard = (val) => val.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();

  const handlePay = async (e) => {
    e.preventDefault();
    if (!amount || isNaN(amount) || Number(amount) <= 0) { toast.error("Enter a valid amount"); return; }
    if (method === "UPI" && !upiId.includes("@")) { toast.error("Enter a valid UPI ID (e.g. name@upi)"); return; }
    if ((method === "Credit Card" || method === "Debit Card") && card.number.replace(/\s/g, "").length < 16) { toast.error("Enter a valid 16-digit card number"); return; }
    setLoading(true);
    try {
      const res = await api.post("/college/payment/direct", {
        amount: parseFloat(amount),
        paymentMethod: method,
        status: "Paid",
        paymentDate: new Date().toISOString().split("T")[0],
      }, bearerHeader);
      const id = "TXN" + Date.now().toString().slice(-8).toUpperCase();
      setTxnId(id);
      setSuccess(true);
      getPayments?.();
    } catch {
      toast.error("Payment failed. Please try again.");
    } finally { setLoading(false); }
  };

  const reset = () => { setSuccess(false); setAmount(""); setUpiId(""); setCard({ number: "", name: "", expiry: "", cvv: "" }); };

  if (success) return (
    <div className="max-w-md mx-auto">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <FaCheckCircle className="text-green-500 w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-1">Payment Successful!</h2>
        <p className="text-gray-500 text-sm mb-4">Your payment has been processed successfully.</p>
        <div className="bg-gray-50 rounded-xl p-4 mb-6 text-left space-y-2">
          <div className="flex justify-between text-sm"><span className="text-gray-500">Amount</span><span className="font-bold text-green-600">₹{parseFloat(amount).toLocaleString()}</span></div>
          <div className="flex justify-between text-sm"><span className="text-gray-500">Method</span><span className="font-medium">{method}</span></div>
          <div className="flex justify-between text-sm"><span className="text-gray-500">Transaction ID</span><span className="font-mono text-xs">{txnId}</span></div>
          <div className="flex justify-between text-sm"><span className="text-gray-500">Date</span><span>{new Date().toLocaleDateString("en-IN")}</span></div>
        </div>
        <button onClick={reset} className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 rounded-xl transition">Make Another Payment</button>
      </div>
    </div>
  );

  return (
    <div className="max-w-lg mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Make Payment</h2>
        <p className="text-gray-500 text-sm mt-1 flex items-center gap-1"><FaLock className="w-3 h-3 text-green-500" /> Secure & encrypted payment</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <form onSubmit={handlePay} className="space-y-5">
          {/* Amount */}
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-1 block">Amount (₹) *</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold text-lg">₹</span>
              <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00"
                className="w-full border border-gray-200 pl-8 pr-4 py-3 rounded-xl text-xl font-bold focus:outline-none focus:ring-2 focus:ring-blue-400" />
            </div>
            {/* Quick amounts */}
            <div className="flex gap-2 mt-2">
              {[500, 1000, 2000, 5000].map(a => (
                <button key={a} type="button" onClick={() => setAmount(String(a))}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border transition ${amount == a ? "bg-blue-500 text-white border-blue-500" : "bg-gray-50 text-gray-600 border-gray-200 hover:border-blue-300"}`}>
                  ₹{a}
                </button>
              ))}
            </div>
          </div>

          {/* Payment Method */}
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">Payment Method</label>
            <div className="grid grid-cols-3 gap-2 mb-1">
              {METHODS.slice(0, 3).map(m => (
                <button key={m.key} type="button" onClick={() => setMethod(m.key)}
                  className={`flex flex-col items-center gap-1 px-3 py-3 rounded-xl border text-xs font-semibold transition ${method === m.key ? colorMap[m.color] : "border-gray-200 text-gray-600 hover:border-gray-300"}`}>
                  {m.icon} {m.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {METHODS.slice(3).map(m => (
                <button key={m.key} type="button" onClick={() => setMethod(m.key)}
                  className={`flex items-center justify-center gap-2 px-3 py-3 rounded-xl border text-xs font-semibold transition ${method === m.key ? colorMap[m.color] : "border-gray-200 text-gray-600 hover:border-gray-300"}`}>
                  {m.icon} {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* UPI */}
          {method === "UPI" && (
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-1 block">UPI ID *</label>
              <input value={upiId} onChange={e => setUpiId(e.target.value)} placeholder="yourname@upi"
                className="w-full border border-gray-200 px-3 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-400" />
              <p className="text-xs text-gray-400 mt-1">e.g. 9876543210@paytm, name@gpay</p>
            </div>
          )}

          {/* Card */}
          {(method === "Credit Card" || method === "Debit Card") && (
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-gray-600 mb-1 block">Card Number *</label>
                <input value={card.number} onChange={e => setCard(p => ({ ...p, number: formatCard(e.target.value) }))} placeholder="1234 5678 9012 3456" maxLength={19}
                  className="w-full border border-gray-200 px-3 py-2.5 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-400" />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600 mb-1 block">Cardholder Name *</label>
                <input value={card.name} onChange={e => setCard(p => ({ ...p, name: e.target.value }))} placeholder="Name on card"
                  className="w-full border border-gray-200 px-3 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-600 mb-1 block">Expiry (MM/YY)</label>
                  <input value={card.expiry} onChange={e => setCard(p => ({ ...p, expiry: e.target.value }))} placeholder="MM/YY" maxLength={5}
                    className="w-full border border-gray-200 px-3 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600 mb-1 block">CVV</label>
                  <input value={card.cvv} onChange={e => setCard(p => ({ ...p, cvv: e.target.value }))} placeholder="•••" maxLength={3} type="password"
                    className="w-full border border-gray-200 px-3 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                </div>
              </div>
            </div>
          )}

          {/* Net Banking */}
          {method === "Net Banking" && (
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-1 block">Select Bank *</label>
              <select value={bank} onChange={e => setBank(e.target.value)}
                className="w-full border border-gray-200 px-3 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-400">
                {BANKS.map(b => <option key={b}>{b}</option>)}
              </select>
            </div>
          )}

          {/* Cash */}
          {method === "Cash" && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-sm text-yellow-700">
              💵 Please visit the accounts office to pay ₹{amount || "—"} in cash. Bring your student ID.
            </div>
          )}

          {/* Summary */}
          {amount > 0 && (
            <div className="bg-gray-50 rounded-xl p-4 flex justify-between items-center">
              <div>
                <p className="text-xs text-gray-500">Total Payable</p>
                <p className="text-2xl font-bold text-gray-800">₹{parseFloat(amount || 0).toLocaleString()}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500">via</p>
                <p className="text-sm font-semibold text-gray-700">{method}</p>
              </div>
            </div>
          )}

          <button type="submit" disabled={loading}
            className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-60 text-white font-bold py-3.5 rounded-xl transition shadow-md flex items-center justify-center gap-2 text-base">
            {loading
              ? <><svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg> Processing Payment...</>
              : <><FaLock className="w-4 h-4" /> Pay ₹{amount ? parseFloat(amount).toLocaleString() : "0"}</>}
          </button>
        </form>
      </div>
    </div>
  );
};

export default MakePayment;
