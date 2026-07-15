import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import client from '../api/client';

const ACTIVE_STATUSES = ['pending', 'running'];

export default function TaskDetail() {
  const { id } = useParams();
  const [task, setTask] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let interval;

    const load = async () => {
      try {
        const { data } = await client.get(`/tasks/${id}`);
        setTask(data);
        if (!ACTIVE_STATUSES.includes(data.status)) {
          clearInterval(interval);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load task');
        clearInterval(interval);
      }
    };

    load();
    interval = setInterval(load, 2000);
    return () => clearInterval(interval);
  }, [id]);

  if (error) {
    return <p className="form-error">{error}</p>;
  }

  if (!task) {
    return <p className="muted">Loading task...</p>;
  }

  return (
    <div className="card task-detail">
      <Link to="/" className="back-link">
        &larr; Back to dashboard
      </Link>
      <h2>{task.title}</h2>
      <p className="muted">
        Operation: <strong>{task.operation}</strong> &middot; Status:{' '}
        <span className={`badge badge-${task.status}`}>{task.status}</span>
      </p>

      <div className="task-detail-grid">
        <div>
          <h3>Input</h3>
          <pre>{task.inputText}</pre>
        </div>
        <div>
          <h3>Result</h3>
          <pre>{task.result ?? 'Not available yet'}</pre>
        </div>
      </div>

      <h3>Execution logs</h3>
      <ul className="log-list">
        {task.logs.map((log, i) => (
          <li key={i}>
            <span className="muted small">{new Date(log.timestamp).toLocaleTimeString()}</span>{' '}
            {log.message}
          </li>
        ))}
      </ul>
    </div>
  );
}
