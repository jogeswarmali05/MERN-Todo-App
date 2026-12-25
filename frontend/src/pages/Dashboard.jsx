import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import "./Dashboard.css";

const Dashboard = () => {
    const { user, logout } = useAuth();

    const [todos, setTodos] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const[searchTerm,setSearchTerm] = useState("");
    const[statusFilter, setStatusFilter] = useState("All");
    const[priorityFilter, setPriorityFilter] = useState("All");

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        priority: "Medium",
        dueDate: ""
    });

    const totalTodos = todos.length;

const completedTodos = todos.filter(
    (todo) => todo.completed === true
).length;

const pendingTodos = todos.filter(
    (todo) => todo.completed === false
).length;

    // Handle form input changes
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // CREATE and UPDATE Todo
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (editingId) {
                const response = await API.put(`/todos/${editingId}`, formData);

                setTodos((currentTodos) =>
                    currentTodos.map((todo) =>
                        todo._id === editingId ? response.data.todo : todo
                    )
                );

                setEditingId(null);

            } else {
                const response = await API.post("/todos", formData);

                setTodos((currentTodos) => [
                    ...currentTodos,
                    response.data.todo
                ]);
            }

            setFormData({
                title: "",
                description: "",
                priority: "Medium",
                dueDate: ""
            });

        } catch (error) {
            console.log("Error saving todo:", error);
        }
    };

    // DELETE Todo
    const handleDelete = async (id) => {
        try {
            await API.delete(`/todos/${id}`);

            setTodos((currentTodos) =>
                currentTodos.filter((todo) => todo._id !== id)
            );

        } catch (error) {
            console.log("Error deleting todo:", error);
        }
    };

    // EDIT Todo
    const handleEdit = (todo) => {
        setEditingId(todo._id);

        setFormData({
            title: todo.title,
            description: todo.description,
            priority: todo.priority,
            dueDate: todo.dueDate
                ? todo.dueDate.split("T")[0]
                : ""
        });
    };

    // CANCEL EDIT
    const handleCancelEdit = () => {
        setEditingId(null);

        setFormData({
            title: "",
            description: "",
            priority: "Medium",
            dueDate: ""
        });
    };

    // COMPLETE / INCOMPLETE Todo
    const handleToggleComplete = async (todo) => {
        try {
            const response = await API.put(`/todos/${todo._id}`, {
                completed: !todo.completed
            });

            setTodos((currentTodos) =>
                currentTodos.map((item) =>
                    item._id === todo._id ? response.data.todo : item
                )
            );

        } catch (error) {
            console.log("Error updating status:", error);
        }
    };

    // FETCH Todos
    const fetchTodos = async () => {
    try {
        const response = await API.get("/todos");
        setTodos(response.data);

    } catch (error) {
        console.log("Error fetching todos:", error.response?.data || error);
    }
};
    const filteredTodos = todos.filter((todo) => {

    const matchesSearch = todo.title
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Completed" && todo.completed === true) ||
        (statusFilter === "Pending" && todo.completed === false);

    const matchesPriority =
        priorityFilter === "All" ||
        todo.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
});

    useEffect(() => {
        fetchTodos();
    }, []);

    return (
        <div className="dashboard">

            <div className="dashboard-header">
                <h1>Todo Dashboard</h1>
                <h3>Welcome, {user?.name}</h3>

                <button className="btn btn-outline-danger" onClick={logout}>
                    Logout
                </button>
            </div>

            {/* Todo Form */}
            <div className="container mt-4">
                <div className="card p-4 shadow">

                    <h3 className="mb-3">
                        {editingId ? "Edit Todo" : "Add New Todo"}
                    </h3>

                    <form onSubmit={handleSubmit}>

                        <div className="mb-3">
                            <label className="form-label">Title</label>

                            <input
                                type="text"
                                name="title"
                                className="form-control"
                                placeholder="Enter todo title"
                                value={formData.title}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Description</label>

                            <textarea
                                name="description"
                                className="form-control"
                                placeholder="Enter description"
                                value={formData.description}
                                onChange={handleChange}
                                rows="3"
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Priority</label>

                            <select
                                name="priority"
                                className="form-select"
                                value={formData.priority}
                                onChange={handleChange}
                            >
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                            </select>
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Due Date</label>

                            <input
                                type="date"
                                name="dueDate"
                                className="form-control"
                                value={formData.dueDate}
                                onChange={handleChange}
                            />
                        </div>

                        <button type="submit" className="btn btn-primary">
                            {editingId ? "Update Todo" : "Add Todo"}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                className="btn btn-secondary ms-2"
                                onClick={handleCancelEdit}
                            >
                                Cancel
                            </button>
                        )}

                    </form>
                </div>
            </div>

            {/* Todo List */}
            <div className="container mt-4">
                <div className="stats-container">

    <div className="stats-card">
        <h3>Total Todos</h3>
        <p>{totalTodos}</p>
    </div>

    <div className="stats-card">
        <h3>Completed</h3>
        <p>{completedTodos}</p>
    </div>

    <div className="stats-card">
        <h3>Pending</h3>
        <p>{pendingTodos}</p>
    </div>

</div>
                <h2>My Todos</h2>

                <div className="mb-3">
    <label className="form-label">Filter by Status</label>

    <select
        className="form-select"
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
    >
        <option value="All">All Status</option>
        <option value="Pending">Pending</option>
        <option value="Completed">Completed</option>
    </select>
</div>

<div className="mb-3">
    <label className="form-label">Filter by Priority</label>

    <select
        className="form-select"
        value={priorityFilter}
        onChange={(e) => setPriorityFilter(e.target.value)}
    >
        <option value="All">All Priorities</option>
        <option value="High">High</option>
        <option value="Medium">Medium</option>
        <option value="Low">Low</option>
    </select>
</div>
                <input type="text" className="form-control mb-3" placeholder="Search todos by title..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />

                {filteredTodos.length === 0 && (
    <p>
        {todos.length === 0
            ? "No Todos available. Add your first Todo!"
            : "No matching Todos found."}
    </p>
)}
                {filteredTodos.map((todo) => (
                    <div className="card todo-card" key={todo._id}>

                        <h5 className={`todo-title ${todo.completed ? "completed-todo" : ""}`}>
                            {todo.title}
                        </h5>

                        <p className="todo-description">
                            {todo.description}
                        </p>

                        <p>
                            Priority: {todo.priority}
                        </p>

                        <p>
                            Status: {todo.completed ? "Completed" : "Pending"}
                        </p>

                        <div className="todo-buttons">

                            <button
                                className="btn btn-warning"
                                onClick={() => handleEdit(todo)}
                            >
                                Edit
                            </button>

                            <button
                                className="btn btn-danger"
                                onClick={() => handleDelete(todo._id)}
                            >
                                Delete
                            </button>

                            <button
                                className="btn btn-success"
                                onClick={() => handleToggleComplete(todo)}
                            >
                                {todo.completed ? "Mark Incomplete" : "Mark Complete"}
                            </button>

                        </div>
                    </div>
                ))}
            </div>

        </div>
    );
};

export default Dashboard;