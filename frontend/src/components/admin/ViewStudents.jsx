import React, { useState } from "react";
import { FaTrash, FaUserEdit, FaUserPlus, FaSearch } from "react-icons/fa";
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
  const { students, getAllStudents, bearerHeader, role } = useCollege();

  const filtered = students?.filter((s) =>
    s.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.email?.toLowerCase().includes(search.toLowerCase())
  );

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
          <p className="text-gray-500 text-sm mt-1">{students?.length ?? 0} students registered</p>
        </div>
        {role === "Admin" && (
          <Link to="/admin/add-student" className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold px-4 py-2 rounded-xl transition shadow-sm">
            <FaUserPlus /> Add User
          </Link>
        )}
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
        />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr className="text-left text-gray-500 font-semibold">
              <th className="px-5 py-3">#</th>
              <th className="px-5 py-3">Student</th>
              <th className="px-5 py-3">Email</th>
              <th className="px-5 py-3">Mobile</th>
              <th className="px-5 py-3">Department</th>
              <th className="px-5 py-3">Address</th>
              {role === "Admin" && <th className="px-5 py-3">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {filtered?.length === 0 && (
              <tr><td colSpan={7} className="text-center py-10 text-gray-400">No students found.</td></tr>
            )}
            {filtered?.map((item, index) => (
              <tr key={item.id} className="border-b last:border-0 hover:bg-gray-50 transition">
                <td className="px-5 py-3 text-gray-400">{index + 1}</td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={`${backend_url}/images/${item.image}`}
                      onError={(e) => { e.target.src = "https://cdn-icons-png.flaticon.com/512/149/149071.png"; }}
                      className="w-9 h-9 rounded-full object-cover border border-gray-200"
                      alt=""
                    />
                    <span className="font-medium text-gray-800">{item.name}</span>
                  </div>
                </td>
                <td className="px-5 py-3 text-gray-500">{item.email}</td>
                <td className="px-5 py-3 text-gray-500">{item.mobileNumber}</td>
                <td className="px-5 py-3 text-gray-500">{item.department}</td>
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
