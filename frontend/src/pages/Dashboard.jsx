import { useState, useEffect, useContext } from 'react';
import api from '../api';
import { AuthContext } from '../context/AuthContext';

export default function Dashboard() {
    const { user, logout } = useContext(AuthContext);
    const [tasks, setTasks] = useState([]);
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [newTaskDesc, setNewTaskDesc] = useState('');

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        try {
            const res = await api.get('/tasks');
            setTasks(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const addTask = async (e) => {
        e.preventDefault();
        if (!newTaskTitle.trim()) return;
        try {
            const res = await api.post('/tasks', { title: newTaskTitle, description: newTaskDesc });
            setTasks([res.data, ...tasks]);
            setNewTaskTitle('');
            setNewTaskDesc('');
        } catch (err) {
            alert('Error creating task');
        }
    };

    const updateStatus = async (id, currentStatus) => {
        const nextStatus = currentStatus === 'pending' ? 'in_progress' : currentStatus === 'in_progress' ? 'done' : 'pending';
        try {
            const res = await api.put(`/tasks/${id}`, { status: nextStatus });
            // Optimistic update
            setTasks(tasks.map(t => t.id === id ? { ...t, status: nextStatus } : t));
        } catch (err) {
            console.error(err);
        }
    };

    const deleteTask = async (id) => {
        if (!confirm("Are you sure?")) return;
        try {
            await api.delete(`/tasks/${id}`);
            setTasks(tasks.filter(t => t.id !== id));
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div>
            <nav style={{ background: 'white', padding: '1rem', boxShadow: '0 1px 2px 0 rgba(0,0,0,0.05)' }}>
                <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 2rem' }}>
                    <h3 style={{ margin: 0, color: 'var(--primary)' }}>TaskMaster</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <span>{user?.name}</span>
                        <button onClick={logout} className="btn" style={{ background: '#f3f4f6', color: '#374151' }}>Logout</button>
                    </div>
                </div>
            </nav>

            <div className="container">
                <div className="card">
                    <h3>Add New Task</h3>
                    <form onSubmit={addTask} style={{ display: 'flex', gap: '1rem', flexDirection: 'column' }}>
                        <input
                            value={newTaskTitle}
                            onChange={e => setNewTaskTitle(e.target.value)}
                            placeholder="Task Title"
                            style={{ marginBottom: 0 }}
                        />
                        <input
                            value={newTaskDesc}
                            onChange={e => setNewTaskDesc(e.target.value)}
                            placeholder="Description (optional)"
                            style={{ marginBottom: '0.5rem' }}
                        />
                        <button className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>Create Task</button>
                    </form>
                </div>

                <div className="card">
                    <h3 style={{ marginBottom: '1.5rem' }}>Your Tasks</h3>
                    {tasks.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No tasks yet. Add one above!</p> : (
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            {tasks.map(task => (
                                <div key={task.id} className="task-item">
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                                            <h4 style={{ margin: 0 }}>{task.title}</h4>
                                            <span
                                                className={`badge status-${task.status}`}
                                                style={{ cursor: 'pointer' }}
                                                onClick={() => updateStatus(task.id, task.status)}
                                                title="Click to change status"
                                            >
                                                {task.status.replace('_', ' ')}
                                            </span>
                                        </div>
                                        {task.description && <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>{task.description}</p>}
                                        <small style={{ color: '#9ca3af', fontSize: '0.8rem' }}>Created: {new Date(task.created_at).toLocaleDateString()}</small>
                                    </div>
                                    <button onClick={() => deleteTask(task.id)} className="btn-icon" title="Delete">
                                        🗑️
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
