import { useRef, useState, useEffect } from 'react';
import { synth } from '../utils/synth';

export default function MagneticButton({ children, className = '', onClick, href, style = {} }) {
  const btnRef = useRef(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!btnRef.current) return;
      const rect = btnRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      const distanceX = e.clientX - centerX;
      const distanceY = e.clientY - centerY;
      
      const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);
      
      
      if (distance < 100) {
        if (!isHovered) {
          synth.playHover();
          setIsHovered(true);
        }
        
        setPosition({ x: distanceX * 0.3, y: distanceY * 0.3 });
      } else {
        if (isHovered) {
          setIsHovered(false);
        }
        
        setPosition({ x: 0, y: 0 });
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [isHovered]);

  const dynamicStyle = {
    ...style,
    transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
    transition: position.x === 0 && position.y === 0 
      ? 'transform 0.6s cubic-bezier(0.25, 1, 0.5, 1), box-shadow 0.3s ease' 
      : 'transform 0.1s linear, box-shadow 0.3s ease'
  };

  const handleClick = (e) => {
    
    if (className.includes('btn-primary')) {
      synth.playSuccess();
    } else {
      synth.playClick();
    }
    if (onClick) onClick(e);
  };

  if (href) {
    return (
      <a
        ref={btnRef}
        href={href}
        className={className}
        style={dynamicStyle}
        onClick={handleClick}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      ref={btnRef}
      className={className}
      onClick={handleClick}
      style={dynamicStyle}
    >
      {children}
    </button>
  );
}
