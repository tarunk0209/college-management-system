import React, { useState, useEffect } from "react";
import { FaHome, FaPlus, FaTrash, FaBed, FaUser, FaSnowflake, FaFan, FaWifi, FaBath, FaTv, FaCheck, FaClock, FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import { toast } from "react-toastify";
import api from "../utils/api";
import { useCollege } from "../utils/GlobalContext";

const AMENITY_OPTIONS = [
  { key: "AC", icon: <FaSnowflake className="w-3 h-3" /> },
  { key: "Fan", icon: <FaFan className="w-3 h-3" /> },
  { key: "WiFi", icon: <FaWifi className="w-3 h-3" /> },
  { key: "Attached Bath", icon: <FaBath className="w-3 h-3" /> },
  { key: "Common Bath", icon: <FaBath className="w-3 h-3" /> },
  { key: "TV", icon: <FaTv className="w-3 h-3" /> },
];

const ROOMS_KEY = "cms_hostel_rooms";
const initialRooms = [
  { id: 1, roomNo: "A-101", block: "A Block", type: "Double", capacity: 2, occupied: 2, floor: 1, amenities: ["AC", "WiFi", "Attached Bath"], status: "Full" },
  { id: 2, roomNo: "A-102", block: "A Block", type: "Single", capacity: 1, occupied: 0, floor: 1, amenities: ["Fan", "WiFi"], status: "Available" },
  { id: 3, roomNo: "B-201", block: "B Block", type: "Triple", capacity: 3, occupied: 2, floor: 2, amenities: ["AC", "WiFi", "Common Bath"], status: "Available" },
  { id: 4, roomNo: "B-202", block: "B Block", type: "Double", capacity: 2, occupied: 2, floor: 2, amenities: ["Fan", "Common Bath"], status: "Full" },
];

const statusColors = { Available: "bg-green-100 text-green-700", Full: "bg-red-100 text-red-700", Maintenance: "bg-yellow-100 text-yellow-700" };
const reqStatusColors = { PENDING: "bg-yellow-100 text-yellow-700", APPROVED: "bg-green-100 text-green-700", REJECTED: "bg-red-100 text-red-700" };
const reqStatusIcons = { PENDING: <FaClock className="w-3 h-3" />, APPROVED: <FaCheckCircle className="w-3 h-3" />, REJECTED: <FaTimesCircle className="w-3 h-3" /> };

const HostelManagement = ({ isAdmin }) => {
  const { bearerHeader } = useCollege();

  // Rooms (localStorage)
  const [rooms, setRooms] = useState(() => {
    try { const s = localStorage.getItem(ROOMS_KEY); return s ? JSON.parse(s) : initialRooms; } catch { return initialRooms; }
  });
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [form, setForm] = useState({ roomNo: "", block: "", type: "Single", capacity: "", floor: "", status: "Available" });

  // Requests (backend)
  const [requests, setRequests] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [requestForm, setRequestForm] = useState({ roomType: "Double", reason: "" });
  const [reviewForm, setReviewForm] = useState({ requestId: null, action: "", remarks: "" });
  const [loadingReq, setLoadingReq] = useState(false);

  useEffect(() => { localStorage.setItem(ROOMS_KEY, JSON.stringify(rooms)); }, [rooms]);

  useEffect(() => {
    if (isAdmin) fetchAllRequests();
    else fetchMyRequests();
  }, [isAdmin]);

  const fetchAllRequests = async () => {
    try {
      const res = await api.get("/college/hostel/all-requests", bearerHeader);
      if (res.data.success) setRequests(res.data.requests || []);
    } catch { setRequests([]); }
  };

  const fetchMyRequests = async () => {
    try {
      const res = await api.get("/college/hostel/my-requests", bearerHeader);
      if (res.data.success) setMyRequests(res.data.requests || []);
    } catch { setMyRequests([]); }
  };

  const submitRequest = async (e) => {
    e.preventDefault();
    setLoadingReq(true);
    try {
      const res = await api.post("/college/hostel/request", requestForm, bearerHeader);
      if (res.data.success) {
        toast.success(res.data.msg);
        setShowRequestForm(false);
        setRequestForm({ roomType: "Double", reason: "" });
        fetchMyRequests();
      } else {
        toast.error(res.data.msg);
      }
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to submit request");
    } finally { setLoadingReq(false); }
  };

  const reviewRequest = async (requestId, action) => {
    const remarks = window.prompt(`Enter remarks for ${action} (optional):`);
    if (remarks === null) return; // cancelled
    try {
      const res = await api.put(`/college/hostel/review/${requestId}`, { action, remarks: remarks || "" }, bearerHeader);
      if (res.data.success) {
        toast.success(res.data.msg);
        fetchAllRequests();
      }
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to review request");
    }
  };

  // Room management
  const toggleAmenity = (key) => setSelectedAmenities(p => p.includes(key) ? p.filter(a => a !== key) : [...p, key]);

  const handleAddRoom = (e) => {
    e.preventDefault();
    if (!form.roomNo || !form.block) { toast.error("Fill required fields"); return; }
    setRooms(p => [...p, { ...form, id: Date.now(), capacity: parseInt(form.capacity) || 2, occupied: 0, floor: parseInt(form.floor) || 1, amenities: selectedAmenities.length ? selectedAmenities : ["WiFi"] }]);
    setForm({ roomNo: "", block: "", type: "Single", capacity: "", floor: "", status: "Available" });
    setSelectedAmenities([]);
    setShowForm(false);
    toast.success("Room added");
  };

  const deleteRoom = (id) => {
    if (window.confirm("Delete this room?")) { setRooms(p => p.filter(r => r.id !== id)); toast.success("Room deleted"); }
  };

  const filtered = filter === "All" ? rooms : rooms.filter(r => r.status === filter);
  const available = rooms.filter(r => r.status === "Available").length;
  const totalBeds = rooms.reduce((s, r) => s + r.capacity, 0);
  const occupiedBeds = rooms.reduce((s, r) => s + r.occupied, 0);
  const pendingCount = requests.filter(r => r.status === "PENDING").length;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <FaHome className="text-orange-500 w-7 h-7" />
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Hostel Management</h2>
            <p className="text-gray-500 text-sm">{rooms.length} rooms • {occupiedBeds}/{totalBeds} beds occupied</p>
          </div>
        </div>
        {isAdmin
          ? <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold px-4 py-2 rounded-xl transition text-sm"><FaPlus /> Add Room</button>
          : <button onClick={() => setShowRequestForm(!showRequestForm)} className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold px-4 py-2 rounded-xl transition text-sm"><FaPlus /> Apply for Hostel</button>
        }
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Rooms", value: rooms.length, color: "bg-orange-50 border-orange-200 text-orange-700" },
          { label: "Available", value: available, color: "bg-green-50 border-green-200 text-green-700" },
          { label: "Full", value: rooms.filter(r => r.status === "Full").length, color: "bg-red-50 border-red-200 text-red-700" },
          { label: isAdmin ? "Pending Requests" : "My Requests", value: isAdmin ? pendingCount : myRequests.length, color: "bg-blue-50 border-blue-200 text-blue-700" },
        ].map(s => (
          <div key={s.label} className={`${s.color} border rounded-2xl p-4 text-center`}>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-xs font-medium mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Admin: Requests Panel */}
      {isAdmin && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-700 flex items-center gap-2">
              Hostel Requests
              {pendingCount > 0 && <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{pendingCount} pending</span>}
            </h3>
            <button onClick={fetchAllRequests} className="text-xs text-blue-500 hover:text-blue-700 font-semibold">Refresh</button>
          </div>
          {requests.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-6">No hostel requests yet.</p>
          ) : (
            <div className="space-y-3">
              {requests.map(req => (
                <div key={req.id} className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3 gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="font-semibold text-gray-800 text-sm">{req.student?.name}</p>
                      <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${reqStatusColors[req.status]}`}>
                        {reqStatusIcons[req.status]} {req.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">Room Type: {req.roomType} • {req.reason || "No reason provided"}</p>
                    <p className="text-xs text-gray-400 mt-0.5">Applied: {req.appliedAt ? new Date(req.appliedAt).toLocaleDateString("en-IN") : "—"}</p>
                    {req.remarks && <p className="text-xs text-gray-500 mt-0.5">Remarks: {req.remarks}</p>}
                  </div>
                  {req.status === "PENDING" && (
                    <div className="flex gap-2 flex-shrink-0">
                      <button onClick={() => reviewRequest(req.id, "APPROVED")}
                        className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-green-500 hover:bg-green-600 text-white transition">
                        <FaCheckCircle className="w-3 h-3" /> Approve
                      </button>
                      <button onClick={() => reviewRequest(req.id, "REJECTED")}
                        className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-red-500 hover:bg-red-600 text-white transition">
                        <FaTimesCircle className="w-3 h-3" /> Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Student: My Requests Status */}
      {!isAdmin && myRequests.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-6">
          <h3 className="font-bold text-gray-700 mb-3">My Hostel Requests</h3>
          <div className="space-y-2">
            {myRequests.map(req => (
              <div key={req.id} className={`flex items-center justify-between rounded-xl px-4 py-3 border ${req.status === "APPROVED" ? "bg-green-50 border-green-200" : req.status === "REJECTED" ? "bg-red-50 border-red-200" : "bg-yellow-50 border-yellow-200"}`}>
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full ${reqStatusColors[req.status]}`}>
                      {reqStatusIcons[req.status]} {req.status}
                    </span>
                    <span className="text-sm font-medium text-gray-700">{req.roomType} Room</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Applied: {req.appliedAt ? new Date(req.appliedAt).toLocaleDateString("en-IN") : "—"}</p>
                  {req.remarks && <p className="text-xs text-gray-600 mt-0.5">Admin remarks: {req.remarks}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Student: Apply Form */}
      {!isAdmin && showRequestForm && (
        <div className="bg-white rounded-2xl border border-orange-200 shadow-sm p-6 mb-6">
          <h3 className="font-bold text-gray-700 mb-4">Apply for Hostel Accommodation</h3>
          <form onSubmit={submitRequest} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-gray-600 mb-1 block">Room Type</label>
              <select value={requestForm.roomType} onChange={e => setRequestForm(p => ({ ...p, roomType: e.target.value }))}
                className="w-full border border-gray-200 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400">
                <option>Single</option><option>Double</option><option>Triple</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-600 mb-1 block">Reason (optional)</label>
              <textarea value={requestForm.reason} onChange={e => setRequestForm(p => ({ ...p, reason: e.target.value }))}
                placeholder="Why do you need hostel accommodation?" rows={3}
                className="w-full border border-gray-200 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none" />
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={loadingReq}
                className="bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold px-6 py-2 rounded-xl text-sm flex items-center gap-2">
                {loadingReq ? <><svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg> Submitting...</> : "Submit Request"}
              </button>
              <button type="button" onClick={() => setShowRequestForm(false)} className="bg-gray-100 text-gray-700 font-semibold px-6 py-2 rounded-xl text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-5">
        {["All", "Available", "Full", "Maintenance"].map(f => (
          <button key={f} onClick={() => setFilter(f)} className={`px-4 py-1.5 rounded-full text-sm font-semibold transition ${filter === f ? "bg-orange-500 text-white" : "bg-white border border-gray-200 text-gray-600 hover:border-orange-300"}`}>{f}</button>
        ))}
      </div>

      {/* Admin: Add Room Form */}
      {showForm && isAdmin && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
          <h3 className="font-bold text-gray-700 mb-4">Add New Room</h3>
          <form onSubmit={handleAddRoom} className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[["roomNo", "Room No *"], ["block", "Block *"], ["capacity", "Capacity"], ["floor", "Floor"]].map(([k, l]) => (
                <div key={k}>
                  <label className="text-xs font-semibold text-gray-600 mb-1 block">{l}</label>
                  <input value={form[k]} onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))} placeholder={l}
                    className="w-full border border-gray-200 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
                </div>
              ))}
              {[["type", "Room Type", ["Single", "Double", "Triple"]], ["status", "Status", ["Available", "Full", "Maintenance"]]].map(([k, l, opts]) => (
                <div key={k}>
                  <label className="text-xs font-semibold text-gray-600 mb-1 block">{l}</label>
                  <select value={form[k]} onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))} className="w-full border border-gray-200 px-3 py-2 rounded-xl text-sm focus:outline-none">
                    {opts.map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
              ))}
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-600 mb-2 block">Amenities</label>
              <div className="flex flex-wrap gap-2">
                {AMENITY_OPTIONS.map(a => (
                  <button key={a.key} type="button" onClick={() => toggleAmenity(a.key)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${selectedAmenities.includes(a.key) ? "bg-orange-500 text-white border-orange-500" : "bg-white text-gray-600 border-gray-200 hover:border-orange-300"}`}>
                    {selectedAmenities.includes(a.key) && <FaCheck className="w-2.5 h-2.5" />}
                    {a.icon} {a.key}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-2 rounded-xl text-sm">Add Room</button>
              <button type="button" onClick={() => { setShowForm(false); setSelectedAmenities([]); }} className="bg-gray-100 text-gray-700 font-semibold px-6 py-2 rounded-xl text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Rooms Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(room => (
          <div key={room.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-bold text-gray-800 text-lg">{room.roomNo}</h3>
                <p className="text-sm text-gray-500">{room.block} • Floor {room.floor}</p>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${statusColors[room.status]}`}>{room.status}</span>
            </div>
            <div className="flex items-center gap-4 mb-3">
              <div className="flex items-center gap-1.5 text-sm text-gray-600"><FaBed className="text-orange-400 w-4 h-4" />{room.type}</div>
              <div className="flex items-center gap-1.5 text-sm text-gray-600"><FaUser className="text-blue-400 w-3 h-3" />{room.occupied}/{room.capacity}</div>
            </div>
            <div className="mb-3">
              <div className="w-full bg-gray-200 rounded-full h-1.5">
                <div className="bg-orange-500 h-1.5 rounded-full" style={{ width: `${room.capacity ? (room.occupied / room.capacity) * 100 : 0}%` }} />
              </div>
            </div>
            <div className="flex flex-wrap gap-1 mb-3">
              {room.amenities?.map(a => {
                const opt = AMENITY_OPTIONS.find(o => o.key === a);
                return <span key={a} className="flex items-center gap-1 bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full">{opt?.icon} {a}</span>;
              })}
            </div>
            {isAdmin
              ? <button onClick={() => deleteRoom(room.id)} className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700"><FaTrash className="w-3 h-3" /> Remove</button>
              : room.status === "Available"
                ? <button onClick={() => setShowRequestForm(true)} className="w-full bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold py-2 rounded-xl transition">Apply for This Room</button>
                : <p className="text-xs text-gray-400 text-center">Room is {room.status}</p>
            }
          </div>
        ))}
      </div>
    </div>
  );
};

export default HostelManagement;
