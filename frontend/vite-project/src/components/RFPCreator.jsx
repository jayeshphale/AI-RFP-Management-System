import React, { useState } from 'react';
import { rfpAPI } from '../services/api';
import '../styles/RFPCreator.css';

export default function RFPCreator({ onRFPCreated }) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [parsedRFP, setParsedRFP] = useState(null);

  const handleCreateRFP = async () => {
    if (!input.trim()) {
      setError('Please enter your procurement needs');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await rfpAPI.createRFP(input);
      setParsedRFP(response.data.rfp);
      setInput('');
      onRFPCreated(response.data.rfp);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create RFP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rfp-creator">
      <div className="rfp-creator-card">
        <h2>Create RFP from Natural Language</h2>

        <div className="input-section">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe what you need to procure. Example: I need to procure laptops and monitors for our new office. Budget is $50,000 total. Need delivery within 30 days. We need 20 laptops with 16GB RAM and 15 monitors 27-inch. Payment terms should be net 30, and we need at least 1 year warranty."
            className="textarea"
            rows="8"
            disabled={loading}
          />
          <button
            onClick={handleCreateRFP}
            disabled={loading}
            className="btn btn-primary"
          >
            {loading ? 'Processing...' : 'Create RFP'}
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        {parsedRFP && (
          <div className="parsed-rfp-display">
            <h3>Structured RFP</h3>
            <div className="rfp-details">
              <div className="detail-item">
                <strong>Title:</strong> {parsedRFP.title}
              </div>
              <div className="detail-item">
                <strong>Budget:</strong> ${parsedRFP.budget} {parsedRFP.currency}
              </div>
              <div className="detail-item">
                <strong>Delivery Timeline:</strong> {parsedRFP.deliveryTimeline}
              </div>
              <div className="detail-item">
                <strong>Payment Terms:</strong> {parsedRFP.paymentTerms}
              </div>
              <div className="detail-item">
                <strong>Warranty:</strong> {parsedRFP.warrantyRequirements}
              </div>
              <div className="detail-item">
                <strong>Items:</strong>
                <ul>
                  {parsedRFP.items &&
                    parsedRFP.items.map((item, idx) => (
                      <li key={idx}>
                        {item.description} (Qty: {item.quantity}) - {item.specifications}
                      </li>
                    ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
