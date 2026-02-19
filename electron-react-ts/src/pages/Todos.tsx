import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";

interface Todo {
  id: number;
  title: string;
  completed?: boolean;
}

export default function Todos() {
  const navigate = useNavigate();

  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodo, setNewTodo] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  // 🔥 FETCH TODOS
  const fetchTodos = async () => {
    try {
      const res = await api.get("/todos");
      console.log("TODOS RESPONSE:", res.data);
      setTodos(res.data.data);;
    } catch (err: any) {
      setError(err.response?.data?.message || "Unauthorized");
      if (err.response?.status === 401) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  // 🔥 ADD TODO
  const handleAdd = async () => {
    if (!newTodo.trim()) return;

    try {
      const res = await api.post("/todos", {
        title: newTodo,
      });

      setTodos((prev) => [...prev, res.data.data]);
      setNewTodo("");
    } catch {
      alert("Failed to add todo");
    }
  };

  // 🔥 DELETE TODO
  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/todos/${id}`);
      setTodos((prev) => prev.filter((t) => t.id !== id));
    } catch {
      alert("Failed to delete");
    }
  };

  // 🔥 LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-2xl mx-auto bg-white p-6 rounded-2xl shadow-lg">

        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold">My Todos 📝</h1>
            <p className="text-gray-500 text-sm">
              Welcome, {user?.name || "User"}
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
          >
            Logout
          </button>
        </div>

        {/* ADD SECTION */}
        <div className="flex gap-3 mb-6">
          <input
            className="flex-1 border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            placeholder="Enter new todo..."
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
          />

          <button
            onClick={handleAdd}
            className="bg-blue-600 text-white px-5 rounded-lg hover:bg-blue-700"
          >
            Add
          </button>
        </div>

        {/* LIST */}
        {loading ? (
          <p>Loading...</p>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : todos.length === 0 ? (
          <p className="text-gray-500">No todos yet.</p>
        ) : (
          <ul className="space-y-3">
            {todos.map((todo) => (
              <li
                key={todo.id}
                className="flex justify-between items-center bg-gray-50 p-3 rounded-lg"
              >
                <span>{todo.title}</span>
                <button
                  onClick={() => handleDelete(todo.id)}
                  className="text-red-500 hover:underline"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
