import { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { AnimatePresence, motion } from 'framer-motion';
import Hero from './components/Hero';
import Navbar from './components/Navbar';

// Lazy-load the initial paint
const About = lazy(() => import('./components/About'));
const Projects = lazy(() => import('./components/Projects'));
const Skills = lazy(() => import('./components/Skills'));
const Certifications = lazy(() => import('./components/Certifications'));
const Contact = lazy(() => import('./components/Contact'));

function MainPage() {
  const [scrolled, setScrolled] = useState(false);
  const ticking = useRef(false);

  useEffect(() => {
    const handleScroll = () => {
      if (ticking.current) return;
      ticking.current = true;
      requestAnimationFrame(() => {
        setScrolled(window.scrollY > 50);
        ticking.current = false;
      });
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-emerald-500/20">
      <Navbar scrolled={scrolled} />
      <Hero />
      <Suspense fallback={null}>
        <About />
        <Projects />
        <Skills />
        <Certifications />
        <Contact />
      </Suspense>
      <Analytics />
    </div>
  );
}

function App() {
  const [loading, setLoading] = useState(true);

  // Always enforce dark mode
  useEffect(() => {
    window.document.documentElement.classList.add('dark');
    localStorage.setItem('theme', 'dark');
  }, []);

  // Page loader — reduced to 1.5s to match animation
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      {/* Loader overlay — rendered on top of content, not blocking it */}
      <AnimatePresence mode="wait">
        {loading && (
          <motion.div
            key="loader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, y: -30, filter: "blur(12px)" }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 bg-background flex flex-col items-center justify-center z-[9999]"
          >
            <div className="relative flex flex-col items-center">
              {/* Geometric mark */}
              <motion.div
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="mb-8 relative"
              >
                <div className="w-14 h-14 border-2 border-emerald-500/60 rounded-lg relative flex items-center justify-center">
                  <motion.div
                    className="absolute inset-0 border-2 border-emerald-400/40 rounded-lg"
                    animate={{ rotate: 90 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  />
                  <span className="font-heading font-bold text-lg tracking-tight text-emerald-400">
                    KS
                  </span>
                </div>
              </motion.div>

              {/* Progress Line */}
              <div className="w-40 h-[2px] bg-secondary overflow-hidden rounded-full relative">
                <motion.div
                  className="absolute left-0 top-0 bottom-0 bg-emerald-500"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 1.3, ease: "circInOut" }}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main content renders immediately — loader is just an overlay */}
      <MainPage />
    </>
  );
}

export default App;
