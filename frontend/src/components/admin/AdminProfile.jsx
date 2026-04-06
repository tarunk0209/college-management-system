import React, { useState, useRef } from "react";
import { FaCamera, FaEnvelope, FaPhone, FaMapMarkerAlt, FaBuilding, FaIdBadge } from "react-icons/fa";
import { useCollege } from "../utils/GlobalContext";
import { backend_url } from "../utils/api";
import { Modal } from "react-responsive-modal";
import UpdateStudent from "./UpdateStudent";
import api from "../utils/api";
import { toast } from "react-toastify";

const AdminProfile = () => {
  const { currentUser, role, bearerHeader, getUser } = useCollege();
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/jpg"].includes(file.type)) {
      toast.error("Only JPG/PNG images allowed"); return;
    }
    setUploading(true);
    const formData = new FormData();
    formData.append("image", file);
    try {
      await api.put(`/college/update/photo/${currentUser?.id}`, formData, bearerHeader);
      toast.success("Profile photo updated!");
      getUser?.();
    } catch {
      toast.error("Failed to update photo");
    } finally {
      setUploading(false);
    }
  };

  const fields = [
    { icon: <FaEnvelope className="text-emerald-500 w-4 h-4" />, label: "Email", value: currentUser?.email },
    { icon: <FaPhone className="text-emerald-500 w-4 h-4" />, label: "Mobile", value: currentUser?.mobileNumber },
    { icon: <FaBuilding className="text-emerald-500 w-4 h-4" />, label: "Department", value: currentUser?.department },
    { icon: <FaIdBadge className="text-emerald-500 w-4 h-4" />, label: "Role", value: currentUser?.role },
    { icon: <FaMapMarkerAlt className="text-emerald-500 w-4 h-4" />, label: "Address", value: currentUser?.address },
  ];

  const gradMap = { Admin: "from-emerald-500 to-teal-500", Teacher: "from-purple-500 to-purple-700", Student: "from-blue-500 to-blue-700" };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">My Profile</h2>
        <p className="text-gray-500 text-sm mt-1">View and manage your account information.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Banner */}
        <div className={`h-28 bg-gradient-to-r ${gradMap[role] || gradMap.Admin}`} />

        <div className="px-8 pb-8">
          <div className="flex items-end justify-between -mt-14 mb-6">
            {/* Avatar with upload */}
            <div className="relative">
              <img
                src={`${backend_url}/images/${currentUser?.image}`}
                onError={(e) => { e.target.src = "https://cdn-icons-png.flaticon.com/512/149/149071.png"; }}
                alt="profile"
                className="w-28 h-28 rounded-full object-cover border-4 border-white shadow-lg"
              />
              <button
                onClick={() => fileRef.current.click()}
                disabled={uploading}
                className="absolute bottom-1 right-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full p-2 shadow-md transition disabled:opacity-60"
                title="Change photo"
              >
                {uploading ? <svg className="animate-spin h-3 w-3" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg> : <FaCamera className="w-3 h-3" />}
              </button>
              <input ref={fileRef} type="file" accept=".jpg,.jpeg,.png" className="hidden" onChange={handlePhotoUpload} />
            </div>

            <button onClick={() => setOpen(true)}
              className="flex items-center gap-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold text-sm px-4 py-2 rounded-xl transition border border-emerald-200">
              Edit Profile
            </button>
          </div>

          <h3 className="text-xl font-bold text-gray-800">{currentUser?.name}</h3>
          <span className={`inline-block mt-1 text-xs font-semibold px-3 py-0.5 rounded-full ${role === "Admin" ? "bg-emerald-100 text-emerald-700" : role === "Teacher" ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"}`}>{role}</span>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {fields.map((f) => (
              <div key={f.label} className="flex items-start gap-3 bg-gray-50 rounded-xl p-3">
                <div className="mt-0.5">{f.icon}</div>
                <div>
                  <p className="text-xs text-gray-400 font-medium">{f.label}</p>
                  <p className="text-sm text-gray-800 font-semibold mt-0.5">{f.value || "—"}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} center>
        <UpdateStudent currentUser={currentUser} />
      </Modal>
    </div>
  );
};

export default AdminProfile;
