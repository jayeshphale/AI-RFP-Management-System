import React, { useState, useEffect } from 'react';
import { rfpAPI, proposalAPI } from '../services/api';
import '../styles/ProposalComparison.css';

export default function ProposalComparison() {
  const [rfps, setRFPs] = useState([]);
  const [selectedRFP, setSelectedRFP] = useState(null);
  const [proposals, setProposals] = useState([]);
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRFPs();
  }, []);

  const fetchRFPs = async () => {
    try {
      const response = await rfpAPI.getRFPs();
      setRFPs(response.data.rfps.filter((rfp) => rfp.status === 'sent'));
    } catch {
      setError('Failed to fetch RFPs');
    }
  };

  const handleSelectRFP = async (rfp) => {
    setSelectedRFP(rfp);
    setProposals([]);
    setEvaluation(null);

    setLoading(true);
    try {
      const response = await proposalAPI.getProposalsByRFP(rfp._id);
      setProposals(response.data.proposals);
    } catch {
      setError('Failed to fetch proposals');
    } finally {
      setLoading(false);
    }
  };

  const handleEvaluateProposals = async () => {
    setLoading(true);
    try {
      const response = await proposalAPI.evaluateProposals(selectedRFP._id);
      setEvaluation(response.data.evaluation);
      setProposals(response.data.proposals);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to evaluate proposals');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckProposals = async () => {
    // clear any previous error before starting
    setError('');
    setLoading(true);
    try {
      const resp = await proposalAPI.checkForProposals();
      // show backend message if available
      const msg = resp.data?.message || 'Checked for new proposals!';
      alert(msg);
      setError('');
      if (selectedRFP) {
        // refresh proposals for selected RFP
        await handleSelectRFP(selectedRFP);
      }
    } catch (err) {
      console.error('handleCheckProposals error:', err);
      setError(err.response?.data?.error || 'Failed to check for proposals');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="proposal-comparison">
      <div className="comparison-header">
        <h2>Compare Proposals</h2>
        <button
          className="btn btn-primary"
          onClick={handleCheckProposals}
          disabled={loading}
        >
          {loading ? 'Checking...' : 'Check for New Proposals'}
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="selection-section">
        <h3>Select RFP to Compare</h3>
        <div className="rfp-buttons">
          {rfps.map((rfp) => (
            <button
              key={rfp._id}
              className={`rfp-btn ${selectedRFP?._id === rfp._id ? 'active' : ''}`}
              onClick={() => handleSelectRFP(rfp)}
            >
              {rfp.title}
            </button>
          ))}
        </div>
      </div>

      {selectedRFP && proposals.length > 0 && (
        <>
          <div className="proposals-grid">
            {proposals.map((proposal, idx) => (
              <div key={idx} className="proposal-card">
                <h4>{proposal.vendorId.name}</h4>
                <div className="proposal-content">
                  {proposal.parsedData && (
                    <>
                      <p>
                        <strong>Price:</strong> ${proposal.parsedData.price}{' '}
                        {proposal.parsedData.currency}
                      </p>
                      <p>
                        <strong>Payment Terms:</strong>{' '}
                        {proposal.parsedData.paymentTerms}
                      </p>
                      <p>
                        <strong>Delivery:</strong>{' '}
                        {proposal.parsedData.deliveryTimeline}
                      </p>
                      <p>
                        <strong>Warranty:</strong> {proposal.parsedData.warranty}
                      </p>
                      <p>
                        <strong>Completeness:</strong>{' '}
                        {proposal.parsedData.completeness}%
                      </p>
                    </>
                  )}
                  {proposal.score && (
                    <div className="score">Score: {proposal.score}/100</div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <button
            className="btn btn-primary"
            onClick={handleEvaluateProposals}
            disabled={loading}
          >
            {loading ? 'Evaluating...' : 'AI Evaluate & Compare'}
          </button>

          {evaluation && (
            <div className="evaluation-results">
              <h3>AI Evaluation & Recommendation</h3>

              <div className="evaluations">
                {evaluation.evaluations.map((eval_, idx) => (
                  <div key={idx} className="evaluation">
                    <h4>{eval_.vendorName}</h4>
                    <p className="score">Score: {eval_.score}/100</p>
                    <p>
                      <strong>Summary:</strong> {eval_.summary}
                    </p>
                    <div className="strengths">
                      <strong>Strengths:</strong>
                      <ul>
                        {eval_.strengths?.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="weaknesses">
                      <strong>Weaknesses:</strong>
                      <ul>
                        {eval_.weaknesses?.map((w, i) => (
                          <li key={i}>{w}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>

              <div className="recommendation">
                <h4>Recommendation</h4>
                <p>
                  <strong>Selected Vendor:</strong>{' '}
                  {evaluation.recommendation.selectedVendor}
                </p>
                <p>
                  <strong>Reasoning:</strong>{' '}
                  {evaluation.recommendation.reasoning}
                </p>
                {evaluation.recommendation.riskFactors?.length > 0 && (
                  <div>
                    <strong>Risk Factors:</strong>
                    <ul>
                      {evaluation.recommendation.riskFactors.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {selectedRFP && proposals.length === 0 && (
        <div className="no-proposals">
          <p>No proposals received yet for this RFP</p>
        </div>
      )}
    </div>
  );
}
