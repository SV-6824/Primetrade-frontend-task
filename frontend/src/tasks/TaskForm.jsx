import React, { useState } from "react";
import api from "../utils/api";

export default function TaskForm({ token, onCreate }) {
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!title) return setError("Title required");
    try {
      const res = await api.post("/tasks", { title, description: desc }, { token });
      onCreate(res.data);
      setTitle("");
      setDesc("");
    } catch (err) {
      setError(err.response?.data?.message || "Create failed");
    }
  };

  return (
    <form onSubmit={submit} className="space-y-2">
      {error && <div className="text-red-600">{error}</div>}
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" className="w-full border p-2 rounded" />
      <textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Description" className="w-full border p-2 rounded" />
      <button className="bg-green-600 text-white px-3 py-1 rounded">Add Task</button>
    </form>
  );
}
