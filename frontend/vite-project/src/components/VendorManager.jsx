import React, { useState, useEffect } from 'react';
import { vendorAPI } from '../services/api';
import '../styles/VendorManager.css';

export default function VendorManager() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    contactPerson: '',
    phone: '',
    company: '',
    notes: '',
  });

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    setLoading(true);
    try {
      const response = await vendorAPI.getVendors();
      setVendors(response.data.vendors);
      setError('');
    } catch {
      setError('Failed to fetch vendors');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddVendor = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.email) {
      setError('Name and email are required');
      return;
    }

    setLoading(true);
    try {
      const response = await vendorAPI.createVendor(formData);
      setVendors((prev) => [...prev, response.data.vendor]);
      setFormData({
        name: '',
        email: '',
        contactPerson: '',
        phone: '',
        company: '',
        notes: '',
      });
      setShowForm(false);
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add vendor');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteVendor = async (id) => {
    if (confirm('Are you sure you want to delete this vendor?')) {
      try {
        await vendorAPI.deleteVendor(id);
        setVendors((prev) => prev.filter((v) => v._id !== id));
      } catch {
        setError('Failed to delete vendor');
      }
    }
  };

  return (
    <div className="vendor-manager">
      <div className="vendor-header">
        <h2>Vendor Management</h2>
        <button
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? 'Cancel' : 'Add New Vendor'}
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {showForm && (
        <form onSubmit={handleAddVendor} className="vendor-form">
          <input
            type="text"
            name="name"
            placeholder="Vendor Name"
            value={formData.name}
            onChange={handleInputChange}
            required
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleInputChange}
            required
          />
          <input
            type="text"
            name="contactPerson"
            placeholder="Contact Person"
            value={formData.contactPerson}
            onChange={handleInputChange}
          />
          <input
            type="tel"
            name="phone"
            placeholder="Phone"
            value={formData.phone}
            onChange={handleInputChange}
          />
          <input
            type="text"
            name="company"
            placeholder="Company"
            value={formData.company}
            onChange={handleInputChange}
          />
          <textarea
            name="notes"
            placeholder="Notes"
            value={formData.notes}
            onChange={handleInputChange}
            rows="3"
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Adding...' : 'Add Vendor'}
          </button>
        </form>
      )}

      {loading && !showForm ? (
        <div className="loading">Loading vendors...</div>
      ) : (
        <div className="vendor-list">
          {vendors.length === 0 ? (
            <p className="no-data">No vendors added yet</p>
          ) : (
            vendors.map((vendor) => (
              <div key={vendor._id} className="vendor-card">
                <div className="vendor-info">
                  <h3>{vendor.name}</h3>
                  <p className="vendor-email">{vendor.email}</p>
                  {vendor.contactPerson && (
                    <p>
                      <strong>Contact:</strong> {vendor.contactPerson}
                    </p>
                  )}
                  {vendor.company && (
                    <p>
                      <strong>Company:</strong> {vendor.company}
                    </p>
                  )}
                  {vendor.notes && (
                    <p>
                      <strong>Notes:</strong> {vendor.notes}
                    </p>
                  )}
                </div>
                <button
                  className="btn btn-danger"
                  onClick={() => handleDeleteVendor(vendor._id)}
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
