import React, { useState, useEffect } from "react";
import { FaBus, FaMapMarkerAlt, FaPlus, FaTrash, FaClock, FaUser, FaCheck } from "react-icons/fa";
import { toast } from "react-toastify";

const STORAGE_KEY = "cms_transport_routes";

const initialRoutes = [
  { id: 1, routeNo: "R-01", from: "City Center", to: "College Gate", departure: "07:30 AM", arrival: "08:15 AM", driver: "Ramesh Kumar", contact: "9876543210", seats: 40 },
  { id: 2, routeNo: "R-02", from: "North Zone", to: "College Gate", departure: "07:45 AM", arrival: "08:20 AM", driver: "Suresh Yadav", contact: "9876543211", seats: 35 },
  { id: 3, routeNo: "R-03", from: "South Zone", to: "College Gate", departure: "08:00 AM", arrival: "08:30 AM", driver: "Mahesh Singh", contact: "9876543212", seats: 40 },
];

const statusColors = { "On Time": "bg-green-100 text-green-700", Delayed: "bg-red-100 text-red-700", Cancelled: "bg-gray-100 text-gray-600" };

const TransportManagement = ({ isAdmin }) => {
  const [routes, setRoutes] = useState(() => {
    try { const s = localStorage.getItem(STORAGE_KEY); return s ? JSON.parse(s) : initialRoutes; } catch { return initialRoutes; }
  });
  const [showForm, setShowForm] = useState(false);
  const [transportPref, setTransportPref] = useState(null);
  const [enrolledRoute, setEnrolledRoute] = useState(null);
  const [form, setForm] = useState({ routeNo: "", from: "", to: "", departure: "", arrival: "", driver: "", contact: "", seats: "" });

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(routes)); }, [routes]);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.routeNo || !form.from || !form.to) { toast.error("Fill required fields"); return; }
    setRoutes((p) => [...p, { ...form, id: Date.now(), seats: parseInt(form.seats) || 40 }]);
    setForm({ routeNo: "", from: "", to: "", departure: "", arrival: "", driver: "", contact: "", seats: "" });
    setShowForm(false);
    toast.success("Route added successfully");
  };

  const deleteRoute = (id) => {
    if (window.confirm("Delete this route?")) { setRoutes((p) => p.filter((r) => r.id !== id)); toast.success("Route deleted"); }
  };

  const enrollRoute = (route) => {
    setEnrolledRoute(route);
    toast.success(`Enrolled in Route ${route.routeNo} — ${route.from} → ${route.to}`);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <FaBus className="text-blue-500 w-7 h-7" />
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Transport Management</h2>
            <p className="text-gray-500 text-sm">{routes.length} active routes</p>
          </div>
        </div>
        {isAdmin && (
          <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white font-semibold px-4 py-2 rounded-xl transition shadow-sm text-sm">
            <FaPlus /> Add Route
          </button>
        )}
      </div>

      {/* Student Transport Preference */}
      {!isAdmin && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-6">
          <h3 className="font-bold text-gray-700 mb-3">Your Transport Preference</h3>
          <div className="grid grid-cols-2 gap-3 mb-4">
            {[
              { key: "own", label: "Own Transport", desc: "I travel by my own vehicle", icon: "🚗" },
              { key: "college", label: "College Bus", desc: "I use college transport", icon: "🚌" },
            ].map((opt) => (
              <button key={opt.key} onClick={() => { setTransportPref(opt.key); if (opt.key === "own") setEnrolledRoute(null); }}
                className={`flex items-start gap-3 p-4 rounded-xl border text-left transition ${transportPref === opt.key ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-blue-300"}`}>
                <span className="text-2xl">{opt.icon}</span>
                <div>
                  <p className={`font-semibold text-sm ${transportPref === opt.key ? "text-blue-700" : "text-gray-700"}`}>{opt.label}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{opt.desc}</p>
                </div>
                {transportPref === opt.key && <FaCheck className="ml-auto text-blue-500 w-4 h-4 flex-shrink-0 mt-0.5" />}
              </button>
            ))}
          </div>
          {transportPref === "own" && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-sm text-green-700 font-medium">
              ✅ Preference saved: Own Transport
            </div>
          )}
          {transportPref === "college" && enrolledRoute && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-sm text-blue-700 font-medium">
              ✅ Enrolled in Route {enrolledRoute.routeNo} — {enrolledRoute.from} → {enrolledRoute.to} ({enrolledRoute.departure})
            </div>
          )}
          {transportPref === "college" && !enrolledRoute && (
            <p className="text-xs text-gray-500">Select a route below to enroll.</p>
          )}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {[
          { label: "Total Routes", value: routes.length, color: "bg-blue-50 border-blue-200 text-blue-700" },
          { label: "Total Seats", value: routes.reduce((s, r) => s + (parseInt(r.seats) || 0), 0), color: "bg-green-50 border-green-200 text-green-700" },
        ].map((s) => (
          <div key={s.label} className={`${s.color} border rounded-2xl p-4 text-center`}>
            <p className="text-3xl font-bold">{s.value}</p>
            <p className="text-sm font-medium mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Add Route Form */}
      {showForm && isAdmin && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
          <h3 className="font-bold text-gray-700 mb-4">Add New Route</h3>
          <form onSubmit={handleAdd} className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {[["routeNo", "Route No *"], ["from", "From *"], ["to", "To *"], ["departure", "Departure Time"], ["arrival", "Arrival Time"], ["driver", "Driver Name"], ["contact", "Contact No"], ["seats", "Total Seats"]].map(([k, l]) => (
              <div key={k}>
                <label className="text-xs font-semibold text-gray-600 mb-1 block">{l}</label>
                <input value={form[k]} onChange={(e) => setForm((p) => ({ ...p, [k]: e.target.value }))} placeholder={l}
                  className="w-full border border-gray-200 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
              </div>
            ))}
            <div className="col-span-2 sm:col-span-3 flex gap-3">
              <button type="submit" className="bg-blue-500 hover:bg-blue-600 text-white font-semibold px-6 py-2 rounded-xl text-sm">Add Route</button>
              <button type="button" onClick={() => setShowForm(false)} className="bg-gray-100 text-gray-700 font-semibold px-6 py-2 rounded-xl text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Routes Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr className="text-left text-gray-500 font-semibold">
              <th className="px-5 py-3">Route</th>
              <th className="px-5 py-3">From → To</th>
              <th className="px-5 py-3">Timing</th>
              <th className="px-5 py-3">Driver</th>
              <th className="px-5 py-3">Seats</th>
              <th className="px-5 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {routes.map((r) => (
              <tr key={r.id} className="border-b last:border-0 hover:bg-gray-50 transition">
                <td className="px-5 py-3 font-bold text-blue-600">{r.routeNo}</td>
                <td className="px-5 py-3 text-gray-700">{r.from} → {r.to}</td>
                <td className="px-5 py-3 text-xs text-gray-600">
                  <FaClock className="inline w-3 h-3 mr-1" />{r.departure} – {r.arrival}
                </td>
                <td className="px-5 py-3">
                  <p className="font-medium text-gray-800">{r.driver}</p>
                  <p className="text-xs text-gray-400">{r.contact}</p>
                </td>
                <td className="px-5 py-3 text-gray-600">{r.seats}</td>
                <td className="px-5 py-3">
                  {isAdmin ? (
                    <button onClick={() => deleteRoute(r.id)} className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-500">
                      <FaTrash className="w-3 h-3" />
                    </button>
                  ) : transportPref === "college" ? (
                    enrolledRoute?.id === r.id ? (
                      <span className="text-xs text-green-600 font-semibold flex items-center gap-1"><FaCheck className="w-3 h-3" /> Enrolled</span>
                    ) : (
                      <button onClick={() => enrollRoute(r)} className="text-xs bg-blue-500 hover:bg-blue-600 text-white font-semibold px-3 py-1.5 rounded-lg transition">
                        Enroll
                      </button>
                    )
                  ) : (
                    <span className="text-xs text-gray-400">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TransportManagement;
