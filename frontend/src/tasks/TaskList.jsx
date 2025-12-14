import React from "react";
import api from "../utils/api";

export default function TaskList({ tasks = [], token, onUpdate, onDelete }) {
  const toggleStatus = async (t) => {
    try {
      const res = await api.put(`/tasks/${t._id}`, { ...t, completed: !t.completed }, { token });
      onUpdate(res.data);
    } catch (err) {
      alert("Update failed");
    }
  };

  const remove = async (id) => {
    if (!confirm("Delete this task?")) return;
    try {
      await api.delete(`/tasks/${id}`, { token });
      onDelete(id);
    } catch (err) {
      alert("Delete failed");
    }
  };

  if (!tasks.length) return <div>No tasks found</div>;

  return (
    <div className="space-y-3">
      {tasks.map((t) => (
        <div key={t._id} className="p-3 border rounded flex justify-between items-start">
          <div>
            <div className="font-semibold">{t.title}</div>
            <div className="text-sm text-gray-600">{t.description}</div>
            <div className="text-xs mt-2">Created: {new Date(t.createdAt).toLocaleString()}</div>
          </div>

          <div className="flex flex-col gap-2 items-end">
            <button onClick={() => toggleStatus(t)} className="px-2 py-1 rounded border">
              {t.completed ? "Mark Pending" : "Complete"}
            </button>
            <button onClick={() => remove(t._id)} className="px-2 py-1 rounded bg-red-500 text-white">Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}
