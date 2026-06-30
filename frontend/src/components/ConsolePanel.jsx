import { useState, useEffect, useRef } from 'react';
import { synth } from '../utils/synth';

export default function ConsolePanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [inputVal, setInputVal] = useState('');
  const [history, setHistory] = useState([
    { text: '=== UniConnect Cybernetic Terminal v1.0.0 ===', type: 'info' },
    { text: 'Type "help" for a list of available command directives.', type: 'muted' },
  ]);
  const consoleEndRef = useRef(null);
  const inputRef = useRef(null);

  
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  
  useEffect(() => {
    if (consoleEndRef.current) {
      consoleEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [history]);

  
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === '`') {
        e.preventDefault();
        setIsOpen((prev) => {
          const next = !prev;
          synth.playClick();
          return next;
        });
      } else if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
        synth.playClick();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const executeCommand = (cmdStr) => {
    const cleanCmd = cmdStr.trim().toLowerCase();
    const parts = cleanCmd.split(' ');
    const command = parts[0];
    const args = parts.slice(1);

    let output = [];
    synth.playClick();

    switch (command) {
      case 'help':
        output = [
          { text: 'Available Command Directives:', type: 'success' },
          { text: '  ping           - Test network latency response.', type: 'info' },
          { text: '  stats          - Query UniConnect live node metrics.', type: 'info' },
          { text: '  theme [l/d]    - Toggle page light/dark mode.', type: 'info' },
          { text: '  synth [on/off] - Toggle retro audio synthesis feedback.', type: 'info' },
          { text: '  hack           - Trigger mock campus mainframe security bypass.', type: 'info' },
          { text: '  clear          - Flush console buffer.', type: 'info' },
          { text: '  exit           - Terminal shutdown.', type: 'info' }
        ];
        break;
      case 'ping':
        output = [
          { text: `PING localhost (127.0.0.1): 56 data bytes`, type: 'info' },
          { text: `64 bytes from 127.0.0.1: seq=1 ttl=64 time=${(Math.random() * 8 + 2).toFixed(2)}ms`, type: 'info' },
          { text: `--- localhost ping statistics ---`, type: 'muted' },
          { text: `1 packets transmitted, 1 received, 0% packet loss`, type: 'success' }
        ];
        break;
      case 'stats':
        output = [
          { text: '--- Campus Ledger Node Metrics ---', type: 'success' },
          { text: `  Active WebSockets : ${Math.floor(Math.random() * 80 + 120)} clients`, type: 'info' },
          { text: `  Heap Memory Pool  : ${(Math.random() * 40 + 60).toFixed(1)} MB / 256 MB`, type: 'info' },
          { text: `  DB Engine Latency : ${(Math.random() * 3 + 1).toFixed(2)} ms`, type: 'info' },
          { text: `  Status Flag       : GREEN_CYBERNETIC_STEADY`, type: 'success' }
        ];
        break;
      case 'clear':
        setHistory([]);
        return;
      case 'exit':
        setIsOpen(false);
        return;
      case 'theme':
        const bodyClass = document.body.classList;
        if (args[0] === 'light' || args[0] === 'l') {
          bodyClass.add('light-theme');
          output = [{ text: 'Visual layer theme set to: LIGHT_MATRIX', type: 'success' }];
        } else if (args[0] === 'dark' || args[0] === 'd') {
          bodyClass.remove('light-theme');
          output = [{ text: 'Visual layer theme set to: CYBER_DARK', type: 'success' }];
        } else {
          
          const isLight = bodyClass.toggle('light-theme');
          output = [{ text: `Theme toggled to: ${isLight ? 'LIGHT_MATRIX' : 'CYBER_DARK'}`, type: 'success' }];
        }
        break;
      case 'synth':
        if (args[0] === 'off') {
          if (!synth.isMuted) synth.toggleMute();
          output = [{ text: 'Audio micro-feedback: DISABLED', type: 'muted' }];
        } else if (args[0] === 'on') {
          if (synth.isMuted) synth.toggleMute();
          output = [{ text: 'Audio micro-feedback: ENABLED', type: 'success' }];
        } else {
          const muted = synth.toggleMute();
          output = [{ text: `Audio micro-feedback: ${muted ? 'DISABLED' : 'ENABLED'}`, type: 'success' }];
        }
        break;
      case 'hack':
        output = [
          { text: 'Initializing bypass protocol...', type: 'warning' },
          { text: 'Accessing AAUSTUDENT_DATABASE...', type: 'warning' },
          { text: 'Bypassing firewall gate... SUCCESS', type: 'success' },
          { text: 'Decrypting ledger hashes...', type: 'info' },
          { text: '================================', type: 'success' },
          { text: 'ACCESS GRANTED. Welcome, Hacker Student.', type: 'success' }
        ];
        synth.playLevelUp();
        break;
      case '':
        return;
      default:
        output = [{ text: `Unknown directive: "${command}". Query "help" for guidelines.`, type: 'error' }];
    }

    setHistory((prev) => [
      ...prev,
      { text: `student@uniconnect:~$ ${cmdStr}`, type: 'command' },
      ...output
    ]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    executeCommand(inputVal);
    setInputVal('');
  };

  return (
    <>
      {}
      <button 
        className="cyber-console-fab" 
        onClick={() => { setIsOpen(true); synth.playClick(); }}
        title="Open System Console (Hotkey: `)"
      >
        <span className="fab-icon">⚡</span> SYSTEM CONSOLE
      </button>

      {isOpen && (
        <div className="cyber-console-overlay" onClick={() => setIsOpen(false)}>
          <div className="cyber-console-modal" onClick={(e) => e.stopPropagation()}>
            <div className="console-header">
              <span className="console-title">🖥️ system_command_panel.sh</span>
              <button className="console-close-btn" onClick={() => { setIsOpen(false); synth.playClick(); }}>×</button>
            </div>
            
            <div className="console-body">
              {history.map((line, idx) => (
                <div key={idx} className={`console-line line-${line.type}`}>
                  {line.text}
                </div>
              ))}
              <div ref={consoleEndRef} />
            </div>

            <form className="console-input-form" onSubmit={handleSubmit}>
              <span className="prompt-prefix">student@uniconnect:~$</span>
              <input
                ref={inputRef}
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                className="console-input"
                placeholder="Type command and hit Enter..."
              />
            </form>
          </div>
        </div>
      )}
    </>
  );
}
