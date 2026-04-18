import React, { useState } from "react";
import { FaTrash, FaUserEdit, FaUserPlus, FaSearch, FaFilter } from "react-icons/fa";
import { Link } from "react-router-dom";
import { Modal } from "react-responsive-modal";
import UpdateStudent from "./UpdateStudent";
import { useCollege } from "../utils/GlobalContext";
import api, { backend_url } from "../utils/api";
import { toast } from "react-toastify";

const ViewStudents = () => {
  const [open, setOpen] = useState(false);
  const [currentStudent, setCurrentStudent] = useState({});
  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("All");
  const { students, getAllStudents, bearerHeader, role } = useCollege();

  const branches = ["All", ...new Set(students?.map((s) => s.department).filter(Boolean))];

  const filtered = students?.filter((s) => {
    const matchSearch =
      s.name?.toLowerCase().includes(search.toLowerCase()) ||
      s.email?.toLowerCase().includes(search.toLowerCase()) ||
      s.rollNumber?.toLowerCase().includes(search.toLowerCase()) ||
      String(s.id).includes(search);
    const matchBranch = branchFilter === "All" || s.department === branchFilter;
    return matchSearch && matchBranch;
  });

  const deleteStudent = async (id) => {
    if (!window.confirm("Are you sure you want to delete this student?")) return;
    try {
      await api.delete(`/college/delete/${id}`, bearerHeader);
      toast.success("Student deleted successfully");
      getAllStudents();
    } catch {
      toast.error("Failed to delete student");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">All Students</h2>
          <p className="text-gray-500 text-sm mt-1">{filtered?.length ?? 0} of {students?.length ?? 0} students</p>
        </div>
        {role === "Admin" && (
          <Link to="/admin/add-student" className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold px-4 py-2 rounded-xl transition shadow-sm">
            <FaUserPlus /> Add User
          </Link>
        )}
      </div>

      <div className="flex gap-3 mb-5 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Search by name, email or roll no..." value={search}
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
              <th className="px-5 py-3">Student</th>
              <th className="px-5 py-3">Email</th>
              <th className="px-5 py-3">Mobile</th>
              <th className="px-5 py-3">Branch</th>
              <th className="px-5 py-3">Degree</th>
              <th className="px-5 py-3">Year</th>
              <th className="px-5 py-3">Roll No</th>
              <th className="px-5 py-3">Address</th>
              {role === "Admin" && <th className="px-5 py-3">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {filtered?.length === 0 && (
              <tr><td colSpan={10} className="text-center py-10 text-gray-400">No students found.</td></tr>
            )}
            {filtered?.map((item, index) => (
              <tr key={item.id} className="border-b last:border-0 hover:bg-gray-50 transition">
                <td className="px-5 py-3 text-gray-400">{index + 1}</td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <img src={`${backend_url}/images/${item.image}`}
                      onError={(e) => { e.target.src = "https://cdn-icons-png.flaticon.com/512/149/149071.png"; }}
                      className="w-9 h-9 rounded-full object-cover border border-gray-200" alt="" />
                    <div>
                      <p className="font-medium text-gray-800">{item.name}</p>
                      <p className="text-xs text-gray-400">ID: {item.id}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3 text-gray-500">{item.email}</td>
                <td className="px-5 py-3 text-gray-500">{item.mobileNumber}</td>
                <td className="px-5 py-3"><span className="bg-blue-100 text-blue-700 text-xs font-semibold px-2 py-0.5 rounded-full">{item.department}</span></td>
                <td className="px-5 py-3"><span className="bg-emerald-100 text-emerald-700 text-xs font-semibold px-2 py-0.5 rounded-full">{item.degreeType || "—"}</span></td>
                <td className="px-5 py-3 text-gray-500 text-xs">{item.year || "—"}</td>
                <td className="px-5 py-3"><span className="bg-gray-100 text-gray-700 text-xs font-mono px-2 py-0.5 rounded-full">{item.rollNumber || "—"}</span></td>
                <td className="px-5 py-3 text-gray-500 max-w-xs truncate">{item.address}</td>
                {role === "Admin" && (
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => { setCurrentStudent(item); setOpen(true); }} className="p-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 transition">
                        <FaUserEdit />
                      </button>
                      <button onClick={() => deleteStudent(item.id)} className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 transition">
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} center>
        <UpdateStudent currentUser={currentStudent} />
      </Modal>
    </div>
  );
};

export default ViewStudents;
