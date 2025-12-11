import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { tasksAPI } from '../api';

export default function TeamDashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchUserTasks() {
      try {
        setLoading(true);
        const userTasks = await tasksAPI.getTasksForUser();
        setTasks(userTasks);
        console.log('Fetched tasks:', userTasks);
      } catch (err) {
        console.error('Failed to fetch user tasks:', err);
        setError('Failed to load tasks. Please try again later.');
      } finally {
        setLoading(false);
        console.log('Loading state after fetch:', false);
      }
    }

    fetchUserTasks();
  }, []);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Team Member Dashboard</h1>
        <Link
          to="/tasks"
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          My Tasks
        </Link>
      </div>

      <p className="mb-4">Welcome, <strong>{user.username}</strong>. Here are your assigned tasks.</p>

      {error && <div className="text-red-500 mb-4">{error}</div>}

      {loading ? (
        <div className="text-gray-500">Loading your tasks...</div>
      ) : tasks.length === 0 ? (
        <div className="text-gray-500">You have no tasks assigned to you.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tasks.map(task => (
            <div key={task.id} className="bg-white p-4 rounded-lg shadow-md">
              <h3 className="text-lg font-semibold mb-1">{task.title}</h3>
              <p className="text-sm text-gray-600 mb-2">{task.description}</p>
              <div className="text-xs text-gray-500">
                <p><strong>Project:</strong> {task.project_title}</p>
                <p><strong>Status:</strong> {task.status}</p>
                <p><strong>Priority:</strong> {task.priority}</p>
                {task.due_date && <p><strong>Due:</strong> {new Date(task.due_date).toLocaleDateString()}</p>}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="text-gray-500 mt-6">(Team-member widgets and quick links go here)</div>
    </div>
  );
}
