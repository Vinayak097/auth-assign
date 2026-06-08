const PRIORITY_STYLES = {
  low: 'bg-emerald-900/40 text-emerald-400 border-emerald-800',
  medium: 'bg-amber-900/40 text-amber-400 border-amber-800',
  high: 'bg-red-900/40 text-red-400 border-red-800',
};

const STATUS_STYLES = {
  todo: 'bg-gray-800 text-gray-400',
  'in-progress': 'bg-blue-900/40 text-blue-400',
  done: 'bg-emerald-900/40 text-emerald-400',
};

export default function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
  const isOverdue = task.isOverdue || (task.dueDate && task.status !== 'done' && new Date(task.dueDate) < new Date());

  const cycleStatus = () => {
    const order = ['todo', 'in-progress', 'done'];
    const next = order[(order.indexOf(task.status) + 1) % order.length];
    onStatusChange(task._id, next);
  };

  return (
    <div className="card group hover:border-gray-700 transition-all duration-200 animate-fade-in">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <button
              onClick={cycleStatus}
              className={`badge border ${STATUS_STYLES[task.status]} hover:opacity-80 cursor-pointer transition-opacity`}
            >
              {task.status === 'done' && '✓ '}
              {task.status}
            </button>
            <span className={`badge border ${PRIORITY_STYLES[task.priority]}`}>
              {task.priority}
            </span>
            {isOverdue && (
              <span className="badge bg-red-900/40 text-red-400 border border-red-800">overdue</span>
            )}
          </div>
          <h3 className={`font-medium text-white truncate ${task.status === 'done' ? 'line-through text-gray-500' : ''}`}>
            {task.title}
          </h3>
          {task.description && (
            <p className="text-sm text-gray-500 mt-1 line-clamp-2">{task.description}</p>
          )}
          {task.dueDate && (
            <p className={`text-xs mt-2 ${isOverdue ? 'text-red-400' : 'text-gray-600'}`}>
              Due {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </p>
          )}
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <button
            onClick={() => onEdit(task)}
            className="p-1.5 text-gray-500 hover:text-indigo-400 hover:bg-indigo-900/30 rounded-lg transition-colors"
            title="Edit"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={() => onDelete(task._id)}
            className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-900/30 rounded-lg transition-colors"
            title="Delete"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
