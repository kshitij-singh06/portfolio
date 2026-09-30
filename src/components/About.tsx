import { useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const paragraphsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Heading animation
      gsap.fromTo(
        headingRef.current,
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: headingRef.current,
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      // Paragraphs stagger animation
      const items = paragraphsRef.current?.querySelectorAll('.about-block');
      if (items) {
        gsap.fromTo(
          items,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.15,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: paragraphsRef.current,
              start: 'top 80%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="pt-12 pb-4 md:pt-16 md:pb-6 px-6 sm:px-8 lg:px-16 bg-background relative"
    >
      <div className="max-w-[1200px] mx-auto relative z-10">

        {/* Section heading */}
        <h2
          ref={headingRef}
          className="text-4xl sm:text-5xl lg:text-6xl font-heading font-bold text-foreground mb-10 lg:mb-12 tracking-tight"
        >
          About
        </h2>

        {/* Single-column editorial text — no split, no filler cards */}
        <div ref={paragraphsRef} className="max-w-[720px]">
          <p className="about-block text-base sm:text-lg md:text-[1.15rem] text-foreground/85 tracking-[0.005em] leading-[1.9] font-light mb-7">
            I'm a <strong className="font-semibold text-foreground">Computer Science & Engineering</strong> student at Dayananda Sagar College of Engineering, Bengaluru, currently pursuing my undergraduate degree (2023–2027) with a specialization in <strong className="font-semibold text-emerald-400">Data Science</strong>. I'm passionate about building things that bring together full-stack development, machine learning, and cybersecurity.
          </p>
          <p className="about-block text-base sm:text-lg md:text-[1.15rem] text-foreground/70 tracking-[0.005em] leading-[1.9] font-light mb-10">
            I like turning problems into clean, scalable solutions — whether that means architecting <strong className="font-semibold text-emerald-400">backend systems and APIs</strong>, building polished and intuitive frontend interfaces, or working on <strong className="font-semibold text-emerald-400">machine learning models</strong>. I'm comfortable across the full stack and always eager to learn, build, and push my skills further.
          </p>

        </div>

      </div>
    </section>
  );
}
