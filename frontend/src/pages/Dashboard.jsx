import React, { useEffect, useState } from "react";
import api from "../utils/api";
import { useAuth } from "../auth/AuthContext";
import TaskForm from "../tasks/TaskForm";
import TaskList from "../tasks/TaskList";

export default function Dashboard() {
  const { token, user, setUser } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    fetchTasks();
    // eslint-disable-next-line
  }, [q, filter]);

  const addTask = (task) => setTasks((p) => [task, ...p]);
  const updateTaskLocal = (task) => setTasks((p) => p.map((t) => (t._id === task._id ? task : t)));
  const removeTaskLocal = (id) => setTasks((p) => p.filter((t) => t._id !== id));

  const onProfileUpdate = async (payload) => {
    try {
      const res = await api.put("/auth/profile", payload, { token });
      setUser(res.data);
      alert("Profile updated");
    } catch (err) {
      alert(err.response?.data?.message || "Update failed");
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        {user && (
          <div className="mt-3 p-4 bg-white shadow rounded">
            <p><strong>Name:</strong> {user.name}</p>
            <p><strong>Email:</strong> {user.email}</p>

            <div className="mt-3">
              <h3 className="font-semibold mb-2">Update profile</h3>
              <ProfileForm user={user} onSubmit={onProfileUpdate} />
            </div>
          </div>
        )}
      </div>

      <div className="mb-4 flex gap-3">
        <input
          placeholder="Search tasks..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="border p-2 rounded flex-1"
        />
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="border p-2 rounded">
          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-1 bg-white p-4 rounded shadow">
          <h3 className="font-semibold mb-3">Create Task</h3>
          <TaskForm token={token} onCreate={addTask} />
        </div>

        <div className="md:col-span-2">
          <div className="bg-white p-4 rounded shadow">
            <h3 className="font-semibold mb-3">Tasks</h3>
            {loading ? <div>Loading tasks...</div> : <TaskList tasks={tasks} token={token} onUpdate={updateTaskLocal} onDelete={removeTaskLocal} />}
          </div>
        </div>
      </div>
    </div>
  );
}

function ProfileForm({ user, onSubmit }) {
  const [form, setForm] = useState({ name: user.name, email: user.email });

  useEffect(() => setForm({ name: user.name, email: user.email }), [user]);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(form);
      }}
      className="space-y-2"
    >
      <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full border p-2 rounded" />
      <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full border p-2 rounded" />
      <button className="px-3 py-1 bg-blue-600 text-white rounded">Update</button>
    </form>
  );
}
