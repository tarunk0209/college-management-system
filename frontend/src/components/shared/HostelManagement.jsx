import React, { useState } from "react";
import { FaHome, FaPlus, FaTrash, FaUser, FaBed, FaWifi, FaSnowflake, FaFan, FaBath, FaTv, FaCheck } from "react-icons/fa";
import { toast } from "react-toastify";

const AMENITY_OPTIONS = [
  { key: "AC", label: "AC", icon: <FaSnowflake className="w-3 h-3" /> },
  { key: "Fan", label: "Fan", icon: <FaFan className="w-3 h-3" /> },
  { key: "WiFi", label: "WiFi", icon: <FaWifi className="w-3 h-3" /> },
  { key: "Attached Bath", label: "Attached Bath", icon: <FaBath className="w-3 h-3" /> },
  { key: "Common Bath", label: "Common Bath", icon: <FaBath className="w-3 h-3" /> },
  { key: "TV", label: "TV", icon: <FaTv className="w-3 h-3" /> },
];

const initialRooms = [
  { id: 1, roomNo: "A-101", block: "A Block", type: "Double", capacity: 2, occupied: 2, floor: 1, amenities: ["AC", "WiFi", "Attached Bath"], status: "Full" },
  { id: 2, roomNo: "A-102", block: "A Block", type: "Single", capacity: 1, occupied: 0, floor: 1, amenities: ["Fan", "WiFi"], status: "Available" },
  { id: 3, roomNo: "B-201", block: "B Block", type: "Triple", capacity: 3, occupied: 2, floor: 2, amenities: ["AC", "WiFi", "Common Bath"], status: "Available" },
  { id: 4, roomNo: "B-202", block: "B Block", type: "Double", capacity: 2, occupied: 2, floor: 2, amenities: ["Fan", "Common Bath"], status: "Full" },
];

const statusColors = { Available: "bg-green-100 text-green-700", Full: "bg-red-100 text-red-700", Maintenance: "bg-yellow-100 text-yellow-700" };

const HostelManagement = ({ isAdmin }) => {
  const [rooms, setRooms] = useState(initialRooms);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState("All");
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [joinRequest, setJoinRequest] = useState({ roomId: null, name: "", reason: "" });
  const [showJoinForm, setShowJoinForm] = useState(false);
  const [form, setForm] = useState({ roomNo: "", block: "", type: "Single", capacity: "", floor: "", status: "Available" });

  const filtered = filter === "All" ? rooms : rooms.filter((r) => r.status === filter);
  const available = rooms.filter((r) => r.status === "Available").length;
  const full = rooms.filter((r) => r.status === "Full").length;
  const totalBeds = rooms.reduce((s, r) => s + r.capacity, 0);
  const occupiedBeds = rooms.reduce((s, r) => s + r.occupied, 0);

  const toggleAmenity = (key) => {
    setSelectedAmenities((p) => p.includes(key) ? p.filter((a) => a !== key) : [...p, key]);
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.roomNo || !form.block) { toast.error("Fill required fields"); return; }
    setRooms((p) => [...p, {
      ...form, id: Date.now(),
      capacity: parseInt(form.capacity) || 2,
      occupied: 0,
      floor: parseInt(form.floor) || 1,
      amenities: selectedAmenities.length ? selectedAmenities : ["WiFi"],
    }]);
    setForm({ roomNo: "", block: "", type: "Single", capacity: "", floor: "", status: "Available" });
    setSelectedAmenities([]);
    setShowForm(false);
    toast.success("Room added successfully");
  };

  const deleteRoom = (id) => {
    if (window.confirm("Delete this room?")) {
      setRooms((p) => p.filter((r) => r.id !== id));
      toast.success("Room deleted");
    }
  };

  const handleJoinRequest = (e) => {
    e.preventDefault();
    if (!joinRequest.name) { toast.error("Enter your name"); return; }
    toast.success(`Hostel join request submitted for Room ${rooms.find(r => r.id === joinRequest.roomId)?.roomNo}!`);
    setShowJoinForm(false);
    setJoinRequest({ roomId: null, name: "", reason: "" });
  };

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
        {isAdmin && (
          <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold px-4 py-2 rounded-xl transition text-sm">
            <FaPlus /> Add Room
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Rooms", value: rooms.length, color: "bg-orange-50 border-orange-200 text-orange-700" },
          { label: "Available", value: available, color: "bg-green-50 border-green-200 text-green-700" },
          { label: "Full", value: full, color: "bg-red-50 border-red-200 text-red-700" },
          { label: "Occupancy", value: `${totalBeds ? Math.round((occupiedBeds / totalBeds) * 100) : 0}%`, color: "bg-blue-50 border-blue-200 text-blue-700" },
        ].map((s) => (
          <div key={s.label} className={`${s.color} border rounded-2xl p-4 text-center`}>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-xs font-medium mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-5">
        {["All", "Available", "Full", "Maintenance"].map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`px-4 py-1.5 rounded-full text-sm font-semibold transition ${filter === f ? "bg-orange-500 text-white" : "bg-white border border-gray-200 text-gray-600 hover:border-orange-300"}`}>{f}</button>
        ))}
      </div>

      {/* Add Room Form */}
      {showForm && isAdmin && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
          <h3 className="font-bold text-gray-700 mb-4">Add New Room</h3>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[["roomNo", "Room No *"], ["block", "Block *"], ["capacity", "Capacity"], ["floor", "Floor"]].map(([k, l]) => (
                <div key={k}>
                  <label className="text-xs font-semibold text-gray-600 mb-1 block">{l}</label>
                  <input value={form[k]} onChange={(e) => setForm((p) => ({ ...p, [k]: e.target.value }))} placeholder={l}
                    className="w-full border border-gray-200 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
                </div>
              ))}
              {[["type", "Room Type", ["Single", "Double", "Triple"]], ["status", "Status", ["Available", "Full", "Maintenance"]]].map(([k, l, opts]) => (
                <div key={k}>
                  <label className="text-xs font-semibold text-gray-600 mb-1 block">{l}</label>
                  <select value={form[k]} onChange={(e) => setForm((p) => ({ ...p, [k]: e.target.value }))} className="w-full border border-gray-200 px-3 py-2 rounded-xl text-sm focus:outline-none">
                    {opts.map((o) => <option key={o}>{o}</option>)}
                  </select>
                </div>
              ))}
            </div>

            {/* Amenities Checkboxes */}
            <div>
              <label className="text-xs font-semibold text-gray-600 mb-2 block">Amenities</label>
              <div className="flex flex-wrap gap-2">
                {AMENITY_OPTIONS.map((a) => (
                  <button key={a.key} type="button" onClick={() => toggleAmenity(a.key)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${selectedAmenities.includes(a.key) ? "bg-orange-500 text-white border-orange-500" : "bg-white text-gray-600 border-gray-200 hover:border-orange-300"}`}>
                    {selectedAmenities.includes(a.key) && <FaCheck className="w-2.5 h-2.5" />}
                    {a.icon} {a.label}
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

      {/* Student Join Request Form */}
      {showJoinForm && !isAdmin && (
        <div className="bg-white rounded-2xl border border-orange-200 shadow-sm p-6 mb-6">
          <h3 className="font-bold text-gray-700 mb-4">Request to Join Room {rooms.find(r => r.id === joinRequest.roomId)?.roomNo}</h3>
          <form onSubmit={handleJoinRequest} className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-gray-600 mb-1 block">Your Name *</label>
              <input value={joinRequest.name} onChange={(e) => setJoinRequest((p) => ({ ...p, name: e.target.value }))} placeholder="Enter your full name"
                className="w-full border border-gray-200 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-600 mb-1 block">Reason (optional)</label>
              <textarea value={joinRequest.reason} onChange={(e) => setJoinRequest((p) => ({ ...p, reason: e.target.value }))} placeholder="Why do you need hostel accommodation?"
                rows={2} className="w-full border border-gray-200 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none" />
            </div>
            <div className="flex gap-3">
              <button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-2 rounded-xl text-sm">Submit Request</button>
              <button type="button" onClick={() => setShowJoinForm(false)} className="bg-gray-100 text-gray-700 font-semibold px-6 py-2 rounded-xl text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Rooms Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((room) => (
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
              {room.amenities?.map((a) => {
                const opt = AMENITY_OPTIONS.find((o) => o.key === a);
                return (
                  <span key={a} className="flex items-center gap-1 bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full">
                    {opt?.icon} {a}
                  </span>
                );
              })}
            </div>
            {isAdmin ? (
              <button onClick={() => deleteRoom(room.id)} className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700">
                <FaTrash className="w-3 h-3" /> Remove Room
              </button>
            ) : room.status === "Available" ? (
              <button onClick={() => { setJoinRequest((p) => ({ ...p, roomId: room.id })); setShowJoinForm(true); }}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold py-2 rounded-xl transition">
                Request to Join
              </button>
            ) : (
              <p className="text-xs text-gray-400 text-center">Room is {room.status}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default HostelManagement;
