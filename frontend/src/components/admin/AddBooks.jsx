import React, { useState } from "react";
import api from "../utils/api";
import { useCollege } from "../utils/GlobalContext";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const DEGREE_TYPES = ["B.Tech", "M.Tech", "MBA", "BCA", "MCA", "B.Sc", "M.Sc", "B.Com", "Other"];

const AddBooks = () => {
  const [form, setForm] = useState({ bookName: "", description: "", isbnNumber: "", category: "", author: "", degreeType: "B.Tech", book: null });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { bearerHeader, getAllBooks } = useCollege();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setForm((p) => ({ ...p, [name]: files ? files[0] : value }));
  };

  const validate = () => {
    const e = {};
    if (!form.bookName) e.bookName = "Book name is required";
    if (!form.isbnNumber) e.isbnNumber = "ISBN is required";
    if (!form.category) e.category = "Category is required";
    if (!form.book) e.book = "Book image is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    const formData = new FormData();
    Object.entries(form).forEach(([k, v]) => { if (v) formData.append(k, v); });
    try {
      await api.post("/college/library/add/books", formData, bearerHeader);
      toast.success("Book added successfully!");
      getAllBooks();
      navigate("/admin/library");
    } catch {
      toast.error("Failed to add book");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Add Book</h2>
        <p className="text-gray-500 text-sm mt-1">Add a new book to the library.</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
        <form onSubmit={handleSubmit} className="space-y-4">
          {[
            ["bookName", "Book Name *", "text", "e.g. Fluid Mechanics"],
            ["isbnNumber", "ISBN Number *", "text", "e.g. 978-0-13-601926-4"],
            ["category", "Subject / Category *", "text", "e.g. Engineering, Research"],
            ["author", "Author Name", "text", "e.g. R.K. Bansal"],
          ].map(([name, label, type, ph]) => (
            <div key={name}>
              <label className="text-sm font-semibold text-gray-700 mb-1 block">{label}</label>
              <input type={type} name={name} value={form[name]} onChange={handleChange} placeholder={ph}
                className={`w-full border px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 ${errors[name] ? "border-red-400" : "border-gray-200"}`} />
              {errors[name] && <p className="text-red-500 text-xs mt-1">{errors[name]}</p>}
            </div>
          ))}

          <div>
            <label className="text-sm font-semibold text-gray-700 mb-1 block">Degree Type</label>
            <select name="degreeType" value={form.degreeType} onChange={handleChange}
              className="w-full border border-gray-200 px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400">
              {DEGREE_TYPES.map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-700 mb-1 block">Book Cover Image *</label>
            <input type="file" name="book" accept=".png,.jpg,.jpeg" onChange={handleChange}
              className={`w-full border px-4 py-2.5 rounded-xl text-sm focus:outline-none ${errors.book ? "border-red-400" : "border-gray-200"}`} />
            {errors.book && <p className="text-red-500 text-xs mt-1">{errors.book}</p>}
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-700 mb-1 block">Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={3}
              placeholder="Brief description of the book..."
              className="w-full border border-gray-200 px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 resize-none" />
          </div>

          <button type="submit" disabled={loading}
            className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 text-white font-bold py-3 rounded-xl transition flex items-center justify-center gap-2">
            {loading ? <><svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg> Adding...</> : "Add Book"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddBooks;
