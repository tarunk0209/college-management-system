import React, { useState } from "react";
import api from "../utils/api";
import { useCollege } from "../utils/GlobalContext";
import { toast } from "react-toastify";
import { FaFileUpload, FaFilePdf } from "react-icons/fa";

const UploadMaterial = () => {
  const [data, setData] = useState({ name: "", file: null, description: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { bearerHeader } = useCollege();

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setData(p => ({ ...p, [name]: files ? files[0] : value }));
  };

  const validate = () => {
    const e = {};
    if (!data.name.trim()) e.name = "Title is required";
    if (!data.file) e.file = "Please select a PDF file";
    if (!data.description.trim()) e.description = "Description is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("file", data.file);
    formData.append("description", data.description);
    try {
      await api.post("/college/upload/materials", formData, bearerHeader);
      toast.success("Material uploaded successfully!");
      setData({ name: "", file: null, description: "" });
      setErrors({});
      // reset file input
      document.getElementById("material-file").value = "";
    } catch {
      toast.error("Failed to upload material");
    } finally { setLoading(false); }
  };

  const inp = (err) => `w-full border px-3 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 transition ${err ? "border-red-400 bg-red-50" : "border-gray-200"}`;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6 flex items-center gap-3">
        <FaFileUpload className="text-purple-500 w-7 h-7" />
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Upload Study Material</h2>
          <p className="text-gray-500 text-sm">Share notes and resources with students</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-700">Title *</label>
            <input type="text" name="name" value={data.name} onChange={handleChange} placeholder="e.g. Data Structures Notes - Unit 1" className={inp(errors.name)} />
            {errors.name && <span className="text-red-500 text-xs">{errors.name}</span>}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-700">PDF File *</label>
            <div className={`border-2 border-dashed rounded-xl p-6 text-center transition ${errors.file ? "border-red-400 bg-red-50" : "border-gray-300 hover:border-purple-400"}`}>
              <FaFilePdf className="text-red-400 w-8 h-8 mx-auto mb-2" />
              <p className="text-sm text-gray-500 mb-2">{data.file ? data.file.name : "Click to select a PDF file"}</p>
              <input id="material-file" type="file" name="file" accept="application/pdf" onChange={handleChange} className="hidden" />
              <button type="button" onClick={() => document.getElementById("material-file").click()}
                className="bg-purple-100 hover:bg-purple-200 text-purple-700 font-semibold text-sm px-4 py-2 rounded-xl transition">
                Browse File
              </button>
            </div>
            {errors.file && <span className="text-red-500 text-xs">{errors.file}</span>}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-700">Description *</label>
            <textarea name="description" value={data.description} onChange={handleChange} rows={4} placeholder="Describe what this material covers..." className={inp(errors.description)} />
            {errors.description && <span className="text-red-500 text-xs">{errors.description}</span>}
          </div>

          <button type="submit" disabled={loading}
            className="w-full bg-purple-500 hover:bg-purple-600 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition flex items-center justify-center gap-2">
            {loading ? <><svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg> Uploading...</> : <><FaFileUpload className="w-4 h-4" /> Upload Material</>}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UploadMaterial;
