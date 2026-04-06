import React, { useState } from "react";
import { FaTrash, FaSearch, FaPlus } from "react-icons/fa";
import { Link } from "react-router-dom";
import { useCollege } from "../utils/GlobalContext";
import api, { backend_url } from "../utils/api";
import { toast } from "react-toastify";

const ViewBooksAdmin = () => {
  const [search, setSearch] = useState("");
  const { getAllBooks, allBooks, bearerHeader, role } = useCollege();

  const filtered = allBooks?.filter((b) =>
    b.bookName?.toLowerCase().includes(search.toLowerCase()) ||
    b.category?.toLowerCase().includes(search.toLowerCase())
  );

  const deleteBook = async (id) => {
    if (!window.confirm("Delete this book?")) return;
    try {
      await api.delete(`/college/delete/book/${id}`, bearerHeader);
      toast.success("Book deleted");
      getAllBooks();
    } catch {
      toast.error("Failed to delete book");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Library Books</h2>
          <p className="text-gray-500 text-sm mt-1">{allBooks?.length ?? 0} books available</p>
        </div>
        {role === "Admin" && (
          <Link to="/admin/add-books" className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold px-4 py-2 rounded-xl transition shadow-sm">
            <FaPlus /> Add Book
          </Link>
        )}
      </div>

      <div className="relative mb-5">
        <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search by name or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {filtered?.length === 0 && (
          <p className="col-span-4 text-center py-10 text-gray-400">No books found.</p>
        )}
        {filtered?.map((item) => (
          <div key={item.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition">
            <img
              src={`${backend_url}/books/${item.book}`}
              onError={(e) => { e.target.src = "https://via.placeholder.com/200x200?text=Book"; }}
              className="w-full h-48 object-cover"
              alt={item.bookName}
            />
            <div className="p-4">
              <h3 className="font-bold text-gray-800 text-sm truncate">{item.bookName}</h3>
              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full mt-1 inline-block">{item.category}</span>
              <p className="text-xs text-gray-500 mt-2 line-clamp-2">{item.description}</p>
              <p className="text-xs text-gray-400 mt-1">ISBN: {item.isbnNumber}</p>
              {role === "Admin" && (
                <button onClick={() => deleteBook(item.id)} className="mt-3 flex items-center gap-1 text-xs text-red-500 hover:text-red-700 transition">
                  <FaTrash /> Remove
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ViewBooksAdmin;
