import { useRef, useEffect, useState } from 'react';
import { gsap } from 'gsap';
import { Button } from '@/components/ui/button';
import { Download, FolderOpen } from 'lucide-react';
import { personalInfo, socialLinks } from '../data';
import SmokeBackground from './SmokeBackground';

export default function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLSpanElement>(null);
  const descriptionRef = useRef<HTMLParagraphElement>(null);
  const buttonsRef = useRef<HTMLDivElement>(null);
  const socialsRef = useRef<HTMLDivElement>(null);

  const [displayedTitle, setDisplayedTitle] = useState('');

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Initial setup - hide elements
      gsap.set([titleRef.current, subtitleRef.current, descriptionRef.current, buttonsRef.current, socialsRef.current], {
        opacity: 0,
        y: 60,
      });
      gsap.set(profileRef.current, { opacity: 0, scale: 0.85, y: 30 });

      // Master timeline for hero entrance
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

      tl.to(profileRef.current, {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 1,
        ease: 'power3.out',
      })
        .to(titleRef.current, {
          opacity: 1,
          y: 0,
          duration: 0.9,
        }, '-=0.6')
        .to(subtitleRef.current, {
          opacity: 1,
          y: 0,
          duration: 0.8,
        }, '-=0.6')
        .to(descriptionRef.current, {
          opacity: 1,
          y: 0,
          duration: 0.8,
        }, '-=0.4')
        .to(buttonsRef.current, {
          opacity: 1,
          y: 0,
          duration: 0.8,
        }, '-=0.3')
        .to(socialsRef.current, {
          opacity: 1,
          y: 0,
          duration: 0.6,
        }, '-=0.2');

    }, containerRef);

    return () => ctx.revert();
  }, []);

  // Typewriter effect
  useEffect(() => {
    const title = personalInfo.title;
    let currentIndex = 0;

    const startDelay = setTimeout(() => {
      const typingInterval = setInterval(() => {
        if (currentIndex <= title.length) {
          setDisplayedTitle(title.slice(0, currentIndex));
          currentIndex++;
        } else {
          clearInterval(typingInterval);
        }
      }, 80);

      return () => clearInterval(typingInterval);
    }, 1500);

    return () => {
      clearTimeout(startDelay);
    };
  }, []);

  return (
    <section
      id="hero"
      ref={containerRef}
      className="lg:min-h-[100dvh] flex items-center px-6 sm:px-10 lg:px-16 pt-24 pb-20 lg:pt-20 lg:pb-12 relative overflow-hidden bg-background"
    >
      <style>{`@keyframes heroCursorBlink { 0%,100%{opacity:1} 50%{opacity:0} }`}</style>
      <div className="absolute inset-0 pointer-events-none opacity-40">
        <SmokeBackground smokeColor="#059669" className="w-full h-full block" />
      </div>

      {/* Overlay gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-background/90 via-background/70 to-background/80 pointer-events-none" />

      {/* Subtle grain texture via noise */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noise)\'/%3E%3C/svg%3E")', backgroundRepeat: 'repeat', backgroundSize: '128px 128px' }}
      />

      <div className="max-w-[1200px] mx-auto w-full relative z-10 grid lg:grid-cols-[1.2fr_1fr] gap-12 lg:gap-16 items-center">
        {/* Left Side: Text Content */}
        <div className="flex flex-col items-center lg:items-start text-center lg:text-left order-2 lg:order-1">
          {/* Role badge */}
          <span
            ref={subtitleRef}
            className="inline-flex items-center px-3.5 py-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/5 text-emerald-400 text-sm font-medium backdrop-blur-sm mb-6"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-2" />
            {displayedTitle}
            <span
              className="ml-0.5 inline-block w-0.5 h-4 bg-emerald-400"
              style={{ animation: 'heroCursorBlink 1.06s step-end infinite' }}
            />
          </span>

          <h1
            ref={titleRef}
            className="text-5xl sm:text-6xl lg:text-[4.25rem] font-heading font-bold text-foreground mb-6 leading-[1.1] tracking-tight"
          >
            {personalInfo.name}
          </h1>

          <p
            ref={descriptionRef}
            className="text-base sm:text-lg text-muted-foreground mb-8 max-w-xl mx-auto lg:mx-0 leading-relaxed"
          >
            {personalInfo.description}
          </p>

          {/* Buttons + Socials */}
          <div
            ref={buttonsRef}
            className="flex flex-wrap items-center justify-center lg:justify-start gap-3"
          >
            {/* PRIMARY */}
            <Button
              onClick={() => scrollToSection('projects')}
              className="bg-emerald-500 text-background hover:bg-emerald-400 px-7 py-5 text-sm font-semibold rounded-full transition-all hover:scale-[1.03] active:scale-[0.98] shadow-lg shadow-emerald-500/20 border-0"
            >
              <FolderOpen className="w-4 h-4 mr-2" />
              View Work
            </Button>

            {/* SECONDARY */}
            <Button
              variant="outline"
              asChild
              className="border-border/80 text-foreground/80 bg-white/[0.03] hover:bg-white/[0.06] hover:border-emerald-500/30 hover:text-foreground px-7 py-5 text-sm font-semibold rounded-full transition-all hover:scale-[1.03] active:scale-[0.98] backdrop-blur-sm"
            >
              <a href={personalInfo.resume} target="_blank" rel="noopener noreferrer">
                <Download className="w-4 h-4 mr-2" />
                Resume
              </a>
            </Button>

            {/* Divider */}
            <span className="hidden lg:block w-px h-8 bg-border mx-1" />

            {/* Social Icons — inline with buttons */}
            <div ref={socialsRef} className="flex items-center gap-2">
              {socialLinks.map((social, index) => (
                <a
                  key={index}
                  href={social.href}
                  target={social.href.startsWith('mailto') ? undefined : '_blank'}
                  rel="noopener noreferrer"
                  className="p-2.5 bg-white/[0.03] border border-border/60 rounded-xl hover:bg-white/[0.06] hover:border-emerald-500/20 transition-all duration-300 hover:scale-110 hover:-translate-y-0.5"
                >
                  <social.Icon className="w-4 h-4 text-muted-foreground hover:text-foreground transition-colors" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Profile */}
        <div className="flex flex-col items-center justify-center relative order-1 lg:order-2">
          <div ref={profileRef} className="relative">
            <div className="relative group cursor-pointer z-10">
              {/* Soft glow behind photo */}
              <div className="absolute -inset-3 bg-emerald-500/15 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition duration-700" />
              <div className="relative w-48 h-48 sm:w-60 sm:h-60 lg:w-72 lg:h-72 rounded-2xl overflow-hidden border border-border/60 shadow-2xl shadow-black/40">
                <img
                  src="/profile.webp"
                  alt={personalInfo.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  fetchPriority="high"
                  loading="eager"
                  decoding="async"
                  onError={(e) => {
                    e.currentTarget.src = 'https://placehold.co/600x400';
                  }}
                />
                {/* Subtle gradient overlay on photo */}
                <div className="absolute inset-0 bg-gradient-to-t from-background/40 via-transparent to-transparent pointer-events-none" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
