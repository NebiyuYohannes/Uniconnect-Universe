import { useState } from 'react';
import { synth } from '../utils/synth';

export default function InteractiveDevice() {
  const [isProviderMode, setIsProviderMode] = useState(false);
  const [bookedStatus, setBookedStatus] = useState({});
  const [earnings, setEarnings] = useState(1250);
  const [tasksCompleted, setTasksCompleted] = useState(4);

  const toggleMode = () => {
    synth.playClick();
    setIsProviderMode(!isProviderMode);
  };

  const handleBook = (name) => {
    synth.playSuccess();
    setBookedStatus((prev) => ({ ...prev, [name]: true }));
    setTimeout(() => {
      
      setBookedStatus((prev) => ({ ...prev, [name]: false }));
    }, 4000);
  };

  const handleCompleteTask = () => {
    synth.playLevelUp();
    setEarnings((prev) => prev + 350);
    setTasksCompleted((prev) => prev + 1);
  };

  return (
    <div className="device-simulator-section">
      <div className="device-desc">
        <span className="badge-new">INTERACTIVE SANDBOX</span>
        <h2>Try UniConnect in Real-Time</h2>
        <p className="desc-text">
          UniConnect is a secure campus marketplace where peer transactions are fast, local, and protected by admin verification. Use the simulator to experience both sides of the marketplace.
        </p>

        {}
        <div className="mode-switcher-container">
          <span className={`mode-label ${!isProviderMode ? 'active' : ''}`}>Student Client</span>
          <button 
            className={`cyber-slider ${isProviderMode ? 'active' : ''}`}
            onClick={toggleMode}
            aria-label="Toggle simulator mode"
          >
            <span className="slider-handle" />
          </button>
          <span className={`mode-label ${isProviderMode ? 'active' : ''}`}>Service Provider</span>
        </div>
        <p className="hint-text">↑ click the switch to flip the device interface</p>
      </div>

      <div className="device-wrapper">
        <div className="smartphone-bezel">
          <div className="speaker-grill" />
          <div className="screen-content">
            
            {}
            <div className="device-header">
              <span className="logo-text">UniConnect Mobile</span>
              <div className="status-icons">
                <span className="wifi-icon">⚡</span>
                <span className="battery-icon">100%</span>
              </div>
            </div>

            {}
            {!isProviderMode ? (
              <div className="screen-body screen-client animate-fade-in">
                <div className="screen-title-area">
                  <h4>Find Campus Helpers</h4>
                  <p>Addis Ababa University Node</p>
                </div>

                <div className="simulated-list">
                  {}
                  <div className="sim-card">
                    <div className="sim-card-header">
                      <span className="avatar">🎓</span>
                      <div>
                        <h5>Abel Tsige</h5>
                        <p className="stars-row">⭐⭐⭐⭐⭐ (24 reviews)</p>
                      </div>
                    </div>
                    <div className="sim-details">
                      <span className="tag">Python & Java</span>
                      <span className="price">150 ETB/hr</span>
                    </div>
                    <button 
                      className={`sim-btn ${bookedStatus['Abel'] ? 'booked' : ''}`}
                      onClick={() => handleBook('Abel')}
                    >
                      {bookedStatus['Abel'] ? '✓ Booked & Secured' : 'Book Instantly'}
                    </button>
                  </div>

                  {}
                  <div className="sim-card">
                    <div className="sim-card-header">
                      <span className="avatar">🛵</span>
                      <div>
                        <h5>Helena Kebede</h5>
                        <p className="stars-row">⭐⭐⭐⭐⭐ (12 reviews)</p>
                      </div>
                    </div>
                    <div className="sim-details">
                      <span className="tag">Dorm Delivery</span>
                      <span className="price">40 ETB/run</span>
                    </div>
                    <button 
                      className={`sim-btn ${bookedStatus['Helena'] ? 'booked' : ''}`}
                      onClick={() => handleBook('Helena')}
                    >
                      {bookedStatus['Helena'] ? '✓ Booked & Secured' : 'Book Instantly'}
                    </button>
                  </div>
                </div>

                <p className="escrow-disclaimer">
                  🔒 Payments are locked securely in escrow until task is completed.
                </p>
              </div>
            ) : (
              
              <div className="screen-body screen-provider animate-fade-in">
                <div className="screen-title-area">
                  <h4>Provider Dashboard</h4>
                  <p>Level 3 Campus Expert</p>
                </div>

                <div className="sim-stats-grid">
                  <div className="sim-stat-box">
                    <span className="lbl">Total Earnings</span>
                    <span className="val">{earnings} ETB</span>
                  </div>
                  <div className="sim-stat-box">
                    <span className="lbl">Tasks Done</span>
                    <span className="val">{tasksCompleted}</span>
                  </div>
                </div>

                <div className="simulated-list">
                  <div className="sim-card provider-task-card">
                    <div className="sim-card-header">
                      <span className="avatar">📝</span>
                      <div>
                        <h5>Calculus Tutorial Session</h5>
                        <p className="task-client">Client: Biruk W. (CS Dept)</p>
                      </div>
                    </div>
                    <div className="sim-details">
                      <span className="tag status-pending">PENDING COMPLETION</span>
                      <span className="price">350 ETB</span>
                    </div>
                    <button 
                      className="sim-btn action-complete"
                      onClick={handleCompleteTask}
                    >
                      Complete & Claim Escrow
                    </button>
                  </div>
                </div>

                <p className="escrow-disclaimer">
                  🚀 Funds are released instantly to your wallet upon task approval.
                </p>
              </div>
            )}

            {}
            <div className="home-bar" />
          </div>
        </div>
      </div>
    </div>
  );
}
