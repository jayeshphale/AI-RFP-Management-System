import { useState } from 'react';
import './App.css';
import './styles/global.css';
import RFPCreator from './components/RFPCreator';
import VendorManager from './components/VendorManager';
import RFPList from './components/RFPList';
import ProposalComparison from './components/ProposalComparison';

function App() {
  const [activeTab, setActiveTab] = useState('create-rfp');

  return (
    <div className="app-container">
      <nav className="navbar">
        <div className="nav-content">
          <h1 className="logo">AI RFP Management System</h1>
          <div className="nav-tabs">
            <button
              className={`tab ${activeTab === 'create-rfp' ? 'active' : ''}`}
              onClick={() => setActiveTab('create-rfp')}
            >
              Create RFP
            </button>
            <button
              className={`tab ${activeTab === 'vendors' ? 'active' : ''}`}
              onClick={() => setActiveTab('vendors')}
            >
              Vendors
            </button>
            <button
              className={`tab ${activeTab === 'rfps' ? 'active' : ''}`}
              onClick={() => setActiveTab('rfps')}
            >
              RFPs
            </button>
            <button
              className={`tab ${activeTab === 'compare' ? 'active' : ''}`}
              onClick={() => setActiveTab('compare')}
            >
              Compare Proposals
            </button>
          </div>
        </div>
      </nav>

      <div className="main-content">
        {activeTab === 'create-rfp' && <RFPCreator />}
        {activeTab === 'vendors' && <VendorManager />}
        {activeTab === 'rfps' && <RFPList />}
        {activeTab === 'compare' && <ProposalComparison />}
      </div>
    </div>
  );
}

export default App;
