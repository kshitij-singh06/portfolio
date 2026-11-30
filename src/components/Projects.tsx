import {
  useRef,
  useEffect,
  useState,
  useCallback,
  memo,
  CSSProperties,
} from 'react';
import { Github, ExternalLink, ChevronLeft, ChevronRight, ChevronDown, X, Terminal, Layers, Zap, Rocket } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { projects, projectDetails, ArchLayer } from '../data';

import { motion, AnimatePresence } from 'framer-motion';

gsap.registerPlugin(ScrollTrigger);

// ─── Types ─────────────────────────────────────────────────────────────────────
type Project = (typeof projects)[0];
type RGB = { r: number; g: number; b: number };

// ─── Dominant-color sampler ────────────────────────────────────────────────────
const EMERALD_GLOW: RGB = { r: 16, g: 185, b: 129 }; // site theme primary emerald

// Draws the image onto a tiny canvas and averages all non-dark pixels.
function sampleDominantColor(src?: string): Promise<RGB> {
  if (!src) return Promise.resolve(EMERALD_GLOW);
  return new Promise((resolve) => {
    const fallback: RGB = EMERALD_GLOW;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const SIZE = 64;
        const canvas = document.createElement('canvas');
        canvas.width = SIZE;
        canvas.height = SIZE;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(fallback);
        ctx.drawImage(img, 0, 0, SIZE, SIZE);
        const { data } = ctx.getImageData(0, 0, SIZE, SIZE);
        let r = 0, g = 0, b = 0, count = 0;
        for (let i = 0; i < data.length; i += 4) {
          const pr = data[i], pg = data[i + 1], pb = data[i + 2];
          const brightness = pr + pg + pb;
          // Skip near-black pixels (background)
          if (brightness < 80) continue;
          // Skip near-white pixels (bright content like NetScope)
          if (brightness > 600) continue;
          // Skip near-grey / desaturated pixels (min channel close to max)
          const maxC = Math.max(pr, pg, pb);
          const minC = Math.min(pr, pg, pb);
          if (maxC - minC < 30) continue; // not colourful enough
          r += pr;
          g += pg;
          b += pb;
          count++;
        }
        if (count === 0) return resolve(fallback);
        resolve({
          r: Math.round(r / count),
          g: Math.round(g / count),
          b: Math.round(b / count),
        });
      } catch {
        resolve(fallback);
      }
    };
    img.onerror = () => resolve(fallback);
    img.src = src;
  });
}


const rgbStr = (c: RGB) => `${c.r},${c.g},${c.b}`;

// ─── Transform calculator ──────────────────────────────────────────────────────
function getTransform(offset: number, cardW: number) {
  const abs = Math.abs(offset);
  if (abs > 2) {
    return {
      tx: offset > 0 ? cardW * 2.5 : -cardW * 2.5,
      tz: -500, ry: offset > 0 ? 55 : -55,
      scale: 0.4, opacity: 0, zIndex: 0, blur: 12,
    };
  }
  if (offset === 0) {
    return { tx: 0, tz: 0, ry: 0, scale: 1, opacity: 1, zIndex: 10, blur: 0 };
  }
  const sign = offset > 0 ? 1 : -1;
  if (abs === 1) {
    return {
      tx: sign * cardW * 0.66, tz: -180, ry: sign * -40,
      scale: 0.78, opacity: 0.7, zIndex: 7, blur: 2,
    };
  }
  return {
    tx: sign * cardW * 1.15, tz: -340, ry: sign * -55,
    scale: 0.56, opacity: 0.3, zIndex: 4, blur: 5,
  };
}

// ─── Fallback cover for projects without a screenshot ─────────────────────────
const ProjectFallbackCover = ({
  project,
  zoomed = false,
  modal = false,
}: {
  project: Project;
  zoomed?: boolean;
  modal?: boolean;
}) => {
  const shortTitle = project.title.split('–')[0].split('—')[0].split(':')[0].trim();
  const primaryStack = project.tags.slice(0, 3).join(' · ');

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(145deg, #070d0a 0%, #0b120f 55%, #070a09 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: modal ? '24px' : '16px',
        transform: zoomed ? 'scale(1.06)' : 'scale(1)',
        transition: 'transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
      }}
    >
      {/* Subtle architectural grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(16, 185, 129, 0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(16, 185, 129, 0.06) 1px, transparent 1px)',
          backgroundSize: modal ? '28px 28px' : '22px 22px',
          maskImage: 'radial-gradient(ellipse 80% 75% at 50% 45%, black 35%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 75% at 50% 45%, black 35%, transparent 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Soft emerald ambient radial glow */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 42%, rgba(16, 185, 129, 0.1) 0%, rgba(16, 185, 129, 0.025) 45%, transparent 72%)',
          pointerEvents: 'none',
        }}
      />

      {/* Centered minimal emblem & title */}
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: modal ? '10px' : '7px',
        }}
      >
        <div
          style={{
            width: modal ? '42px' : '34px',
            height: modal ? '42px' : '34px',
            borderRadius: '10px',
            background: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.25)',
            boxShadow: '0 0 14px rgba(16, 185, 129, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#34d399',
          }}
        >
          <Terminal size={modal ? 18 : 15} />
        </div>

        <span
          style={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontSize: modal ? 'clamp(1.1rem, 2.4vw, 1.45rem)' : '0.98rem',
            fontWeight: 700,
            letterSpacing: '-0.02em',
            color: '#ecfdf5',
            textShadow: '0 2px 10px rgba(16, 185, 129, 0.12)',
            maxWidth: '90%',
          }}
        >
          {shortTitle}
        </span>

        {primaryStack && (
          <span
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: modal ? '0.7rem' : '0.62rem',
              letterSpacing: '0.06em',
              color: 'rgba(52, 211, 153, 0.78)',
              textTransform: 'uppercase',
            }}
          >
            {primaryStack}
          </span>
        )}
      </div>
    </div>
  );
};

// ─── CarouselCard ──────────────────────────────────────────────────────────────
const CarouselCard = memo(({
  project, offset, cardW, glowColor, onClick,
}: {
  project: Project;
  offset: number;
  cardW: number;
  glowColor: RGB;           // dominant color of the ACTIVE card
  onClick: () => void;
}) => {
  const { tx, tz, ry, scale, opacity, zIndex, blur } = getTransform(offset, cardW);
  const isActive = offset === 0;
  const isNetScope = project.title.includes('NetScope');
  const [hovered, setHovered] = useState(false);
  const [imgError, setImgError] = useState(false);
  const hoverScale = isActive && hovered ? 1.025 : scale;
  const gc = rgbStr(glowColor);
  const hasImage = Boolean(project.image) && !imgError;

  const wrapStyle: CSSProperties = {
    position: 'absolute',
    width: `${cardW}px`,
    left: '50%',
    top: '50%',
    marginLeft: `-${cardW / 2}px`,
    transform: `translateX(${tx}px) translateY(-50%) translateZ(${tz}px) rotateY(${ry}deg) scale(${hoverScale})`,
    opacity,
    zIndex,
    filter: blur > 0 ? `blur(${blur}px)` : 'none',
    transition:
      'transform 0.65s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.5s ease, filter 0.5s ease',
    cursor: isActive ? 'default' : 'pointer',
    backfaceVisibility: 'hidden',
    WebkitBackfaceVisibility: 'hidden',
    transformStyle: 'preserve-3d',
    willChange: 'transform',
  };

  const cardStyle: CSSProperties = {
    borderRadius: '20px',
    overflow: 'hidden',
    background: 'hsl(var(--card))',
    backdropFilter: isActive ? 'blur(24px)' : 'none',
    WebkitBackdropFilter: isActive ? 'blur(24px)' : 'none',
    border: isActive
      ? `1.5px solid rgba(${isNetScope ? '148,163,184' : gc}, ${isNetScope ? '0.2' : '0.45'})`
      : '1.5px solid hsl(var(--border))',
    boxShadow: isActive
      ? (isNetScope ? '0 20px 60px rgba(0,0,0,0.5)' : `0 0 0 1px rgba(${gc},0.08), 0 20px 60px rgba(0,0,0,0.22), 0 0 50px rgba(${gc},0.14), 0 0 100px rgba(${gc},0.05)`)
      : '0 4px 24px rgba(0,0,0,0.08)',
    transition: 'border-color 0.8s ease, box-shadow 0.8s ease',
    backfaceVisibility: 'hidden',
    WebkitBackfaceVisibility: 'hidden',
    transformStyle: 'preserve-3d',
  };

  return (
    <div
      style={wrapStyle}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={cardStyle}>
        {/* Dynamic color top bar */}
        <div
          style={{
            height: '3px',
            background: isActive
              ? `linear-gradient(90deg, rgba(${isNetScope ? '148,163,184' : gc},0.9), rgba(${isNetScope ? '148,163,184' : gc},0.5))`
              : 'rgba(148,163,184,0.12)',
            transition: 'background 0.8s ease, opacity 0.5s ease',
          }}
        />


        {/* Thumbnail */}
        <div style={{ position: 'relative', overflow: 'hidden', aspectRatio: '16/9', background: (project as any).imageBg ?? 'transparent' }}>
          {hasImage ? (
            <img
              src={project.image}
              alt={project.title}
              onError={() => setImgError(true)}
              style={{
                width: '100%', height: '100%', objectFit: (project as any).imageFit ?? 'cover', display: 'block',
                objectPosition: 'center',
                transform: isActive && hovered ? 'scale(1.06)' : 'scale(1)',
                transition: 'transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
              }}
            />
          ) : (
            <ProjectFallbackCover project={project} zoomed={isActive && hovered} />
          )}
          {/* Scrim */}
          <div
            style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(to bottom, transparent 35%, hsl(var(--card)) 100%)',
            }}
          />
          {/* Color-tinted vignette overlay (active only) */}
          {isActive && !isNetScope && (
            <div
              style={{
                position: 'absolute', inset: 0,
                background: `radial-gradient(circle at bottom, rgba(${gc},0.07) 0%, transparent 70%)`,
                transition: 'background 0.8s ease',
                pointerEvents: 'none',
              }}
            />
          )}
          {/* Active badge */}
          {isActive && (project as any).featured && (
            <span
              style={{
                position: 'absolute', top: '12px', left: '12px',
                padding: '4px 10px', borderRadius: '20px',
                background: `rgba(${gc},0.2)`,
                border: `1px solid rgba(${gc},0.5)`,
                color: '#e2e8f0',
                fontSize: '0.68rem', fontWeight: 700,
                letterSpacing: '0.06em', textTransform: 'uppercase',
                backdropFilter: 'blur(8px)',
                transition: 'background 0.8s ease, border-color 0.8s ease',
              }}
            >
              ✦ Featured
            </span>
          )}
        </div>

        {/* Content */}
        <div style={{ padding: '20px 22px 22px' }}>
          <h3
            style={{
              fontSize: '1.05rem', fontWeight: 700,
              color: isActive ? 'hsl(var(--card-foreground))' : 'hsl(var(--muted-foreground))',
              marginBottom: '10px', lineHeight: 1.3,
              letterSpacing: '-0.015em', transition: 'color 0.4s ease',
              display: '-webkit-box', WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical', overflow: 'hidden',
            }}
          >
            {project.title}
          </h3>
          <p
            style={{
              fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))', lineHeight: 1.65,
              marginBottom: '18px',
              display: '-webkit-box', WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical', overflow: 'hidden',
            }}
          >
            {project.shortDescription}
          </p>

          {/* Tags */}
          {isActive && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '18px' }}>
              {project.tags.slice(0, 4).map((tag) => (
                <span
                  key={tag}
                  style={{
                    padding: '3px 9px', borderRadius: '12px',
                    background: `rgba(${gc},0.12)`,
                    border: `1px solid rgba(${gc},0.28)`,
                    color: 'hsl(var(--card-foreground))',
                    fontSize: '0.68rem', fontWeight: 500,
                    letterSpacing: '0.02em',
                    transition: 'background 0.8s ease, border-color 0.8s ease',
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Buttons */}
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <GhButton href={project.github} glowColor={glowColor} active={isActive} />
            {project.liveDemo && <VisitButton href={project.liveDemo} glowColor={glowColor} />}
          </div>
        </div>
      </div>
    </div>
  );
});

// ─── GitHub button ──────────────────────────────────────────────────────────────
const GhButton = ({ href, glowColor, active }: { href: string; glowColor: RGB; active: boolean }) => {
  const [hov, setHov] = useState(false);
  const gc = rgbStr(glowColor);
  return (
    <a
      href={href} target="_blank" rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        width: '36px', height: '36px', borderRadius: '50%',
        background: hov && active ? `rgba(${gc},0.18)` : 'hsl(var(--secondary))',
        border: hov && active ? `1px solid rgba(${gc},0.55)` : '1px solid hsl(var(--border))',
        color: hov && active ? 'hsl(var(--card-foreground))' : 'hsl(var(--muted-foreground))',
        transition: 'all 0.25s ease', textDecoration: 'none', flexShrink: 0,
      }}
    >
      <Github size={15} />
    </a>
  );
};

// ─── Visit button ───────────────────────────────────────────────────────────────
const VisitButton = ({ href, glowColor }: { href: string; glowColor: RGB }) => {
  const [hov, setHov] = useState(false);
  const { r, g, b } = glowColor;
  // Lighten gently on hover
  const lr = Math.min(255, r + 12);
  const lg = Math.min(255, g + 12);
  const lb = Math.min(255, b + 12);
  return (
    <a
      href={href} target="_blank" rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: '6px',
        padding: '8px 18px', borderRadius: '20px',
        background: hov
          ? `linear-gradient(135deg, rgb(${lr},${lg},${lb}), rgb(${Math.min(255, r + 22)},${Math.min(255, g + 22)},${Math.min(255, b + 22)}))`
          : `linear-gradient(135deg, rgb(${r},${g},${b}), rgb(${Math.min(255, r + 15)},${Math.min(255, g + 15)},${Math.min(255, b + 15)}))`,
        color: '#fff', fontSize: '0.76rem', fontWeight: 600,
        textDecoration: 'none', letterSpacing: '0.03em',
        transition: 'all 0.3s ease',
        transform: hov ? 'translateY(-1px)' : 'translateY(0)',
        boxShadow: hov ? `0 4px 12px rgba(${r},${g},${b},0.22)` : `0 2px 6px rgba(${r},${g},${b},0.12)`,
        flexShrink: 0,
      }}
    >
      <ExternalLink size={12} />
      Visit
    </a>
  );
};

// ─── Dot nav ────────────────────────────────────────────────────────────────────
const DotNav = ({
  total, active, glowColor, onSelect,
}: {
  total: number; active: number; glowColor: RGB; onSelect: (i: number) => void;
}) => {
  const gc = rgbStr(glowColor);
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px', alignItems: 'center', justifyContent: 'center', maxWidth: 'min(100%, 280px)' }}>
      {Array.from({ length: total }).map((_, i) => (
        <button
          key={i}
          onClick={() => onSelect(i)}
          aria-label={`Go to project ${i + 1}`}
          style={{
            width: i === active ? '22px' : '6px',
            height: '6px', borderRadius: '3px',
            background: i === active
              ? `rgba(${gc},1)`
              : 'rgba(148,163,184,0.25)',
            border: 'none', cursor: 'pointer', padding: 0,
            transition: 'all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
            boxShadow: i === active ? `0 0 8px rgba(${gc},0.6)` : 'none',
          }}
        />
      ))}
    </div>
  );
};

// ─── Nav arrow button ────────────────────────────────────────────────────────────
const NavBtn = ({ dir, onClick, glowColor }: { dir: 'left' | 'right'; onClick: () => void; glowColor: RGB }) => {
  const [hov, setHov] = useState(false);
  const gc = rgbStr(glowColor);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      aria-label={dir === 'left' ? 'Previous project' : 'Next project'}
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        width: '46px', height: '46px', borderRadius: '50%',
        background: hov ? `rgba(${gc},0.15)` : 'hsl(var(--secondary))',
        border: hov ? `1.5px solid rgba(${gc},0.7)` : '1.5px solid hsl(var(--border))',
        color: hov ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))',
        cursor: 'pointer', transition: 'all 0.3s ease',
        backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)',
        transform: hov ? (dir === 'left' ? 'translateX(-2px)' : 'translateX(2px)') : 'none',
        boxShadow: hov ? `0 0 16px rgba(${gc},0.3)` : 'none',
      }}
    >
      {dir === 'left' ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
    </button>
  );
};

// ─── Main export ───────────────────────────────────────────────────────────────
export default function Projects() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [locked, setLocked] = useState(false);
  const [cardW, setCardW] = useState(360);
  // Dominant color for each project (keyed by image src)
  const colorCache = useRef<Record<string, RGB>>({});
  const [glowColor, setGlowColor] = useState<RGB>({ r: 16, g: 185, b: 129 });
  const [prevGlowColor, setPrevGlowColor] = useState<RGB>({ r: 16, g: 185, b: 129 });

  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ startX: 0, active: false });
  const paused = useRef(false);
  const total = projects.length;

  // Responsive card width
  useEffect(() => {
    const calc = () => {
      const vw = window.innerWidth;
      if (vw < 400) setCardW(Math.min(vw - 32, 230));
      else if (vw < 480) setCardW(Math.min(vw - 40, 260));
      else if (vw < 768) setCardW(320);
      else setCardW(360);
    };
    calc();
    window.addEventListener('resize', calc);
    return () => window.removeEventListener('resize', calc);
  }, []);

  // Preload all colors on mount
  useEffect(() => {
    projects.forEach((p) => {
      const img = p.image;
      if (!img) return;
      if (!colorCache.current[img]) {
        sampleDominantColor(img).then((color) => {
          colorCache.current[img] = color;
          // Update if this is the current active card
          setActiveIndex((cur) => {
            if (projects[cur].image === img) setGlowColor(color);
            return cur;
          });
        });
      }
    });
  }, []);

  // Update glow color whenever active index changes
  useEffect(() => {
    const img = projects[activeIndex].image;
    if (!img) {
      setPrevGlowColor(glowColor);
      setGlowColor(EMERALD_GLOW);
      return;
    }
    if (colorCache.current[img]) {
      setPrevGlowColor(glowColor);
      setGlowColor(colorCache.current[img]);
    } else {
      sampleDominantColor(img).then((color) => {
        colorCache.current[img] = color;
        setPrevGlowColor(glowColor);
        setGlowColor(color);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex]);

  // GSAP Animations
  useEffect(() => {
    const ctx = gsap.context(() => {
      // Heading animation
      if (headingRef.current) {
        gsap.fromTo(
          headingRef.current,
          { opacity: 0, y: 50 },
          {
            opacity: 1,
            y: 0,
            duration: 1,
            ease: 'power4.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 75%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      // Carousel stage animation
      if (stageRef.current) {
        gsap.fromTo(
          stageRef.current,
          { opacity: 0, scale: 0.95 },
          {
            opacity: 1,
            scale: 1,
            duration: 1.2,
            delay: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 70%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }
    });

    return () => ctx.revert();
  }, []);

  const goTo = useCallback(
    (index: number) => {
      if (locked) return;
      setLocked(true);
      setActiveIndex(((index % total) + total) % total);
      setTimeout(() => setLocked(false), 680);
    },
    [locked, total]
  );

  const prev = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);
  const next = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);

  // Keyboard
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [prev, next]);

  // Drag / swipe
  const onPointerDown = (e: React.PointerEvent) => {
    drag.current = { startX: e.clientX, active: true };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (!drag.current.active) return;
    drag.current.active = false;
    const delta = e.clientX - drag.current.startX;
    if (Math.abs(delta) > 45) delta < 0 ? next() : prev();
  };

  const gc = rgbStr(glowColor);
  const pgc = rgbStr(prevGlowColor);

  return (
    <section
      id="projects"
      ref={sectionRef}
      style={{
        padding: '24px 24px 48px',
        background: 'hsl(var(--background))',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* ── Dynamic ambient glow — color-matched to active card ── */}
      <div
        style={{
          position: 'absolute', inset: 0,
          background: `radial-gradient(ellipse 75% 55% at 50% 40%, rgba(${gc},0.06) 0%, transparent 65%)`,
          transition: 'background 1s ease',
          pointerEvents: 'none',
        }}
      />
      {/* Secondary glow ring */}
      <div
        style={{
          position: 'absolute',
          width: '700px', height: '700px', borderRadius: '50%',
          background: `radial-gradient(circle, rgba(${gc},0.035) 0%, transparent 70%)`,
          top: '50%', left: '50%',
          transform: 'translate(-50%,-50%)',
          filter: 'blur(80px)',
          transition: 'background 1s ease',
          pointerEvents: 'none',
        }}
      />
      {/* Fade-out remnant of previous color (layered behind for smooth blend) */}
      <div
        style={{
          position: 'absolute', inset: 0,
          background: `radial-gradient(ellipse 75% 55% at 50% 40%, rgba(${pgc},0.02) 0%, transparent 65%)`,
          pointerEvents: 'none',
        }}
      />

      {/* ── Heading ── */}
      <div
        ref={headingRef}
        style={{
          marginBottom: 'clamp(48px, 8vw, 72px)',
          opacity: 0,
          position: 'relative',
          zIndex: 2,
          maxWidth: '1200px',
          marginLeft: 'auto',
          marginRight: 'auto',
          paddingLeft: '8px',
        }}
      >
        <h2
          className="font-heading"
          style={{
            fontSize: 'clamp(2.2rem, 5vw, 3.5rem)',
            fontWeight: 700,
            letterSpacing: '-0.025em',
            color: 'hsl(var(--foreground))',
            lineHeight: 1.1,
          }}
        >
          Projects
        </h2>
      </div>

      {/* ── 3-D stage ── */}
      <div
        ref={stageRef}
        onMouseEnter={() => { paused.current = true; }}
        onMouseLeave={() => { paused.current = false; }}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        style={{
          position: 'relative',
          opacity: 0,
          zIndex: 1,
          isolation: 'isolate',
          height: 'clamp(380px, 68vw, 530px)',
          perspective: '1100px', perspectiveOrigin: '50% 40%',
          userSelect: 'none', touchAction: 'pan-y', cursor: 'grab',
        }}
      >
        {projects.map((project, i) => {
          let offset = i - activeIndex;
          if (offset > total / 2) offset -= total;
          if (offset < -total / 2) offset += total;
          return (
            <CarouselCard
              key={project.title}
              project={project}
              offset={offset}
              cardW={cardW}
              glowColor={glowColor}
              onClick={() => {
                if (offset !== 0) {
                  goTo(i);
                } else {
                  setSelectedProject(project);
                }
              }}
            />
          );
        })}
      </div>

      {/* ── Navigation row ── */}
      <div
        style={{
          display: 'flex', alignItems: 'center',
          justifyContent: 'center', gap: '20px', marginTop: '32px',
          position: 'relative', zIndex: 2,
        }}
      >
        <NavBtn dir="left" onClick={prev} glowColor={glowColor} />
        <DotNav total={total} active={activeIndex} glowColor={glowColor} onSelect={goTo} />
        <NavBtn dir="right" onClick={next} glowColor={glowColor} />
      </div>

      {/* ── Counter label ── */}
      <div style={{ textAlign: 'center', marginTop: '20px', minHeight: '24px' }}>
        <p
          key={activeIndex}
          style={{
            fontSize: '0.86rem', fontWeight: 500,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            animation: 'fadeUp 0.4s ease forwards',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: '6px 10px',
            margin: 0,
            padding: '0 12px',
          }}
        >
          <span style={{ color: 'hsl(var(--foreground))', transition: 'color 0.8s ease', textShadow: `0 0 12px rgba(${gc}, 0.3)` }}>
            {activeIndex + 1} / {total}
          </span>
          <span style={{ color: 'hsl(var(--muted-foreground))' }}>—</span>
          <span style={{ color: 'hsl(var(--foreground))', textShadow: `0 0 12px rgba(${gc}, 0.3)`, fontWeight: 700 }}>
            {projects[activeIndex].title.split('–')[0].split('—')[0].trim()}
          </span>
        </p>
      </div>

      <p
        style={{
          color: '#4b5563',
          fontSize: '0.82rem', maxWidth: '440px',
          margin: '20px auto 0', lineHeight: 1.65,
          textAlign: 'center',
        }}
      >
        Drag, swipe, or use arrow keys to explore
      </p>

      {/* ── Keyframes ── */}
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes shineSweep {
          0%   { left: -75%; opacity:1; }
          45%  { left: 125%; opacity:1; }
          100% { left: 125%; opacity:0; }
        }
      `}</style>

      {/* Modal Popup Diagnostic Bug Window */}
      <AnimatePresence>
        {selectedProject && (
          <ProjectDetailsModal
            project={selectedProject}
            glowColor={glowColor}
            onClose={() => setSelectedProject(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}

// ─── Architecture Diagram ─────────────────────────────────────────────────────
const ArchDiagram = ({ layers, gc }: { layers: ArchLayer[]; gc: string }) => {
  return (
    <div style={{ padding: '14px 0 4px', display: 'flex', flexDirection: 'column', gap: 0 }}>
      {layers.map((layer, li) => (
        <div key={li} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {/* ── Layer box ── */}
          <div
            style={{
              width: '100%',
              borderRadius: '12px',
              border: `1px solid ${layer.color}44`,
              background: `${layer.color}0d`,
              overflow: 'hidden',
            }}
          >
            {/* Layer header */}
            <div
              style={{
                padding: '8px 14px',
                background: `${layer.color}18`,
                borderBottom: `1px solid ${layer.color}33`,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              {layer.icon && (
                <span style={{ fontSize: '0.9rem', lineHeight: 1 }}>{layer.icon}</span>
              )}
              <span
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  letterSpacing: '0.07em',
                  color: layer.color,
                  textTransform: 'uppercase',
                }}
              >
                {layer.label}
              </span>
            </div>

            {/* Node chips */}
            <div
              style={{
                padding: '10px 12px',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '7px',
              }}
            >
              {layer.nodes.map((node, ni) => (
                <div
                  key={ni}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    padding: '5px 11px',
                    borderRadius: '8px',
                    background: `${layer.color}12`,
                    border: `1px solid ${layer.color}2e`,
                    gap: '2px',
                    transition: 'all 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    const el = e.currentTarget as HTMLDivElement;
                    el.style.background = `${layer.color}22`;
                    el.style.border = `1px solid ${layer.color}66`;
                    el.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={(e) => {
                    const el = e.currentTarget as HTMLDivElement;
                    el.style.background = `${layer.color}12`;
                    el.style.border = `1px solid ${layer.color}2e`;
                    el.style.transform = 'translateY(0)';
                  }}
                >
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      color: 'hsl(var(--foreground)/0.9)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {node.name}
                  </span>
                  {node.sub && (
                    <span
                      style={{
                        fontSize: '0.64rem',
                        color: layer.color,
                        opacity: 0.8,
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {node.sub}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* ── Connector arrow between layers ── */}
          {li < layers.length - 1 && (() => {
            const nextColor = layers[li + 1].color;
            const isDashed = layer.connector === 'dashed';
            return (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 0,
                  margin: '0',
                }}
              >
                {/* vertical line */}
                <div
                  style={{
                    width: '2px',
                    height: '18px',
                    background: isDashed
                      ? `repeating-linear-gradient(to bottom, ${layer.color} 0px, ${layer.color} 4px, transparent 4px, transparent 8px)`
                      : `linear-gradient(to bottom, ${layer.color}, ${nextColor})`,
                  }}
                />
                {/* arrowhead */}
                <div
                  style={{
                    width: 0,
                    height: 0,
                    borderLeft: '5px solid transparent',
                    borderRight: '5px solid transparent',
                    borderTop: `6px solid ${nextColor}`,
                  }}
                />
                {isDashed && (
                  <span
                    style={{
                      fontSize: '0.6rem',
                      fontFamily: "'JetBrains Mono', monospace",
                      color: '#64748b',
                      letterSpacing: '0.05em',
                      marginTop: '2px',
                    }}
                  >
                    api mode
                  </span>
                )}
              </div>
            );
          })()}
        </div>
      ))}

      {/* Legend — only show when there's a dashed connector */}
      {layers.some(l => l.connector === 'dashed') && (
        <div
          style={{
            marginTop: '14px',
            paddingTop: '10px',
            borderTop: '1px solid rgba(255,255,255,0.06)',
            display: 'flex',
            gap: '16px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ width: '18px', height: '2px', background: `rgb(${gc})` }} />
            <span style={{ fontSize: '0.64rem', color: '#64748b', fontFamily: "'JetBrains Mono', monospace" }}>always active</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div
              style={{
                width: '18px',
                height: '2px',
                background: 'repeating-linear-gradient(to right, #64748b 0px, #64748b 4px, transparent 4px, transparent 8px)',
              }}
            />
            <span style={{ fontSize: '0.64rem', color: '#64748b', fontFamily: "'JetBrains Mono', monospace" }}>api mode only</span>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── Accordion Item ────────────────────────────────────────────────────────────
const AccordionItem = ({
  icon: Icon,
  number,
  title,
  content,
  graph,
  isOpen,
  onToggle,
  gc,
  index,
}: {
  icon: React.ElementType;
  number: number;
  title: string;
  content: string;
  graph?: ArchLayer[];
  isOpen: boolean;
  onToggle: () => void;
  gc: string;
  index: number;
}) => {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 + index * 0.08, duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] }}
      style={{
        borderRadius: '10px',
        border: isOpen
          ? `1px solid rgba(${gc}, 0.25)`
          : '1px solid rgba(255,255,255,0.05)',
        background: isOpen
          ? `rgba(${gc}, 0.03)`
          : 'rgba(255,255,255,0.015)',
        overflow: 'hidden',
        transition: 'border-color 0.4s ease, background 0.4s ease',
      }}
    >
      <button
        onClick={onToggle}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '14px 16px',
          border: 'none',
          background: hovered ? 'rgba(255,255,255,0.02)' : 'transparent',
          cursor: 'pointer',
          transition: 'background 0.25s ease',
        }}
      >
        <div
          style={{
            width: '28px',
            height: '28px',
            borderRadius: '7px',
            background: isOpen ? `rgba(${gc}, 0.15)` : 'rgba(255,255,255,0.04)',
            border: isOpen ? `1px solid rgba(${gc}, 0.3)` : '1px solid rgba(255,255,255,0.06)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.3s ease',
            flexShrink: 0,
          }}
        >
          <Icon size={13} style={{ color: isOpen ? `rgb(${gc})` : '#64748b', transition: 'color 0.3s ease' }} />
        </div>
        <span
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: '0.8rem',
            fontWeight: 600,
            color: isOpen ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))',
            letterSpacing: '0.04em',
            flex: 1,
            textAlign: 'left',
            transition: 'color 0.3s ease',
          }}
        >
          {number}. {title}
        </span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
        >
          <ChevronDown size={15} style={{ color: isOpen ? `rgb(${gc})` : '#475569' }} />
        </motion.div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
            style={{ overflow: 'hidden' }}
          >
            <div
              style={{
                padding: '0 16px 16px 16px',
                borderTop: '1px solid rgba(255,255,255,0.04)',
              }}
            >
              {graph ? (
                <ArchDiagram layers={graph} gc={gc} />
              ) : (
                <p
                  style={{
                    fontSize: '0.88rem',
                    color: content.startsWith('[DETAILS_PENDING]') ? 'hsl(var(--muted-foreground))' : 'hsl(var(--foreground)/0.75)',
                    lineHeight: 1.78,
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                    marginTop: '12px',
                    letterSpacing: '0.005em',
                    fontStyle: content.startsWith('[DETAILS_PENDING]') ? 'italic' : 'normal',
                  }}
                >
                  {content}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// ─── ProjectDetailsModal Component ──────────────────────────────────────────────
const ProjectDetailsModal = ({
  project,
  glowColor,
  onClose,
}: {
  project: Project;
  glowColor: RGB;
  onClose: () => void;
}) => {
  const gc = rgbStr(glowColor);
  const [openAccordion, setOpenAccordion] = useState<number>(0); // First section open by default
  const [imgError, setImgError] = useState(false);
  const outerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const hasImage = Boolean(project.image) && !imgError;

  // Find project details
  const detailsKey = Object.keys(projectDetails).find(key =>
    key.toLowerCase().replace(/[^a-z0-9]/g, '') === project.title.toLowerCase().replace(/[^a-z0-9]/g, '')
  );
  const details = detailsKey ? projectDetails[detailsKey] : null;

  // Escape key + body scroll lock + wheel-event guard
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    // Lock body scroll
    document.body.style.overflow = 'hidden';

    // Prevent wheel / touch events on the backdrop from scrolling the page
    const outer = outerRef.current;
    const preventScroll = (e: WheelEvent | TouchEvent) => {
      const scroll = scrollRef.current;
      if (!scroll) { e.preventDefault(); return; }
      // If the event originates inside the scrollable modal content, let it through
      if (scroll.contains(e.target as Node)) return;
      e.preventDefault();
    };
    outer?.addEventListener('wheel', preventScroll, { passive: false });
    outer?.addEventListener('touchmove', preventScroll, { passive: false });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      outer?.removeEventListener('wheel', preventScroll);
      outer?.removeEventListener('touchmove', preventScroll);
      // Restore body scroll
      document.body.style.overflow = '';
    };
  }, [onClose]);

  // Accordion data
  const accordionSections: {
    icon: React.ElementType;
    title: string;
    content: string;
    graph?: ArchLayer[];
  }[] = [
    {
      icon: Zap,
      title: 'TECHNICAL CHALLENGES & SOLUTIONS',
      content: details?.challenges || '[DETAILS_PENDING] This section will cover core architectural hurdles, scale limitations, and performance optimization profiles.',
    },
    {
      icon: Layers,
      title: 'CORE ARCHITECTURE',
      content: details?.architecture || '[DETAILS_PENDING] Microservices schema orchestration details, client-server handshake protocols, and database schema mappings.',
      graph: details?.architectureGraph,
    },
    {
      icon: Rocket,
      title: 'FUTURE MILESTONES',
      content: details?.milestones || '[DETAILS_PENDING] Automated CI/CD integration, custom analytics pipelines, and dynamic caching policies.',
    },
  ];

  // Stagger animation variants
  const containerVariants = {
    hidden: {},
    visible: {
      transition: { staggerChildren: 0.04, delayChildren: 0.25 },
    },
  };

  const pillVariants = {
    hidden: { opacity: 0, scale: 0.5, y: 8 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { type: 'spring', stiffness: 400, damping: 20 },
    },
  };

  return (
    <div
      ref={outerRef}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35 }}
        onClick={onClose}
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(3, 3, 10, 0.88)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
        }}
      />

      {/* Modal Window */}
      <motion.div
        initial={{ opacity: 0, scale: 0.93, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.93, y: 20 }}
        transition={{ type: 'spring', damping: 28, stiffness: 220 }}
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '820px',
          maxHeight: '88vh',
          background: 'hsl(var(--card))',
          borderRadius: '20px',
          border: `1px solid rgba(${gc}, 0.25)`,
          boxShadow: `
            0 0 0 1px rgba(${gc}, 0.05),
            0 0 60px rgba(${gc}, 0.12),
            0 30px 80px -10px rgba(0,0,0,0.8)
          `,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 1001,
        }}
      >
        {/* ── Terminal Title Bar ── */}
        <div
          style={{
            height: '44px',
            background: 'hsl(var(--background))',
            padding: '0 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid hsl(var(--border))',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', gap: '7px', alignItems: 'center' }}>
            <span
              style={{
                width: '11px', height: '11px', borderRadius: '50%',
                background: '#ef4444', display: 'inline-block',
                cursor: 'pointer',
              }}
              onClick={onClose}
            />
            <span style={{ width: '11px', height: '11px', borderRadius: '50%', background: '#fbbf24', display: 'inline-block' }} />
            <span style={{ width: '11px', height: '11px', borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} />
          </div>

          <div
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '0.7rem',
              color: 'hsl(var(--muted-foreground))',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              display: 'flex',
              alignItems: 'center',
              gap: '7px',
            }}
          >
            {/* <Bug size={11} style={{ color: `rgb(${gc})`, opacity: 0.85 }} /> */}
            <span>{project.title.split(' ')[0].replace(/[^A-Za-z0-9]/g, '')}.txt</span>
          </div>

          <button
            onClick={onClose}
            aria-label="Close modal"
            style={{
              background: 'none', border: 'none', color: '#475569',
              cursor: 'pointer', padding: '4px', borderRadius: '4px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#ef4444';
              e.currentTarget.style.background = 'rgba(239, 68, 68, 0.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = '#475569';
              e.currentTarget.style.background = 'none';
            }}
          >
            <X size={15} />
          </button>
        </div>

        {/* ── Scrollable Content ── */}
        <div
          ref={scrollRef}
          className="project-modal-scroll"
          style={{
            overflowY: 'auto',
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            overscrollBehavior: 'contain',
          }}
        >
          {/* ── Cinematic Hero Banner ── */}
          <div
            style={{
              position: 'relative',
              overflow: 'hidden',
              flexShrink: 0,
            }}
          >
            {/* Image with Ken Burns */}
            <div
              style={{
                aspectRatio: '16 / 7',
                overflow: 'hidden',
                position: 'relative',
                background: (project as any).imageBg ?? '#0b0f1a',
              }}
              className="modal-hero-aspect"
            >
              {hasImage ? (
                <img
                  src={project.image}
                  alt={project.title}
                  onError={() => setImgError(true)}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: (project as any).imageFit ?? 'contain',
                    objectPosition: 'center',
                    display: 'block',
                    animation: 'kenBurns 20s ease-in-out infinite alternate',
                  }}
                />
              ) : (
                <ProjectFallbackCover project={project} modal />
              )}
              {/* Scanline overlay (subtler) */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(rgba(18,16,16,0) 50%, rgba(0,0,0,0.12) 50%)',
                  backgroundSize: '100% 3px',
                  pointerEvents: 'none',
                  opacity: 0.5,
                }}
              />
              {/* Color-tinted vignette */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: `radial-gradient(ellipse at bottom center, rgba(${gc}, 0.08) 0%, transparent 65%)`,
                  pointerEvents: 'none',
                }}
              />
            </div>

            {/* LIVE badge */}
            {project.liveDemo && (
              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4, duration: 0.4 }}
                style={{
                  position: 'absolute',
                  top: '14px',
                  right: '14px',
                  fontSize: '0.65rem',
                  fontFamily: "'JetBrains Mono', monospace",
                  color: '#22c55e',
                  background: 'rgba(0,0,0,0.65)',
                  backdropFilter: 'blur(8px)',
                  padding: '4px 10px',
                  border: '1px solid rgba(34, 197, 94, 0.35)',
                  borderRadius: '4px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
              >
                <span
                  style={{
                    width: '5px',
                    height: '5px',
                    borderRadius: '50%',
                    background: '#22c55e',
                    display: 'inline-block',
                    animation: 'terminalBlink 2s ease-in-out infinite',
                  }}
                />
                LIVE
              </motion.div>
            )}

            {/* Featured badge */}
            {(project as any).featured && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.45, duration: 0.4 }}
                style={{
                  position: 'absolute',
                  top: '14px',
                  left: '14px',
                  fontSize: '0.65rem',
                  fontFamily: "'JetBrains Mono', monospace",
                  color: `rgb(${gc})`,
                  background: 'rgba(0,0,0,0.65)',
                  backdropFilter: 'blur(8px)',
                  padding: '4px 10px',
                  border: `1px solid rgba(${gc}, 0.35)`,
                  borderRadius: '4px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  fontWeight: 600,
                }}
              >
                ✦ FEATURED
              </motion.div>
            )}
          </div>

          {/* ── Content Body ── */}
          <div className="modal-content-body" style={{ padding: 'clamp(16px, 4vw, 32px) clamp(16px, 4vw, 32px) 0', display: 'flex', flexDirection: 'column', gap: '20px' }}>

            {/* ── Title & Subtitle ── */}
            <div>
              <motion.h2
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
                style={{
                  fontSize: 'clamp(1.4rem, 3.5vw, 1.9rem)',
                  fontWeight: 700,
                  color: 'hsl(var(--foreground))',
                  lineHeight: 1.2,
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  letterSpacing: '-0.02em',
                  marginBottom: '8px',
                }}
              >
                {project.title}
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.28, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
                style={{
                  fontSize: '0.92rem',
                  color: 'hsl(var(--muted-foreground))',
                  fontWeight: 400,
                  lineHeight: 1.6,
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  letterSpacing: '0.005em',
                }}
              >
                {project.shortDescription}
              </motion.p>
            </div>

            {/* ── Tags ── */}
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              style={{ display: 'flex', flexWrap: 'wrap', gap: '7px' }}
            >
              {project.tags.map((tag) => (
                <TagPill key={tag} tag={tag} gc={gc} variants={pillVariants} />
              ))}
            </motion.div>

            {/* ── System Overview ── */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.38, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              <div
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: '0.75rem',
                  color: `rgb(${gc})`,
                  marginBottom: '14px',
                  letterSpacing: '0.08em',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <span style={{ width: '20px', height: '2px', background: `rgba(${gc}, 0.6)`, display: 'inline-block', borderRadius: '1px' }} />
                // SYSTEM_OVERVIEW
                <span style={{ flex: 1, height: '1px', background: 'hsl(var(--border))', display: 'inline-block' }} />
              </div>

              <div style={{ borderLeft: `2px solid rgba(${gc}, 0.3)`, paddingLeft: '18px' }}>
                {details ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {details.paragraphs.map((para, idx) => (
                      <motion.p
                        key={idx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.42 + idx * 0.06, duration: 0.45 }}
                        style={{
                          fontSize: '0.9rem',
                          color: 'hsl(var(--foreground)/0.72)',
                          lineHeight: 1.82,
                          fontFamily: "'Plus Jakarta Sans', sans-serif",
                          letterSpacing: '0.008em',
                          ...(idx === 0 ? { color: 'hsl(var(--foreground)/0.82)', fontWeight: 400 } : {}),
                        }}
                      >
                        {para}
                      </motion.p>
                    ))}
                  </div>
                ) : (
                  <p
                    style={{
                      fontSize: '0.9rem',
                      color: 'hsl(var(--foreground)/0.72)',
                      lineHeight: 1.82,
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                      letterSpacing: '0.008em',
                    }}
                  >
                    {project.description}
                  </p>
                )}
              </div>
            </motion.div>

            {/* ── Detailed Report — Accordion (only for projects with full details) ── */}
            {details && (details.challenges || details.architecture || details.architectureGraph || details.milestones) && (
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.48, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
              >
                <div
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: '0.75rem',
                    color: `rgb(${gc})`,
                    marginBottom: '14px',
                    letterSpacing: '0.08em',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <Terminal size={12} style={{ color: `rgb(${gc})`, opacity: 0.85 }} />
                  <span>// DETAILED_REPORT</span>
                  <span style={{ flex: 1, height: '1px', background: 'hsl(var(--border))', display: 'inline-block' }} />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {accordionSections.map((section, idx) => (
                    <AccordionItem
                      key={idx}
                      icon={section.icon}
                      number={idx + 1}
                      title={section.title}
                      content={section.content}
                      graph={section.graph}
                      isOpen={openAccordion === idx}
                      onToggle={() => setOpenAccordion(openAccordion === idx ? -1 : idx)}
                      gc={gc}
                      index={idx}
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* ── Sticky Action Bar ── */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.45 }}
            className="modal-action-bar"
            style={{
              position: 'sticky',
              bottom: 0,
              padding: 'clamp(12px, 3vw, 18px) clamp(16px, 4vw, 32px)',
              marginTop: '24px',
              background: 'hsl(var(--card)/0.92)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              borderTop: '1px solid hsl(var(--border))',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '10px',
              alignItems: 'center',
              flexShrink: 0,
            }}
          >
            <ActionButton
              href={project.github}
              icon={Github}
              label="Source Code"
              variant="outline"
              gc={gc}
              glowColor={glowColor}
              isNetScope={project.title.includes('NetScope')}
            />
            {project.liveDemo && (
              <ActionButton
                href={project.liveDemo}
                icon={ExternalLink}
                label="Live"
                variant="filled"
                gc={gc}
                glowColor={glowColor}
                isNetScope={project.title.includes('NetScope')}
              />
            )}
          </motion.div>
        </div>
      </motion.div>

      {/* Responsive CSS */}
      <style>{`
        @media (max-width: 600px) {
          .modal-hero-aspect {
            aspect-ratio: 16 / 9 !important;
          }
          .modal-action-bar a {
            flex: 1;
            justify-content: center;
          }
        }
        @media (max-width: 400px) {
          .modal-hero-aspect {
            aspect-ratio: 4 / 3 !important;
          }
        }
      `}</style>
    </div>
  );
};

// ─── TagPill ────────────────────────────────────────────────────────────────────
const TagPill = ({
  tag,
  gc,
  variants,
}: {
  tag: string;
  gc: string;
  variants: any;
}) => {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.span
      variants={variants}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '5px 13px',
        borderRadius: '16px',
        background: hovered ? `rgba(${gc}, 0.14)` : `rgba(${gc}, 0.06)`,
        border: hovered ? `1px solid rgba(${gc}, 0.35)` : `1px solid rgba(${gc}, 0.12)`,
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        color: hovered ? 'hsl(var(--foreground))' : 'hsl(var(--foreground)/0.65)',
        fontSize: '0.72rem',
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        fontWeight: 500,
        letterSpacing: '0.02em',
        cursor: 'default',
        transition: 'all 0.25s ease',
        transform: hovered ? 'translateY(-1px)' : 'translateY(0)',
        boxShadow: hovered ? `0 4px 14px rgba(${gc}, 0.12)` : 'none',
      }}
    >
      <span
        style={{
          width: '4px',
          height: '4px',
          borderRadius: '50%',
          background: hovered ? `rgb(${gc})` : `rgba(${gc}, 0.6)`,
          transition: 'background 0.25s ease',
          flexShrink: 0,
        }}
      />
      {tag}
    </motion.span>
  );
};

// ─── ActionButton ───────────────────────────────────────────────────────────────
const ActionButton = ({
  href,
  icon: Icon,
  label,
  variant,
  gc,
  glowColor,
  isNetScope,
}: {
  href: string;
  icon: React.ElementType;
  label: string;
  variant: 'outline' | 'filled';
  gc: string;
  glowColor: RGB;
  isNetScope?: boolean;
}) => {
  const [hovered, setHovered] = useState(false);
  const { r, g, b } = glowColor;

  const isFilled = variant === 'filled';

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '10px 22px',
        borderRadius: '28px',
        background: isFilled
          ? isNetScope
            ? hovered ? 'hsl(230.32deg 31.63% 45%)' : 'hsl(230.32deg 31.63% 38.43%)'
            : hovered
              ? `linear-gradient(135deg, rgb(${Math.min(255, r + 12)},${Math.min(255, g + 12)},${Math.min(255, b + 12)}), rgb(${Math.min(255, r + 22)},${Math.min(255, g + 22)},${Math.min(255, b + 22)}))`
              : `linear-gradient(135deg, rgb(${r},${g},${b}), rgb(${Math.min(255, r + 15)},${Math.min(255, g + 15)},${Math.min(255, b + 15)}))`
          : hovered
            ? 'rgba(255,255,255,0.08)'
            : 'rgba(255,255,255,0.03)',
        border: isFilled
          ? 'none'
          : hovered
            ? `1px solid rgba(${gc}, 0.4)`
            : '1px solid rgba(255,255,255,0.1)',
        color: isFilled ? '#ffffff' : hovered ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))',
        fontSize: '0.82rem',
        fontWeight: 600,
        textDecoration: 'none',
        letterSpacing: '0.025em',
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        transition: 'all 0.3s ease',
        transform: hovered ? 'translateY(-1px)' : 'translateY(0)',
        boxShadow: isFilled
          ? isNetScope
            ? hovered ? '0 4px 12px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.2)'
            : hovered
              ? `0 5px 14px rgba(${gc}, 0.22)`
              : `0 2px 8px rgba(${gc}, 0.12)`
          : hovered
            ? `0 4px 12px rgba(${gc}, 0.08)`
            : 'none',
        flexShrink: 0,
      }}
    >
      <Icon size={14} />
      {label}
    </a>
  );
};

