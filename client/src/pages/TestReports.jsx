import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

function TestReports() {
  const [tests, setTests] = useState([]);
  const [runs, setRuns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchTests();
    fetchRuns();
  }, []);

  const fetchTests = async () => {
    try {
      const response = await api.get('/tests');
      setTests(response.data);
    } catch (error) {
      console.error('Error fetching tests:', error);
    }
  };

  const fetchRuns = async () => {
    try {
      const response = await api.get('/runs');
      setRuns(response.data);
    } catch (error) {
      console.error('Error fetching runs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTest = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const testData = {
      app_id: formData.get('app_id'),
      name: formData.get('name'),
      schedule_cron: formData.get('schedule_cron')
    };

    try {
      await api.post('/tests', testData);
      fetchTests();
      e.target.reset();
    } catch (error) {
      console.error('Error creating test:', error);
    }
  };

  const handleRunTest = async (testId) => {
    try {
      await api.post('/runs', { testId });
      fetchRuns();
    } catch (error) {
      console.error('Error running test:', error);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="test-reports">
      <h1>Test Reports</h1>
      
      <div className="create-test-form">
        <h2>Create New Test</h2>
        <form onSubmit={handleCreateTest}>
          <select name="app_id" required>
            <option value="">Select App</option>
            {tests.map(test => (
              <option key={test.id} value={test.app_id}>{test.name}</option>
            ))}
          </select>
          <input type="text" name="name" placeholder="Test Name" required />
          <input type="text" name="schedule_cron" placeholder="Cron Schedule (optional)" />
          <button type="submit">Create Test</button>
        </form>
      </div>

      <div className="reports-section">
        <h2>Test Runs</h2>
        {runs.length === 0 ? (
          <p>No test runs yet. Create and run your first test!</p>
        ) : (
          <div className="runs-list">
            {runs.map(run => (
              <div key={run.id} className="run-card">
                <h3>Test ID: {run.test_id}</h3>
                <p>Status: {run.status}</p>
                <p>Started: {new Date(run.started_at).toLocaleString()}</p>
                <button onClick={() => handleRunTest(run.test_id)}>Run Test</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default TestReports;
