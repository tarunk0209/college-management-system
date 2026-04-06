import React, { useState } from "react";
import api from "./utils/api";
import Cookies from "js-cookie";
import { FaEye, FaEyeSlash, FaUserShield, FaChalkboardTeacher, FaUserGraduate } from "react-icons/fa";
import { MdEmail, MdLock } from "react-icons/md";

const roles = [
  { key: "Admin", label: "Admin", icon: <FaUserShield className="w-5 h-5" />, color: "emerald", redirect: "/admin" },
  { key: "Teacher", label: "Teacher", icon: <FaChalkboardTeacher className="w-5 h-5" />, color: "purple", redirect: "/teacher" },
  { key: "Student", label: "Student", icon: <FaUserGraduate className="w-5 h-5" />, color: "blue", redirect: "/student" },
];

const colorMap = {
  emerald: { bg: "bg-emerald-500", hover: "hover:bg-emerald-600", ring: "focus:ring-emerald-400", tab: "bg-emerald-500 text-white", grad: "from-emerald-500 to-teal-600" },
  purple: { bg: "bg-purple-500", hover: "hover:bg-purple-600", ring: "focus:ring-purple-400", tab: "bg-purple-500 text-white", grad: "from-purple-600 to-purple-800" },
  blue: { bg: "bg-blue-500", hover: "hover:bg-blue-600", ring: "focus:ring-blue-400", tab: "bg-blue-500 text-white", grad: "from-blue-600 to-blue-800" },
};

const Login = () => {
  const [selectedRole, setSelectedRole] = useState("Admin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const role = roles.find((r) => r.key === selectedRole);
  const colors = colorMap[role.color];

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/auth/login", { email, password });
      const returnedRole = res.data.role;
      if (returnedRole !== selectedRole) {
        setError(`This account is not a ${selectedRole}. Please select the correct role.`);
        setLoading(false);
        return;
      }
      Cookies.set("token", res.data.token);
      Cookies.set("role", returnedRole);
      window.location.href = role.redirect;
    } catch {
      setError("Invalid email or password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 via-white to-slate-200 p-4">
      <div className="flex w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden">
        {/* Left Panel */}
        <div className={`hidden md:flex flex-col justify-center items-center w-5/12 bg-gradient-to-br ${colors.grad} p-12 text-white`}>
          <div className="bg-white/20 rounded-full p-6 mb-6">{React.cloneElement(role.icon, { className: "w-16 h-16 text-white" })}</div>
          <h1 className="text-3xl font-bold mb-3 text-center">College Management</h1>
          <p className="text-white/80 text-center text-sm leading-relaxed mb-8">
            A unified platform for managing academic activities, attendance, assignments, and more.
          </p>
          <div className="w-full space-y-3">
            {["Manage Students & Teachers", "Track Attendance", "Assignments & Grades", "Library & Materials", "Fee Management"].map((f) => (
              <div key={f} className="flex items-center gap-2 text-sm text-white/90">
                <span className="w-1.5 h-1.5 rounded-full bg-white/70 flex-shrink-0" />
                {f}
              </div>
            ))}
          </div>
        </div>

        {/* Right Panel */}
        <div className="w-full md:w-7/12 bg-white p-10 flex flex-col justify-center">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Welcome Back</h2>
            <p className="text-gray-500 text-sm mt-1">Sign in to your account</p>
          </div>

          {/* Role Tabs */}
          <div className="flex gap-2 mb-6 bg-gray-100 p-1 rounded-xl">
            {roles.map((r) => (
              <button
                key={r.key}
                onClick={() => { setSelectedRole(r.key); setError(""); }}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all ${selectedRole === r.key ? colorMap[r.color].tab + " shadow-md" : "text-gray-500 hover:text-gray-700"}`}
              >
                {r.icon} {r.label}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl flex items-center gap-2">
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Email Address</label>
              <div className="relative">
                <MdEmail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" required
                  className={`w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 ${colors.ring} transition`} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Password</label>
              <div className="relative">
                <MdLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required
                  className={`w-full pl-10 pr-10 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 ${colors.ring} transition`} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPassword ? <FaEyeSlash className="w-4 h-4" /> : <FaEye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading}
              className={`w-full ${colors.bg} ${colors.hover} disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition shadow-md flex items-center justify-center gap-2 mt-2`}>
              {loading ? <><svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" /></svg> Signing in...</> : `Sign in as ${selectedRole}`}
            </button>
          </form>

          <p className="text-center text-xs text-gray-400 mt-8">© {new Date().getFullYear()} College Management System</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
