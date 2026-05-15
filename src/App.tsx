import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, AnimatePresence, useScroll, useTransform, useSpring, useVelocity } from 'motion/react';
import { 
  Github, Instagram, Mail, ExternalLink, 
  Code2, Layout, Smartphone, ChevronRight,
  Monitor, User, Send, Play, Menu, X, Sparkles, CheckCircle2, ArrowUpRight,
  Music, Volume2, VolumeX, MessageSquare, Clock, ArrowLeft, ArrowRight,
  Copy, QrCode, Wallet, CreditCard, ChevronDown, Video
} from 'lucide-react';
import { collection, addDoc, serverTimestamp, query, orderBy, limit, onSnapshot, Timestamp } from 'firebase/firestore';
import { db } from './lib/firebase';
import { handleFirestoreError, OperationType } from './lib/firestoreUtils';
import { ScrollSectionDots, VelocityMarquee } from './lib/scrollFx';

interface ToastData {
  message: string;
  type?: 'success' | 'info' | 'error';
}

const ToastContext = React.createContext<{
  showToast: (message: string, type?: ToastData['type']) => void;
}>({ showToast: () => {} });

const Tilt3DCard = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    const checkTouch = () => {
      setIsTouch('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 1024);
    };
    checkTouch();
    window.addEventListener('resize', checkTouch);
    return () => window.removeEventListener('resize', checkTouch);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current || isTouch) return;
    const rect = ref.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateXValue = ((y - centerY) / centerY) * -10; 
    const rotateYValue = ((x - centerX) / centerX) * 10;
    
    setRotateX(rotateXValue);
    setRotateY(rotateYValue);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={!isTouch ? { y: -8 } : {}}
      animate={!isTouch ? { rotateX, rotateY } : { rotateX: 0, rotateY: 0 }}
      transition={{ type: "spring", stiffness: 200, damping: 25 }}
      className={`card-3d ${className} touch-pan-y md:touch-auto`}
    >
      {children}
    </motion.div>
  );
};

function BlurText({ text, className = '' }: { text: string, className?: string }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.1 });
  const words = text.split(' ');

  return (
    <p ref={ref} className={`${className} flex flex-wrap justify-center md:justify-start gap-y-[0.1em]`}>
      {words.map((word, i) => (
        <motion.span
          key={i}
          initial={{ filter: 'blur(4px)', opacity: 0, y: 20 }}
          animate={isInView ? { filter: 'blur(0px)', opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: (i * 50) / 1000 }}
          style={{ display: 'inline-block', marginRight: '0.28em' }}
        >
          {word}
        </motion.span>
      ))}
    </p>
  );
}

const Counter = ({ value, suffix = "", duration = 2 }: { value: number, suffix?: string, duration?: number }) => {
  const [count, setCount] = useState(0);
  const nodeRef = useRef<HTMLSpanElement>(null);
  const isInView = useInView(nodeRef, { once: true, margin: "-50px" });

  useEffect(() => {
    if (isInView) {
      let startTime: number;
      let animationFrame: number;

      const step = (timestamp: number) => {
        if (!startTime) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
        setCount(Math.floor(progress * value));
        if (progress < 1) {
          animationFrame = requestAnimationFrame(step);
        }
      };

      animationFrame = requestAnimationFrame(step);
      return () => cancelAnimationFrame(animationFrame);
    }
  }, [isInView, value, duration]);

  return (
    <span ref={nodeRef}>
      {count}{suffix}
    </span>
  );
};

const SectionHeading = ({ number, title, subtitle }: { number?: string, title: string, subtitle?: string }) => {
  return (
    <motion.div 
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
      className="mb-8 md:mb-16 text-center md:text-left pt-12 md:pt-24 relative"
    >
      <div className="flex flex-col md:flex-row items-center md:items-end gap-3 mb-4 md:mb-6">
        {number && (
          <motion.span 
            variants={{
              hidden: { opacity: 0, x: -10 },
              visible: { opacity: 0.8, x: 0, transition: { duration: 0.6 } }
            }}
            className="text-gold-antique font-heading italic text-xl md:text-3xl mb-1"
          >
            {number} /
          </motion.span>
        )}
        <motion.div 
          variants={{
            hidden: { opacity: 0, scale: 0.9 },
            visible: { opacity: 1, scale: 1, transition: { duration: 0.6, delay: 0.1 } }
          }}
          className="inline-flex items-center gap-2 px-3 py-1 md:px-4 md:py-1.5 rounded-full liquid-glass text-[10px] md:text-xs font-semibold uppercase tracking-widest text-gold-bright shadow-[0_0_15px_rgba(201,168,76,0.1)] border border-gold-antique/10"
        >
          <span className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-gold-antique animate-pulse shadow-[0_0_8px_rgba(201,168,76,0.5)]" />
          {title}
        </motion.div>
        
        {/* Animated Gold Line Reveal */}
        <motion.div 
          variants={{
            hidden: { scaleX: 0, opacity: 0 },
            visible: { scaleX: 1, opacity: 0.4, transition: { duration: 1, delay: 0.4, ease: "circOut" } }
          }}
          className="hidden md:block h-px flex-1 bg-gradient-to-r from-gold-antique via-gold-antique/20 to-transparent origin-left ml-4 mb-2 shadow-[0_0_8px_rgba(201,168,76,0.2)]"
        />
      </div>

      {subtitle && (
        <div className="overflow-hidden relative">
          <motion.h2 
            variants={{
              hidden: { y: "100%", opacity: 0, skewY: 2 },
              visible: { y: 0, opacity: 1, skewY: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 } }
            }}
            className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-heading italic text-cream-white mb-4 leading-tight px-1 md:px-0"
          >
            {subtitle}
          </motion.h2>
        </div>
      )}
    </motion.div>
  );
};

const MagneticButton = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    const checkTouch = () => {
      setIsTouch('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 1024);
    };
    checkTouch();
    window.addEventListener('resize', checkTouch);
    return () => window.removeEventListener('resize', checkTouch);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current || isTouch) return;
    const { clientX, clientY } = e;
    const { left, top, width, height } = ref.current.getBoundingClientRect();
    const centerX = left + width / 2;
    const centerY = top + height / 2;
    const x = (clientX - centerX) * 0.4;
    const y = (clientY - centerY) * 0.4;
    setPosition({ x, y });
  };

  const handleMouseLeave = () => {
    setPosition({ x: 0, y: 0 });
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={!isTouch ? { x: position.x, y: position.y } : {}}
      transition={{ type: "spring", stiffness: 150, damping: 15, mass: 0.1 }}
      className={`relative inline-block ${className}`}
    >
      <motion.div
        animate={!isTouch ? { x: position.x * 0.4, y: position.y * 0.4 } : {}}
        transition={{ type: "spring", stiffness: 150, damping: 15, mass: 0.1 }}
        className="relative z-10"
      >
        {children}
      </motion.div>
      {/* Soft Glow */}
      {!isTouch && (
        <div className="absolute inset-2 bg-white/10 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
      )}
    </motion.div>
  );
};

const OrbitItem = ({ label, radius, speed, delay = 0 }: { label: string, radius: number, speed: number, delay?: number }) => {
  return (
    <motion.div
      animate={{
        rotate: 360
      }}
      transition={{
        duration: speed,
        repeat: Infinity,
        ease: "linear",
        delay: delay
      }}
      style={{
        width: radius * 2,
        height: radius * 2,
        position: 'absolute',
        top: '50%',
        left: '50%',
        marginLeft: -radius,
        marginTop: -radius,
        borderRadius: '50%',
        pointerEvents: 'none',
        zIndex: 5
      }}
      className="flex items-start justify-center hidden lg:flex"
    >
      <motion.div
        animate={{
          rotate: -360
        }}
        transition={{
          duration: speed,
          repeat: Infinity,
          ease: "linear",
          delay: delay
        }}
        className="px-3 py-1 liquid-glass rounded-full text-[10px] font-bold text-white/30 border border-white/5 shadow-sm whitespace-nowrap"
      >
        {label}
      </motion.div>
    </motion.div>
  );
};

const CinematicBackground = () => {
  return (
    <div className="fixed inset-0 z-[1] pointer-events-none overflow-hidden">
      {/* Blend Layer: Adds depth to the WebGL background - reduced for more visibility */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0a0a0f]/5 to-[#0a0a0f]/80" />
      
      {/* Soft Central Warmth - Increased presence */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] h-[90vw] bg-gold-antique/[0.08] blur-[160px] rounded-full pointer-events-none opacity-40" />
      
      {/* Grid Overlay - subtle technical feel */}
      <div className="absolute inset-0 opacity-[0.015]" 
           style={{ 
             backgroundImage: "linear-gradient(rgba(245, 240, 232, 0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(245, 240, 232, 0.5) 1px, transparent 1px)",
             backgroundSize: "100px 100px"
           }} 
      />

      {/* Cinematic Vignette - reduced to show more background */}
      <div className="absolute inset-0 cinematic-vignette opacity-15" />
    </div>
  );
};

const PremiumWebGLBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl');
    if (!gl) return;

    // Shader Source
    const vs = `
      attribute vec2 position;
      void main() {
        gl_Position = vec4(position, 0.0, 1.0);
      }
    `;

    const fs = `
      precision highp float;
      uniform float u_time;
      uniform vec2 u_resolution;
      uniform vec2 u_mouse;

      // GLSL Noise functions
      vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
      vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

      float snoise(vec3 v) {
        const vec2 C = vec2(1.0/6.0, 1.0/3.0) ;
        const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
        vec3 g = step(vec3(0.0), vec3(0.0)); // placeholder
        vec3 i  = floor(v + dot(v, C.yyy) );
        vec3 x0 = v - i + dot(i, C.xxx) ;
        vec3 g_ = step(x0.yzx, x0.xyz);
        vec3 l = 1.0 - g_;
        vec3 i1 = min( g_.xyz, l.zxy );
        vec3 i2 = max( g_.xyz, l.zxy );
        vec3 x1 = x0 - i1 + C.xxx;
        vec3 x2 = x0 - i2 + C.yyy;
        vec3 x3 = x0 - D.yyy;
        i = mod289(i); 
        vec4 p = permute( permute( permute( 
                  i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
                + i.y + vec4(0.0, i1.y, i2.y, 1.0 )) 
                + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));
        float n_ = 0.142857142857;
        vec3 ns = n_ * D.wyz - D.xzx;
        vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
        vec4 x_ = floor(j * ns.z);
        vec4 y_ = floor(j - 7.0 * x_ );
        vec4 x = x_ *ns.x + ns.yyyy;
        vec4 y = y_ *ns.x + ns.yyyy;
        vec4 h = 1.0 - abs(x) - abs(y);
        vec4 b0 = vec4( x.xy, y.xy );
        vec4 b1 = vec4( x.zw, y.zw );
        vec4 s0 = floor(b0)*2.0 + 1.0;
        vec4 s1 = floor(b1)*2.0 + 1.0;
        vec4 sh = -step(h, vec4(0.0));
        vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
        vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;
        vec3 p0 = vec3(a0.xy,h.x);
        vec3 p1 = vec3(a0.zw,h.y);
        vec3 p2 = vec3(a1.xy,h.z);
        vec3 p3 = vec3(a1.zw,h.w);
        vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
        p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
        vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
        m = m * m;
        return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1), 
                                      dot(p2,x2), dot(p3,x3) ) );
      }

      void main() {
        vec2 uv = gl_FragCoord.xy / u_resolution.xy;
        float aspect = u_resolution.x / u_resolution.y;
        vec2 p = uv;
        p.x *= aspect;

        float n = snoise(vec3(p * 0.7, u_time * 0.12));
        n += 0.4 * snoise(vec3(p * 1.5, u_time * 0.1));
        
        vec3 baseColor = vec3(0.02, 0.02, 0.03); 
        vec3 gold1 = vec3(0.788, 0.658, 0.298);    // #c9a84c
        vec3 gold2 = vec3(0.91, 0.816, 0.541);     // #e8d08a
        
        float dist = length(uv - u_mouse);
        float mouseEffect = smoothstep(0.4, 0.0, dist) * 0.06;
        n += mouseEffect;

        float colorMix = smoothstep(-0.45, 0.65, n);
        // Increased intensity for significant visibility boost (~35% increase from 0.22)
        vec3 finalColor = mix(baseColor, mix(gold1, gold2, n * 0.5 + 0.5), colorMix * 0.3);
        
        // Add subtle focal glows - increased intensity for the antique gold feel
        float focal = smoothstep(0.95, 0.0, length(uv - vec2(0.5, 0.8)));
        finalColor += gold1 * focal * 0.08;

        // Darken center for readability - extremely subtle now
        float centerDist = length(uv - vec2(0.5, 0.5));
        float centerDarken = smoothstep(0.0, 1.0, centerDist);
        finalColor *= (0.95 + 0.05 * centerDarken); 

        gl_FragColor = vec4(finalColor, 1.0);
      }
    `;

    const createShader = (gl: WebGLRenderingContext, type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return shader;
    };

    const program = gl.createProgram();
    if (!program) return;
    
    const vShader = createShader(gl, gl.VERTEX_SHADER, vs);
    const fShader = createShader(gl, gl.FRAGMENT_SHADER, fs);
    if (!vShader || !fShader) return;

    gl.attachShader(program, vShader);
    gl.attachShader(program, fShader);
    gl.linkProgram(program);
    gl.useProgram(program);

    const posBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const posAttrib = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(posAttrib);
    gl.vertexAttribPointer(posAttrib, 2, gl.FLOAT, false, 0, 0);

    const timeLoc = gl.getUniformLocation(program, 'u_time');
    const resLoc = gl.getUniformLocation(program, 'u_resolution');
    const mouseLoc = gl.getUniformLocation(program, 'u_mouse');

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    window.addEventListener('resize', resize);
    resize();

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = {
        x: e.clientX / window.innerWidth,
        y: 1.0 - (e.clientY / window.innerHeight)
      };
    };
    window.addEventListener('mousemove', handleMouseMove);

    let animationFrameId: number;
    const render = (time: number) => {
      gl.uniform1f(timeLoc, time * 0.001);
      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform2f(mouseLoc, mouseRef.current.x, mouseRef.current.y);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      animationFrameId = requestAnimationFrame(render);
    };
    render(0);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      <canvas ref={canvasRef} className="w-full h-full opacity-70 md:opacity-100" />
      {/* Premium Grain Overlay - Very subtle */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-overlay"
           style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.6' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }} 
      />
    </div>
  );
};

const BackgroundMusic = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const audioSource = "https://athars.space/uploads/a8ac7028.mp3";

  const toggleMusic = async () => {
    if (!audioRef.current) return;
    
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      try {
        await audioRef.current.play();
        setIsPlaying(true);
        setAutoplayBlocked(false);
      } catch (error) {
        console.log("Audio playback failed:", error);
      }
    }
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = 0.3;
      
      // Attempt autoplay
      const playPromise = audioRef.current.play();
      
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsPlaying(true);
            setAutoplayBlocked(false);
          })
          .catch((error) => {
            console.log("Autoplay prevented by browser, waiting for user interaction.");
            setAutoplayBlocked(true);
            setIsPlaying(false);
          });
      }
    }
  }, []);

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex items-center gap-3">
      <audio 
        ref={audioRef} 
        src={audioSource} 
        loop 
        preload="auto"
      />
      
      <AnimatePresence>
        {autoplayBlocked && !isPlaying && (
          <motion.button
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            onClick={toggleMusic}
            className="px-4 py-2 liquid-glass-strong rounded-full border border-gold-antique/30 text-[10px] font-bold uppercase tracking-widest text-gold-antique shadow-lg hover:bg-gold-antique/10 transition-colors flex items-center gap-2"
          >
            <Music className="w-3 h-3 animate-bounce" />
            Tap to enable music
          </motion.button>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={toggleMusic}
        className={`w-10 h-10 md:w-12 md:h-12 rounded-full liquid-glass-strong border flex items-center justify-center transition-all duration-500 ${
          isPlaying 
            ? "border-gold-antique/60 shadow-[0_0_20px_rgba(201,168,76,0.25)] text-gold-bright" 
            : "border-cream-white/10 text-cream-white/40 grayscale"
        }`}
      >
        {isPlaying ? (
          <div className="relative flex items-center justify-center">
            <Volume2 className="w-5 h-5 relative z-10" />
            {/* Animated Sound Waves (Visualizer) */}
            <div className="absolute inset-0 flex items-center justify-center gap-[1.5px] -mt-1">
              {[1, 2, 3, 4].map((i) => (
                <motion.div
                  key={i}
                  animate={{ height: ["20%", "60%", "30%", "50%", "20%"] }}
                  transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
                  className="w-[1.5px] bg-gold-bright/40"
                />
              ))}
            </div>
          </div>
        ) : (
          <VolumeX className="w-5 h-5" />
        )}
      </motion.button>
    </div>
  );
};

const Navbar = ({ onPageChange, currentPage }: { onPageChange: (page: string) => void, currentPage: string }) => {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Home', id: 'home' },
    { label: 'Behind the Build', id: 'behind-the-build' },
    { label: 'Creative Stack', id: 'creative-stack' },
    { label: 'Selected Builds', id: 'selected-builds' },
    { label: 'Products', id: 'products' },
    { label: 'Start a Conversation', id: 'contact' },
  ];

  useEffect(() => {
    if (currentPage !== 'portfolio') return;
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
      const sections = ['home', 'behind-the-build', 'creative-stack', 'selected-builds', 'contact'];
      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= window.innerHeight / 2 && rect.bottom >= window.innerHeight / 2) {
            setActive(section);
          }
        }
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentPage]);

  return (
    <>
    <header className="fixed top-0 left-0 right-0 z-50 flex justify-center p-3 md:p-6 pointer-events-none">
      <nav className={`pointer-events-auto flex items-center justify-between p-1.5 md:p-2 rounded-full transition-all duration-500 w-full max-w-5xl ${scrolled || currentPage === 'products' ? 'liquid-glass shadow-2xl scale-[0.98]' : 'bg-transparent'}`}>
        <div className="w-9 h-9 md:w-10 md:h-10 rounded-full liquid-glass-strong flex items-center justify-center shrink-0 ml-1 cursor-pointer overflow-hidden" onClick={() => onPageChange('portfolio')}>
          <img src="https://athars.space/uploads/d862f57f.jpg" alt="Logo" className="w-full h-full object-cover" />
        </div>
        
        <div className="hidden md:flex items-center gap-1 px-4 relative">
          {navLinks.map((link) => {
            const key = link.id;
            const isPageLink = key === 'products';
            const isActive = isPageLink ? currentPage === 'products' : (active === key && currentPage === 'portfolio');
            
            return (
              <a 
                key={key} 
                href={isPageLink ? '#' : `#${key}`}
                onClick={(e) => {
                  e.preventDefault();
                  if (isPageLink) {
                    onPageChange('products');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  } else {
                    onPageChange('portfolio');
                    setTimeout(() => {
                      document.getElementById(key)?.scrollIntoView({ behavior: 'smooth' });
                    }, 0);
                  }
                }}
                className={`relative px-3 py-2 rounded-full text-[10px] lg:text-xs font-bold transition-all hover:text-gold-bright group ${isActive ? 'text-gold-antique' : 'text-blue-gray/80 hover:text-cream-white'}`}
              >
                {isActive && (
                  <motion.div
                    layoutId="navbar-active"
                    className="absolute inset-0 bg-gold-antique/10 rounded-full"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{link.label}</span>
                <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 bg-gold-antique/5 transition-opacity" />
              </a>
            );
          })}
        </div>

        <div className="hidden md:flex items-center">
          <MagneticButton>
            <a 
              href="#contact" 
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="mr-1 px-5 py-2.5 rounded-full bg-gradient-to-r from-gold-antique to-gold-bright text-[#0a0a0f] text-sm font-bold hover:scale-105 transition-transform flex items-center gap-2 shadow-[0_0_20px_rgba(201,168,76,0.25)]"
            >
              Let's Talk <ChevronRight className="w-4 h-4" />
            </a>
          </MagneticButton>
        </div>

        <button 
          className="md:hidden w-9 h-9 flex items-center justify-center rounded-full liquid-glass-strong text-cream-white mr-1 active:scale-90 transition-transform"
          onClick={() => setMobileMenuOpen(true)}
        >
          <Menu className="w-4 h-4" />
        </button>
      </nav>
    </header>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-[#0a0a0f]/80 backdrop-blur-xl"
            onClick={() => setMobileMenuOpen(false)}
          />
          <motion.div 
            initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }}
            className="relative w-full max-w-sm liquid-glass-strong rounded-[2.5rem] p-5 md:p-6 border border-gold-antique/20 shadow-2xl flex flex-col gap-3"
          >
            <div className="flex justify-between items-center mb-2 px-2">
              <span className="font-heading italic text-2xl text-cream-white">Menu</span>
              <button onClick={() => setMobileMenuOpen(false)} className="w-9 h-9 rounded-full liquid-glass flex items-center justify-center text-blue-gray hover:text-gold-bright">
                <X className="w-4 h-4" />
              </button>
            </div>
            {navLinks.map(link => {
              const key = link.id;
              const isPageLink = key === 'products';
              return (
                <a 
                  key={key} 
                  href={isPageLink ? '#' : `#${key}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileMenuOpen(false);
                    if (isPageLink) {
                      onPageChange('products');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    } else {
                      onPageChange('portfolio');
                      setTimeout(() => {
                        const element = document.getElementById(key);
                        if (element) {
                          const offset = 80;
                          const bodyRect = document.body.getBoundingClientRect().top;
                          const elementRect = element.getBoundingClientRect().top;
                          const elementPosition = elementRect - bodyRect;
                          const offsetPosition = elementPosition - offset;

                          window.scrollTo({
                            top: offsetPosition,
                            behavior: 'smooth'
                          });
                        }
                      }, 0);
                    }
                  }}
                  className={`px-6 py-4 rounded-2xl liquid-glass text-base font-bold transition-all text-center border-gold-antique/10 active:bg-gold-antique/10 ${ (isPageLink ? currentPage === 'products' : active === key && currentPage === 'portfolio') ? 'text-gold-antique' : 'text-cream-white/80'}`}
                >
                  {link.label}
                </a>
              );
            })}
          </motion.div>
        </div>
      )}
    </>
  );
};

const Hero = () => {
  return (
    <section id="home" className="relative min-h-screen flex flex-col justify-center px-4 sm:px-6 pt-24 pb-20 lg:py-24 overflow-hidden">
      <video
        className="absolute inset-0 w-full h-full object-cover z-0 opacity-60 md:opacity-70"
        src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260418_080021_d598092b-c4c2-4e53-8e46-94cf9064cd50.mp4"
        autoPlay
        muted
        loop
        playsInline
      />
      <div className="absolute inset-0 z-[1] bg-gradient-to-b from-[#0a0a0f]/40 via-[#0a0a0f]/20 to-[#0a0a0f]/80"></div>

      <div className="max-w-7xl mx-auto w-full relative z-10 grid lg:grid-cols-2 gap-12 items-center">
        <div className="flex flex-col items-center md:items-start text-center md:text-left gap-6">
          <motion.div 
            initial={{ opacity: 0, y: 40, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full liquid-glass text-xs font-semibold uppercase tracking-widest text-[#f5f0e8] shadow-[0_0_20px_rgba(201,168,76,0.15)] border border-gold-antique/20"
          >
            <Sparkles className="w-3.5 h-3.5 text-gold-antique" />
            <span>surya4k Studio</span>
          </motion.div>
          
          <div className="max-w-2xl px-1 sm:px-2">
            <BlurText 
              text="Clean Tools. Smooth Interfaces. Useful Web." 
              className="text-3xl sm:text-5xl md:text-7xl lg:text-[5rem] font-heading italic text-cream-white leading-[1.1] md:leading-[1.02] tracking-tight"
            />
          </div>
          
          <motion.p 
            initial={{ opacity: 0, y: 40, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="text-base md:text-lg lg:text-xl text-blue-gray max-w-xl leading-relaxed font-body font-light px-4 md:px-0"
          >
            Built by surya4k — I'm a Full Stack Developer dedicated to building tools that actually help and interfaces that feel like a breath of fresh air.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 40, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-4 mt-2 w-full sm:w-auto px-6 md:px-0"
          >
            <MagneticButton className="w-full sm:w-auto">
              <a 
                href="#selected-builds" 
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('selected-builds')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="group w-full sm:w-auto h-14 sm:h-auto px-8 py-4 rounded-full text-[#0a0a0f] font-bold bg-gradient-to-r from-gold-antique to-gold-bright hover:scale-105 transition-all flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(201,168,76,0.3)] hover:shadow-[0_0_40px_rgba(232,208,138,0.4)] shine-effect"
              >
                See Builds 
                <motion.span
                  animate={{ x: [0, 5, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                  className="inline-block"
                >
                  <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </motion.span>
              </a>
            </MagneticButton>
            <MagneticButton className="w-full sm:w-auto">
              <a 
                href="#creative-stack" 
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('creative-stack')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full sm:w-auto h-14 sm:h-auto px-8 py-4 rounded-full text-blue-gray font-medium hover:text-cream-white hover:bg-gold-antique/5 transition-colors flex items-center justify-center gap-2 border border-gold-antique/10"
              >
                My Stack
              </a>
            </MagneticButton>
          </motion.div>
          
          <motion.div 
             initial="hidden"
             animate="visible"
             variants={{
               hidden: { opacity: 0 },
               visible: {
                 opacity: 1,
                 transition: {
                   staggerChildren: 0.1,
                   delayChildren: 0.5
                 }
               }
             }}
             className="grid grid-cols-3 gap-3 md:gap-4 mt-6 md:mt-8 w-full max-w-lg px-2 md:px-0"
          >
             {[
               { val: 13, suf: "+", label: "Tools" },
               { val: 6, suf: "+", label: "Builds" },
               { val: 100, suf: "%", label: "Focused" }
             ].map((stat, i) => (
               <motion.div 
                 key={i}
                 variants={{
                   hidden: { opacity: 0, y: 20, scale: 0.9, filter: 'blur(10px)' },
                   visible: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
                 }}
                 className="liquid-glass p-3 md:px-5 md:py-4 rounded-2xl flex flex-col items-center md:items-start border border-gold-antique/10 shadow-md md:shadow-lg group hover:border-gold-antique/30 transition-colors"
               >
                  <span className="font-heading italic text-2xl sm:text-3xl md:text-4xl text-cream-white group-hover:text-gold-antique transition-colors">
                    <Counter value={stat.val} suffix={stat.suf} />
                  </span>
                  <span className="text-[9px] md:text-xs text-[#8a9ab5]/60 uppercase tracking-widest mt-0.5 md:mt-1 font-semibold">{stat.label}</span>
               </motion.div>
             ))}
          </motion.div>
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.9, filter: 'blur(20px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          transition={{ duration: 1.2, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="relative hidden lg:flex justify-center items-center h-[600px] perspective-1000"
        >
          <Tilt3DCard className="w-[340px] h-[480px] liquid-glass-strong rounded-[2.5rem] flex flex-col p-10 absolute z-20 shadow-2xl border border-white/20">
             <div className="flex justify-between items-start mb-auto">
               <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-white/20 to-white/5 flex items-center justify-center border border-white/10 shadow-[0_0_20px_rgba(255,255,255,0.1)]">
                 <Code2 className="w-7 h-7 text-white" />
               </div>
               <div className="px-3 py-1 liquid-glass rounded-full text-[10px] uppercase tracking-widest font-bold text-blue-gray">
                 Clean Code
               </div>
             </div>
             <div className="space-y-4 my-8">
                <div className="h-2.5 w-3/4 bg-gold-antique/20 rounded-full" />
                <div className="h-2.5 w-1/2 bg-gold-antique/10 rounded-full" />
                <div className="h-2.5 w-full bg-gold-antique/5 rounded-full" />
                <div className="h-2.5 w-2/3 bg-gold-antique/5 rounded-full mt-6" />
             </div>
             <div className="mt-auto pt-8 border-t border-gold-antique/10">
                <div className="font-heading italic text-4xl text-cream-white">Premium UI</div>
                <div className="text-sm text-blue-gray/50 mt-2 tracking-wide">Crafted with precision</div>
             </div>
          </Tilt3DCard>
          
          <Tilt3DCard className="w-72 h-72 liquid-glass rounded-full absolute -right-12 -bottom-12 z-30 flex items-center justify-center border border-gold-antique/10 shadow-2xl">
            <Layout className="w-20 h-20 text-gold-antique/30" />
          </Tilt3DCard>
        </motion.div>
      </div>
    </section>
  );
};

const BuildProcess = () => {
  const steps = [
    { label: "Idea", icon: <Sparkles className="w-4 h-4 md:w-5 md:h-5" /> },
    { label: "Design", icon: <Layout className="w-4 h-4 md:w-5 md:h-5" /> },
    { label: "Build", icon: <Code2 className="w-4 h-4 md:w-5 md:h-5" /> },
    { label: "Polish", icon: <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5" /> },
  ];

  return (
    <div className="inline-flex items-center justify-center gap-4 md:gap-7 liquid-glass p-6 md:p-8 rounded-[2rem] border border-gold-antique/10 shadow-xl relative overflow-hidden group/process">
      {/* Background soft glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-gold-antique/[0.03] to-transparent opacity-0 group-hover/process:opacity-100 transition-opacity duration-700" />
      
      {steps.map((step, i) => (
        <React.Fragment key={step.label}>
          <div className="flex flex-col items-center gap-3 group relative z-10">
            <div className="relative">
              <div className="w-11 h-11 md:w-14 md:h-14 rounded-2xl bg-gold-antique/10 border border-gold-antique/20 flex items-center justify-center text-gold-antique shadow-[0_0_15px_rgba(201,168,76,0.1)] transition-all duration-500 group-hover:scale-110 group-hover:bg-gold-antique/20 group-hover:border-gold-antique/40 group-hover:shadow-[0_0_25px_rgba(201,168,76,0.2)]">
                {step.icon}
                <div className="absolute -top-1 -right-1 w-4 h-4 md:w-5 md:h-5 rounded-full bg-[#0a0a0f] border border-gold-antique/30 flex items-center justify-center text-[7px] md:text-[8px] font-black text-gold-antique shadow-lg ring-2 ring-[#0a0a0f]">
                  {i + 1}
                </div>
              </div>
            </div>
            <span className="text-[10px] md:text-xs uppercase tracking-[0.25em] font-black text-cream-white/70 group-hover:text-gold-bright transition-all duration-300 transform group-hover:translate-y-[-2px]">{step.label}</span>
          </div>
          {i < steps.length - 1 && (
            <div className="hidden sm:block h-[1.5px] w-4 md:w-8 bg-gradient-to-r from-gold-antique/50 via-gold-antique/10 to-transparent self-center mb-6 opacity-30" />
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

const ProjectMockupStack = () => {
  const [isTouch, setIsTouch] = useState(false);
  useEffect(() => {
    setIsTouch('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 1024);
  }, []);

  const projects = [
    { title: "AI Chat Plus+", icon: <Sparkles className="w-4 h-4 text-gold-antique" /> },
    { title: "Kuroinfo", icon: <ArrowUpRight className="w-4 h-4 text-gold-antique" /> },
    { title: "Platform Tools", icon: <Monitor className="w-4 h-4 text-gold-antique" /> },
    { title: "Portfolio V2", icon: <User className="w-4 h-4 text-gold-antique" /> },
  ];

  return (
    <div className="relative w-full h-[350px] md:h-[500px] flex items-center justify-center perspective-[1500px] overflow-visible">
      <div className="relative w-full max-w-[240px] sm:max-w-[280px] md:max-w-[320px] h-full flex items-center justify-center">
        {projects.map((p, i) => (
          <motion.div
            key={p.title}
            initial={{ opacity: 0, x: 50, rotateY: -30 }}
            whileInView={{ 
              opacity: 1, 
              x: isTouch ? (i - 1.5) * 40 : i * (window.innerWidth < 1280 ? 25 : 35), 
              y: isTouch ? Math.abs(i - 1.5) * 15 : 0,
              rotateY: isTouch ? -10 : -25, 
              rotateX: isTouch ? 2 : 5,
              z: -i * 60
            }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 1, delay: i * 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="absolute liquid-glass-strong w-full aspect-[4/5] rounded-[1.75rem] border border-gold-antique/20 shadow-[0_20px_50px_rgba(0,0,0,0.5)] p-4 md:p-5 flex flex-col group cursor-default"
            style={{ 
              zIndex: 10 - i,
              transformStyle: "preserve-3d"
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-gold-antique/5 to-transparent rounded-[1.75rem] pointer-events-none" />
            
            <div className="flex justify-between items-start mb-4 md:mb-6" style={{ transform: "translateZ(10px)" }}>
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-gold-antique/10 border border-gold-antique/20 flex items-center justify-center">
                {p.icon}
              </div>
              <div className="w-6 md:w-8 h-1 bg-gold-antique/30 rounded-full" />
            </div>

            <div className="mt-auto space-y-2 md:space-y-3" style={{ transform: "translateZ(20px)" }}>
              <h4 className="text-sm md:text-xl font-heading italic text-cream-white whitespace-nowrap">{p.title}</h4>
              <div className="flex gap-1 overflow-hidden">
                <div className="h-0.5 md:h-1 w-10 md:w-12 bg-gold-antique/40 rounded-full" />
                <div className="h-0.5 md:h-1 w-6 md:w-8 bg-gold-antique/20 rounded-full" />
              </div>
              <div className="grid grid-cols-2 gap-1.5 pt-1 md:pt-2">
                <div className="h-6 md:h-8 bg-white/5 rounded-lg border border-white/5" />
                <div className="h-6 md:h-8 bg-white/5 rounded-lg border border-white/5" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

const About = () => {
  const { scrollYProgress } = useScroll();
  const yParallax = useTransform(scrollYProgress, [0, 0.5], [0, -40]);
  const springParallax = useSpring(yParallax, { stiffness: 100, damping: 30 });

  return (
    <section id="behind-the-build" className="relative min-h-screen flex flex-col justify-center px-6 py-24 overflow-hidden">
      <div className="max-w-5xl mx-auto w-full relative">
        <SectionHeading number="01" title="Behind the Build" subtitle="Designing calm, useful tools for a faster web." />
        
        <div className="flex flex-col gap-16 lg:gap-24 items-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30, filter: 'blur(12px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="text-center max-w-2xl mx-auto space-y-6"
          >
            <p className="text-lg md:text-xl text-cream-white leading-relaxed font-body">
              I'm surya4k, a Digital Tool Builder crafting clean interfaces, practical web tools, and smooth digital experiences. My work is focused on clarity: making every screen easier to understand, every interaction more natural, and every product feel intentional.
            </p>
            <motion.p 
              initial={{ opacity: 0, y: 18, filter: 'blur(4px)' }}
              whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="text-blue-gray text-base md:text-lg leading-relaxed"
            >
              I care about performance, usability, and the quiet details that make an interface feel refined. From downloader tools to AI-powered dashboards, I build with one goal: to make useful products feel simple, responsive, and polished.
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.5, duration: 0.8 }}
              className="pt-4"
            >
              <BuildProcess />
            </motion.div>
          </motion.div>

          <motion.div
            style={{ y: springParallax }}
            initial={{ opacity: 0, y: 40, rotateX: 2, scale: 0.98, filter: 'blur(10px)' }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1, filter: 'blur(0px)' }}
            viewport={{ once: true, margin: "-10%" }}
            transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-md md:max-w-2xl mx-auto perspective-1000"
          >
            {/* 3D Stack backdrop */}
            <div className="absolute inset-0 z-0 opacity-20 md:opacity-30 scale-90 md:scale-110 flex items-center justify-center p-4">
               <ProjectMockupStack />
            </div>

            {/* Profile Card */}
            <Tilt3DCard className="p-8 md:p-10 liquid-glass-strong rounded-[2.5rem] relative flex flex-col md:flex-row items-center md:items-start gap-8 shadow-2xl border border-gold-antique/30 group overflow-hidden z-10 backdrop-blur-3xl transform transition-transform duration-700">
               <div className="absolute inset-0 bg-gold-antique/[0.03] pointer-events-none" />
                              <div className="w-24 h-24 md:w-32 md:h-32 rounded-full border border-gold-antique/30 bg-gold-antique/10 flex flex-shrink-0 items-center justify-center shadow-[0_0_20px_rgba(201,168,76,0.15)] relative overflow-hidden font-body">
                 <img src="https://athars.space/uploads/12465ccb.jpg" alt="surya4k Profile" className="w-full h-full object-cover relative z-10" />
               </div>

               <div className="flex flex-col h-full justify-center text-center md:text-left relative z-10">
                 <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                  <h3 className="font-heading italic text-4xl md:text-5xl leading-none text-glow-wave">surya4k</h3>
                  <div className="relative shrink-0">
                    <img 
                      src="https://athars.space/uploads/5e1e75e3.png" 
                      alt="Verified" 
                      className="w-7 h-7 md:w-9 md:h-9 object-contain drop-shadow-[0_0_8px_rgba(0,149,246,0.5)]" 
                    />
                  </div>
                  </div>
                 <p className="text-xs md:text-sm font-bold uppercase tracking-[0.2em] mb-6 border-b border-gold-antique/20 pb-2 inline-block text-glow-wave !opacity-100">Digital Tool Builder</p>
                 
                 <div className="flex flex-wrap justify-center md:justify-start gap-2">
                   {["React", "Framer", "TypeScript", "Node.js"].map(tag => (
                     <span key={tag} className="px-4 py-1.5 text-[10px] md:text-xs font-bold uppercase tracking-tight text-cream-white bg-gold-antique/10 rounded-full border border-gold-antique/20 shadow-sm">
                       {tag}
                     </span>
                   ))}
                 </div>
               </div>
            </Tilt3DCard>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

const Skills = () => {
  const skillsList = [
    { name: 'React', desc: 'Logic Layer', slug: 'react' },
    { name: 'TypeScript', desc: 'Strict Flow', slug: 'typescript' },
    { name: 'Tailwind', desc: 'Visuals', slug: 'tailwindcss' },
    { name: 'Framer', desc: 'Motion', slug: 'framer' },
    { name: 'Next.js', desc: 'Structure', slug: 'nextdotjs' },
    { name: 'Node.js', desc: 'Backend', slug: 'nodedotjs' },
    { name: 'Python', desc: 'Scripts', slug: 'python' },
    { name: 'MySQL', desc: 'Storage', slug: 'mysql' },
  ];

  return (
    <section id="creative-stack" className="relative min-h-screen flex flex-col justify-center px-6 py-24">
      <div className="max-w-7xl mx-auto w-full">
        <SectionHeading number="02" title="Creative Stack" subtitle="My core tools for building fast, modern web software." />
        
        <motion.div 
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-5 max-w-6xl mx-auto"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          variants={{
            visible: { transition: { staggerChildren: 0.05 } }
          }}
        >
          {skillsList.map((skill) => (
            <motion.div
              key={skill.name}
              variants={{
                hidden: { opacity: 0, y: 30, scale: 0.95, rotateX: 5, filter: 'blur(8px)' },
                visible: { opacity: 1, y: 0, scale: 1, rotateX: 0, filter: 'blur(0px)', transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } }
              }}
            >
              <Tilt3DCard className="liquid-glass rounded-[1.5rem] p-4 min-h-[140px] flex flex-col items-center justify-center text-center gap-3 group hover:shadow-[0_15px_30px_rgba(201,168,76,0.08)] border border-gold-antique/10 transition-all shine-effect hover-border-glow">
                <div className="w-12 h-12 md:w-14 md:h-14 rounded-xl bg-gold-antique/5 border border-gold-antique/10 flex items-center justify-center group-hover:bg-gold-antique/10 transition-colors shadow-inner p-2.5">
                  <img 
                    src={`https://cdn.simpleicons.org/${skill.slug}/c9a84c`} 
                    alt={skill.name} 
                    className="w-full h-full object-contain opacity-60 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300" 
                  />
                </div>
                <div className="flex flex-col gap-0.5">
                  <h4 className="font-heading italic font-bold text-lg text-cream-white tracking-tight">{skill.name}</h4>
                  <p className="text-[9px] text-blue-gray uppercase tracking-widest font-bold opacity-60">{skill.desc}</p>
                </div>
              </Tilt3DCard>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

const ProjectModal = ({ project, onClose }: { project: any, onClose: () => void }) => {
  const { showToast } = React.useContext(ToastContext);
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'auto';
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6">
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/40 backdrop-blur-md"
      />
      <motion.div 
        initial={{ scale: 0.95, opacity: 0, y: 20 }} 
        animate={{ scale: 1, opacity: 1, y: 0 }} 
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto liquid-glass-strong rounded-[2rem] p-6 md:p-10 border border-gold-antique/30 shadow-[0_30px_100px_rgba(0,0,0,0.8)] flex flex-col gap-6"
      >
        <button 
          onClick={onClose} 
          className="absolute top-6 right-6 w-10 h-10 rounded-full liquid-glass flex items-center justify-center text-blue-gray hover:text-gold-bright hover:bg-gold-antique/5 transition-colors z-10 shadow-md border border-gold-antique/10"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="pr-12">
          {/* Status Chip */}
          <div className="inline-flex px-3 py-1 liquid-glass rounded-full text-[9px] uppercase font-bold tracking-widest text-[#f5f0e8] items-center gap-1.5 shadow-md mb-4 border border-gold-antique/20">
            {["Live Build", "Operational", "Current", "Live Polish", "Improving"].includes(project.status) ? (
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
            ) : (
              <span className="w-1.5 h-1.5 rounded-full bg-gold-bright shadow-[0_0_8px_rgba(232,208,138,0.6)]" />
            )}
            {project.status}
          </div>

          <h3 className="text-4xl md:text-5xl font-heading italic text-cream-white mb-3">{project.title}</h3>
          
          <div className="flex flex-wrap gap-2 mt-4">
            {project.tech.map((t: string) => (
              <span key={t} className="px-3 py-1.5 text-[10px] uppercase font-bold tracking-widest bg-gold-antique/10 border border-gold-antique/20 rounded-lg text-cream-white/70">
                {t}
              </span>
            ))}
          </div>
        </div>

        <div className="h-px w-full bg-gradient-to-r from-transparent via-gold-antique/20 to-transparent my-2" />

        <div className="space-y-6">
          <div>
             <h4 className="text-xs uppercase tracking-widest font-bold text-gold-antique/60 mb-3">Overview</h4>
             <p className="text-base font-light text-blue-gray leading-relaxed">
               {project.longDesc}
             </p>
          </div>

          <div>
             <h4 className="text-xs uppercase tracking-widest font-bold text-gold-antique/60 mb-4">Key Features</h4>
             <ul className="grid sm:grid-cols-2 gap-4">
               {project.features.map((feature: string, i: number) => (
                 <li key={i} className="flex items-start gap-3 text-sm text-[#8a9ab5]">
                   <CheckCircle2 className="w-4 h-4 text-gold-antique shrink-0 mt-0.5" />
                   <span className="leading-snug">{feature}</span>
                 </li>
               ))}
             </ul>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-gold-antique/10 flex items-center justify-start sm:justify-end">
           <MagneticButton className="w-full sm:w-auto">
             <button 
               onClick={() => showToast("Preview coming soon for " + project.title)}
               className="group w-full h-14 sm:h-auto px-8 py-3.5 bg-gradient-to-r from-gold-antique to-gold-bright text-[#0a0a0f] font-bold rounded-xl hover:scale-105 active:scale-95 transition-all flex justify-center items-center gap-2 shadow-lg shine-effect"
             >
               Live Preview 
               <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
             </button>
           </MagneticButton>
        </div>
      </motion.div>
    </div>
  );
};

const ProjectMockup = ({ title }: { title: string }) => {
  if (title === "AI Chat Plus+") {
    return (
      <div className="w-full h-full">
        <img src="https://athars.space/uploads/f10e5e19.jpg" alt="AI Chat Plus+" className="w-full h-full object-cover" />
      </div>
    );
  }
  if (title === "Kuroinfo") {
    return (
      <div className="w-full h-full">
        <img src="https://athars.space/uploads/9b7df52b.jpg" alt="Kuroinfo" className="w-full h-full object-cover" />
      </div>
    );
  }
  if (title === "TikTok No Watermark") {
    return (
      <div className="w-full h-full">
        <img src="https://athars.space/uploads/caa76146.png" alt="TikTok No Watermark" className="w-full h-full object-cover" />
      </div>
    );
  }
  if (title === "Personal Portfolio") {
    return (
      <div className="flex flex-col gap-3 p-3 h-full w-full items-center justify-center">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gold-antique/20 to-gold-antique/5 border border-gold-antique/20 shadow-xl relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://athars.space/uploads/12465ccb.jpg')] bg-cover opacity-80" />
        </div>
        <div className="text-[9px] font-bold text-cream-white tracking-tight uppercase flex items-center gap-1">
          surya4k Portfolio
          <img src="https://athars.space/uploads/5e1e75e3.png" className="w-4 h-4 object-contain" alt="Verified" />
        </div>
        <div className="w-full flex justify-center gap-1.5 opacity-50">
           <div className="w-8 h-1 bg-gold-antique/60 rounded-full" />
           <div className="w-4 h-1 bg-gold-antique/30 rounded-full" />
        </div>
      </div>
    );
  }
  if (title === "Platform Tools") {
    return (
      <div className="w-full h-full">
        <img src="https://athars.space/uploads/177a7325.jpg" alt="Platform Tools" className="w-full h-full object-cover" />
      </div>
    );
  }
  if (title === "Weather & News Website") {
    return (
      <div className="flex flex-col gap-2 p-3 h-full w-full">
        <div className="bg-white/5 border border-white/10 rounded-xl p-2 flex items-center justify-between shadow-sm">
          <div>
            <div className="text-[10px] font-bold text-white">28°C</div>
            <div className="text-[6px] text-white/40 uppercase font-bold tracking-widest">Jakarta</div>
          </div>
          <div className="w-5 h-5 bg-yellow-400/20 rounded-full flex items-center justify-center animate-pulse">
            <div className="w-2.5 h-2.5 bg-yellow-400 rounded-full shadow-[0_0_8px_rgba(250,204,21,0.6)]" />
          </div>
        </div>
        <div className="space-y-1.5 mt-1">
          {[1,2].map(i => (
            <div key={i} className="flex items-center gap-2 p-1.5 bg-white/5 rounded-lg border border-white/5">
              <div className="w-5 h-5 bg-white/10 rounded-md shrink-0" />
              <div className="space-y-1 w-full">
                <div className="h-1 w-3/4 bg-white/20 rounded-full" />
                <div className="h-1 w-1/2 bg-white/5 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
}

// ============================================================================
// Project3DCard — enhanced 3D wrapper for the Selected Builds section.
// Stacked on top of Tilt3DCard primitives but does NOT modify them.
// Adds: cursor-follow spotlight, layered depth, scroll-linked subtle rotation,
// and an animated conic gold border. Color palette is preserved (gold + cream).
// ============================================================================
const Project3DCard = ({
  children,
  className = "",
  index = 0,
}: {
  children: React.ReactNode;
  className?: string;
  index?: number;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50, active: false });
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    const checkTouch = () => {
      setIsTouch(
        "ontouchstart" in window ||
          navigator.maxTouchPoints > 0 ||
          window.innerWidth < 1024
      );
    };
    checkTouch();
    window.addEventListener("resize", checkTouch);
    return () => window.removeEventListener("resize", checkTouch);
  }, []);

  // Scroll-linked subtle rotation (each card slightly tilts as it enters/leaves)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const scrollRotate = useTransform(scrollYProgress, [0, 0.5, 1], [4, 0, -4]);
  const scrollY = useTransform(scrollYProgress, [0, 0.5, 1], [30, 0, -20]);
  const springScrollRotate = useSpring(scrollRotate, { stiffness: 80, damping: 20 });
  const springScrollY = useSpring(scrollY, { stiffness: 80, damping: 20 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current || isTouch) return;
    const rect = ref.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = x / rect.width;
    const py = y / rect.height;
    const max = 12;
    setTilt({
      rx: -(py - 0.5) * 2 * max,
      ry: (px - 0.5) * 2 * max,
      mx: px * 100,
      my: py * 100,
      active: true,
    });
  };

  const handleLeave = () => setTilt({ rx: 0, ry: 0, mx: 50, my: 50, active: false });

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        rotateZ: isTouch ? 0 : (springScrollRotate as any),
        y: isTouch ? 0 : (springScrollY as any),
        rotateX: isTouch ? 0 : tilt.rx,
        rotateY: isTouch ? 0 : tilt.ry,
        transformStyle: "preserve-3d",
        transformPerspective: 1200,
      }}
      transition={{ type: "spring", stiffness: 200, damping: 25 }}
      className={`relative ${className}`}
    >
      {/* Animated conic gold border (very subtle, only visible on hover) */}
      <div
        className="pointer-events-none absolute -inset-[1px] rounded-[1.85rem] opacity-0 transition-opacity duration-500"
        style={{
          opacity: tilt.active ? 0.6 : 0,
          background:
            "conic-gradient(from var(--angle, 0deg), rgba(201,168,76,0) 0deg, rgba(232,208,138,0.55) 90deg, rgba(201,168,76,0) 180deg, rgba(232,208,138,0.35) 270deg, rgba(201,168,76,0) 360deg)",
          animation: tilt.active ? "spinBorder 6s linear infinite" : "none",
          mask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          maskComposite: "exclude",
          WebkitMaskComposite: "xor",
          padding: "1px",
        }}
      />

      {/* Cursor-follow spotlight glare */}
      <div
        className="pointer-events-none absolute inset-0 rounded-[1.75rem] transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle at ${tilt.mx}% ${tilt.my}%, rgba(232,208,138,0.18), rgba(232,208,138,0) 45%)`,
          opacity: tilt.active ? 1 : 0,
          mixBlendMode: "screen",
          zIndex: 2,
        }}
      />

      {/* Inner content with depth — children get translateZ via inner wrappers */}
      <div className="relative" style={{ transform: "translateZ(0)" }}>
        {children}
      </div>

      {/* Soft floor shadow that grows when active */}
      <div
        className="pointer-events-none absolute -bottom-6 left-1/2 -translate-x-1/2 h-8 rounded-full blur-2xl transition-all duration-500"
        style={{
          width: tilt.active ? "85%" : "70%",
          background: "rgba(201,168,76,0.18)",
          opacity: tilt.active ? 0.55 : 0.25,
        }}
      />
    </motion.div>
  );
};

const Projects = () => {
  const { showToast } = React.useContext(ToastContext);
  const [selectedProject, setSelectedProject] = useState<any>(null);

  const { scrollYProgress } = useScroll();
  const yParallax = useTransform(scrollYProgress, [0.5, 1], [0, -30]);
  const springParallax = useSpring(yParallax, { stiffness: 100, damping: 30 });

  const projects = [
    {
      title: "AI Chat Plus+",
      status: "UI Ready",
      desc: "Tingkatkan produktivitas Anda dengan kecerdasan buatan generasi berikutnya. Chat, generate konten, dan buat karya dalam satu platform yang powerful",
      longDesc: "AI Chat Plus+ adalah platform percakapan cerdas yang dirancang untuk memberikan pengalaman interaksi premium dengan model bahasa besar (LLM). Dikembangkan dengan fokus pada kenyamanan membaca dan animasi yang halus, memastikan setiap percakapan terasa natural dan produktif.",
      features: ["Respon Streaming Real-time", "Interaksi Chat yang Halus", "Desain Dark Mode Premium", "Optimasi Kecepatan Respon"],
      tech: ["React", "Tailwind", "AI API", "Framer Motion"],
      designNote: "Focused on clean chat flow, readable messages, and smooth mobile interaction."
    },
    {
      title: "Kuroinfo",
      status: "In Progress",
      desc: "Platform berita & cuaca real-time yang dibangun dengan fokus kecepatan, akurasi, dan pengalaman pengguna modern",
      longDesc: "Kuroinfo adalah platform penyedia berita terkini dan data cuaca real-time yang dirancang untuk kecepatan dan kemudahan akses. Menggabungkan berbagai sumber berita terpercaya dengan sistem agregasi pintar untuk memastikan Anda tidak ketinggalan informasi penting di manapun Anda berada.",
      features: ["Berita Terkini Real-time", "Data Cuaca Akurat", "Antarmuka Responsif", "Update Otomatis"],
      tech: ["React", "Weather API", "News API", "Tailwind"],
      designNote: "Focused on readability and high-speed data delivery."
    },
    {
      title: "TikTok No Watermark",
      status: "UI Concept",
      desc: "TikTok Downloader premium untuk mengunduh video dan foto tanpa watermark dengan kecepatan tinggi dan kualitas original HD.",
      longDesc: "TikTok Downloader premium untuk mengunduh video dan foto tanpa watermark dengan kecepatan tinggi dan kualitas original HD. Dirancang dengan sistem yang cepat, stabil, dan mudah digunakan — cukup tempel tautan TikTok lalu download konten dalam hitungan detik tanpa login atau proses yang rumit.",
      features: ["Tanpa Watermark", "Kualitas Original HD", "Bisa Download Foto", "Kecepatan Tinggi"],
      tech: ["React", "Custom API", "Tailwind"],
      designNote: "Designed to be the fastest and cleanest TikTok downloader experience."
    },
    {
      title: "Platform Tools",
      status: "Improving",
      desc: "Kumpulan tools online premium untuk kebutuhan digital harian Anda dalam satu platform yang terintegrasi.",
      longDesc: "• AI Photo HD — Enhance foto menjadi lebih tajam dan berkualitas tinggi dengan AI.\n• TikTok Downloader — Download video TikTok tanpa watermark secara cepat dan stabil.\n• Instagram Downloader — Simpan foto, reels, story, dan video Instagram dengan mudah.\n• YouTube Downloader — Download video YouTube dalam kualitas HD dengan proses cepat.\n• AI Chat Assistant — Asisten AI pintar untuk produktivitas dan kebutuhan harian.\n• Background Remover — Hapus background foto otomatis dengan hasil presisi tinggi.\n• File Uploader — Upload dan bagikan file melalui link instan.\n• Video Converter — Konversi format video dengan cepat tanpa ribet.",
      features: ["AI Powered Tools", "Fast Downloader", "Smart Assistant", "High Quality Output"],
      tech: ["React", "AI Models", "Cloud Services", "Tailwind"],
      designNote: "Designed to be the most comprehensive and clean tools platform."
    },
    {
      title: "Weather & News Website",
      status: "Concept Ready",
      desc: "A modern information website showing weather and news with readable cards and clean sections.",
      longDesc: "A clean, aggregated information portal that displays real-time weather and breaking news. It uses a card-based layout to present dense information in a way that is easily scannable, regardless of the user's device.",
      features: ["Real-time weather updates", "Breaking news feed", "Information card system", "Mobile-first readability"],
      tech: ["React", "Weather API", "News API", "Tailwind"],
      designNote: "Built around clarity, quick reading, and mobile readability."
    },
    {
      title: "Personal Portfolio",
      status: "Live Polish",
      desc: "A personal branding website for showing bio, skills, projects, and contact information.",
      longDesc: "The personal brand showcase of surya4k, built to demonstrate high-end web engineering capabilities. It features cinematic transitions, 3D interactions, and a bespoke design system that prioritizes a luxury, tactile feel.",
      features: ["Cinematic motion design", "Tactile 3D interactions", "Liquid-glass design system", "Responsive premium layout"],
      tech: ["React", "Tailwind", "Framer Motion"],
      designNote: "Designed with black-gold luxury style and smooth cinematic motion."
    }
  ];

  return (
    <section id="selected-builds" className="relative min-h-screen flex flex-col justify-center px-6 py-24">
      <div className="max-w-7xl mx-auto w-full">
        <SectionHeading number="03" title="Selected Builds" subtitle="Practical web software built with focus and precision." />

        <motion.div 
          style={{ y: springParallax }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 active-parallax"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          variants={{
            visible: { transition: { staggerChildren: 0.1 } }
          }}
        >
          {projects.map((project, i) => (
            <motion.div
              key={project.title}
              variants={{
                hidden: { opacity: 0, y: 50, scale: 0.95, rotateX: 5, filter: 'blur(10px)' },
                visible: { opacity: 1, y: 0, scale: 1, rotateX: 0, filter: 'blur(0px)', transition: { duration: 1, ease: [0.16, 1, 0.3, 1] } }
              }}
              className="perspective-1000"
            >
              <Project3DCard index={i} className="h-full">
              <Tilt3DCard className="group h-full liquid-glass rounded-[1.75rem] p-3 relative flex flex-col transition-all duration-500 hover:shadow-[0_20px_50px_rgba(0,0,0,0.6)] border border-gold-antique/10 shine-effect hover-border-glow">
                 
                 {/* Mockup Preview Area */}
                 <div className="h-48 w-full rounded-[1.5rem] bg-[#f5f0e8]/[0.02] border border-gold-antique/10 mb-5 relative overflow-hidden group-hover:bg-gold-antique/[0.04] transition-colors flex items-center justify-center" style={{ transform: 'translateZ(40px)', transformStyle: 'preserve-3d' }}>
                   <div className="absolute inset-0 bg-gradient-to-br from-gold-antique/5 to-transparent opacity-50" />
                   {/* Realistic mini UI mockup */}
                   <div className="w-[85%] h-[85%] rounded-xl border border-gold-antique/20 bg-[#0a0a0f]/80 relative z-10 shadow-2xl transform group-hover:scale-[1.02] transition-transform duration-500 overflow-hidden">
                     <ProjectMockup title={project.title} />
                   </div>
                   
                    {/* Status Chip */}
                    <div className="absolute top-4 right-4 z-20" style={{ transform: 'translateZ(20px)' }}>
                      <div className="px-3 py-1 liquid-glass rounded-full text-[8px] uppercase font-bold tracking-widest text-[#f5f0e8] flex items-center gap-1.5 shadow-md border border-gold-antique/20">
                        {["Live Build", "Operational", "Current", "Live Polish", "Improving"].includes(project.status) ? (
                          <span className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                        ) : (
                          <span className="w-1.5 h-1.5 rounded-full bg-gold-bright shadow-[0_0_8px_rgba(232,208,138,0.6)]" />
                        )}
                        {project.status}
                      </div>
                    </div>
                 </div>

                 <div className="px-4 pb-4 flex flex-col flex-grow" style={{ transform: 'translateZ(25px)', transformStyle: 'preserve-3d' }}>
                    <h3 className="text-2xl font-heading italic text-cream-white mb-2">{project.title}</h3>
                    <p className="text-xs font-light text-blue-gray mb-6 leading-relaxed opacity-90">{project.desc}</p>
                    
                    <div className="mb-6 p-4 rounded-xl bg-gold-antique/[0.03] border border-gold-antique/10" style={{ transform: 'translateZ(8px)' }}>
                      <span className="text-[9px] uppercase tracking-widest font-bold text-gold-antique/60 block mb-2">Design Note</span>
                      <p className="text-[10px] text-blue-gray/80 italic font-body leading-relaxed">{project.designNote}</p>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-8" style={{ transform: 'translateZ(15px)' }}>
                      {project.tech.map((t) => (
                        <span key={t} className="px-2.5 py-1 text-[8px] uppercase font-bold tracking-widest bg-gold-antique/5 border border-gold-antique/10 rounded-lg text-blue-gray/70">
                          {t}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-stretch gap-3 mt-auto" style={{ transform: 'translateZ(30px)' }}>
                      <MagneticButton className="flex-[2]">
                        <button 
                          onClick={() => showToast("Preview coming soon for " + project.title)}
                          className="group w-full h-11 liquid-glass-strong text-cream-white text-[10px] uppercase tracking-widest font-bold rounded-xl hover:bg-gold-antique/10 transition-all flex justify-center items-center gap-2 border border-gold-antique/30 shadow-md active:scale-95 shine-effect"
                        >
                           Preview 
                           <ArrowUpRight className="w-3.5 h-3.5 opacity-70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </button>
                      </MagneticButton>
                      <MagneticButton className="flex-1">
                        <button 
                          onClick={() => setSelectedProject(project)}
                          className="w-full h-11 liquid-glass text-blue-gray hover:text-gold-bright text-[10px] font-bold uppercase tracking-widest rounded-xl hover:bg-gold-antique/5 transition-all flex justify-center items-center active:scale-95 border border-gold-antique/10"
                        >
                           Details
                        </button>
                      </MagneticButton>
                    </div>
                 </div>
              </Tilt3DCard>
              </Project3DCard>
            </motion.div>
          ))}
        </motion.div>


        <AnimatePresence>
          {selectedProject && (
            <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

const ProductModal = ({ product, onClose, onOrder }: { product: any, onClose: () => void, onOrder: () => void }) => {
  const { showToast } = React.useContext(ToastContext);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'auto';
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 text-left">
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-xl"
      />
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 30 }} 
        animate={{ scale: 1, opacity: 1, y: 0 }} 
        exit={{ scale: 0.9, opacity: 0, y: 30 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto liquid-glass-strong rounded-[2.5rem] border border-gold-antique/40 shadow-[0_50px_100px_rgba(0,0,0,0.9),inset_0_0_40px_rgba(201,168,76,0.05)] flex flex-col md:flex-row overflow-hidden [transform-style:preserve-3d]"
      >
        <button 
          onClick={onClose} 
          className="absolute top-6 right-6 w-10 h-10 rounded-full liquid-glass flex items-center justify-center text-blue-gray hover:text-gold-bright hover:bg-gold-antique/10 transition-colors z-30 shadow-lg border border-gold-antique/20 bg-black/40 backdrop-blur-xl"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Visual Side - 3D Perspective */}
        <div className="w-full md:w-[48%] h-72 md:h-auto relative overflow-hidden bg-gradient-to-b from-[#12121a] to-[#0a0a0f] p-6 md:p-10 flex items-center justify-center [perspective:1000px]">
          {/* Ambient Glow Behind Mockup */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-gold-antique/10 blur-[80px] rounded-full" />
          
          {/* Mockup Frame Overlay */}
          <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-[0_40px_80px_-20px_rgba(0,0,0,0.9)] border border-gold-antique/30 group transform-gpu transition-transform duration-700 hover:rotate-y-[-5deg] hover:rotate-x-[2deg] hover:scale-105">
             {/* Browser-style Top Bar */}
             <div className="absolute top-0 left-0 right-0 h-6 bg-gradient-to-b from-white/10 to-transparent backdrop-blur-md border-b border-gold-antique/20 flex items-center px-3 gap-1.5 z-10">
                <div className="w-1.5 h-1.5 rounded-full bg-gold-antique/40 shadow-[0_0_5px_rgba(201,168,76,0.5)]" />
                <div className="w-1.5 h-1.5 rounded-full bg-gold-antique/40 shadow-[0_0_5px_rgba(201,168,76,0.5)]" />
                <div className="w-1.5 h-1.5 rounded-full bg-gold-antique/40 shadow-[0_0_5px_rgba(201,168,76,0.5)]" />
             </div>
             
             <img 
               src={product.image} 
               alt={product.name} 
               className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-all duration-1000" 
             />
             
             {/* Glass Reflection */}
             <div className="absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-transparent opacity-40 pointer-events-none mix-blend-overlay" />
             <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0f] via-transparent to-transparent opacity-60 md:block hidden pointer-events-none" />
             <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0f] via-transparent to-transparent md:hidden pointer-events-none" />
             <div className="absolute inset-0 shadow-[inset_0_0_40px_rgba(0,0,0,0.8)] pointer-events-none" />
          </div>
          
          <div className="absolute bottom-12 left-12 z-20 [transform:translateZ(40px)]">
            <div className="inline-flex px-4 py-1.5 liquid-glass-strong rounded-full text-[10px] uppercase font-bold tracking-[0.2em] text-gold-bright mb-4 border border-gold-antique/40 shadow-[0_10px_30px_rgba(0,0,0,0.8)] backdrop-blur-xl">
              {product.badge}
            </div>
            <h3 className="text-4xl md:text-5xl font-heading italic text-cream-white leading-tight drop-shadow-[0_20px_20px_rgba(0,0,0,0.8)]">{product.name}</h3>
          </div>
        </div>

        {/* Modal Content Side */}
        <div className="flex-1 p-8 md:p-12 flex flex-col gap-8 bg-[#0a0a0f]/40 backdrop-blur-md">
          <div>
             <h4 className="text-[10px] uppercase tracking-[0.2em] font-bold text-gold-antique/50 mb-3 block">Premium Description</h4>
             <p className="text-base font-light text-blue-gray leading-relaxed">
               {product.longDesc}
             </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div>
               <h4 className="text-[10px] uppercase tracking-[0.2em] font-bold text-gold-antique/50 mb-4 block">Included Features</h4>
               <ul className="space-y-3">
                 {product.features.map((feature: string, i: number) => (
                   <li key={i} className="flex items-start gap-2.5 text-xs text-[#8a9ab5]">
                     <CheckCircle2 className="w-3.5 h-3.5 text-gold-antique shrink-0 mt-0.5" />
                     <span className="leading-snug">{feature}</span>
                   </li>
                 ))}
               </ul>
            </div>
            
            <div className="space-y-6">
              <div>
                <h4 className="text-[10px] uppercase tracking-[0.2em] font-bold text-gold-antique/50 mb-3 block">Strategic Focus</h4>
                <p className="text-xs text-blue-gray/80 leading-relaxed italic border-l-2 border-gold-antique/20 pl-4">
                  {product.suitableFor}
                </p>
              </div>
              
              <div className="p-5 rounded-2xl bg-gold-antique/5 border border-gold-antique/10 shadow-inner">
                <p className="text-[10px] uppercase tracking-widest font-bold text-gold-antique/60 mb-1">Pricing Model</p>
                <p className="text-lg font-bold text-cream-white">{product.price}</p>
                <p className="text-[9px] text-blue-gray/40 mt-1 uppercase font-bold">*Final price depends on project complexity</p>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-8 border-t border-gold-antique/10 flex flex-col sm:flex-row items-center justify-between gap-6">
             <div className="text-[10px] text-blue-gray/40 uppercase font-bold tracking-widest hidden sm:block">
               Luxury Digital Solutions
             </div>
             <MagneticButton className="w-full sm:w-auto">
               <button 
                 onClick={onOrder}
                 className="group w-full h-14 px-12 bg-gradient-to-r from-gold-antique to-gold-bright text-[#0a0a0f] font-bold rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_10px_30px_rgba(201,168,76,0.3)] shine-effect border border-gold-antique/20 flex items-center justify-center gap-2"
               >
                 {product.ctaText || "Start Custom Order"}
                 <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
               </button>
             </MagneticButton>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const PaymentModal = ({ product, onClose }: { product: any, onClose: () => void }) => {
  const { showToast } = React.useContext(ToastContext);
  const [activeMethod, setActiveMethod] = useState('QRIS');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'auto';
    };
  }, [onClose]);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast("Payment info copied", "success");
  };

  const handleWhatsAppConfirm = () => {
    const whatsappNumber = "15814040701"; 
    if (!whatsappNumber) {
      showToast("WhatsApp contact coming soon", "info");
      return;
    }
    const message = encodeURIComponent(`Halo Surya, saya ingin order ${product.name}. Saya memilih pembayaran via ${activeMethod}. Mohon konfirmasi detailnya.`);
    window.open(`https://wa.me/${whatsappNumber}?text=${message}`, '_blank');
  };

  const paymentMethods = [
    { id: 'QRIS', label: 'QRIS', icon: <QrCode className="w-5 h-5" /> },
    { id: 'GOPAY', label: 'GoPay', icon: <Wallet className="w-5 h-5" /> },
    { id: 'DANA', label: 'DANA', icon: <Wallet className="w-5 h-5" /> },
    { id: 'BCA', label: 'BCA', icon: <CreditCard className="w-5 h-5" /> }
  ];

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 md:p-6 text-left">
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-xl"
      />
      
      <motion.div 
        initial={{ scale: 0.95, opacity: 0, y: 20 }} 
        animate={{ scale: 1, opacity: 1, y: 0 }} 
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="relative w-full max-w-[440px] bg-[#0a0a0f] rounded-[2rem] border border-gold-antique/30 shadow-[0_30px_80px_-15px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-6 md:p-8 border-b border-gold-antique/10 bg-gradient-to-b from-white/5 to-transparent relative shrink-0">
          <button 
            onClick={onClose} 
            className="absolute top-6 right-6 w-8 h-8 rounded-full liquid-glass flex items-center justify-center text-blue-gray hover:text-gold-bright hover:bg-gold-antique/10 transition-colors z-30"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="inline-flex px-3 py-1 bg-gold-antique/10 rounded-full text-[9px] uppercase font-bold tracking-widest text-gold-bright mb-4 border border-gold-antique/20">
            Secure Checkout
          </div>
          <h3 className="text-xl md:text-2xl font-heading italic text-cream-white mb-2">{product.name}</h3>
          <p className="text-[10px] text-blue-gray/80 uppercase tracking-widest leading-relaxed">Payment details are shown for manual confirmation.</p>
        </div>

        {/* Content */}
        <div className="p-6 md:px-8 flex-grow overflow-y-auto">
          
          {/* Order Summary */}
          <div className="bg-[#12121a] border border-gold-antique/20 rounded-xl p-5 mb-8 flex flex-col gap-3 shadow-[inset_0_0_15px_rgba(0,0,0,0.5)]">
            <div className="flex justify-between items-center pb-3 border-b border-gold-antique/10">
              <span className="text-[9px] text-blue-gray uppercase tracking-widest font-bold">Product</span>
              <span className="text-[11px] text-cream-white font-medium">{product.name}</span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-gold-antique/10">
              <span className="text-[9px] text-blue-gray uppercase tracking-widest font-bold">Price</span>
              <span className="text-[11px] text-gold-antique font-bold tracking-wider">{product.price}</span>
            </div>
             <div className="flex justify-between items-center pb-3 border-b border-gold-antique/10">
              <span className="text-[9px] text-blue-gray uppercase tracking-widest font-bold">Method</span>
              <span className="text-[10px] text-cream-white font-bold tracking-widest uppercase">{paymentMethods.find(m => m.id === activeMethod)?.label}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[9px] text-blue-gray uppercase tracking-widest font-bold">Status</span>
              <span className="text-[9px] text-gold-bright/80 font-bold uppercase tracking-widest flex items-center gap-1.5"><Clock className="w-3 h-3"/> Manual Confirmation</span>
            </div>
          </div>

          <p className="text-[9px] uppercase tracking-widest font-bold text-gold-antique/60 mb-3 block">Choose Payment Method</p>
          {/* Method Tabs */}
          <div className="grid grid-cols-4 gap-2 mb-8">
            {paymentMethods.map(method => (
              <button
                key={method.id}
                onClick={() => setActiveMethod(method.id)}
                className={`py-3 px-2 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${activeMethod === method.id ? 'bg-gold-antique/10 border-gold-antique text-gold-bright shadow-[inset_0_0_15px_rgba(201,168,76,0.1)]' : 'bg-white/5 border-white/5 text-blue-gray hover:bg-white/10 hover:text-cream-white'}`}
              >
                {method.icon}
                <span className="text-[10px] uppercase tracking-widest font-bold">{method.label}</span>
              </button>
            ))}
          </div>

          {/* Payment Details Area */}
          <div className="bg-[#12121a] rounded-2xl p-6 border border-gold-antique/10 min-h-[200px] flex flex-col items-center justify-center text-center relative overflow-hidden mb-4">
             
             {activeMethod === 'QRIS' && (
               <div className="flex flex-col items-center justify-center w-full animate-in fade-in zoom-in duration-500">
                 <div className="w-48 h-48 bg-gradient-to-br from-[#12121a] to-[#0a0a0f] p-1 rounded-2xl mb-5 shadow-[inset_0_0_20px_rgba(201,168,76,0.1)] border border-gold-antique/20 relative flex items-center justify-center overflow-hidden">
                    <div className="absolute inset-4 border border-dashed border-gold-antique/30 rounded-xl" />
                    <div className="flex flex-col items-center gap-2 z-10 w-full px-4">
                       <QrCode className="w-8 h-8 text-gold-antique/50" />
                       <span className="text-[9px] font-bold text-gold-antique/80 uppercase tracking-widest px-3 py-1 bg-black/40 rounded-full border border-gold-antique/20 whitespace-nowrap">QRIS will be added soon</span>
                    </div>
                 </div>
                 <p className="text-[11px] text-blue-gray/80 leading-relaxed max-w-[250px]">
                   Scan QRIS using your preferred e-wallet or mobile banking app.
                 </p>
               </div>
             )}

             {activeMethod === 'GOPAY' && (
               <div className="flex flex-col items-center justify-center w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
                 <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center mb-4 text-blue-400">
                   <Wallet className="w-6 h-6" />
                 </div>
                 <p className="text-[#8a9ab5] text-xs uppercase tracking-widest mb-1">GoPay Number</p>
                 <p className="text-2xl font-mono text-cream-white mb-2">08xx-xxxx-xxxx</p>
                 <p className="text-gold-antique text-sm font-bold mb-6">Surya</p>
                 <button onClick={() => handleCopy("08xx-xxxx-xxxx")} className="flex items-center gap-2 px-5 py-2.5 bg-white/5 hover:bg-white/10 rounded-full text-[10px] font-bold text-cream-white transition-colors border border-white/10 uppercase tracking-widest group">
                   <Copy className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                   Copy Payment Info
                 </button>
               </div>
             )}

             {activeMethod === 'DANA' && (
               <div className="flex flex-col items-center justify-center w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
                 <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center mb-4 text-blue-400">
                   <Wallet className="w-6 h-6" />
                 </div>
                 <p className="text-[#8a9ab5] text-xs uppercase tracking-widest mb-1">DANA Number</p>
                 <p className="text-2xl font-mono text-cream-white mb-2">08xx-xxxx-xxxx</p>
                 <p className="text-gold-antique text-sm font-bold mb-6">Surya</p>
                 <button onClick={() => handleCopy("08xx-xxxx-xxxx")} className="flex items-center gap-2 px-5 py-2.5 bg-white/5 hover:bg-white/10 rounded-full text-[10px] font-bold text-cream-white transition-colors border border-white/10 uppercase tracking-widest group">
                   <Copy className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                   Copy Payment Info
                 </button>
               </div>
             )}

             {activeMethod === 'BCA' && (
               <div className="flex flex-col items-center justify-center w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
                 <div className="w-12 h-12 rounded-full bg-blue-800/20 flex items-center justify-center mb-4 text-blue-400">
                   <CreditCard className="w-6 h-6" />
                 </div>
                 <p className="text-[#8a9ab5] text-xs uppercase tracking-widest mb-1">Bank BCA</p>
                 <p className="text-2xl font-mono text-cream-white mb-2">1234567890</p>
                 <p className="text-gold-antique text-sm font-bold mb-6">Surya</p>
                 <button onClick={() => handleCopy("1234567890")} className="flex items-center gap-2 px-5 py-2.5 bg-white/5 hover:bg-white/10 rounded-full text-[10px] font-bold text-cream-white transition-colors border border-white/10 uppercase tracking-widest group">
                   <Copy className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                   Copy Payment Info
                 </button>
               </div>
             )}
          </div>
          
          <p className="text-[10px] text-center text-blue-gray/50 italic mb-2">Payment details can be updated anytime.</p>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-gold-antique/10 bg-black/40 flex flex-col sm:flex-row gap-4">
           <button 
             onClick={onClose}
             className="flex-1 py-3.5 px-6 rounded-xl bg-white/5 hover:bg-white/10 text-cream-white text-xs font-bold uppercase tracking-widest transition-colors border border-white/10"
           >
             Cancel
           </button>
           <MagneticButton className="flex-[2]">
             <button 
               onClick={handleWhatsAppConfirm}
               className="w-full h-full py-3.5 px-6 bg-gradient-to-r from-gold-antique to-gold-bright text-[#0a0a0f] text-xs uppercase font-bold tracking-widest rounded-xl shadow-[0_10px_20px_rgba(201,168,76,0.2)] active:scale-[0.98] transition-all shine-effect flex items-center justify-center gap-2"
             >
               Confirm order via WhatsApp
               <Send className="w-3.5 h-3.5" />
             </button>
           </MagneticButton>
        </div>
      </motion.div>
    </div>
  );
};

const DigitalProducts = ({ onBack }: { onBack: () => void }) => {
  const { showToast } = React.useContext(ToastContext);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [paymentProduct, setPaymentProduct] = useState<any>(null);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const products = [
    {
      name: "Alight Motion Premium",
      badge: "App Premium",
      description: "Aplikasi edit video & motion graphic premium. Buka seluruh fitur pro, tanpa watermark, dan export resolusi tinggi.",
      longDesc: "Dapatkan full akses fitur Alight Motion Premium untuk editing tingkat lanjut. Termasuk berbagai efek premium, no watermark, serta format export XML. Bisa pilih Private atau Sharing sesuai budget.",
      suitableFor: "Video Editor, TikTokers, Content Creator.",
      price: "Mulai Rp 7.000",
      ctaText: "Order AM Premium",
      ctaHelper: "Edit video pro di HP.",
      icon: <Play className="w-5 h-5 text-gold-antique" />,
      image: "https://athars.space/uploads/64824460.png",
      features: ["No Watermark", "All Premium Effects", "1 Tahun Privat (10k)", "5 Bulan Sharing (7k)"],
      premiumBadges: ["Instant Process", "Full Garansi"]
    },
    {
      name: "Spotify Premium",
      badge: "App Premium",
      description: "Dengarkan jutaan lagu tanpa gangguan iklan. Kualitas audio lebih tinggi, bisa download lagu, dan skip tanpa batas.",
      longDesc: "Nikmati pengalaman mendengarkan musik tanpa batas dengan Spotify Premium. Bebas iklan, bebas skip, kualitas audio maksimal, dan bisa mode offline. Proses legal dan bergaransi.",
      suitableFor: "Pecinta musik, podcaster, teman kerja/belajar.",
      price: "Mulai Rp 30.000",
      ctaText: "Order Spotify",
      ctaHelper: "Dengar musik tanpa batas.",
      icon: <Music className="w-5 h-5 text-gold-antique" />,
      image: "https://athars.space/uploads/9b8e449e.png",
      features: ["No Ads", "Offline Mode", "Bisa Individual (45k)", "Bisa Familia (30k)"],
      premiumBadges: ["Legal", "Full Garansi"]
    },
    {
      name: "Gemini Premium",
      badge: "AI Premium",
      description: "Akses model AI Gemini terbaru dan terdahsyat. Lebih cerdas, respons lebih cepat, dan reasoning yang lebih kuat untuk coding, riset, atau analisis data.",
      longDesc: "Akses Gemini Advanced dengan fitur teringgi dari Google AI. Tingkatkan produktivitas kerja gila-gilaan dengan AI assistant terbaik. Tersedia Gemini Business 1 Bulan Head dan 1 Tahun Invite.",
      suitableFor: "Developer, Copywriter, Pelajar, Profesional, Kreator.",
      price: "Mulai Rp 40.000",
      ctaText: "Order Gemini",
      ctaHelper: "Akselerasi kerja pakai AI.",
      icon: <Sparkles className="w-5 h-5 text-gold-antique" />,
      image: "https://athars.space/uploads/3c79e3bb.png",
      features: ["Gemini Advanced", "1 Bulan Head (60k)", "1 Tahun Invite (40k)", "Akses Fitur Pro"],
      premiumBadges: ["Legal", "Full Garansi"]
    },
    {
      name: "CapCut Premium",
      badge: "App Premium",
      description: "Akses semua efek, transisi, dan fitur premium CapCut Pro tanpa batas dan tanpa watermark.",
      longDesc: "Edit video kualitas tinggi dengan CapCut Pro. Gunakan template pro, efek visual canggih, dan tool AI-powered tanpa batasan. Proses cepat, legal, dan bergaransi.",
      suitableFor: "Video Editor, TikTokers, Reels Creator, Content Creator.",
      price: "Mulai Rp 10.000",
      ctaText: "Order CapCut Pro",
      ctaHelper: "Edit video tanpa batas efek.",
      icon: <Video className="w-5 h-5 text-gold-antique" />,
      image: "https://athars.space/uploads/39a8a2de.png",
      features: ["All Pro Effects", "No Watermark", "1 Bulan (10k)", "1 Tahun (15k)"],
      premiumBadges: ["Instant Process", "Full Garansi"]
    }
  ];

  const handleOrder = (product: any) => {
    setPaymentProduct(product);
  };

  return (
    <section id="digital-products-page" className="relative min-h-[90vh] flex flex-col justify-center px-6 py-24 bg-transparent mt-20">
      <div className="max-w-7xl mx-auto w-full">
        <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-gold-antique/10 pb-8">
          <SectionHeading 
            number="SALE" 
            title="Premium Solutions" 
            subtitle="Curated web systems and digital interfaces engineered for performance." 
          />
          <MagneticButton className="mb-4">
            <button 
              onClick={onBack}
              className="flex items-center gap-3 px-8 py-3.5 liquid-glass rounded-full text-xs font-bold uppercase tracking-widest text-[#f5f0e8] border border-gold-antique/20 hover:bg-gold-antique/5 transition-all shadow-xl active:scale-95 group"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
              Back to Portfolio
            </button>
          </MagneticButton>
        </div>

        {/* Premium Trust Strip */}
        <div className="flex flex-wrap items-center gap-3 mb-12 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-300">
          {[
            { icon: <Smartphone className="w-4 h-4" />, text: "Mobile-first build" },
            { icon: <CheckCircle2 className="w-4 h-4" />, text: "Clean premium UI" },
            { icon: <Sparkles className="w-4 h-4" />, text: "Custom request available" },
          ].map((item, i) => (
            <div key={i} className="inline-flex items-center gap-2 px-4 py-2 liquid-glass-strong rounded-full text-[10px] text-cream-white uppercase tracking-widest border border-gold-antique/20 shadow-md">
              <span className="text-gold-antique">{item.icon}</span>
              {item.text}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.map((product, i) => (
            <motion.div
              key={product.name}
              initial={{ opacity: 0, y: 40, filter: 'blur(10px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 1, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              <Tilt3DCard className="group h-full bg-gradient-to-b from-[#12121a]/80 to-[#0a0a0f]/90 backdrop-blur-xl rounded-[2.5rem] relative flex flex-col border border-gold-antique/20 overflow-visible transition-all duration-700 hover:shadow-[0_40px_100px_-20px_rgba(201,168,76,0.15)] hover:border-gold-antique/40">
                 {/* 3D Visual Mockup Area */}
                 <div className="w-full h-56 relative p-5 md:p-6 flex items-center justify-center rounded-t-[2.5rem] [transform-style:preserve-3d]">
                    {/* Mockup Showcase Glow */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-gold-antique/20 blur-[60px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-1000 transform-gpu" />
                    
                    {/* Premium Screen Frame with 3D Float */}
                    <div className="relative w-full h-full rounded-2xl overflow-hidden border border-gold-antique/30 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.8)] transition-all duration-700 transform-gpu [transform:translateZ(30px)_scale(0.95)] group-hover:[transform:translateZ(60px)_scale(1.05)_rotateX(5deg)] group-hover:border-gold-antique/60 group-hover:shadow-[0_30px_60px_-15px_rgba(201,168,76,0.2)]">
                       {/* Mockup Status Bar */}
                       <div className="absolute top-0 left-0 right-0 h-6 bg-gradient-to-b from-white/10 to-transparent backdrop-blur-md border-b border-gold-antique/20 flex items-center px-3 gap-1.5 z-10">
                          <div className="w-1.5 h-1.5 rounded-full bg-gold-antique/40 shadow-[0_0_5px_rgba(201,168,76,0.5)]" />
                          <div className="w-1.5 h-1.5 rounded-full bg-gold-antique/40 shadow-[0_0_5px_rgba(201,168,76,0.5)]" />
                          <div className="w-1.5 h-1.5 rounded-full bg-gold-antique/40 shadow-[0_0_5px_rgba(201,168,76,0.5)]" />
                          <div className="flex-grow" />
                          <div className="w-12 h-1 rounded-full bg-gold-antique/20" />
                       </div>

                       <img 
                         src={product.image} 
                         alt={product.name} 
                         className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-all duration-[1s] ease-out"
                       />
                       
                       {/* Subtle Glass Reflection Overlay */}
                       <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-black/60 opacity-60 group-hover:opacity-30 transition-opacity duration-1000 pointer-events-none mix-blend-overlay" />
                       <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000 pointer-events-none" />
                       
                       {/* Inner Shadow for Depth */}
                       <div className="absolute inset-0 shadow-[inset_0_0_30px_rgba(0,0,0,0.8)] pointer-events-none" />
                    </div>
                    
                    {/* Floating Product Tag (3D) */}
                    <div className="absolute top-2 -right-2 z-20 transition-all duration-700 [transform:translateZ(50px)] group-hover:[transform:translateZ(90px)]">
                      <span className="px-4 py-1.5 liquid-glass-strong rounded-full text-[9px] uppercase font-bold tracking-[0.2em] text-gold-bright border border-gold-antique/40 shadow-[0_10px_20px_rgba(0,0,0,0.5)] backdrop-blur-xl opacity-80 group-hover:opacity-100 flex items-center justify-center">
                        {product.badge}
                      </span>
                    </div>

                    {/* Premium Badges */}
                    <div className="absolute top-8 left-8 z-20 flex flex-col gap-2 transition-all duration-700 [transform:translateZ(40px)] group-hover:[transform:translateZ(70px)] pointer-events-none">
                      {product.premiumBadges?.map((badge: string, idx: number) => (
                        <span key={idx} className="px-2.5 py-1 text-[8px] uppercase tracking-widest font-bold text-cream-white bg-[#0a0a0f]/80 backdrop-blur-md border border-gold-antique/30 rounded-lg shadow-lg opacity-90 group-hover:opacity-100">
                          {badge}
                        </span>
                      ))}
                    </div>

                    {/* Architectural Accents */}
                    <div className="absolute bottom-4 left-8 flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-1000 delay-200 [transform:translateZ(20px)]">
                       <span className="text-[7px] font-bold text-gold-antique/60 uppercase tracking-[0.4em] font-mono drop-shadow-[0_0_5px_rgba(201,168,76,0.5)]">Build.0{i+1}</span>
                       <div className="w-8 h-px bg-gold-antique/30 self-center" />
                    </div>
                 </div>

                 {/* Content Area with slight inner depth */}
                 <div className="p-8 flex-grow flex flex-col relative z-10 [transform-style:preserve-3d]">
                   {/* Soft inner glow top edge */}
                   <div className="absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-gold-antique/20 to-transparent" />
                   
                   <div className="flex items-center gap-4 mb-5 [transform:translateZ(10px)]">
                     <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gold-antique/10 to-transparent border border-gold-antique/20 flex items-center justify-center shadow-[inset_0_0_15px_rgba(201,168,76,0.1)] text-gold-antique group-hover:bg-gold-antique/20 group-hover:border-gold-antique/40 transition-all duration-500">
                       {product.icon}
                     </div>
                     <h3 className="text-2xl font-heading italic text-cream-white group-hover:text-gold-bright transition-colors drop-shadow-md">{product.name}</h3>
                   </div>

                   <p className="text-xs font-light text-blue-gray/70 leading-relaxed mb-6 h-12 overflow-hidden italic">
                     "{product.description}"
                   </p>
                   
                   <div className="space-y-4 mb-8">
                     <div>
                       <span className="text-[9px] uppercase font-bold tracking-[0.2em] text-gold-antique/40 mb-2 block">Perfect for:</span>
                       <p className="text-[11px] text-[#8a9ab5] leading-relaxed pl-3 border-l border-gold-antique/20">
                         {product.suitableFor}
                       </p>
                     </div>
                     
                     <div className="flex flex-wrap gap-2">
                       {product.features.slice(0, 3).map((f, idx) => (
                         <span key={idx} className="text-[8px] uppercase tracking-widest font-bold text-gold-antique/60 flex items-center gap-1.5">
                           <div className="w-1 h-1 rounded-full bg-gold-antique/40" />
                           {f.split(' ')[0]}
                         </span>
                       ))}
                     </div>
                   </div>

                   <div className="mt-auto pt-6 border-t border-gold-antique/10">
                     <div className="flex justify-between items-end mb-6">
                        <div>
                          <p className="text-[9px] uppercase font-bold tracking-widest text-gold-antique/40 mb-0.5">Budget Guide</p>
                          <p className="text-gold-antique font-bold text-xs uppercase tracking-widest">{product.price}</p>
                        </div>
                        <div className="text-[8px] text-blue-gray/30 uppercase font-bold text-right italic">
                          Professional <br/> Delivery
                        </div>
                     </div>
                     
                     <div className="grid grid-cols-5 gap-3">
                        <MagneticButton className="col-span-3">
                          <button 
                            onClick={() => handleOrder(product)}
                            className="group/btn w-full h-12 bg-gradient-to-r from-gold-antique to-gold-bright text-[#0a0a0f] text-[10px] uppercase font-bold tracking-widest rounded-xl shadow-[0_10px_20px_rgba(201,168,76,0.2)] active:scale-[0.97] transition-all shine-effect flex items-center justify-center gap-2 overflow-hidden relative"
                          >
                             <span className="relative z-10 flex items-center gap-2">
                               {product.ctaText}
                               <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-1" />
                             </span>
                             <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-700 ease-in-out" />
                          </button>
                        </MagneticButton>
                        <MagneticButton className="col-span-2">
                          <button 
                            onClick={() => setSelectedProduct(product)}
                            className="w-full h-12 liquid-glass text-blue-gray hover:text-gold-bright text-[10px] uppercase font-bold tracking-widest rounded-xl border border-gold-antique/10 transition-all active:scale-[0.97] hover:bg-gold-antique/5"
                          >
                             Details
                          </button>
                        </MagneticButton>
                     </div>
                     <p className="text-[8.5px] text-center text-blue-gray/50 mt-4 uppercase tracking-[0.2em] font-bold transition-colors group-hover:text-gold-antique/60">{product.ctaHelper}</p>
                   </div>
                 </div>
              </Tilt3DCard>
            </motion.div>
          ))}
        </div>

        {/* Order Process Section */}
        <div className="mt-24 mb-16 px-4">
          <SectionHeading 
            number="FLOW" 
            title="How It Works" 
            subtitle="Simple order flow, clear communication, and polished delivery." 
          />
          
          <div className="mt-12 flex flex-col md:flex-row gap-6 relative">
            {/* Desktop Connect Line */}
            <div className="hidden md:block absolute top-1/2 left-[10%] right-[10%] h-[1px] bg-gold-antique/20 -translate-y-1/2 z-0" />
            
            {[
              { num: "01", title: "Choose Package", desc: "Pilih paket yang paling sesuai dengan kebutuhan web, tools, UI, atau dashboard." },
              { num: "02", title: "Discuss Details", desc: "Kita bahas konsep, fitur, halaman, referensi desain, dan kebutuhan tambahan." },
              { num: "03", title: "Build & Preview", desc: "Website atau UI mulai dibuat, lalu kamu bisa melihat hasil preview dan memberi revisi." },
              { num: "04", title: "Final Delivery", desc: "Setelah selesai, hasil akhir siap digunakan, dikirim, atau dideploy sesuai kebutuhan." }
            ].map((step, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="flex-1 relative z-10 bg-[#0a0a0f] border border-gold-antique/20 rounded-2xl p-6 text-center group hover:border-gold-antique/50 transition-colors shadow-lg"
              >
                 <div className="w-12 h-12 mx-auto bg-gradient-to-br from-gold-antique/20 to-transparent rounded-full flex items-center justify-center mb-4 border border-gold-antique/30 group-hover:scale-110 transition-transform">
                   <span className="text-gold-bright font-bold font-mono tracking-wider">{step.num}</span>
                 </div>
                 <h4 className="text-cream-white font-bold mb-2 uppercase tracking-widest text-[10px]">{step.title}</h4>
                 <p className="text-blue-gray/70 text-[10px] leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-20 mb-32 max-w-3xl mx-auto px-4">
           <SectionHeading 
            number="FAQ" 
            title="Questions Before Ordering" 
          />
          <div className="mt-10 space-y-3">
             {[
               { q: "Apakah harga bisa berubah?", a: "Bisa. Harga final menyesuaikan tingkat kesulitan, jumlah halaman, fitur, revisi, dan kebutuhan integrasi." },
               { q: "Apakah bisa request desain custom?", a: "Bisa. Kamu bisa memberikan referensi desain, warna, gaya visual, atau contoh website yang kamu suka." },
               { q: "Apakah bisa dibuat responsive untuk HP?", a: "Ya. Semua paket dibuat dengan fokus mobile-first agar tetap nyaman dibuka di Android, tablet, dan desktop." },
               { q: "Apakah sudah termasuk hosting atau domain?", a: "Belum otomatis. Hosting dan domain bisa dibahas sesuai kebutuhan project." },
               { q: "Apakah bisa revisi?", a: "Bisa. Revisi ringan bisa dilakukan sesuai scope project yang disepakati." },
               { q: "Berapa lama pengerjaan?", a: "Tergantung paket dan tingkat kesulitan. Project simple bisa lebih cepat, sementara dashboard atau tools custom butuh waktu lebih panjang." }
             ].map((faq, i) => (
               <div 
                 key={i}
                 onClick={() => setActiveFaq(activeFaq === i ? null : i)}
                 className={`cursor-pointer liquid-glass-strong rounded-xl border transition-all duration-300 ${activeFaq === i ? 'border-gold-antique/50 shadow-[0_0_15px_rgba(201,168,76,0.1)]' : 'border-gold-antique/10 hover:border-gold-antique/30'}`}
               >
                 <div className="px-6 py-4 flex items-center justify-between">
                   <h5 className="text-[10px] md:text-xs font-bold text-cream-white uppercase tracking-wider">{faq.q}</h5>
                   <span className="text-gold-antique">
                      <ChevronDown className={`w-4 h-4 transition-transform ${activeFaq === i ? 'rotate-180' : ''}`} />
                   </span>
                 </div>
                 <AnimatePresence>
                   {activeFaq === i && (
                     <motion.div
                       initial={{ height: 0, opacity: 0 }}
                       animate={{ height: 'auto', opacity: 1 }}
                       exit={{ height: 0, opacity: 0 }}
                       className="overflow-hidden"
                     >
                       <div className="px-6 pb-5 text-[10px] md:text-xs text-blue-gray/80 leading-relaxed border-t border-gold-antique/5 pt-3">
                         {faq.a}
                       </div>
                     </motion.div>
                   )}
                 </AnimatePresence>
               </div>
             ))}
          </div>
          <p className="text-center text-[9px] md:text-[10px] uppercase font-bold text-blue-gray/50 tracking-widest mt-8">Need something different? Custom request is available.</p>
        </div>

        <AnimatePresence>
          {selectedProduct && (
            <ProductModal 
              product={selectedProduct} 
              onClose={() => setSelectedProduct(null)} 
              onOrder={() => {
                setSelectedProduct(null);
                setPaymentProduct(selectedProduct);
              }}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {paymentProduct && (
            <PaymentModal 
              product={paymentProduct}
              onClose={() => setPaymentProduct(null)}
            />
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};


const LiveComments = () => {
  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'comments'), orderBy('createdAt', 'desc'), limit(20));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setComments(docs);
      setLoading(false);
    }, (error) => {
      console.error("Comments subscription error details:", error);
      try {
        handleFirestoreError(error, OperationType.LIST, 'comments');
      } catch (e) {
        // Already logged
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) return (
    <div className="flex justify-center py-8">
      <div className="w-6 h-6 border-2 border-gold-antique/30 border-t-gold-antique rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-4">
      <AnimatePresence mode="popLayout">
        {comments.map((comment, i) => (
          <motion.div
            key={comment.id || i}
            initial={{ opacity: 0, x: -20, filter: 'blur(10px)' }}
            animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="liquid-glass p-4 rounded-xl border border-white/5 bg-white/[0.02]"
          >
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-bold text-gold-antique/80 uppercase tracking-wider">{comment.name}</span>
              <span className="text-[10px] text-blue-gray/40 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {comment.createdAt ? new Date(comment.createdAt.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
              </span>
            </div>
            <p className="text-sm text-cream-white/70 leading-relaxed font-body italic">
              "{comment.message}"
            </p>
          </motion.div>
        ))}
      </AnimatePresence>
      {comments.length === 0 && (
        <div className="text-center py-8 text-blue-gray/30 text-xs uppercase tracking-widest">
          No comments yet. Be the first!
        </div>
      )}
    </div>
  );
};

const Contact = () => {
  const { showToast } = React.useContext(ToastContext);
  const formRef = useRef<HTMLFormElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const formData = new FormData(formRef.current!);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const message = formData.get('message') as string;

    if (!name || !email || !message) {
      showToast("Please fill in all fields", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'comments'), {
        name,
        email,
        message,
        createdAt: serverTimestamp()
      });
      showToast("Live comment posted!", "success");
      formRef.current?.reset();
    } catch (error) {
      console.error(error);
      try {
        handleFirestoreError(error, OperationType.CREATE, 'comments');
      } catch (err: any) {
        showToast("Failed to post comment", "error");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="relative min-h-screen flex flex-col justify-center px-6 py-24">
      <motion.div 
        initial={{ opacity: 0, y: 50, filter: 'blur(12px)' }}
        whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-6xl mx-auto w-full"
      >
        <div className="text-center mb-10 md:mb-16">
           <SectionHeading number="04" title="Start a Conversation" subtitle="Have an idea for a tool? Leave a comment or reach out." />
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 md:gap-16 items-start">
          
          <motion.div
            initial={{ opacity: 0, y: 40, filter: 'blur(10px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: true, margin: "-10%" }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <Tilt3DCard className="liquid-glass rounded-[2rem] p-6 md:p-10 border border-gold-antique/10 shadow-[0_30px_60px_rgba(0,0,0,0.5)] relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-gold-antique/5 blur-[80px] rounded-full pointer-events-none" />
              <form ref={formRef} className="space-y-6 relative z-10" onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 gap-6">
                  <div>
                    <label className="block text-[10px] uppercase font-bold tracking-widest text-[#8a9ab5]/60 mb-2">Name</label>
                    <input 
                      name="name"
                      type="text" 
                      placeholder="John Doe"
                      required
                      className="w-full bg-[#f5f0e8]/[0.04] border border-gold-antique/20 rounded-xl px-5 py-4 text-[#f5f0e8] placeholder:text-[#8a9ab5]/30 focus:outline-none focus:bg-gold-antique/[0.02] input-focus-glow transition-all text-sm font-body"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold tracking-widest text-[#8a9ab5]/60 mb-2">Email</label>
                    <input 
                      name="email"
                      type="email" 
                      placeholder="john@example.com"
                      required
                      className="w-full bg-[#f5f0e8]/[0.04] border border-gold-antique/20 rounded-xl px-5 py-4 text-[#f5f0e8] placeholder:text-[#8a9ab5]/30 focus:outline-none focus:bg-gold-antique/[0.02] input-focus-glow transition-all text-sm font-body"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-widest text-[#8a9ab5]/60 mb-2">Message</label>
                  <textarea 
                    name="message"
                    rows={4}
                    placeholder="Tell me about your project..."
                    required
                    className="w-full bg-[#f5f0e8]/[0.04] border border-gold-antique/20 rounded-xl px-5 py-4 text-[#f5f0e8] placeholder:text-[#8a9ab5]/30 focus:outline-none focus:bg-gold-antique/[0.02] input-focus-glow transition-all text-sm font-body resize-none"
                  />
                </div>
                <MagneticButton className="w-full">
                  <button 
                    disabled={isSubmitting}
                    className="group w-full h-14 text-[#0a0a0f] font-bold tracking-wide bg-gradient-to-r from-gold-antique to-gold-bright rounded-xl shadow-[0_0_20px_rgba(201,168,76,0.2)] hover:shadow-[0_0_30px_rgba(232,208,138,0.4)] hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 shine-effect disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? "Posting..." : "Send Message"} 
                    {!isSubmitting && <Send className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />}
                  </button>
                </MagneticButton>
              </form>
            </Tilt3DCard>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="lg:col-span-4 flex flex-col gap-6"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-full bg-gold-antique/10 border border-gold-antique/20 flex items-center justify-center shadow-glow-gold">
                <MessageSquare className="w-5 h-5 text-gold-antique" />
              </div>
              <div>
                <h4 className="text-cream-white font-heading italic text-xl">Visitor Feed</h4>
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]"></span>
                  </span>
                  <p className="text-[10px] text-blue-gray/40 uppercase tracking-[0.2em] font-bold">Live Comments</p>
                </div>
              </div>
            </div>
            
            <div className="max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
              <LiveComments />
            </div>
          </motion.div>
          
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-10%" }}
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.1,
                  delayChildren: 0.4
                }
              }
            }}
            className="lg:col-span-3 flex flex-col gap-4"
          >
            {[
              { icon: <Github className="w-5 h-5 text-gold-antique" />, label: 'GitHub', value: 'github.com/surya4k', href: 'https://github.com/surya4k' },
              { icon: <Instagram className="w-5 h-5 text-gold-antique" />, label: 'Instagram', value: '@louzy622', href: 'https://instagram.com/louzy622' },
              { icon: <Smartphone className="w-5 h-5 text-gold-antique" />, label: 'WhatsApp', value: '+1 (581) 404-0701', href: 'https://wa.me/15814040701' },
              { icon: <Mail className="w-5 h-5 text-gold-antique" />, label: 'Email', value: 'surya4k@gmail.com', href: 'mailto:surya4k@gmail.com' }
            ].map((social, i) => (
              <motion.a 
                key={i} 
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  if (social.value.includes('XXXX')) {
                    e.preventDefault();
                    showToast("Contact info coming soon", "info");
                  }
                }}
                variants={{
                  hidden: { opacity: 0, y: 20, filter: 'blur(10px)' },
                  visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
                }}
                className="liquid-glass p-5 rounded-2xl flex items-center gap-5 hover:bg-gold-antique/5 hover:border-gold-antique/30 transition-all border border-gold-antique/10 group"
              >
                 <div className="w-12 h-12 rounded-full border border-gold-antique/10 bg-gold-antique/5 flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner text-gold-antique">
                   {social.icon}
                 </div>
                 <div>
                    <div className="text-[10px] text-blue-gray/40 uppercase tracking-widest font-bold mb-0.5">{social.label}</div>
                    <div className="text-cream-white text-base font-medium">{social.value}</div>
                 </div>
              </motion.a>
            ))}
          </motion.div>

        </div>
      </motion.div>
    </section>
  );
};

const Footer = () => (
  <footer className="py-20 border-t border-gold-antique/10 relative overflow-hidden">
    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-gold-antique/40 to-transparent" />
    <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-10">
      <div className="flex flex-col items-center md:items-start gap-4">
        <div className="text-gold-antique font-heading italic text-3xl tracking-tight">surya4k Studio</div>
        <p className="text-blue-gray/60 text-sm max-w-xs text-center md:text-left leading-relaxed">
          Creating intentional web experiences with precision and a touch of gold.
        </p>
      </div>
      
      <div className="flex flex-col items-center md:items-end gap-6">
        <div className="flex gap-8 text-xs font-bold uppercase tracking-[0.2em] text-blue-gray/40">
           <a 
             href="#home" 
             onClick={(e) => { e.preventDefault(); document.getElementById('home')?.scrollIntoView({ behavior: 'smooth' }); }}
             className="hover:text-gold-antique transition-colors"
           >Home</a>
           <a 
             href="#behind-the-build" 
             onClick={(e) => { e.preventDefault(); document.getElementById('behind-the-build')?.scrollIntoView({ behavior: 'smooth' }); }}
             className="hover:text-gold-antique transition-colors"
           >About</a>
           <a 
             href="#selected-builds" 
             onClick={(e) => { e.preventDefault(); document.getElementById('selected-builds')?.scrollIntoView({ behavior: 'smooth' }); }}
             className="hover:text-gold-antique transition-colors"
           >Work</a>
        </div>
        <div className="flex flex-col md:items-end gap-2 text-xs text-blue-gray/30 font-medium">
          <div>&copy; {new Date().getFullYear()} — Handcrafted by surya4k</div>
          <div className="flex items-center gap-2 px-3 py-1 bg-gold-antique/5 rounded-full border border-gold-antique/10">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <span className="text-gold-antique/60">Available for select projects</span>
          </div>
        </div>
      </div>
    </div>
  </footer>
);


const Toast = ({ message, type = 'info', onClose }: ToastData & { onClose: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 2000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.9, filter: 'blur(10px)' }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
      exit={{ opacity: 0, y: 20, scale: 0.9, filter: 'blur(10px)' }}
      className="fixed bottom-6 left-1/2 -translate-x-1/2 md:bottom-auto md:top-24 md:right-6 md:left-auto md:translate-x-0 z-[200]"
    >
      <div className="liquid-glass-strong px-6 py-4 rounded-2xl border border-gold-antique/30 shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex items-center gap-3 min-w-[280px]">
        {type === 'success' && <CheckCircle2 className="w-5 h-5 text-green-500" />}
        {type === 'info' && <Sparkles className="w-5 h-5 text-gold-antique" />}
        {type === 'error' && <X className="w-5 h-5 text-red-500" />}
        <span className="text-sm font-medium text-cream-white">{message}</span>
      </div>
    </motion.div>
  );
};

export default function App() {
  const [toast, setToast] = useState<ToastData | null>(null);
  const [currentPage, setCurrentPage] = useState('portfolio');
  const showToast = (message: string, type: ToastData['type'] = 'info') => setToast({ message, type });

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  return (
    <div className="relative min-h-screen bg-[#0a0a0f] text-[#f5f0e8] font-body selection:bg-gold-antique/30 selection:text-white">
       {currentPage === 'portfolio' && <motion.div className="scroll-progress" style={{ scaleX }} />}
       <PremiumWebGLBackground />
       <CinematicBackground />
       <BackgroundMusic />
       
       <div className="relative z-10 flex flex-col">
         <ToastContext.Provider value={{ showToast }}>
           <Navbar onPageChange={setCurrentPage} currentPage={currentPage} />
           
           {currentPage === 'portfolio' && (
             <ScrollSectionDots
               sections={[
                 { id: 'home', label: 'Home' },
                 { id: 'behind-the-build', label: 'About' },
                 { id: 'creative-stack', label: 'Stack' },
                 { id: 'selected-builds', label: 'Builds' },
                 { id: 'contact', label: 'Contact' },
               ]}
             />
           )}
           
           <AnimatePresence mode="wait">
             {currentPage === 'portfolio' ? (
               <motion.main 
                 key="portfolio"
                 initial={{ opacity: 0 }}
                 animate={{ opacity: 1 }}
                 exit={{ opacity: 0, scale: 0.98, filter: 'blur(10px)' }}
                 transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                 className="flex flex-col"
               >
                 <Hero />
                 <About />
                 <Skills />
                 <VelocityMarquee text="Crafted with precision" baseVelocity={25} />
                 <Projects />
                 <Contact />
               </motion.main>
             ) : (
               <motion.main 
                 key="products"
                 initial={{ opacity: 0, y: 20 }}
                 animate={{ opacity: 1, y: 0 }}
                 exit={{ opacity: 0, scale: 0.98, filter: 'blur(10px)' }}
                 transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                 className="flex flex-col"
               >
                 <DigitalProducts onBack={() => setCurrentPage('portfolio')} />
               </motion.main>
             )}
           </AnimatePresence>

           <Footer />
           <AnimatePresence>
             {toast && <Toast {...toast} onClose={() => setToast(null)} />}
           </AnimatePresence>
         </ToastContext.Provider>
       </div>
    </div>
  );
}
