import React from "react";
import { Link } from "react-router-dom";
import { useCollege } from "../utils/GlobalContext";
import { FaPlus, FaFileAlt } from "react-icons/fa";

const statusColors = { Approved: "bg-green-100 text-green-700", Rejected: "bg-red-100 text-red-700", Pending: "bg-yellow-100 text-yellow-700" };

const ViewLeaveApplicationsStudent = () => {
  const { allLeaves } = useCollege();

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <FaFileAlt className="text-blue-500 w-6 h-6" />
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Leave Applications</h2>
            <p className="text-gray-500 text-sm">{allLeaves?.length ?? 0} applications submitted</p>
          </div>
        </div>
        <Link to="/student/application" className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white font-semibold px-4 py-2 rounded-xl transition shadow-sm text-sm">
          <FaPlus /> Apply for Leave
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr className="text-left text-gray-500 font-semibold">
              <th className="px-5 py-3">#</th>
              <th className="px-5 py-3">Subject</th>
              <th className="px-5 py-3">Reason</th>
              <th className="px-5 py-3">Duration</th>
              <th className="px-5 py-3">Description</th>
              <th className="px-5 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {!allLeaves?.length && <tr><td colSpan={6} className="text-center py-10 text-gray-400">No leave applications yet.</td></tr>}
            {allLeaves?.map((item, i) => (
              <tr key={item.id} className="border-b last:border-0 hover:bg-gray-50 transition">
                <td className="px-5 py-3 text-gray-400">{i + 1}</td>
                <td className="px-5 py-3 font-medium text-gray-800">{item.subject}</td>
                <td className="px-5 py-3 text-gray-600">{item.reason}</td>
                <td className="px-5 py-3 text-gray-500 text-xs">{item.startDate} → {item.endDate}</td>
                <td className="px-5 py-3 text-gray-500 max-w-xs truncate">{item.description}</td>
                <td className="px-5 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${statusColors[item.status] || statusColors.Pending}`}>{item.status || "Pending"}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ViewLeaveApplicationsStudent;
