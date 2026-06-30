import { useEffect, useRef, useState } from 'react';

export default function CursorTrail() {
  const cursorRef = useRef(null);
  const trailPos = useRef({ x: -100, y: -100 });
  const mousePos = useRef({ x: -100, y: -100 });
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e) => {
      mousePos.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseOver = (e) => {
      const tag = e.target.tagName?.toLowerCase();
      if (
        tag === 'button' ||
        tag === 'a' ||
        e.target.closest('button') ||
        e.target.closest('a') ||
        e.target.closest('.card') ||
        e.target.classList.contains('category-pill')
      ) {
        setIsHovering(true);
      } else {
        setIsHovering(false);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseover', handleMouseOver);
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseover', handleMouseOver);
    };
  }, []);

  useEffect(() => {
    let animationFrameId;
    
    const update = () => {
      const dx = mousePos.current.x - trailPos.current.x;
      const dy = mousePos.current.y - trailPos.current.y;
      
      trailPos.current.x += dx * 0.15;
      trailPos.current.y += dy * 0.15;
      
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${trailPos.current.x}px, ${trailPos.current.y}px, 0)`;
      }
      
      animationFrameId = requestAnimationFrame(update);
    };
    
    update();
    
    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div 
      ref={cursorRef}
      className={`custom-cursor-trail ${isHovering ? 'hover-active' : ''}`}
      style={{
        transform: `translate3d(${trailPos.current.x}px, ${trailPos.current.y}px, 0)`
      }}
    />
  );
}
