import { Home, User, Zap, FolderOpen, Award, Mail, Menu, X } from 'lucide-react';
import { useState, useEffect, useRef, useCallback } from 'react';
import { navItems } from '../data';
import type { LucideIcon } from 'lucide-react';

interface NavbarProps {
  scrolled: boolean;
}

const sectionIcons: Record<string, LucideIcon> = {
  hero: Home,
  about: User,
  skills: Zap,
  projects: FolderOpen,
  certifications: Award,
  contact: Mail,
};

// Dock magnification constants
const BASE_SIZE = 48;
const MAX_SIZE = 80;
const INFLUENCE_RADIUS = 150;

interface DockItem {
  id: string;
  label: string;
  icon: LucideIcon;
}

export default function Navbar({ scrolled }: NavbarProps) {
  const [activeSection, setActiveSection] = useState('hero');
  const [mouseX, setMouseX] = useState<number | null>(null);
  const [tooltip, setTooltip] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileVisible, setMobileVisible] = useState(false);
  const dockRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const dockItems: DockItem[] = [
    ...navItems.map(item => ({
      id: item.id,
      label: item.label,
      icon: sectionIcons[item.id],
    })),
  ];

  // Track active section via IntersectionObserver.
  // Sections are lazy-loaded, so we use a MutationObserver to attach
  // the IntersectionObserver as each section appears in the DOM.
  useEffect(() => {
    const sectionIds = new Set(navItems.map(n => n.id));
    const observed = new Set<Element>();

    const intersectionObserver = new IntersectionObserver(
      entries => {
        // Find the topmost entry that is intersecting
        let topEntry: IntersectionObserverEntry | null = null;
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            if (
              !topEntry ||
              entry.boundingClientRect.top < topEntry.boundingClientRect.top
            ) {
              topEntry = entry;
            }
          }
        });
        if (topEntry) {
          setActiveSection((topEntry as IntersectionObserverEntry).target.id);
        }
      },
      { rootMargin: '0px 0px -60% 0px', threshold: 0 }
    );

    // Observe a section element if we haven't already
    const tryObserve = (el: Element) => {
      if (el.id && sectionIds.has(el.id) && !observed.has(el)) {
        observed.add(el);
        intersectionObserver.observe(el);
      }
    };

    // Observe any sections already in the DOM
    sectionIds.forEach(id => {
      const el = document.getElementById(id);
      if (el) tryObserve(el);
    });

    // Watch for lazy-loaded sections appearing later
    const mutationObserver = new MutationObserver(mutations => {
      for (const mutation of mutations) {
        mutation.addedNodes.forEach(node => {
          if (node instanceof HTMLElement) {
            tryObserve(node);
            // Also check children (the section might be nested inside)
            node.querySelectorAll<HTMLElement>('[id]').forEach(tryObserve);
          }
        });
      }
    });
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      intersectionObserver.disconnect();
      mutationObserver.disconnect();
    };
  }, []);

  // Mobile menu animation
  useEffect(() => {
    if (mobileMenuOpen) {
      setMobileVisible(true);
    } else {
      const t = setTimeout(() => setMobileVisible(false), 300);
      return () => clearTimeout(t);
    }
  }, [mobileMenuOpen]);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setMobileMenuOpen(false);
  };

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    setMouseX(e.clientX);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setMouseX(null);
    setTooltip(null);
  }, []);

  // Quadratic magnification falloff based on cursor distance
  const getItemSize = (index: number): number => {
    if (mouseX === null) return BASE_SIZE;
    const btn = itemRefs.current[index];
    if (!btn) return BASE_SIZE;
    const rect = btn.getBoundingClientRect();
    const itemCenterX = rect.left + rect.width / 2;
    const dist = Math.abs(mouseX - itemCenterX);
    if (dist > INFLUENCE_RADIUS) return BASE_SIZE;
    const t = 1 - dist / INFLUENCE_RADIUS;
    return BASE_SIZE + (MAX_SIZE - BASE_SIZE) * (t * t);
  };

  return (
    <>
      {/* ── DESKTOP TOP RIGHT — plain text links (pre-scroll) ── */}
      <div
        className="hidden md:flex fixed top-8 right-8 z-50 items-center gap-8"
        style={{
          transition: 'opacity 0.5s ease, transform 0.5s ease',
          opacity: scrolled ? 0 : 1,
          transform: scrolled ? 'translateY(-20px)' : 'translateY(0)',
          pointerEvents: scrolled ? 'none' : 'auto',
        }}
      >
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => scrollToSection(item.id)}
            className={`text-sm tracking-wide font-medium transition-colors
              ${activeSection === item.id
                ? 'text-emerald-400'
                : 'text-foreground/60 hover:text-foreground'}`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* ── DESKTOP DOCK (bottom-center, post-scroll) ── */}
      <div
        ref={dockRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="hidden md:flex fixed bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-2xl"
        style={{
          overflow: 'visible',
          background: 'rgba(15, 15, 18, 0.75)',
          backdropFilter: 'blur(20px) saturate(1.4)',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 8px 40px rgba(0,0,0,0.5), 0 0 0 0.5px rgba(255,255,255,0.06)',
          transition:
            'opacity 0.5s cubic-bezier(0.175,0.885,0.32,2.2), transform 0.5s cubic-bezier(0.175,0.885,0.32,2.2)',
          opacity: scrolled ? 1 : 0,
          transform: scrolled
            ? 'translateX(-50%) translateY(0)'
            : 'translateX(-50%) translateY(20px)',
          pointerEvents: scrolled ? 'auto' : 'none',
        }}
      >
        {/* Dock content — fixed height pill, icons anchor to bottom and grow upward */}
        <div
          className="relative z-30 flex items-end gap-2 px-5"
          style={{
            height: BASE_SIZE + 24, // fixed: padding-top 12 + icon BASE_SIZE + padding-bottom 12
            paddingBottom: 12,
            overflow: 'visible',
          }}
        >
          {dockItems.map((item, i) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            const size = getItemSize(i);

            return (
              <div
                key={item.id}
                className="relative flex flex-col items-center justify-end"
                style={{
                  width: BASE_SIZE,
                  height: BASE_SIZE,
                  overflow: 'visible',
                  flexShrink: 0,
                }}
              >
                {/* Tooltip */}
                {tooltip === item.id && (
                  <div
                    className={`absolute left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-lg
                      border text-xs font-medium whitespace-nowrap shadow-xl backdrop-blur-sm
                      pointer-events-none animate-in fade-in slide-in-from-bottom-1 duration-150
                      bg-zinc-900/90 border-white/10 text-foreground`}
                    style={{
                      bottom: `calc(${getItemSize(i)}px + 2px)`,
                      zIndex: 50,
                    }}
                  >
                    <span className="relative z-10">{item.label}</span>
                  </div>
                )}

                <button
                  ref={el => { itemRefs.current[i] = el; }}
                  onClick={() => scrollToSection(item.id)}
                  onMouseEnter={() => setTooltip(item.id)}
                  onMouseLeave={() => setTooltip(null)}
                  aria-label={item.label}
                  style={{
                    width: size,
                    height: size,
                    // Grow upward from the bottom — key macOS dock behaviour
                    position: 'absolute',
                    bottom: 0,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    transition:
                      'width 0.15s cubic-bezier(0.34,1.56,0.64,1), height 0.15s cubic-bezier(0.34,1.56,0.64,1)',
                  }}
                  className={`flex items-center justify-center rounded-xl
                    group overflow-visible
                    ${isActive ? '' : 'transition-[width,height] duration-200'}`}
                >
                  <Icon
                    className={`shrink-0 relative z-30 transition-colors duration-200
                      ${isActive
                        ? 'text-emerald-400 drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]'
                        : 'text-zinc-400 group-hover:text-white'}`}
                    style={{ width: size * 0.44, height: size * 0.44 }}
                  />

                  {/* Active glow dot */}
                  {isActive && (
                    <span
                      className="absolute -bottom-2 left-1/2 -translate-x-1/2 z-30
                        w-1 h-1 rounded-full bg-emerald-400
                        shadow-[0_0_6px_rgba(16,185,129,0.8)]"
                    />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── MOBILE: glass top bar ── */}
      <nav
        className={`md:hidden fixed top-0 left-0 right-0 z-50 transition-all duration-300
          ${scrolled ? 'border-b border-border/40' : 'border-transparent'}`}
        style={{
          background: scrolled ? 'rgba(12,12,15,0.8)' : 'transparent',
          backdropFilter: scrolled ? 'blur(16px) saturate(1.3)' : 'none',
        }}
      >
        <div className="flex items-center justify-end px-4 h-14">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-muted-foreground hover:text-foreground
                hover:bg-white/[0.06] transition-colors"
            >
              <div className="relative w-5 h-5">
                <Menu
                  size={20}
                  className={`absolute inset-0 transition-all duration-200
                    ${mobileMenuOpen ? 'opacity-0 rotate-90' : 'opacity-100 rotate-0'}`}
                />
                <X
                  size={20}
                  className={`absolute inset-0 transition-all duration-200
                    ${mobileMenuOpen ? 'opacity-100 rotate-0' : 'opacity-0 -rotate-90'}`}
                />
              </div>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile dropdown */}
      {mobileVisible && (
        <div
          className={`md:hidden fixed top-14 left-0 right-0 z-40 mx-3 mt-1 rounded-2xl
            overflow-hidden transition-all duration-300 origin-top
            ${mobileMenuOpen ? 'opacity-100 scale-y-100' : 'opacity-0 scale-y-95'}`}
          style={{
            background: 'rgba(12,12,15,0.88)',
            backdropFilter: 'blur(20px) saturate(1.3)',
            border: '1px solid rgba(255,255,255,0.06)',
            boxShadow: '0 8px 40px rgba(0,0,0,0.5)',
          }}
        >
          <div className="relative z-20 px-3 py-3 space-y-0.5">
            {navItems.map(item => {
              const isActive = activeSection === item.id;
              const Icon = sectionIcons[item.id];
              return (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium
                    transition-all duration-200 flex items-center gap-3
                    ${isActive
                      ? 'bg-emerald-500/8 text-white border border-emerald-500/15'
                      : 'text-muted-foreground hover:text-foreground hover:bg-white/[0.04]'}`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0
                      ${isActive
                        ? 'bg-emerald-400'
                        : 'bg-transparent'}`}
                  />
                  {Icon && (
                    <Icon
                      size={15}
                      className={
                        isActive
                          ? 'text-emerald-400'
                          : 'text-muted-foreground'
                      }
                    />
                  )}
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}