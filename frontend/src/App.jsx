import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/alerts';

import { COUNTRIES_DATA } from './constants';

function App() {
  const [alerts, setAlerts] = useState([]);
  const [filterCountry, setFilterCountry] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' }); // 'success' | 'error'

  // New Alert State
  const [newAlert, setNewAlert] = useState({
    country: '',
    city: '',
    visaType: 'Tourist'
  });

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ ...toast, show: false }), 3000);
  };

  const fetchAlerts = async () => {
    try {
      const params = {};
      if (filterCountry) params.country = filterCountry;
      if (filterStatus) params.status = filterStatus;

      const response = await axios.get(API_URL, { params });
      setAlerts(response.data);
    } catch (error) {
      console.error('Error fetching alerts:', error);
      showToast('Failed to fetch alerts', 'error');
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, [filterCountry, filterStatus]);

  const validateForm = () => {
    if (!newAlert.country) {
      showToast('Please select a country', 'error');
      return false;
    }
    if (!newAlert.city) {
      showToast('Please select a city', 'error');
      return false;
    }
    return true;
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      await axios.post(API_URL, newAlert);
      setNewAlert({ country: '', city: '', visaType: 'Tourist' });
      fetchAlerts();
      showToast('Alert created successfully!');
    } catch (error) {
      console.error('Error creating alert:', error);
      showToast('Failed to create alert', 'error');
    }
  };

  const handleUpdateStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'Active' ? 'Booked' : 'Active';
    try {
      await axios.put(`${API_URL}/${id}`, { status: newStatus });
      fetchAlerts();
      showToast(`Alert marked as ${newStatus}`);
    } catch (error) {
      console.error('Error updating status:', error);
      showToast('Failed to update status', 'error');
    }
  };

  const handleMarkExpired = async (id) => {
    try {
      await axios.put(`${API_URL}/${id}`, { status: 'Expired' });
      fetchAlerts();
      showToast('Alert marked as Expired');
    } catch (error) {
      console.error('Error marking expired:', error);
      showToast('Failed to update status', 'error');
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      await axios.delete(`${API_URL}/${id}`);
      fetchAlerts();
      showToast('Alert deleted');
    } catch (error) {
      console.error('Error deleting alert:', error);
      showToast('Failed to delete alert', 'error');
    }
  };

  return (
    <div>
      <header>
        <div className="header-content">
          <h1>✈️ The <span>Flying Panda</span> Alerts</h1>
        </div>
      </header>

      <div className="container app-layout">
        <section className="card form-section">
          <h2>Create New Alert</h2>
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label>Country</label>
              <select
                value={newAlert.country}
                onChange={(e) => setNewAlert({ ...newAlert, country: e.target.value, city: '' })}
                required
              >
                <option value="">Select Country</option>
                {Object.keys(COUNTRIES_DATA).map(country => (
                  <option key={country} value={country}>{country}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>City</label>
              <select
                value={newAlert.city}
                onChange={(e) => setNewAlert({ ...newAlert, city: e.target.value })}
                required
                disabled={!newAlert.country}
              >
                <option value="">Select City</option>
                {newAlert.country && COUNTRIES_DATA[newAlert.country].map(city => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Visa Type</label>
              <select
                value={newAlert.visaType}
                onChange={(e) => setNewAlert({ ...newAlert, visaType: e.target.value })}
              >
                <option value="Tourist">Tourist</option>
                <option value="Business">Business</option>
                <option value="Student">Student</option>
              </select>
            </div>
            <button type="submit" className="btn primary">Add Alert</button>
          </form>
        </section>

        <section className="list-section">
          <div className="filters">
            <input
              type="text"
              placeholder="Filter by Country..."
              value={filterCountry}
              onChange={(e) => setFilterCountry(e.target.value)}
            />
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option value="">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Booked">Booked</option>
              <option value="Expired">Expired</option>
            </select>
          </div>

          {/* Toast Notification */}
          {toast.show && (
            <div className={`toast ${toast.type}`}>
              {toast.message}
            </div>
          )}

          <div className="alerts-grid">
            {alerts.map(alert => (
              <div key={alert.id} className={`alert-card ${alert.status.toLowerCase()}`}>
                <div className="alert-header">
                  <h3>{alert.country} - {alert.city}</h3>
                  <span className={`badge ${alert.status.toLowerCase()}`}>{alert.status}</span>
                </div>
                <p><strong>Type:</strong> {alert.visaType}</p>
                <p><strong>Created:</strong> {new Date(alert.createdAt).toLocaleDateString()}</p>

                <div className="actions">
                  {alert.status === 'Active' && (
                    <button onClick={() => handleUpdateStatus(alert.id, 'Active')} className="btn success">
                      Mark Booked
                    </button>
                  )}
                  {alert.status !== 'Expired' && (
                    <button onClick={() => handleMarkExpired(alert.id)} className="btn warning">
                      Mark Expired
                    </button>
                  )}
                  <button onClick={() => handleDelete(alert.id)} className="btn danger">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
          {alerts.length === 0 && <p className="no-data">No alerts found.</p>}
        </section>
      </div>
    </div >
  );
}

export default App;
