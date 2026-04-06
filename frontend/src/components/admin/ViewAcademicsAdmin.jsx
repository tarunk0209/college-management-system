import React, { useState } from "react";
import { FaTrash } from "react-icons/fa";
import { Link } from "react-router-dom";
import { MdOutlineNoteAdd } from "react-icons/md";
import { useCollege } from "../utils/GlobalContext";
import Modal from "react-responsive-modal";
import UpdateAcademics from "./UpdateAcademics";
import api from "../utils/api";
import { toast } from "react-toastify";

const ViewAcademicsAdmin = () => {
  const { academics, bearerHeader, getAcademics } = useCollege();
  const [open, setOpen] = useState(false);
  const [currentAcademic, setCurrentAcademic] = useState({});

  const deleteAcademy = async (id) => {
    if (!window.confirm("Delete this course?")) return;
    try {
      await api.delete(`/college/academy/delete/${id}`, bearerHeader);
      toast.success("Course deleted");
      getAcademics?.();
    } catch {
      toast.error("Failed to delete course");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Academic Courses</h2>
          <p className="text-gray-500 text-sm mt-1">{academics?.length ?? 0} courses available</p>
        </div>
        <Link to="/admin/add-academics" className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold px-4 py-2 rounded-xl transition shadow-sm">
          <MdOutlineNoteAdd className="w-5 h-5" /> Add Course
        </Link>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr className="text-left text-gray-500 font-semibold">
              <th className="px-5 py-3">#</th>
              <th className="px-5 py-3">Course Name</th>
              <th className="px-5 py-3">Fee</th>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3">Duration</th>
              <th className="px-5 py-3">Period</th>
              <th className="px-5 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {!academics?.length && (
              <tr><td colSpan={7} className="text-center py-10 text-gray-400">No courses found.</td></tr>
            )}
            {academics?.map((item, index) => (
              <tr key={item.id} className="border-b last:border-0 hover:bg-gray-50 transition">
                <td className="px-5 py-3 text-gray-400">{index + 1}</td>
                <td className="px-5 py-3 font-medium text-gray-800">{item.name}</td>
                <td className="px-5 py-3">
                  <span className="bg-green-100 text-green-700 text-xs font-semibold px-2 py-1 rounded-full">₹{item.price}</span>
                </td>
                <td className="px-5 py-3 text-gray-500">{item.category}</td>
                <td className="px-5 py-3 text-gray-500">{item.duration} months</td>
                <td className="px-5 py-3 text-gray-500 text-xs">{item.startDate} → {item.endDate}</td>
                <td className="px-5 py-3">
                  <button onClick={() => deleteAcademy(item.id)} className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 transition">
                    <FaTrash />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} center>
        <UpdateAcademics data={currentAcademic} />
      </Modal>
    </div>
  );
};

export default ViewAcademicsAdmin;
