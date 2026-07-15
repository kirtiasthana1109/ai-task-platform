import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client';

const OPERATIONS = [
  { value: 'uppercase', label: 'Uppercase' },
  { value: 'lowercase', label: 'Lowercase' },
  { value: 'reverse', label: 'Reverse String' },
  { value: 'wordcount', label: 'Word Count' }
];

const STATUS_CLASS = {
  pending: 'badge badge-pending',
  running: 'badge badge-running',
  success: 'badge badge-success',
  failed: 'badge badge-failed'
};

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [inputText, setInputText] = useState('');
  const [operation, setOperation] = useState(OPERATIONS[0].value);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadTasks = async () => {
    const { data } = await client.get('/tasks');
    setTasks(data);
  };

  useEffect(() => {
    loadTasks();
    const interval = setInterval(loadTasks, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await client.post('/tasks', { title, inputText, operation });
      setTitle('');
      setInputText('');
      await loadTasks();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create task');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="dashboard">
      <section className="card">
        <h2>Run a new task</h2>
        <form onSubmit={handleSubmit} className="task-form">
          <label>
            Task title
            <input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </label>
          <label>
            Input text
            <textarea
              rows={4}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              required
            />
          </label>
          <label>
            Operation
            <select value={operation} onChange={(e) => setOperation(e.target.value)}>
              {OPERATIONS.map((op) => (
                <option key={op.value} value={op.value}>
                  {op.label}
                </option>
              ))}
            </select>
          </label>
          {error && <p className="form-error">{error}</p>}
          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? 'Queuing...' : 'Run Task'}
          </button>
        </form>
      </section>

      <section className="card">
        <h2>Your tasks</h2>
        {tasks.length === 0 ? (
          <p className="muted">No tasks yet — create one above to see it processed live.</p>
        ) : (
          <ul className="task-list">
            {tasks.map((task) => (
              <li key={task._id}>
                <Link to={`/tasks/${task._id}`} className="task-row">
                  <div>
                    <p className="task-title">{task.title}</p>
                    <p className="muted small">{task.operation}</p>
                  </div>
                  <span className={STATUS_CLASS[task.status]}>{task.status}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
