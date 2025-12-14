// frontend/src/pages/FabulousDashboard.jsx
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Sun,
  Moon,
  PlusCircle,
  CheckCircle,
  Trash2,
  Search,
  User,
} from "lucide-react";
import api from "../utils/api";
import { useAuth } from "../auth/AuthContext";

export default function FabulousDashboard() {
  const { token, user, setUser } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [showProfile, setShowProfile] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    fetchTasks();
    // eslint-disable-next-line
  }, [q, filter]);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const params = {};
      if (q) params.q = q;
      if (filter !== "all") params.status = filter;
      const res = await api.get("/tasks", { token, params });
      setTasks(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addTask = (task) => setTasks((p) => [task, ...p]);
  const updateTaskLocal = (task) =>
    setTasks((p) => p.map((t) => (t._id === task._id ? task : t)));
  const removeTaskLocal = (id) =>
    setTasks((p) => p.filter((t) => t._id !== id));

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <div className="max-w-[1400px] mx-auto px-4 py-6">
        <Header
          user={user}
          dark={dark}
          setDark={setDark}
          onOpenProfile={() => setShowProfile(true)}
        />

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* SIDEBAR */}
          <aside className="lg:col-span-1 space-y-6">
            <Card>
              <ProfileCard user={user} onEdit={() => setShowProfile(true)} />
            </Card>

            <Card>
              <h3 className="section-title">Create Task</h3>
              <FabulousTaskForm token={token} onCreate={addTask} />
            </Card>

            <Card>
              <h3 className="section-title">Filters</h3>
              <input
                placeholder="Search tasks..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="input"
              />
              <div className="grid grid-cols-3 gap-2 mt-3">
                <FilterBtn
                  active={filter === "all"}
                  onClick={() => setFilter("all")}
                >
                  All
                </FilterBtn>
                <FilterBtn
                  active={filter === "pending"}
                  onClick={() => setFilter("pending")}
                >
                  Pending
                </FilterBtn>
                <FilterBtn
                  active={filter === "completed"}
                  onClick={() => setFilter("completed")}
                >
                  Completed
                </FilterBtn>
              </div>
            </Card>

            <Card className="hidden lg:block">
              <Credits />
            </Card>
          </aside>

          {/* MAIN CONTENT */}
          <main className="lg:col-span-3 bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Tasks</h2>
              <span className="text-sm text-[var(--text-muted)]">
                {loading ? "Loading..." : `${tasks.length} tasks`}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {loading ? (
                <SkeletonList />
              ) : tasks.length === 0 ? (
                <EmptyState />
              ) : (
                tasks.map((t) => (
                  <TaskCard
                    key={t._id}
                    task={t}
                    token={token}
                    onUpdate={updateTaskLocal}
                    onDelete={removeTaskLocal}
                  />
                ))
              )}
            </div>
          </main>
        </div>
      </div>

      {showProfile && (
        <ProfileModal
          user={user}
          token={token}
          onClose={() => setShowProfile(false)}
          setUser={setUser}
        />
      )}
    </div>
  );
}

/* ---------- UI HELPERS ---------- */

function Card({ children, className = "" }) {
  return (
    <div
      className={`bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 ${className}`}
    >
      {children}
    </div>
  );
}

function FilterBtn({ active, children, ...props }) {
  return (
    <button
      {...props}
      className={`py-2 rounded-md text-sm font-medium transition
        ${
          active
            ? "bg-indigo-600 text-white"
            : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300"
        }`}
    >
      {children}
    </button>
  );
}

/* ---------- HEADER ---------- */

function Header({ user, dark, setDark, onOpenProfile }) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-bold text-indigo-600">PrimeTrade</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Your productivity dashboard
        </p>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={() => setDark(!dark)}
          className="icon-btn"
          title="Toggle theme"
        >
          {dark ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        <button onClick={onOpenProfile} className="profile-btn">
          <User size={16} />
          <span className="hidden sm:inline">{user?.name}</span>
        </button>
      </div>
    </div>
  );
}

/* ---------- PROFILE CARD ---------- */

function ProfileCard({ user, onEdit }) {
  return (
    <div className="flex items-center gap-4">
      <div className="avatar">
        {user?.name?.[0]?.toUpperCase() || "U"}
      </div>
      <div>
        <div className="font-semibold">{user?.name}</div>
        <div className="text-xs text-[var(--text-muted)]">{user?.email}</div>
        <button onClick={onEdit} className="link-btn mt-1">
          Edit Profile
        </button>
      </div>
    </div>
  );
}

/* ---------- TASK FORM ---------- */

function FabulousTaskForm({ token, onCreate }) {
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!title) return;
    setLoading(true);
    try {
      const res = await api.post(
        "/tasks",
        { title, description: desc },
        { token }
      );
      onCreate(res.data);
      setTitle("");
      setDesc("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3 mt-3">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Task title"
        className="input"
      />
      <textarea
        value={desc}
        onChange={(e) => setDesc(e.target.value)}
        placeholder="Description (optional)"
        rows={3}
        className="input"
      />
      <button disabled={loading} className="primary-btn w-full">
        <PlusCircle size={16} />
        {loading ? "Adding..." : "Add Task"}
      </button>
    </form>
  );
}

/* ---------- TASK CARD ---------- */

function TaskCard({ task, token, onUpdate, onDelete }) {
  const toggle = async () => {
    const res = await api.put(
      `/tasks/${task._id}`,
      { completed: !task.completed },
      { token }
    );
    onUpdate(res.data);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="card"
    >
      <div className="flex justify-between">
        <div>
          <h4 className="font-semibold">{task.title}</h4>
          {task.description && (
            <p className="text-sm text-[var(--text-muted)] mt-1">
              {task.description}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <button onClick={toggle} className="status-btn">
            {task.completed ? "Undo" : "Complete"}
          </button>
          <button onClick={() => onDelete(task._id)} className="danger-btn">
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

/* ---------- STATES ---------- */

function SkeletonList() {
  return [...Array(6)].map((_, i) => (
    <div key={i} className="skeleton" />
  ));
}

function EmptyState() {
  return (
    <div className="col-span-full text-center text-[var(--text-muted)] py-16">
      No tasks yet. Create one from the left panel.
    </div>
  );
}

function ProfileModal({ user, token, onClose, setUser }) {
  const [form, setForm] = useState({
    name: user?.name,
    email: user?.email,
  });

  const save = async () => {
    const res = await api.put("/auth/profile", form, { token });
    setUser(res.data);
    onClose();
  };

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <h3>Edit Profile</h3>
        <input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="input"
        />
        <input
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="input"
        />
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="secondary-btn">
            Cancel
          </button>
          <button onClick={save} className="primary-btn">
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

function Credits() {
  return (
    <p className="text-xs text-[var(--text-muted)]">
      Built with ❤️ using React, Tailwind & Node
    </p>
  );
}