import React, { useState, useRef, useEffect } from 'react';
import { Ghost, Timer, X, Power, Loader2 } from 'lucide-react';

export const PhantomButton: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isEnabled, setIsEnabled] = useState(false);
  const [ttl, setTtl] = useState(10);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const togglePhantomMode = () => {
      const newState = !isEnabled;
      setIsEnabled(newState);
      
      // Dispatch event
      const event = new CustomEvent('PHANTOM_TOGGLE', {
          detail: {
              enabled: newState,
              ttl: ttl
          }
      });
      window.dispatchEvent(event);
  };

  // Update TTL even if enabled
  useEffect(() => {
      if (isEnabled) {
          const event = new CustomEvent('PHANTOM_TOGGLE', {
              detail: {
                  enabled: true,
                  ttl: ttl
              }
          });
          window.dispatchEvent(event);
      }
  }, [ttl]);

  return (
    <div className="phantom-wrapper" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
      
      {/* Main Trigger Button */}
      <button
        onClick={(e) => {
            e.stopPropagation();
            setIsOpen(!isOpen);
        }}
        title="Phantom Settings"
        className="phantom-trigger"
        style={{
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: 'none',
          background: isEnabled ? 'var(--accent-color, #8774e1)' : 'transparent',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          color: isEnabled ? 'white' : 'var(--secondary-text-color, #aaaaaa)',
          outline: 'none',
          boxShadow: isEnabled ? '0 0 10px rgba(135, 116, 225, 0.5)' : 'none'
        }}
      >
        <Ghost size={24} strokeWidth={isEnabled ? 2 : 1.5} fill={isEnabled ? "currentColor" : "none"} />
      </button>

      {/* Popover */}
      {isOpen && (
        <div 
          ref={popoverRef}
          style={{
            position: 'absolute',
            bottom: '55px',
            left: '0',
            width: '240px',
            backgroundColor: '#212121',
            borderRadius: '12px',
            padding: '16px',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)',
            border: '1px solid #181818',
            zIndex: 10000,
            color: 'white',
            fontFamily: 'system-ui, -apple-system, sans-serif',
            animation: 'fadeIn 0.15s ease-out'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
             <span style={{ fontSize: '14px', fontWeight: 600 }}>Phantom Mode</span>
             
             {/* Toggle Switch */}
             <div 
                onClick={togglePhantomMode}
                style={{
                    width: '40px',
                    height: '22px',
                    background: isEnabled ? '#8774e1' : '#444',
                    borderRadius: '20px',
                    position: 'relative',
                    cursor: 'pointer',
                    transition: 'background 0.2s'
                }}
             >
                 <div style={{
                     width: '18px',
                     height: '18px',
                     background: 'white',
                     borderRadius: '50%',
                     position: 'absolute',
                     top: '2px',
                     left: isEnabled ? '20px' : '2px',
                     transition: 'left 0.2s',
                     boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                 }} />
             </div>
          </div>

          <div style={{ marginBottom: '16px', background:'#2c2c2c', padding:'10px', borderRadius:'8px', opacity: isEnabled ? 1 : 0.5, pointerEvents: isEnabled ? 'auto' : 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', color: '#aaaaaa' }}>Self-destruct</span>
              <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#8774e1' }}>{ttl}s</span>
            </div>
            <input 
              type="range" 
              min="1" 
              max="60" 
              value={ttl} 
              onChange={(e) => setTtl(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#8774e1', cursor: 'pointer', height:'4px' }}
            />
          </div>

          <div style={{ fontSize: '11px', color: '#777', lineHeight: '1.4' }}>
            When enabled, all messages sent will be automatically deleted after the timer expires.
          </div>
          
          <div style={{
             position: 'absolute',
             bottom: '-6px',
             left: '14px',
             width: '0', 
             height: '0', 
             borderLeft: '6px solid transparent',
             borderRight: '6px solid transparent',
             borderTop: '6px solid #212121'
          }} />
        </div>
      )}
    </div>
  );
};