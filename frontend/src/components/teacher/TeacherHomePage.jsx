import React, { useEffect } from "react";
import { CiMenuBurger } from "react-icons/ci";
import { teacherPaths } from "../utils/paths";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import { useCollege } from "../utils/GlobalContext";
import { backend_url } from "../utils/api";
import { FaBell } from "react-icons/fa";
import { toast } from "react-toastify";

const TeacherHomePage = () => {
  const [showSideBar, setShowSideBar] = React.useState(true);
  const { logout, currentUser, notification } = useCollege();
  const navigate = useNavigate();
  const unread = notification?.filter((n) => !n.read).length ?? 0;

  useEffect(() => {
    if (unread > 0) {
      toast.info(`📢 You have ${unread} unread notification${unread > 1 ? "s" : ""}! Click the bell to view.`, {
        onClick: () => navigate("notifications"),
        autoClose: 5000,
      });
    }
  }, [unread]);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {showSideBar && (
        <div className="w-64 flex-shrink-0 bg-gradient-to-b from-purple-900 to-purple-800 text-white flex flex-col h-screen overflow-y-auto shadow-xl">
          <div className="flex flex-col items-center py-8 px-4 border-b border-purple-700">
            <img src={`${backend_url}/images/${currentUser?.image}`}
              onError={(e) => { e.target.src = "https://cdn-icons-png.flaticon.com/512/149/149071.png"; }}
              alt="user" className="rounded-full w-20 h-20 object-cover border-4 border-purple-300 shadow-lg mb-3" />
            <h2 className="text-base font-bold text-white">{currentUser?.name}</h2>
            <span className="text-xs bg-purple-400 text-white px-3 py-0.5 rounded-full mt-1">Teacher</span>
          </div>
          <nav className="flex-1 py-4 px-2">
            {teacherPaths.map((path) =>
              path.name !== "Logout" && (
                <NavLink key={path.name} to={path.path}
                  className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl mb-1 text-sm font-medium transition-all duration-150 ${isActive ? "bg-purple-400 text-white shadow-md" : "text-purple-100 hover:bg-purple-700 hover:text-white"}`}>
                  <span className="text-lg">{path.icon}</span>
                  <span>{path.name}</span>
                </NavLink>
              )
            )}
          </nav>
          <div className="px-2 pb-4">
            <button onClick={() => { Cookies.remove("token"); Cookies.remove("role"); logout(); window.location.href = "/"; }}
              className="flex items-center gap-3 px-4 py-3 rounded-xl w-full text-sm font-medium text-red-300 hover:bg-red-500/10 hover:text-red-200 transition-all">
              <span className="text-lg">{teacherPaths.find((p) => p.name === "Logout")?.icon}</span>
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm flex-shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setShowSideBar(!showSideBar)} className="p-2 rounded-lg hover:bg-gray-100 transition text-gray-600">
              <CiMenuBurger className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-800">Teacher Dashboard</h1>
              <p className="text-xs text-gray-400">{new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("notifications")} className="relative p-2 rounded-lg hover:bg-gray-100 transition text-gray-600">
              <FaBell className="w-5 h-5" />
              {unread > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold w-4 h-4 rounded-full flex items-center justify-center">{unread}</span>}
            </button>
            <img src={`${backend_url}/images/${currentUser?.image}`}
              onError={(e) => { e.target.src = "https://cdn-icons-png.flaticon.com/512/149/149071.png"; }}
              alt="user" className="w-9 h-9 rounded-full object-cover border-2 border-purple-400 cursor-pointer"
              onClick={() => navigate("profile")} />
            <span className="text-sm font-medium text-gray-700 hidden sm:block">{currentUser?.name}</span>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6 bg-gray-50">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default TeacherHomePage;
