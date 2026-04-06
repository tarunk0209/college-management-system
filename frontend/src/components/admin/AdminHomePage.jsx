import React from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { adminPaths } from "../utils/paths";
import { CiMenuBurger } from "react-icons/ci";
import { useCollege } from "../utils/GlobalContext";
import { backend_url } from "../utils/api";
import Cookies from "js-cookie";
import { FaBell } from "react-icons/fa";

const AdminHomePage = () => {
  const { currentUser, logout, notification } = useCollege();
  const [showSideBar, setShowSideBar] = React.useState(true);
  const navigate = useNavigate();
  const unread = notification?.filter((n) => !n.read).length ?? 0;

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {showSideBar && (
        <div className="w-64 flex-shrink-0 bg-gradient-to-b from-gray-900 to-gray-800 text-white flex flex-col h-screen overflow-y-auto shadow-xl">
          <div className="flex flex-col items-center py-8 px-4 border-b border-gray-700">
            <img
              src={`${backend_url}/images/${currentUser?.image}`}
              onError={(e) => { e.target.src = "https://cdn-icons-png.flaticon.com/512/149/149071.png"; }}
              alt="user" className="rounded-full w-20 h-20 object-cover border-4 border-emerald-400 shadow-lg mb-3"
            />
            <h2 className="text-base font-bold text-white">{currentUser?.name}</h2>
            <span className="text-xs bg-emerald-500 text-white px-3 py-0.5 rounded-full mt-1">Admin</span>
          </div>
          <nav className="flex-1 py-4 px-2">
            {adminPaths.map((path) =>
              path.name !== "Logout" && (
                <NavLink key={path.name} to={path.path}
                  className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl mb-1 text-sm font-medium transition-all duration-150 ${isActive ? "bg-emerald-500 text-white shadow-md" : "text-gray-300 hover:bg-gray-700 hover:text-white"}`}>
                  <span className="text-lg">{path.icon}</span>
                  <span>{path.name}</span>
                </NavLink>
              )
            )}
          </nav>
          <div className="px-2 pb-4">
            <button onClick={() => { Cookies.remove("token"); Cookies.remove("role"); logout(); window.location.href = "/"; }}
              className="flex items-center gap-3 px-4 py-3 rounded-xl w-full text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all">
              <span className="text-lg">{adminPaths.find((p) => p.name === "Logout")?.icon}</span>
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
              <h1 className="text-xl font-bold text-gray-800">Admin Dashboard</h1>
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
              alt="user" className="w-9 h-9 rounded-full object-cover border-2 border-emerald-400 cursor-pointer"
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

export default AdminHomePage;
