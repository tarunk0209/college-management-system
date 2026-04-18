import React, { useState, useRef } from "react";
import api from "../utils/api";
import { useCollege } from "../utils/GlobalContext";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { FaUserGraduate, FaChalkboardTeacher, FaEye, FaEyeSlash, FaCamera, FaSync } from "react-icons/fa";

const Field = ({ label, error, children, span }) => (
  <div className={`flex flex-col gap-1 ${span ? "sm:col-span-2" : ""}`}>
    <label className="text-sm font-semibold text-gray-700">{label}</label>
    {children}
    {error && <span className="text-red-500 text-xs mt-0.5">{error}</span>}
  </div>
);

const inp = (err) =>
  `w-full border px-3 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 transition ${err ? "border-red-400 bg-red-50" : "border-gray-200"}`;

const generateRollNumber = (role) => {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  const prefix = role === "Teacher" ? "TCH" : "STU";
  return `${prefix}${year}${rand}`;
};

const AddStudent = () => {
  const [form, setForm] = useState({
    name: "", password: "", email: "", mobileNumber: "",
    address: "", role: "", image: null, department: "", rollNumber: "",
    degreeType: "", year: ""
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [preview, setPreview] = useState(null);
  const fileRef = useRef();
  const { bearerHeader, getAllStudents } = useCollege();
  const nav = useNavigate();

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setForm((p) => ({ ...p, [name]: files[0] }));
      setPreview(URL.createObjectURL(files[0]));
    } else {
      setForm((p) => ({ ...p, [name]: value }));
    }
  };

  const handleRoleSelect = (role) => {
    setForm((p) => ({ ...p, role, rollNumber: generateRollNumber(role) }));
    setErrors((p) => ({ ...p, role: "" }));
  };

  const regenerateRoll = () => {
    if (!form.role) { toast.error("Select a role first"); return; }
    setForm((p) => ({ ...p, rollNumber: generateRollNumber(p.role) }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email";
    if (!form.mobileNumber) e.mobileNumber = "Mobile number is required";
    else if (!/^\d{10}$/.test(form.mobileNumber)) e.mobileNumber = "Must be 10 digits";
    if (!form.password) e.password = "Password is required";
    else if (form.password.length < 6) e.password = "Minimum 6 characters";
    if (!form.role) e.role = "Please select a role";
    if (!form.department.trim()) e.department = "Department is required";
    if (!form.address.trim()) e.address = "Address is required";
    if (!form.rollNumber.trim()) e.rollNumber = "Roll number is required";
    if (form.role === "Student") {
      if (!form.degreeType) e.degreeType = "Degree type is required";
      if (!form.year) e.year = "Year is required";
    }
    if (!form.image) e.image = "Profile photo is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    const fd = new FormData();
    fd.append("fullName", form.name);
    fd.append("email", form.email);
    fd.append("password", form.password);
    fd.append("mobileNumber", form.mobileNumber);
    fd.append("address", form.address);
    fd.append("role", form.role);
    fd.append("image", form.image);
    fd.append("department", form.department);
    fd.append("rollNumber", form.rollNumber);
    if (form.degreeType) fd.append("degreeType", form.degreeType);
    if (form.year) fd.append("year", form.year);
    try {
      const res = await api.post("/auth/signup", fd, bearerHeader);
      toast.success(res.data.msg);
      getAllStudents();
      nav(form.role === "Student" ? "/admin/student" : "/admin/faculty");
    } catch (err) {
      toast.error(err.response?.data?.msg || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Register New User</h2>
        <p className="text-gray-500 text-sm mt-1">Add a new student or teacher to the system.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-5">

          {/* Role Picker */}
          <div className="sm:col-span-2">
            <label className="text-sm font-semibold text-gray-700 mb-2 block">Select Role <span className="text-red-500">*</span></label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: "Student", icon: <FaUserGraduate className="w-6 h-6" />, desc: "Enroll as a student", color: "blue" },
                { value: "Teacher", icon: <FaChalkboardTeacher className="w-6 h-6" />, desc: "Register as faculty", color: "purple" },
              ].map((r) => (
                <button key={r.value} type="button" onClick={() => handleRoleSelect(r.value)}
                  className={`flex items-center gap-3 p-4 rounded-xl border-2 transition text-left ${form.role === r.value
                    ? r.color === "blue" ? "border-blue-500 bg-blue-50" : "border-purple-500 bg-purple-50"
                    : "border-gray-200 hover:border-gray-300 bg-gray-50"}`}>
                  <div className={`rounded-xl p-2 ${form.role === r.value ? r.color === "blue" ? "bg-blue-500 text-white" : "bg-purple-500 text-white" : "bg-gray-200 text-gray-500"}`}>
                    {r.icon}
                  </div>
                  <div>
                    <p className={`font-bold text-sm ${form.role === r.value ? r.color === "blue" ? "text-blue-700" : "text-purple-700" : "text-gray-700"}`}>{r.value}</p>
                    <p className="text-xs text-gray-400">{r.desc}</p>
                  </div>
                  {form.role === r.value && <div className={`ml-auto w-5 h-5 rounded-full flex items-center justify-center text-white text-xs ${r.color === "blue" ? "bg-blue-500" : "bg-purple-500"}`}>✓</div>}
                </button>
              ))}
            </div>
            {errors.role && <p className="text-red-500 text-xs mt-1">{errors.role}</p>}
          </div>

          {/* Photo Upload */}
          <div className="sm:col-span-2">
            <label className="text-sm font-semibold text-gray-700 mb-2 block">Profile Photo <span className="text-red-500">*</span></label>
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-20 h-20 rounded-full border-2 border-dashed border-gray-300 overflow-hidden bg-gray-50 flex items-center justify-center">
                  {preview ? <img src={preview} className="w-full h-full object-cover" alt="preview" /> : <FaCamera className="text-gray-400 w-6 h-6" />}
                </div>
                <button type="button" onClick={() => fileRef.current.click()}
                  className="absolute -bottom-1 -right-1 bg-emerald-500 text-white rounded-full p-1.5 shadow-md hover:bg-emerald-600 transition">
                  <FaCamera className="w-3 h-3" />
                </button>
                <input ref={fileRef} type="file" name="image" accept=".png,.jpg,.jpeg" className="hidden" onChange={handleChange} />
              </div>
              <div>
                <p className="text-sm text-gray-600 font-medium">{form.image ? form.image.name : "No photo selected"}</p>
                <p className="text-xs text-gray-400 mt-0.5">JPG, PNG up to 5MB</p>
                {errors.image && <p className="text-red-500 text-xs mt-1">{errors.image}</p>}
              </div>
            </div>
          </div>

          <Field label="Full Name *" error={errors.name}>
            <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="e.g. Rahul Sharma" className={inp(errors.name)} />
          </Field>

          <Field label="Email Address *" error={errors.email}>
            <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="user@example.com" className={inp(errors.email)} />
          </Field>

          <Field label="Mobile Number *" error={errors.mobileNumber}>
            <input type="text" name="mobileNumber" value={form.mobileNumber} onChange={handleChange} placeholder="10-digit number" maxLength={10} className={inp(errors.mobileNumber)} />
          </Field>

          <Field label="Password *" error={errors.password}>
            <div className="relative">
              <input type={showPass ? "text" : "password"} name="password" value={form.password} onChange={handleChange} placeholder="Min 6 characters" className={inp(errors.password)} />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showPass ? <FaEyeSlash className="w-4 h-4" /> : <FaEye className="w-4 h-4" />}
              </button>
            </div>
          </Field>

          <Field label="Department / Branch *" error={errors.department}>
            <input type="text" name="department" value={form.department} onChange={handleChange} placeholder="e.g. CSE, MECH, ECE, MBA" className={inp(errors.department)} />
          </Field>

          {form.role === "Student" && (
            <Field label="Degree Type *" error={errors.degreeType}>
              <select name="degreeType" value={form.degreeType} onChange={handleChange} className={inp(errors.degreeType)}>
                <option value="">Select degree type</option>
                {["B.Tech", "M.Tech", "MBA", "BCA", "MCA", "B.Sc", "M.Sc", "B.Com", "B.E", "Diploma"].map(d => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </Field>
          )}

          {form.role === "Student" && (
            <Field label="Year *" error={errors.year}>
              <select name="year" value={form.year} onChange={handleChange} className={inp(errors.year)}>
                <option value="">Select year</option>
                {["1st Year", "2nd Year", "3rd Year", "4th Year"].map(y => (
                  <option key={y}>{y}</option>
                ))}
              </select>
            </Field>
          )}

          {/* Roll Number with auto-generate */}
          <Field label="Roll Number *" error={errors.rollNumber}>
            <div className="flex gap-2">
              <input type="text" name="rollNumber" value={form.rollNumber} onChange={handleChange}
                placeholder="e.g. STU20251234 or enter manually"
                className={`flex-1 border px-3 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 transition font-mono ${errors.rollNumber ? "border-red-400 bg-red-50" : "border-gray-200"}`} />
              <button type="button" onClick={regenerateRoll} title="Auto-generate roll number"
                className="px-3 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border border-emerald-200 rounded-xl transition">
                <FaSync className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">Click 🔄 to auto-generate, or type manually</p>
          </Field>

          <Field label="Address *" error={errors.address} span>
            <textarea name="address" value={form.address} onChange={handleChange} placeholder="Full address" rows={2} className={inp(errors.address)} />
          </Field>

          <div className="sm:col-span-2">
            <button type="submit" disabled={loading}
              className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition shadow-sm flex items-center justify-center gap-2 text-base">
              {loading
                ? <><svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" /></svg> Registering...</>
                : `Register ${form.role || "User"}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddStudent;
