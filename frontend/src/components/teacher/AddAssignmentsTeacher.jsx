import React, { useState } from "react";
import { useCollege } from "../utils/GlobalContext";
import api from "../utils/api";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { MdAssignment } from "react-icons/md";

const inp = (err) => `w-full border px-3 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 transition ${err ? "border-red-400 bg-red-50" : "border-gray-200"}`;

const AddAssignmentsTeacher = () => {
  const [data, setData] = useState({ title: "", assignmentType: "", dueDate: "", department: "", pdfFile: null, description: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { bearerHeader } = useCollege();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setData(p => ({ ...p, [name]: files ? files[0] : value }));
  };

  const validate = () => {
    const e = {};
    if (!data.title.trim()) e.title = "Title is required";
    if (!data.department.trim()) e.department = "Department is required";
    if (!data.dueDate) e.dueDate = "Due date is required";
    if (!data.description.trim()) e.description = "Description is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("description", data.description);
    formData.append("dueDate", data.dueDate);
    formData.append("assignmentType", data.assignmentType);
    formData.append("department", data.department);
    if (data.pdfFile) formData.append("pdfFile", data.pdfFile);
    try {
      await api.post("/college/add/assignment", formData, bearerHeader);
      toast.success("Assignment added successfully");
      navigate("/teacher/assignments");
    } catch {
      toast.error("Failed to add assignment");
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6 flex items-center gap-3">
        <MdAssignment className="text-purple-500 w-7 h-7" />
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Add Assignment</h2>
          <p className="text-gray-500 text-sm">Create a new assignment for students</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-700">Title *</label>
            <input type="text" name="title" value={data.title} onChange={handleChange} placeholder="e.g. Data Structures Assignment 1" className={inp(errors.title)} />
            {errors.title && <span className="text-red-500 text-xs">{errors.title}</span>}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-700">Assignment Type</label>
            <input type="text" name="assignmentType" value={data.assignmentType} onChange={handleChange} placeholder="e.g. Lab, Theory, Project" className={inp(false)} />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-700">Department *</label>
            <input type="text" name="department" value={data.department} onChange={handleChange} placeholder="e.g. CSE, MECH" className={inp(errors.department)} />
            {errors.department && <span className="text-red-500 text-xs">{errors.department}</span>}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-700">Due Date *</label>
            <input type="date" name="dueDate" value={data.dueDate} onChange={handleChange} min={new Date().toISOString().split("T")[0]} className={inp(errors.dueDate)} />
            {errors.dueDate && <span className="text-red-500 text-xs">{errors.dueDate}</span>}
          </div>

          <div className="flex flex-col gap-1 sm:col-span-2">
            <label className="text-sm font-semibold text-gray-700">Upload PDF (optional)</label>
            <input type="file" name="pdfFile" accept=".pdf" onChange={handleChange} className="w-full border border-gray-200 px-3 py-2 rounded-xl text-sm focus:outline-none" />
          </div>

          <div className="flex flex-col gap-1 sm:col-span-2">
            <label className="text-sm font-semibold text-gray-700">Description *</label>
            <textarea name="description" value={data.description} onChange={handleChange} rows={4} placeholder="Describe the assignment requirements..." className={inp(errors.description)} />
            {errors.description && <span className="text-red-500 text-xs">{errors.description}</span>}
          </div>

          <div className="sm:col-span-2">
            <button type="submit" disabled={loading}
              className="w-full bg-purple-500 hover:bg-purple-600 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition flex items-center justify-center gap-2">
              {loading ? <><svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg> Adding...</> : "Add Assignment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddAssignmentsTeacher;
