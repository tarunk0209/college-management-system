import React, { useEffect, useState } from "react";
import { useCollege } from "../utils/GlobalContext";
import api from "../utils/api";
import { FaExclamationTriangle } from "react-icons/fa";

const ViewBacklogs = () => {
  const { bearerHeader } = useCollege();
  const [backlogs, setBacklogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/college/student/get/his/backlogs", bearerHeader)
      .then(res => setBacklogs(res.data.backlogs || []))
      .catch(() => setBacklogs([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <FaExclamationTriangle className="text-orange-500 w-6 h-6" />
        <div>
          <h2 className="text-2xl font-bold text-gray-800">My Backlogs</h2>
          <p className="text-gray-500 text-sm">{backlogs.length} backlog{backlogs.length !== 1 ? "s" : ""} found</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><svg className="animate-spin h-8 w-8 text-blue-500" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg></div>
      ) : backlogs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center">
          <div className="text-5xl mb-3">🎉</div>
          <p className="text-lg font-bold text-gray-700">No Backlogs!</p>
          <p className="text-gray-400 text-sm mt-1">You have cleared all your subjects.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr className="text-left text-gray-500 font-semibold">
                <th className="px-5 py-3">#</th>
                <th className="px-5 py-3">Subject</th>
                <th className="px-5 py-3">Grade</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {backlogs.map((item, i) => (
                <tr key={item.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="px-5 py-3 text-gray-400">{i + 1}</td>
                  <td className="px-5 py-3 font-medium text-gray-800">{item.subjectName}</td>
                  <td className="px-5 py-3"><span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-0.5 rounded-full">{item.grade}</span></td>
                  <td className="px-5 py-3"><span className="bg-orange-100 text-orange-700 text-xs font-bold px-2 py-0.5 rounded-full">Backlog</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ViewBacklogs;
