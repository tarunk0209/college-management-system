import React, { useState } from "react";
import { useCollege } from "../utils/GlobalContext";
import { backend_url } from "../utils/api";
import SubmitAssignment from "./SubmitAssignment";
import Modal from "react-responsive-modal";
import { FaFileDownload, FaClock, FaCheckCircle } from "react-icons/fa";
import { MdAssignment } from "react-icons/md";

const getDueDays = (dueDate) => {
  if (!dueDate) return null;
  const diff = Math.ceil((new Date(dueDate) - new Date()) / (1000 * 60 * 60 * 24));
  return diff;
};

const ViewAssignmentStudent = () => {
  const { assignments } = useCollege();
  const [open, setOpen] = useState(false);
  const [currentAssignment, setCurrentAssignment] = useState(null);

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <MdAssignment className="text-blue-500 w-7 h-7" />
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Assignments</h2>
          <p className="text-gray-500 text-sm">{assignments?.length ?? 0} assignments available</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr className="text-left text-gray-500 font-semibold">
              <th className="px-5 py-3">#</th>
              <th className="px-5 py-3">Title</th>
              <th className="px-5 py-3">Department</th>
              <th className="px-5 py-3">Due Date</th>
              <th className="px-5 py-3">File</th>
              <th className="px-5 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {!assignments?.length && <tr><td colSpan={6} className="text-center py-10 text-gray-400">No assignments yet.</td></tr>}
            {assignments?.map((item, i) => {
              const days = getDueDays(item.dueDate);
              return (
                <tr key={item.id} className="border-b last:border-0 hover:bg-gray-50 transition">
                  <td className="px-5 py-3 text-gray-400">{i + 1}</td>
                  <td className="px-5 py-3">
                    <p className="font-medium text-gray-800">{item.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{item.description}</p>
                  </td>
                  <td className="px-5 py-3 text-gray-500">{item.department}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-1.5">
                      <FaClock className={`w-3 h-3 ${days !== null && days < 3 ? "text-red-500" : "text-gray-400"}`} />
                      <span className={`text-xs font-medium ${days !== null && days < 0 ? "text-red-600" : days !== null && days < 3 ? "text-orange-500" : "text-gray-600"}`}>
                        {item.dueDate} {days !== null && <span>({days < 0 ? "Overdue" : days === 0 ? "Today" : `${days}d left`})</span>}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    {item.pdfFile && (
                      <a href={`${backend_url}/documents/${item.pdfFile}`} target="_blank" rel="noreferrer"
                        className="flex items-center gap-1 text-blue-500 hover:text-blue-700 font-medium text-xs">
                        <FaFileDownload /> Download
                      </a>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <button onClick={() => { setCurrentAssignment(item); setOpen(true); }}
                      className="flex items-center gap-1.5 bg-blue-500 hover:bg-blue-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition">
                      <FaCheckCircle className="w-3 h-3" /> Submit
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} center>
        <SubmitAssignment data={currentAssignment} onClose={() => setOpen(false)} />
      </Modal>
    </div>
  );
};

export default ViewAssignmentStudent;
