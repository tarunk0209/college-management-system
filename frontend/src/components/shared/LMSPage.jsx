import React, { useState, useEffect } from "react";
import { FaPlay, FaFileAlt, FaClipboardList, FaLock, FaCheckCircle, FaStar, FaClock, FaPlus, FaTrash } from "react-icons/fa";
import { MdOndemandVideo, MdQuiz } from "react-icons/md";
import { toast } from "react-toastify";

const initialCourses = [
  {
    id: 1, title: "Data Structures & Algorithms", instructor: "Dr. Ramesh Kumar", category: "CSE",
    thumbnail: "https://via.placeholder.com/300x160/3B82F6/ffffff?text=DSA",
    rating: 4.8, students: 120, duration: "24 hrs", progress: 65,
    lectures: [
      { id: 1, title: "Introduction to Arrays", duration: "45 min", type: "video", completed: true },
      { id: 2, title: "Linked Lists", duration: "55 min", type: "video", completed: true },
      { id: 3, title: "Stacks & Queues", duration: "50 min", type: "video", completed: false },
      { id: 4, title: "DSA Notes - Chapter 1", type: "notes", completed: true },
      { id: 5, title: "Mid-term Quiz", type: "quiz", completed: false, questions: 10 },
    ]
  },
  {
    id: 2, title: "Database Management Systems", instructor: "Prof. Sunita Sharma", category: "CSE",
    thumbnail: "https://via.placeholder.com/300x160/8B5CF6/ffffff?text=DBMS",
    rating: 4.6, students: 98, duration: "18 hrs", progress: 30,
    lectures: [
      { id: 1, title: "ER Diagrams", duration: "40 min", type: "video", completed: true },
      { id: 2, title: "Normalization", duration: "60 min", type: "video", completed: false },
      { id: 3, title: "SQL Basics Quiz", type: "quiz", completed: false, questions: 15 },
    ]
  },
  {
    id: 3, title: "Engineering Mathematics", instructor: "Dr. Priya Nair", category: "Common",
    thumbnail: "https://via.placeholder.com/300x160/10B981/ffffff?text=MATH",
    rating: 4.5, students: 200, duration: "30 hrs", progress: 0,
    lectures: [
      { id: 1, title: "Matrices & Determinants", duration: "50 min", type: "video", completed: false },
      { id: 2, title: "Differential Equations", duration: "65 min", type: "video", completed: false },
    ]
  },
];

const typeIcons = { video: <FaPlay className="w-3 h-3" />, notes: <FaFileAlt className="w-3 h-3" />, quiz: <MdQuiz className="w-3 h-3" /> };
const typeColors = { video: "bg-blue-100 text-blue-600", notes: "bg-green-100 text-green-600", quiz: "bg-purple-100 text-purple-600" };

const LMS_KEY = "cms_lms_courses";

const LMSPage = ({ isAdmin }) => {
  const [courses, setCourses] = useState(() => {
    try { const s = localStorage.getItem(LMS_KEY); return s ? JSON.parse(s) : initialCourses; } catch { return initialCourses; }
  });
  const [selected, setSelected] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [quizActive, setQuizActive] = useState(false);
  const [quizScore, setQuizScore] = useState(null);
  const [form, setForm] = useState({ title: "", instructor: "", category: "", duration: "" });

  useEffect(() => { localStorage.setItem(LMS_KEY, JSON.stringify(courses)); }, [courses]);

  const markComplete = (courseId, lectureId) => {
    setCourses(p => p.map(c => c.id === courseId ? {
      ...c,
      lectures: c.lectures.map(l => l.id === lectureId ? { ...l, completed: true } : l),
      progress: Math.round((c.lectures.filter(l => l.completed || l.id === lectureId).length / c.lectures.length) * 100)
    } : c));
    toast.success("Marked as complete!");
  };

  const startQuiz = (lesson) => { setActiveLesson(lesson); setQuizActive(true); setQuizScore(null); };
  const submitQuiz = () => { const score = Math.floor(Math.random() * 4) + 7; setQuizScore(score); setQuizActive(false); toast.success(`Quiz submitted! Score: ${score}/${activeLesson.questions}`); };

  const addCourse = (e) => {
    e.preventDefault();
    if (!form.title || !form.instructor) { toast.error("Fill required fields"); return; }
    setCourses(p => [...p, { ...form, id: Date.now(), thumbnail: `https://via.placeholder.com/300x160/6366F1/ffffff?text=${encodeURIComponent(form.title.slice(0,4))}`, rating: 0, students: 0, duration: form.duration || "N/A", progress: 0, lectures: [] }]);
    setForm({ title: "", instructor: "", category: "", duration: "" });
    setShowForm(false);
    toast.success("Course added!");
  };

  const deleteCourse = (id) => { if (window.confirm("Delete this course?")) { setCourses(p => p.filter(c => c.id !== id)); if (selected?.id === id) setSelected(null); toast.success("Course deleted"); } };

  if (selected) return (
    <div>
      <button onClick={() => setSelected(null)} className="flex items-center gap-2 text-blue-500 hover:text-blue-700 font-semibold text-sm mb-5">← Back to Courses</button>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <img src={selected.thumbnail} alt={selected.title} className="w-full h-48 object-cover" />
            <div className="p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-1">{selected.title}</h2>
              <p className="text-gray-500 text-sm mb-3">by {selected.instructor} • {selected.category}</p>
              <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                <span className="flex items-center gap-1"><FaStar className="text-yellow-400" />{selected.rating}</span>
                <span>{selected.students} students</span>
                <span className="flex items-center gap-1"><FaClock className="text-gray-400" />{selected.duration}</span>
              </div>
              <div className="mb-2 flex justify-between text-sm"><span className="text-gray-600">Progress</span><span className="font-bold text-blue-600">{selected.progress}%</span></div>
              <div className="w-full bg-gray-200 rounded-full h-2"><div className="bg-blue-500 h-2 rounded-full" style={{ width: `${selected.progress}%` }} /></div>
            </div>
          </div>

          {quizActive && (
            <div className="bg-white rounded-2xl border border-purple-200 shadow-sm p-6 mt-4">
              <h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2"><MdQuiz className="text-purple-500" /> {activeLesson?.title}</h3>
              <p className="text-gray-500 text-sm mb-4">{activeLesson?.questions} questions • Time limit: 15 minutes</p>
              <div className="space-y-3 mb-4">
                {Array.from({ length: Math.min(3, activeLesson?.questions || 3) }).map((_, i) => (
                  <div key={i} className="bg-gray-50 rounded-xl p-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">Q{i + 1}. Sample question {i + 1}?</p>
                    <div className="grid grid-cols-2 gap-2">
                      {["Option A", "Option B", "Option C", "Option D"].map(o => (
                        <label key={o} className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer hover:text-blue-600">
                          <input type="radio" name={`q${i}`} className="accent-blue-500" /> {o}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={submitQuiz} className="bg-purple-500 hover:bg-purple-600 text-white font-semibold px-6 py-2 rounded-xl text-sm transition">Submit Quiz</button>
            </div>
          )}

          {quizScore !== null && (
            <div className="bg-green-50 border border-green-200 rounded-2xl p-6 mt-4 text-center">
              <FaCheckCircle className="text-green-500 w-10 h-10 mx-auto mb-2" />
              <h3 className="font-bold text-gray-800 text-lg">Quiz Completed!</h3>
              <p className="text-3xl font-bold text-green-600 mt-2">{quizScore}/{activeLesson?.questions}</p>
              <p className="text-gray-500 text-sm mt-1">{quizScore >= 7 ? "Excellent work! 🎉" : "Keep practicing!"}</p>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h3 className="font-bold text-gray-700 mb-4">Course Content ({selected.lectures.length} lessons)</h3>
          <div className="space-y-2">
            {selected.lectures.map(l => (
              <div key={l.id} className={`flex items-center gap-3 p-3 rounded-xl border transition cursor-pointer ${l.completed ? "bg-green-50 border-green-200" : "bg-gray-50 border-gray-200 hover:border-blue-300"}`}
                onClick={() => l.type === "quiz" ? startQuiz(l) : setActiveLesson(l)}>
                <div className={`rounded-lg p-1.5 ${typeColors[l.type]}`}>{typeIcons[l.type]}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{l.title}</p>
                  {l.duration && <p className="text-xs text-gray-400">{l.duration}</p>}
                  {l.questions && <p className="text-xs text-gray-400">{l.questions} questions</p>}
                </div>
                {l.completed ? <FaCheckCircle className="text-green-500 w-4 h-4 flex-shrink-0" /> : <FaLock className="text-gray-300 w-3 h-3 flex-shrink-0" />}
              </div>
            ))}
          </div>
          {!isAdmin && selected.lectures.some(l => !l.completed) && (
            <button onClick={() => { const next = selected.lectures.find(l => !l.completed); if (next) markComplete(selected.id, next.id); }}
              className="w-full mt-4 bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2.5 rounded-xl text-sm transition">
              Continue Learning
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <MdOndemandVideo className="text-blue-500 w-7 h-7" />
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Online Learning (LMS)</h2>
            <p className="text-gray-500 text-sm">{courses.length} courses available</p>
          </div>
        </div>
        {isAdmin && <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white font-semibold px-4 py-2 rounded-xl transition text-sm"><FaPlus /> Add Course</button>}
      </div>

      {showForm && isAdmin && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
          <h3 className="font-bold text-gray-700 mb-4">Add New Course</h3>
          <form onSubmit={addCourse} className="grid grid-cols-2 gap-4">
            {[["title","Course Title *"],["instructor","Instructor *"],["category","Category"],["duration","Duration"]].map(([k,l]) => (
              <div key={k}>
                <label className="text-xs font-semibold text-gray-600 mb-1 block">{l}</label>
                <input value={form[k]} onChange={e => setForm(p=>({...p,[k]:e.target.value}))} placeholder={l}
                  className="w-full border border-gray-200 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
              </div>
            ))}
            <div className="col-span-2 flex gap-3">
              <button type="submit" className="bg-blue-500 hover:bg-blue-600 text-white font-semibold px-6 py-2 rounded-xl text-sm">Add Course</button>
              <button type="button" onClick={() => setShowForm(false)} className="bg-gray-100 text-gray-700 font-semibold px-6 py-2 rounded-xl text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {courses.map(c => (
          <div key={c.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition">
            <div className="relative cursor-pointer" onClick={() => setSelected(c)}>
              <img src={c.thumbnail} alt={c.title} className="w-full h-36 object-cover" />
              <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 hover:opacity-100 transition">
                <div className="bg-white rounded-full p-3"><FaPlay className="text-blue-500 w-5 h-5" /></div>
              </div>
              {c.progress > 0 && <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-300"><div className="bg-blue-500 h-1" style={{ width: `${c.progress}%` }} /></div>}
            </div>
            <div className="p-4">
              <span className="text-xs bg-blue-100 text-blue-700 font-semibold px-2 py-0.5 rounded-full">{c.category}</span>
              <h3 className="font-bold text-gray-800 mt-2 mb-1 line-clamp-2 cursor-pointer hover:text-blue-600" onClick={() => setSelected(c)}>{c.title}</h3>
              <p className="text-xs text-gray-500 mb-3">{c.instructor}</p>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span className="flex items-center gap-1"><FaStar className="text-yellow-400" />{c.rating || "New"}</span>
                <span>{c.lectures.length} lessons</span>
                <span className="flex items-center gap-1"><FaClock className="text-gray-400" />{c.duration}</span>
              </div>
              {c.progress > 0 && <p className="text-xs text-blue-600 font-semibold mt-2">{c.progress}% complete</p>}
              <div className="flex gap-2 mt-3">
                <button onClick={() => setSelected(c)} className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 rounded-xl text-xs transition">
                  {c.progress > 0 ? "Continue" : "Start Learning"}
                </button>
                {isAdmin && <button onClick={() => deleteCourse(c.id)} className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-500 transition"><FaTrash className="w-3 h-3" /></button>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LMSPage;
