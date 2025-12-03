import React, { useState, useEffect } from 'react';
import { rfpAPI, vendorAPI, proposalAPI } from '../services/api';
import '../styles/RFPList.css';

export default function RFPList() {
  const [rfps, setRFPs] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedRFP, setSelectedRFP] = useState(null);
  const [selectedVendors, setSelectedVendors] = useState([]);

  useEffect(() => {
    fetchRFPs();
    fetchVendors();
  }, []);

  const fetchRFPs = async () => {
    setLoading(true);
    try {
      const response = await rfpAPI.getRFPs();
      setRFPs(response.data.rfps);
      setError('');
    } catch {
      setError('Failed to fetch RFPs');
    } finally {
      setLoading(false);
    }
  };

  const fetchVendors = async () => {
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

  const handleSelectRFP = (rfp) => {
    setSelectedRFP(rfp);
    setSelectedVendors([]);
  };

  const handleVendorToggle = (vendorId) => {
    setSelectedVendors((prev) =>
      prev.includes(vendorId)
        ? prev.filter((id) => id !== vendorId)
        : [...prev, vendorId]
    );
  };

  const handleSendRFP = async () => {
    if (selectedVendors.length === 0) {
      setError('Please select at least one vendor');
      return;
    }

    setLoading(true);
    try {
      await proposalAPI.sendRFPToVendors(selectedRFP._id, selectedVendors);
      alert('RFP sent to selected vendors!');
      setSelectedRFP(null);
      setSelectedVendors([]);
      fetchRFPs();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send RFP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rfp-list">
      <h2>RFPs</h2>

      {error && <div className="error-message">{error}</div>}

      {loading && !selectedRFP ? (
        <div className="loading">Loading RFPs...</div>
      ) : (
        <>
          <div className="rfp-cards">
            {rfps.length === 0 ? (
              <p className="no-data">No RFPs created yet</p>
            ) : (
              rfps.map((rfp) => (
                <div
                  key={rfp._id}
                  className={`rfp-card ${selectedRFP?._id === rfp._id ? 'selected' : ''}`}
                  onClick={() => handleSelectRFP(rfp)}
                >
                  <h3>{rfp.title}</h3>
                  <p className="status">Status: {rfp.status}</p>
                  <p>Budget: ${rfp.budget}</p>
                  <p>Timeline: {rfp.deliveryTimeline}</p>
                </div>
              ))
            )}
          </div>

          {selectedRFP && (
            <div className="rfp-detail-panel">
              <h3>Selected RFP: {selectedRFP.title}</h3>

              <div className="rfp-details">
                <p>
                  <strong>Description:</strong> {selectedRFP.description}
                </p>
                <p>
                  <strong>Budget:</strong> ${selectedRFP.budget}{' '}
                  {selectedRFP.currency}
                </p>
                <p>
                  <strong>Delivery Timeline:</strong>{' '}
                  {selectedRFP.deliveryTimeline}
                </p>
                <p>
                  <strong>Payment Terms:</strong> {selectedRFP.paymentTerms}
                </p>
              </div>

              {selectedRFP.status === 'draft' && vendors.length > 0 && (
                <div className="vendor-selection">
                  <h4>Select Vendors to Send RFP</h4>
                  <div className="vendor-checkboxes">
                    {vendors.map((vendor) => (
                      <label key={vendor._id}>
                        <input
                          type="checkbox"
                          checked={selectedVendors.includes(vendor._id)}
                          onChange={() => handleVendorToggle(vendor._id)}
                        />
                        {vendor.name} ({vendor.email})
                      </label>
                    ))}
                  </div>
                  <button
                    className="btn btn-primary"
                    onClick={handleSendRFP}
                    disabled={loading || selectedVendors.length === 0}
                  >
                    {loading ? 'Sending...' : 'Send RFP to Selected Vendors'}
                  </button>
                </div>
              )}

              <button
                className="btn btn-secondary"
                onClick={() => setSelectedRFP(null)}
              >
                Close
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
