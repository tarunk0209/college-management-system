import React, { useState } from "react";
import { FaBell, FaUsers, FaUserGraduate, FaChalkboardTeacher } from "react-icons/fa";
import { useCollege } from "../utils/GlobalContext";
import api from "../utils/api";
import { toast } from "react-toastify";

const targets = [
  { key: "all", label: "Everyone", icon: <FaUsers className="w-4 h-4" />, color: "emerald", endpoint: "/college/send/all" },
  { key: "Student", label: "Students Only", icon: <FaUserGraduate className="w-4 h-4" />, color: "blue", endpoint: "/college/sendTo/selectedRoles" },
  { key: "Teacher", label: "Teachers Only", icon: <FaChalkboardTeacher className="w-4 h-4" />, color: "purple", endpoint: "/college/sendTo/selectedRoles" },
];

const AddNotification = () => {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [target, setTarget] = useState("all");
  const [loading, setLoading] = useState(false);
  const { bearerHeader } = useCollege();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) { toast.error("Title and message are required"); return; }
    setLoading(true);
    try {
      const t = targets.find(x => x.key === target);
      const params = target === "all"
        ? `?title=${encodeURIComponent(title)}&message=${encodeURIComponent(message)}`
        : `?title=${encodeURIComponent(title)}&message=${encodeURIComponent(message)}&role=${target}`;
      await api.post(`${t.endpoint}${params}`, {}, bearerHeader);
      toast.success(`Notification sent to ${t.label}!`);
      setTitle("");
      setMessage("");
    } catch {
      toast.error("Failed to send notification");
    } finally { setLoading(false); }
  };

  const selectedTarget = targets.find(t => t.key === target);

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Send Notification</h2>
        <p className="text-gray-500 text-sm mt-1">Broadcast announcements to students and teachers.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        {/* Target Selector */}
        <div className="mb-5">
          <label className="text-sm font-semibold text-gray-700 mb-2 block">Send To</label>
          <div className="grid grid-cols-3 gap-3">
            {targets.map(t => (
              <button key={t.key} type="button" onClick={() => setTarget(t.key)}
                className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold transition ${
                  target === t.key
                    ? t.color === "emerald" ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                      : t.color === "blue" ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-purple-500 bg-purple-50 text-purple-700"
                    : "border-gray-200 text-gray-600 hover:border-gray-300"
                }`}>
                {t.icon} {t.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Title <span className="text-red-500">*</span></label>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Exam Schedule Update"
              className="w-full border border-gray-200 px-3 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Message <span className="text-red-500">*</span></label>
            <textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="Write your notification message here..." rows={5}
              className="w-full border border-gray-200 px-3 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 resize-none" />
          </div>

          {/* Preview */}
          {title && message && (
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
              <p className="text-xs text-gray-400 font-semibold mb-2">PREVIEW</p>
              <div className="flex items-start gap-3">
                <div className="bg-emerald-100 rounded-full p-2"><FaBell className="text-emerald-600 w-4 h-4" /></div>
                <div>
                  <p className="font-bold text-gray-800 text-sm">{title}</p>
                  <p className="text-gray-600 text-xs mt-1">{message}</p>
                  <p className="text-xs text-gray-400 mt-1">→ {selectedTarget?.label}</p>
                </div>
              </div>
            </div>
          )}

          <button type="submit" disabled={loading}
            className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition shadow-sm flex items-center justify-center gap-2">
            {loading
              ? <><svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg> Sending...</>
              : <><FaBell className="w-4 h-4" /> Send Notification</>}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddNotification;
