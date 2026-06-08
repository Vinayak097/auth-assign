import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import { getStats, getUsers, updateUserRole, deleteUser } from '../api/admin';
import { useAuth } from '../context/AuthContext';

export default function AdminPanel() {
  const { user: me } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('users');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes] = await Promise.all([getStats(), getUsers()]);
      setStats(statsRes.data.data);
      setUsers(usersRes.data.data.users);
    } catch {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleRoleToggle = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    if (!confirm(`Change role to ${newRole}?`)) return;
    try {
      await updateUserRole(userId, newRole);
      setUsers((prev) => prev.map((u) => u._id === userId ? { ...u, role: newRole } : u));
      toast.success('Role updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update role');
    }
  };

  const handleDelete = async (userId) => {
    if (!confirm('Delete this user and all their tasks? This cannot be undone.')) return;
    try {
      await deleteUser(userId);
      setUsers((prev) => prev.filter((u) => u._id !== userId));
      toast.success('User deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user');
    }
  };

  const statusMap = (stats?.tasksByStatus || []).reduce((acc, { _id, count }) => ({ ...acc, [_id]: count }), {});
  const priorityMap = (stats?.tasksByPriority || []).reduce((acc, { _id, count }) => ({ ...acc, [_id]: count }), {});

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold">Admin Panel</h1>
          <p className="text-gray-500 mt-0.5">Manage users and platform data</p>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            <div className="card text-center">
              <p className="text-3xl font-bold text-indigo-400">{stats.totalUsers}</p>
              <p className="text-sm text-gray-500 mt-1">Total Users</p>
            </div>
            <div className="card text-center">
              <p className="text-3xl font-bold text-purple-400">{stats.totalTasks}</p>
              <p className="text-sm text-gray-500 mt-1">Total Tasks</p>
            </div>
            <div className="card text-center">
              <p className="text-3xl font-bold text-emerald-400">{statusMap.done ?? 0}</p>
              <p className="text-sm text-gray-500 mt-1">Completed</p>
            </div>
            <div className="card text-center">
              <p className="text-3xl font-bold text-blue-400">{statusMap['in-progress'] ?? 0}</p>
              <p className="text-sm text-gray-500 mt-1">In Progress</p>
            </div>
          </div>
        )}

        {/* Priority breakdown */}
        {stats && (
          <div className="card mb-8">
            <h2 className="font-semibold mb-4 text-gray-300">Tasks by Priority</h2>
            <div className="flex gap-6">
              {[
                { label: 'High', key: 'high', color: 'bg-red-500' },
                { label: 'Medium', key: 'medium', color: 'bg-amber-500' },
                { label: 'Low', key: 'low', color: 'bg-emerald-500' },
              ].map(({ label, key, color }) => {
                const count = priorityMap[key] ?? 0;
                const pct = stats.totalTasks ? Math.round((count / stats.totalTasks) * 100) : 0;
                return (
                  <div key={key} className="flex-1">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-400">{label}</span>
                      <span className="font-medium">{count}</span>
                    </div>
                    <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                      <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Users Table */}
        <div className="card">
          <h2 className="font-semibold mb-4 text-gray-300">All Users ({users.length})</h2>
          {loading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-14 bg-gray-800 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b border-gray-800">
                    <th className="pb-3 font-medium">User</th>
                    <th className="pb-3 font-medium">Email</th>
                    <th className="pb-3 font-medium">Role</th>
                    <th className="pb-3 font-medium">Joined</th>
                    <th className="pb-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {users.map((u) => (
                    <tr key={u._id} className="group">
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-indigo-900 rounded-full flex items-center justify-center text-indigo-300 font-medium text-sm shrink-0">
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-medium text-white">{u.name}</span>
                          {u._id === me._id && (
                            <span className="badge bg-indigo-900/40 text-indigo-400 border border-indigo-800">you</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-gray-400">{u.email}</td>
                      <td className="py-3 pr-4">
                        <span className={`badge border ${u.role === 'admin' ? 'bg-purple-900/40 text-purple-400 border-purple-800' : 'bg-gray-800 text-gray-400 border-gray-700'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-gray-500">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 text-right">
                        {u._id !== me._id && (
                          <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => handleRoleToggle(u._id, u.role)}
                              className="px-2 py-1 text-xs bg-gray-800 hover:bg-gray-700 rounded-md transition-colors text-gray-300"
                            >
                              Make {u.role === 'admin' ? 'user' : 'admin'}
                            </button>
                            <button
                              onClick={() => handleDelete(u._id)}
                              className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-900/30 rounded-lg transition-colors"
                            >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
