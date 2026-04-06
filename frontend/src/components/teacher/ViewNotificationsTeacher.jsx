import React from "react";
import { useCollege } from "../utils/GlobalContext";
import api from "../utils/api";
import { FaBell, FaBellSlash, FaCheckDouble } from "react-icons/fa";
import { toast } from "react-toastify";

const ViewNotificationsTeacher = () => {
  const { notification, bearerHeader, getNotification } = useCollege();

  const unreadCount = notification?.filter((n) => !n.read).length ?? 0;

  const markAsRead = async (id) => {
    try {
      await api.put(`/college/read/${id}`, {}, bearerHeader);
      getNotification();
    } catch {
      toast.error("Failed to mark as read");
    }
  };

  const markAllAsRead = async () => {
    try {
      const unread = notification?.filter((n) => !n.read) ?? [];
      await Promise.all(unread.map((n) => api.put(`/college/read/${n.id}`, {}, bearerHeader)));
      getNotification();
      toast.success("All notifications marked as read");
    } catch {
      toast.error("Failed to mark all as read");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold text-gray-800">Notifications</h2>
          {unreadCount > 0 && (
            <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{unreadCount} new</span>
          )}
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllAsRead} className="flex items-center gap-2 text-sm text-purple-600 hover:text-purple-800 font-semibold transition">
            <FaCheckDouble /> Mark all as read
          </button>
        )}
      </div>

      {!notification?.length ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          <FaBellSlash className="w-12 h-12 mb-3 opacity-40" />
          <p className="text-lg font-medium">No notifications yet</p>
          <p className="text-sm">You'll see announcements and updates here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notification.map((item) => (
            <div key={item.id} className={`bg-white rounded-2xl border shadow-sm p-5 transition hover:shadow-md ${!item.read ? "border-l-4 border-l-purple-500 border-gray-100" : "border-gray-100 opacity-75"}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1">
                  <div className={`rounded-full p-2 flex-shrink-0 mt-0.5 ${!item.read ? "bg-purple-100" : "bg-gray-100"}`}>
                    <FaBell className={`w-4 h-4 ${!item.read ? "text-purple-500" : "text-gray-400"}`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-gray-800 text-sm">{item.title}</h3>
                      {!item.read && <span className="bg-purple-100 text-purple-600 text-xs font-semibold px-2 py-0.5 rounded-full">New</span>}
                    </div>
                    <p className="text-gray-600 text-sm leading-relaxed">{item.message}</p>
                    <p className="text-xs text-gray-400 mt-2">{item.createdAt ? new Date(item.createdAt).toLocaleString() : ""}</p>
                  </div>
                </div>
                {!item.read && (
                  <button onClick={() => markAsRead(item.id)} className="flex-shrink-0 text-xs text-purple-500 hover:text-purple-700 font-semibold bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-lg transition">
                    Mark read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ViewNotificationsTeacher;
