import { useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { skillLogos, invertInDark } from '../data/skillsData';

gsap.registerPlugin(ScrollTrigger);

type SkillSubSection = {
  label: string;
  skills: string[];
};

type SkillSection = {
  id: string;
  title: string;
  accent: string;
  colSpan: string;
  singleRow?: boolean;
  subSections?: SkillSubSection[];
  skills?: string[];
};

const sections: SkillSection[] = [
  {
    id: 'fullstack',
    title: 'Full-Stack Development',
    accent: '#10b981',
    colSpan: 'md:col-span-3 order-1 md:order-1',
    subSections: [
      { label: 'Languages', skills: ['Python', 'C++', 'JavaScript', 'TypeScript', 'SQL'] },
      { label: 'Frontend', skills: ['React', 'HTML', 'CSS', 'Tailwind CSS', 'Figma'] },
      { label: 'Backend', skills: ['Node.js', 'Express', 'FastAPI', 'Postman'] },
    ],
  },
  {
    id: 'aiml',
    title: 'AI ML & Data Science',
    accent: '#10b981',
    colSpan: 'md:col-span-2 order-3 md:order-2',
    subSections: [
      { label: 'Machine Learning', skills: ['scikit-learn', 'XGBoost', 'LightGBM', 'Streamlit'] },
      { label: 'Analytics', skills: ['Pandas', 'NumPy', 'Airflow', 'Snowflake'] },
      { label: 'Visualization', skills: ['Matplotlib', 'Seaborn', 'Power BI', 'Tableau'] },
    ],
  },
  {
    id: 'databases',
    title: 'Databases',
    skills: ['PostgreSQL', 'MongoDB', 'Supabase', 'MySQL', 'Prisma'],
    accent: '#10b981',
    colSpan: 'md:col-span-2 order-2 md:order-3',
    singleRow: true,
  },
  {
    id: 'tools',
    title: 'Tools & DevOps',
    skills: ['Git', 'Docker', 'Linux', 'AWS', 'Azure', 'dbt'],
    accent: '#10b981',
    colSpan: 'md:col-span-3 order-4 md:order-4',
    singleRow: true,
  },
];

const SkillChip = ({ skill, accentColor }: { skill: string; accentColor?: string }) => {
  const logo = skillLogos[skill];
  const needsInvert = invertInDark.has(skill);
  return (
    <div
      className="flex shrink-0 items-center gap-2.5 px-3.5 py-2.5 rounded-lg mx-1.5
        bg-white/[0.03] border border-border/40
        hover:-translate-y-0.5 transition-all duration-300 cursor-default select-none"
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.borderColor = `${accentColor ?? '#10b981'}30`;
        (e.currentTarget as HTMLElement).style.background = `${accentColor ?? '#10b981'}08`;
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.borderColor = '';
        (e.currentTarget as HTMLElement).style.background = '';
      }}
    >
      {logo ? (
        <img
          src={logo}
          alt={skill}
          loading="lazy"
          className={`w-5 h-5 object-contain shrink-0 ${needsInvert ? 'dark:invert dark:brightness-75' : ''}`}
        />
      ) : (
        <div className="w-5 h-5 rounded flex items-center justify-center bg-emerald-500/15 text-emerald-400 text-[10px] font-bold shrink-0">
          {skill.slice(0, 2).toUpperCase()}
        </div>
      )}
      <span className="text-sm font-medium text-foreground/75 whitespace-nowrap">{skill}</span>
    </div>
  );
};

const MarqueeRow = ({
  skills,
  duration,
  reverse = false,
  accentColor,
}: {
  skills: string[];
  duration: number;
  reverse?: boolean;
  accentColor?: string;
}) => (
  <div className="overflow-hidden w-full">
    <div
      className="marquee-row flex w-max"
      style={{ animation: `bm-scroll ${duration}s linear infinite ${reverse ? 'reverse' : 'normal'}` }}
    >
      {[...skills, ...skills, ...skills].map((skill, i) => (
        <SkillChip key={`${skill}-${i}`} skill={skill} accentColor={accentColor} />
      ))}
    </div>
  </div>
);

const SkillsCard = ({ section }: { section: SkillSection }) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const pauseMarquees = (paused: boolean) => {
    cardRef.current?.querySelectorAll<HTMLElement>('.marquee-row').forEach(el => {
      el.style.animationPlayState = paused ? 'paused' : 'running';
    });
  };

  const row1 = section.singleRow
    ? section.skills ?? []
    : (section.skills ?? []).filter((_, i) => i % 2 === 0);

  const row2 = section.singleRow
    ? []
    : (section.skills ?? []).filter((_, i) => i % 2 === 1);

  const baseDuration = 18 + (section.skills?.length ?? 0) * 2;

  return (
    <div
      ref={cardRef}
      onMouseEnter={() => pauseMarquees(true)}
      onMouseLeave={() => pauseMarquees(false)}
      className={`bento-card group relative flex flex-col gap-5 overflow-hidden rounded-2xl p-6 sm:p-7
        bg-white/[0.02] border border-border/50
        hover:border-emerald-500/20 transition-all duration-500 ${section.colSpan}`}
    >
      <div className="flex items-start justify-between gap-4 relative z-10">
        <div className="flex items-start gap-2.5">
          <span
            className="w-1 self-stretch min-h-[1.25rem] my-0.5 rounded-full bg-emerald-500 shrink-0 shadow-[0_0_10px_rgba(16,185,129,0.35)] group-hover:shadow-[0_0_14px_rgba(16,185,129,0.6)] transition-all duration-300"
            style={{ backgroundColor: section.accent || undefined }}
            aria-hidden="true"
          />
          <h3 className="text-lg sm:text-xl font-bold leading-tight text-foreground">
            {section.title}
          </h3>
        </div>
      </div>

      {section.subSections ? (
        <div className="flex flex-col gap-5 relative z-10">
          {section.subSections.map((sub, i) => (
            <div key={sub.label} className="flex flex-col gap-2">
              <div className="flex items-center gap-2 px-1">
                <span className="text-xs font-medium tracking-wider text-muted-foreground/50">
                  {sub.label}
                </span>
                <div className="flex-1 h-px bg-border/20" />
              </div>
              <div className="-mx-2">
                <MarqueeRow
                  skills={sub.skills}
                  duration={16 + sub.skills.length * 2}
                  reverse={i % 2 !== 0}
                  accentColor={section.accent}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-3 relative z-10 -mx-2">
          <MarqueeRow skills={row1} duration={baseDuration} accentColor={section.accent} />
          {!section.singleRow && row2.length > 0 && (
            <MarqueeRow skills={row2} duration={baseDuration + 4} reverse accentColor={section.accent} />
          )}
        </div>
      )}
    </div>
  );
};

export default function Skills() {
  const containerRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        headingRef.current,
        { y: 60, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: 'power4.out',
          scrollTrigger: { trigger: headingRef.current, start: 'top 90%', toggleActions: 'play none none reverse' },
        }
      );

      gsap.fromTo(
        '.bento-card',
        { y: 40, opacity: 0, scale: 0.96 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.65,
          delay: 0.15,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 90%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="py-24 md:py-32 px-6 sm:px-8 lg:px-16 bg-background relative overflow-hidden [overflow-x:hidden]"
    >
      <div className="max-w-[1200px] mx-auto relative z-10">
        <style>{`
          @keyframes bm-scroll {
            0%   { transform: translateX(0); }
            100% { transform: translateX(calc(-33.333% - 6px)); }
          }
        `}</style>

        <div ref={headingRef} className="mb-14 sm:mb-16">
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-heading font-bold text-foreground mb-4 tracking-tight">
            Skills
          </h2>
          <p className="text-muted-foreground max-w-lg text-base lg:text-lg">
            Technologies and tools I use to bring ideas to life
          </p>
        </div>

        <div ref={containerRef} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 sm:gap-5">
          {sections.map(section => (
            <SkillsCard key={section.id} section={section} />
          ))}
        </div>
      </div>
    </section>
  );
}
