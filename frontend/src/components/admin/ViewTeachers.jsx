import React, { useState } from "react";
import { FaTrash, FaUserEdit, FaUserPlus, FaSearch, FaFilter } from "react-icons/fa";
import { Link } from "react-router-dom";
import { Modal } from "react-responsive-modal";
import UpdateStudent from "./UpdateStudent";
import { useCollege } from "../utils/GlobalContext";
import api, { backend_url } from "../utils/api";
import { toast } from "react-toastify";

const ViewTeachers = () => {
  const [open, setOpen] = useState(false);
  const [currentTeacher, setCurrentTeacher] = useState({});
  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("All");
  const { teachers, getAllStudents, bearerHeader } = useCollege();

  const branches = ["All", ...new Set(teachers?.map((t) => t.department).filter(Boolean))];

  const filtered = teachers?.filter((t) => {
    const matchSearch =
      t.name?.toLowerCase().includes(search.toLowerCase()) ||
      t.email?.toLowerCase().includes(search.toLowerCase()) ||
      t.rollNumber?.toLowerCase().includes(search.toLowerCase());
    const matchBranch = branchFilter === "All" || t.department === branchFilter;
    return matchSearch && matchBranch;
  });

  const deleteTeacher = async (id) => {
    if (!window.confirm("Are you sure you want to delete this teacher?")) return;
    try {
      await api.delete(`/college/delete/${id}`, bearerHeader);
      toast.success("Teacher deleted successfully");
      getAllStudents();
    } catch (err) {
      toast.error("Failed to delete teacher: " + (err?.response?.data?.msg || err.message));
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">All Teachers</h2>
          <p className="text-gray-500 text-sm mt-1">{filtered?.length ?? 0} of {teachers?.length ?? 0} teachers</p>
        </div>
        <Link to="/admin/add-student" className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold px-4 py-2 rounded-xl transition shadow-sm">
          <FaUserPlus /> Add Teacher
        </Link>
      </div>

      <div className="flex gap-3 mb-5 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Search by name or email..." value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" />
        </div>
        <div className="relative">
          <FaFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-3 h-3" />
          <select value={branchFilter} onChange={(e) => setBranchFilter(e.target.value)}
            className="pl-8 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white">
            {branches.map((b) => <option key={b}>{b}</option>)}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr className="text-left text-gray-500 font-semibold">
              <th className="px-5 py-3">#</th>
              <th className="px-5 py-3">Teacher</th>
              <th className="px-5 py-3">Email</th>
              <th className="px-5 py-3">Mobile</th>
              <th className="px-5 py-3">Department</th>
              <th className="px-5 py-3">Roll No</th>
              <th className="px-5 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered?.length === 0 && (
              <tr><td colSpan={6} className="text-center py-10 text-gray-400">No teachers found.</td></tr>
            )}
            {filtered?.map((item, index) => (
              <tr key={item.id} className="border-b last:border-0 hover:bg-gray-50 transition">
                <td className="px-5 py-3 text-gray-400">{index + 1}</td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <img src={`${backend_url}/images/${item.image}`}
                      onError={(e) => { e.target.src = "https://cdn-icons-png.flaticon.com/512/149/149071.png"; }}
                      className="w-9 h-9 rounded-full object-cover border border-gray-200" alt="" />
                    <span className="font-medium text-gray-800">{item.name}</span>
                  </div>
                </td>
                <td className="px-5 py-3 text-gray-500">{item.email}</td>
                <td className="px-5 py-3 text-gray-500">{item.mobileNumber}</td>
                <td className="px-5 py-3"><span className="bg-purple-100 text-purple-700 text-xs font-semibold px-2 py-0.5 rounded-full">{item.department}</span></td>
                <td className="px-5 py-3"><span className="bg-gray-100 text-gray-700 text-xs font-mono px-2 py-0.5 rounded-full">{item.rollNumber || "—"}</span></td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2">
                    <button onClick={() => { setCurrentTeacher(item); setOpen(true); }} className="p-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 transition">
                      <FaUserEdit />
                    </button>
                    <button onClick={() => deleteTeacher(item.id)} className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 transition">
                      <FaTrash />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} center>
        <UpdateStudent currentUser={currentTeacher} />
      </Modal>
    </div>
  );
};

export default ViewTeachers;
