import React from "react";
import { useCollege } from "../utils/GlobalContext";
import { FaCheck, FaTimes, FaFileAlt } from "react-icons/fa";
import api from "../utils/api";
import { toast } from "react-toastify";

const statusColors = { Accepted: "bg-green-100 text-green-700", Rejected: "bg-red-100 text-red-700", Pending: "bg-yellow-100 text-yellow-700" };

const LeaveApplicationsTeacher = () => {
  const { allLeaves, bearerHeader, getAllLeaves } = useCollege();

  const sendStatus = async (id, status) => {
    try {
      await api.put(`/college/update/leave/status/${id}?status=${status}`, {}, bearerHeader);
      toast.success(`Leave ${status}`);
      getAllLeaves();
    } catch {
      toast.error("Failed to update status");
    }
  };

  const pending = allLeaves?.filter(l => !l.status || l.status === "Pending").length ?? 0;

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <FaFileAlt className="text-purple-500 w-6 h-6" />
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Leave Applications</h2>
          <p className="text-gray-500 text-sm">{allLeaves?.length ?? 0} total • {pending} pending review</p>
        </div>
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
              <th className="px-5 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {!allLeaves?.length && (
              <tr><td colSpan={7} className="text-center py-10 text-gray-400">No leave applications found.</td></tr>
            )}
            {allLeaves?.map((item, i) => (
              <tr key={item.id} className="border-b last:border-0 hover:bg-gray-50 transition">
                <td className="px-5 py-3 text-gray-400">{i + 1}</td>
                <td className="px-5 py-3 font-medium text-gray-800">{item.subject}</td>
                <td className="px-5 py-3 text-gray-600">{item.reason}</td>
                <td className="px-5 py-3 text-xs text-gray-500">{item.startDate} → {item.endDate}</td>
                <td className="px-5 py-3 text-gray-500 max-w-xs truncate">{item.description}</td>
                <td className="px-5 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${statusColors[item.status] || statusColors.Pending}`}>
                    {item.status || "Pending"}
                  </span>
                </td>
                <td className="px-5 py-3">
                  {(!item.status || item.status === "Pending") ? (
                    <div className="flex items-center gap-2">
                      <button onClick={() => sendStatus(item.id, "Accepted")}
                        className="flex items-center gap-1 bg-green-500 hover:bg-green-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition">
                        <FaCheck className="w-3 h-3" /> Approve
                      </button>
                      <button onClick={() => sendStatus(item.id, "Rejected")}
                        className="flex items-center gap-1 bg-red-500 hover:bg-red-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition">
                        <FaTimes className="w-3 h-3" /> Reject
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-gray-400 italic">Reviewed</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LeaveApplicationsTeacher;
