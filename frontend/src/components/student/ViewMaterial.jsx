import React, { useState } from "react";
import { FaFileDownload, FaFilePdf, FaSearch } from "react-icons/fa";
import { useCollege } from "../utils/GlobalContext";
import { backend_url } from "../utils/api";

const ViewMaterial = () => {
  const { allMaterial } = useCollege();
  const [search, setSearch] = useState("");

  const filtered = allMaterial?.filter(
    (m) =>
      m.name?.toLowerCase().includes(search.toLowerCase()) ||
      m.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Study Materials</h2>
        <p className="text-gray-500 text-sm mt-1">{allMaterial?.length ?? 0} documents available</p>
      </div>

      <div className="relative mb-5">
        <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
        <input
          type="text"
          placeholder="Search materials..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
      </div>

      {!filtered?.length && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center text-gray-400">
          No materials found.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered?.map((item, index) => (
          <div key={item.id || index} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4 hover:shadow-md transition">
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <FaFilePdf className="text-red-500 w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-gray-800 text-sm truncate">{item.name}</h3>
              <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{item.description}</p>
            </div>
            <a
              href={`${backend_url}/documents/${item.file}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-shrink-0 flex items-center gap-1.5 bg-blue-500 hover:bg-blue-600 text-white text-xs font-semibold px-3 py-2 rounded-xl transition"
            >
              <FaFileDownload className="w-3.5 h-3.5" /> Download
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ViewMaterial;
