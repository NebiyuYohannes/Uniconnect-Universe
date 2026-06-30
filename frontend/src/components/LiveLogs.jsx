import { useState, useEffect } from 'react';
import { synth } from '../utils/synth';

const LOG_TEMPLATES = [
  { action: 'PEER_MATCH', msg: 'Student tutor connected with Computer Science student' },
  { action: 'BOOKING_INIT', msg: 'Service booking request generated for "Tutoring — Java Basics"' },
  { action: 'ESCROW_LOCK', msg: 'Transaction ledger escrow holds verified: 250 ETB' },
  { action: 'NEWS_FEED', msg: 'Admin published news bulletin article: "Exam Study Groups"' },
  { action: 'RUNNER_DISPATCH', msg: 'Delivery runner dispatched to AAU Library main lounge' },
  { action: 'REVIEW_POSTED', msg: '5-star transaction review published: "Excellent python tutoring"' },
  { action: 'BLOCK_VALIDATED', msg: 'Transaction block validated under block hash #U-{hash}' }
];

export default function LiveLogs() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    
    const initial = [];
    for (let i = 3; i >= 1; i--) {
      const time = new Date(Date.now() - i * 120000);
      const temp = LOG_TEMPLATES[Math.floor(Math.random() * LOG_TEMPLATES.length)];
      const hash = Math.random().toString(16).substring(2, 6).toUpperCase();
      initial.push({
        timestamp: time.toLocaleTimeString(),
        type: temp.action,
        message: temp.msg.replace('{hash}', hash)
      });
    }
    setLogs(initial);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const temp = LOG_TEMPLATES[Math.floor(Math.random() * LOG_TEMPLATES.length)];
      const hash = Math.random().toString(16).substring(2, 6).toUpperCase();
      const newLog = {
        timestamp: new Date().toLocaleTimeString(),
        type: temp.action,
        message: temp.msg.replace('{hash}', hash)
      };

      setLogs((prev) => {
        const updated = [...prev, newLog];
        if (updated.length > 5) updated.shift();
        return updated;
      });

      
      synth.playHover();
    }, 4500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="live-logs-container">
      <div className="live-logs-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span className="live-dot" />
          <span className="live-header-text">LIVE CAMPUS TRANSACTION FEED</span>
        </div>
        <span className="node-status">NODE: AAU_MAIN_LEDGER</span>
      </div>
      <div className="live-logs-body">
        {logs.map((log, index) => (
          <div key={index} className="log-line">
            <span className="log-time">[{log.timestamp}]</span>
            <span className={`log-tag tag-${log.type.toLowerCase()}`}>{log.type}</span>
            <span className="log-msg">{log.message}</span>
          </div>
        ))}
        <div className="log-line typing-prompt">
          <span className="log-time">[{new Date().toLocaleTimeString()}]</span>
          <span className="log-tag tag-listening">LISTENING</span>
          <span className="log-msg">Waiting for peer transaction broadcast...</span>
          <span className="console-cursor">_</span>
        </div>
      </div>
    </div>
  );
}
