import React from "react";
import { FaFileDownload, FaPlus, FaEye, FaClock } from "react-icons/fa";
import { Link } from "react-router-dom";
import { useCollege } from "../utils/GlobalContext";
import { backend_url } from "../utils/api";
import { MdAssignment } from "react-icons/md";

const getDueDays = (dueDate) => {
  if (!dueDate) return null;
  return Math.ceil((new Date(dueDate) - new Date()) / (1000 * 60 * 60 * 24));
};

const ViewAssignmentTeacher = () => {
  const { assignments } = useCollege();

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <MdAssignment className="text-purple-500 w-7 h-7" />
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Assignments</h2>
            <p className="text-gray-500 text-sm">{assignments?.length ?? 0} assignments posted</p>
          </div>
        </div>
        <Link to="/teacher/add-assignment" className="flex items-center gap-2 bg-purple-500 hover:bg-purple-600 text-white font-semibold px-4 py-2 rounded-xl transition shadow-sm text-sm">
          <FaPlus /> Add Assignment
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr className="text-left text-gray-500 font-semibold">
              <th className="px-5 py-3">#</th>
              <th className="px-5 py-3">Title</th>
              <th className="px-5 py-3">Department</th>
              <th className="px-5 py-3">Type</th>
              <th className="px-5 py-3">Due Date</th>
              <th className="px-5 py-3">File</th>
              <th className="px-5 py-3">Submissions</th>
            </tr>
          </thead>
          <tbody>
            {!assignments?.length && (
              <tr><td colSpan={7} className="text-center py-10 text-gray-400">No assignments yet. <Link to="/teacher/add-assignment" className="text-purple-500 underline">Add one</Link></td></tr>
            )}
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
                    {item.assignmentType && <span className="bg-purple-100 text-purple-700 text-xs font-semibold px-2 py-0.5 rounded-full">{item.assignmentType}</span>}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-1.5">
                      <FaClock className={`w-3 h-3 ${days !== null && days < 3 ? "text-red-500" : "text-gray-400"}`} />
                      <span className={`text-xs font-medium ${days !== null && days < 0 ? "text-red-600" : days !== null && days < 3 ? "text-orange-500" : "text-gray-600"}`}>
                        {item.dueDate} {days !== null && <span>({days < 0 ? "Overdue" : days === 0 ? "Today" : `${days}d left`})</span>}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    {item.pdfFile ? (
                      <a href={`${backend_url}/documents/${item.pdfFile}`} target="_blank" rel="noreferrer"
                        className="flex items-center gap-1 text-blue-500 hover:text-blue-700 text-xs font-medium">
                        <FaFileDownload /> Download
                      </a>
                    ) : <span className="text-gray-300 text-xs">No file</span>}
                  </td>
                  <td className="px-5 py-3">
                    <Link to={`/teacher/submissions/${item.id}`}
                      className="flex items-center gap-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-semibold px-3 py-1.5 rounded-lg transition">
                      <FaEye className="w-3 h-3" /> View
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ViewAssignmentTeacher;
