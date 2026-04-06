import React, { useState } from "react";
import { useCollege } from "../utils/GlobalContext";
import api from "../utils/api";
import { toast } from "react-toastify";
import { FaBookOpen, FaCalendarAlt, FaTag, FaClock, FaRupeeSign } from "react-icons/fa";

const ViewCourseStudent = () => {
  const { academics, bearerHeader, getPayments } = useCollege();
  const [loading, setLoading] = useState({});

  const registerCourse = async (item) => {
    if (!window.confirm(`Register for "${item.name}" and pay ₹${item.price}?`)) return;
    setLoading((p) => ({ ...p, [item.id]: true }));
    try {
      await api.post(
        `/college/make/payment/${item.id}/student`,
        { amount: item.price, paymentMethod: "Online", status: "Paid" },
        bearerHeader
      );
      toast.success(`Registered for ${item.name}!`);
      getPayments?.();
    } catch {
      toast.error("Registration failed. Please try again.");
    } finally {
      setLoading((p) => ({ ...p, [item.id]: false }));
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Course Registration</h2>
        <p className="text-gray-500 text-sm mt-1">{academics?.length ?? 0} courses available</p>
      </div>

      {!academics?.length && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center text-gray-400">
          No courses available at the moment.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {academics?.map((item) => (
          <div key={item.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                  <FaBookOpen className="text-blue-500 w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-800 text-base">{item.name}</h3>
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-semibold">{item.category}</span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xl font-bold text-emerald-600">₹{item.price}</p>
              </div>
            </div>

            <p className="text-sm text-gray-500 mb-4 line-clamp-2">{item.description || "No description available."}</p>

            <div className="grid grid-cols-2 gap-2 mb-4 text-xs text-gray-500">
              <div className="flex items-center gap-1.5">
                <FaClock className="text-gray-400 w-3 h-3" />
                <span>{item.duration} months</span>
              </div>
              <div className="flex items-center gap-1.5">
                <FaTag className="text-gray-400 w-3 h-3" />
                <span>{item.status || "Active"}</span>
              </div>
              <div className="flex items-center gap-1.5 col-span-2">
                <FaCalendarAlt className="text-gray-400 w-3 h-3" />
                <span>{item.startDate} → {item.endDate}</span>
              </div>
            </div>

            <button
              onClick={() => registerCourse(item)}
              disabled={loading[item.id]}
              className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl transition flex items-center justify-center gap-2 text-sm"
            >
              {loading[item.id] ? (
                <><svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg> Processing...</>
              ) : (
                <><FaRupeeSign className="w-3 h-3" /> Register & Pay ₹{item.price}</>
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ViewCourseStudent;
