import { useEffect, useRef } from 'react';

export default function BackgroundShapes() {
  const canvasRef = useRef(null);
  const animationId = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const particles = [];
    const burstParticles = [];
    const particleCount = Math.min(Math.floor((width * height) / 8000), 200);

    const mouse = { x: -1000, y: -1000, radius: 180 };

    class Particle {
      constructor(x, y, isBurst = false) {
        this.x = x !== undefined ? x : Math.random() * width;
        this.y = y !== undefined ? y : Math.random() * height;
        this.size = isBurst ? Math.random() * 2 + 1 : Math.random() * 2.5 + 0.8;
        this.density = (Math.random() * 30) + 1;
        this.vx = isBurst ? (Math.random() - 0.5) * 4 : (Math.random() - 0.5) * 0.45;
        this.vy = isBurst ? (Math.random() - 0.5) * 4 : (Math.random() - 0.5) * 0.45;
        this.isBurst = isBurst;
        this.life = isBurst ? 100 : 1; 
        
        const rand = Math.random();
        if (rand > 0.8) {
          this.color = 'rgba(6, 182, 212, '; 
        } else if (rand > 0.5) {
          this.color = 'rgba(168, 85, 247, '; 
        } else {
          this.color = 'rgba(99, 102, 241, '; 
        }
      }

      draw() {
        const opacity = this.isBurst ? this.life / 100 * 0.8 : 0.65;
        ctx.fillStyle = this.color + opacity + ')';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fill();

        
        if (this.size > 2.2 && !this.isBurst) {
          ctx.strokeStyle = this.color + (opacity * 0.15) + ')';
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.arc(this.x, this.y, this.size * 3, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.isBurst) {
          this.life -= 1.2;
          this.vx *= 0.98; 
          this.vy *= 0.98;
        } else {
          
          if (this.x < 0) this.x = width;
          if (this.x > width) this.x = 0;
          if (this.y < 0) this.y = height;
          if (this.y > height) this.y = 0;

          
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < mouse.radius) {
            const force = (mouse.radius - distance) / mouse.radius;
            const forceX = (dx / distance) * force * this.density * 0.45;
            const forceY = (dy / distance) * force * this.density * 0.45;
            this.x -= forceX;
            this.y -= forceY;
          }
        }

        this.draw();
      }
    }

    function init() {
      particles.length = 0;
      burstParticles.length = 0;
      for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
      }
    }

    function connect() {
      const maxDist = 150;
      const maxDistSq = maxDist * maxDist;
      const allParticles = [...particles, ...burstParticles];

      for (let a = 0; a < allParticles.length; a++) {
        
        for (let b = a + 1; b < allParticles.length; b++) {
          const dx = allParticles[a].x - allParticles[b].x;
          const dy = allParticles[a].y - allParticles[b].y;
          const distSq = dx * dx + dy * dy;

          if (distSq < maxDistSq) {
            const opacity = (1 - distSq / maxDistSq) * 0.28;
            ctx.strokeStyle = `rgba(99, 102, 241, ${opacity})`;
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.moveTo(allParticles[a].x, allParticles[a].y);
            ctx.lineTo(allParticles[b].x, allParticles[b].y);
            ctx.stroke();
          }
        }

        
        if (mouse.x !== -1000) {
          const mdx = allParticles[a].x - mouse.x;
          const mdy = allParticles[a].y - mouse.y;
          const mDistSq = mdx * mdx + mdy * mdy;
          const mouseConnectRadius = 160;
          if (mDistSq < mouseConnectRadius * mouseConnectRadius) {
            const opacity = (1 - mDistSq / (mouseConnectRadius * mouseConnectRadius)) * 0.35;
            ctx.strokeStyle = `rgba(6, 182, 212, ${opacity})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(allParticles[a].x, allParticles[a].y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }
    }

    function animate() {
      ctx.clearRect(0, 0, width, height);
      
      
      for (let i = 0; i < particles.length; i++) {
        particles[i].update();
      }

      
      for (let i = burstParticles.length - 1; i >= 0; i--) {
        burstParticles[i].update();
        if (burstParticles[i].life <= 0) {
          burstParticles.splice(i, 1);
        }
      }

      connect();
      animationId.current = requestAnimationFrame(animate);
    }

    init();
    animate();

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      init();
    };

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    
    const handleMouseDown = (e) => {
      const burstCount = 18;
      for (let i = 0; i < burstCount; i++) {
        burstParticles.push(new Particle(e.clientX, e.clientY, true));
      }
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseout', handleMouseLeave);
    window.addEventListener('mousedown', handleMouseDown);

    return () => {
      cancelAnimationFrame(animationId.current);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseout', handleMouseLeave);
      window.removeEventListener('mousedown', handleMouseDown);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        id="particle-canvas"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          zIndex: 0,
          pointerEvents: 'none'
        }}
      />
      {}
      <div className="code-streams">
        <div className="code-stream stream-1">
          {`// Peer-to-Peer Init\nconst socket = UniConnect.connect();\nsocket.on("match", (peer) => {\n  notify("Connection Established!");\n  stream.pipe(peer);\n});`}
        </div>
        <div className="code-stream stream-2">
          {`// Secure Booking Ledger\nimport { createBlock } from 'ledger';\nconst block = createBlock({\n  sender: "Student_Customer",\n  recvr: "Student_Provider",\n  tx: "Secure_Escrow"\n});`}
        </div>
      </div>
    </>
  );
}
