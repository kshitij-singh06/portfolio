import { useRef, useState, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import emailjs from '@emailjs/browser';
import { Mail, MapPin, Send, Loader2, CheckCircle2, ArrowUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { socialLinks, personalInfo } from '../data';

gsap.registerPlugin(ScrollTrigger);

export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(headingRef.current, { y: 60, opacity: 0 }, {
        y: 0, opacity: 1, duration: 1, ease: 'power4.out',
        scrollTrigger: { trigger: headingRef.current, start: 'top 85%', toggleActions: 'play none none reverse' },
      });

      gsap.fromTo(leftRef.current, { y: 40, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.8, ease: 'power3.out',
        scrollTrigger: { trigger: leftRef.current, start: 'top 80%', toggleActions: 'play none none reverse' },
      });

      gsap.fromTo(rightRef.current, { y: 40, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.8, delay: 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: rightRef.current, start: 'top 80%', toggleActions: 'play none none reverse' },
      });

      const contactItems = leftRef.current?.querySelectorAll('.contact-item');
      if (contactItems) {
        gsap.fromTo(contactItems, { y: 30, opacity: 0 }, {
          y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: 'power2.out',
          scrollTrigger: { trigger: leftRef.current, start: 'top 75%', toggleActions: 'play none none reverse' },
        });
      }
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formRef.current) return;
    setIsSubmitting(true);
    setSubmitStatus('idle');
    try {
      await emailjs.sendForm(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        formRef.current,
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY
      );
      setSubmitStatus('success');
      formRef.current.reset();
    } catch (error) {
      console.error('EmailJS Error:', error);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section id="contact" ref={sectionRef} className="py-24 md:py-32 px-6 sm:px-8 lg:px-16 bg-background relative overflow-hidden">

      <div className="max-w-[1200px] mx-auto relative z-10">
        <div ref={headingRef} className="mb-16">
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-heading font-bold text-foreground mb-4 tracking-tight">
            Get In Touch
          </h2>
          <p className="text-muted-foreground text-base lg:text-lg max-w-md">
            Open to new opportunities, collaborations, and interesting projects
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-12 lg:gap-16">
          <div ref={leftRef}>
            {/* Availability badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/8 border border-emerald-500/20 text-emerald-400 text-sm font-medium mb-8">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              Open to internships & freelance
            </div>

            <div className="space-y-3">
              <a href={`mailto:${personalInfo.email}`} className="contact-item flex items-center gap-4 p-4 bg-white/[0.02] border border-border/50 rounded-xl hover:border-emerald-500/20 hover:bg-emerald-500/[0.03] transition-all group">
                <div className="p-3 bg-white/[0.04] rounded-lg group-hover:bg-emerald-500/10 transition-colors">
                  <Mail className="w-5 h-5 text-muted-foreground group-hover:text-emerald-400 transition-colors" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="text-foreground group-hover:text-emerald-400 transition-colors font-medium">{personalInfo.email}</p>
                </div>
              </a>

              <div className="contact-item flex items-center gap-4 p-4 bg-white/[0.02] border border-border/50 rounded-xl">
                <div className="p-3 bg-white/[0.04] rounded-lg">
                  <MapPin className="w-5 h-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Location</p>
                  <p className="text-foreground font-medium">{personalInfo.location}</p>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <p className="text-muted-foreground mb-4 text-sm font-medium tracking-wide">Find me online</p>
              <div className="flex gap-3">
                {socialLinks.map((link, i) => {
                  if (link.label === "Email") return null;
                  return (
                    <a key={i} href={link.href} target="_blank" rel="noopener noreferrer"
                      className="contact-item p-3 bg-white/[0.02] border border-border/50 rounded-lg hover:bg-emerald-500/[0.06] hover:border-emerald-500/20 hover:scale-110 transition-all active:scale-95">
                      <link.Icon className="w-5 h-5 text-muted-foreground hover:text-emerald-400 transition-colors" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          <div ref={rightRef}>
            <div className="rounded-2xl border border-border/50 bg-white/[0.02] overflow-hidden">
              {/* Accent bar */}
              <div className="h-px bg-gradient-to-r from-emerald-500/60 via-emerald-500/20 to-transparent" />
              <div className="p-6 sm:p-8">
                <h3 className="text-lg font-bold text-foreground mb-6">Send a Message</h3>
                <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
                  <input type="hidden" name="title" value="Portfolio Inquiry" />
                  <div>
                    <label htmlFor="user_name" className="block text-sm font-medium text-muted-foreground mb-2">Name</label>
                    <input required type="text" id="user_name" name="name"
                      className="w-full px-4 py-3 bg-white/[0.03] border border-border/50 rounded-lg text-foreground placeholder-muted-foreground/50 focus:outline-none focus:border-emerald-500/40 focus:bg-white/[0.04] transition-all"
                      placeholder="Your name" />
                  </div>
                  <div>
                    <label htmlFor="user_email" className="block text-sm font-medium text-muted-foreground mb-2">Email</label>
                    <input required type="email" id="user_email" name="email"
                      className="w-full px-4 py-3 bg-white/[0.03] border border-border/50 rounded-lg text-foreground placeholder-muted-foreground/50 focus:outline-none focus:border-emerald-500/40 focus:bg-white/[0.04] transition-all"
                      placeholder="your.email@example.com" />
                  </div>
                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-muted-foreground mb-2">Message</label>
                    <textarea required id="message" name="message" rows={4}
                      className="w-full px-4 py-3 bg-white/[0.03] border border-border/50 rounded-lg text-foreground placeholder-muted-foreground/50 focus:outline-none focus:border-emerald-500/40 focus:bg-white/[0.04] transition-all resize-none"
                      placeholder="Your message..." />
                  </div>
                  <Button type="submit" disabled={isSubmitting}
                    className={`w-full font-semibold transition-all active:scale-[0.98] ${submitStatus === 'success' ? 'bg-emerald-500 hover:bg-emerald-400 text-background' : submitStatus === 'error' ? 'bg-red-500 hover:bg-red-400 text-white' : 'bg-emerald-500 hover:bg-emerald-400 text-background'}`}>
                    {isSubmitting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Sending...</> :
                      submitStatus === 'success' ? <><CheckCircle2 className="w-4 h-4 mr-2" />Sent!</> :
                        submitStatus === 'error' ? 'Try Again' : <><Send className="w-4 h-4 mr-2" />Send Message</>}
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-24 pt-8 border-t border-border/30 max-w-[1200px] mx-auto relative z-10">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground/50">© {new Date().getFullYear()} {personalInfo.name}</p>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-2 rounded-full border border-border/50 bg-white/[0.02] px-4 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-white/[0.04] hover:border-emerald-500/20 transition-all active:scale-95"
          >
            <ArrowUp className="w-3.5 h-3.5" />
            Back to top
          </button>
        </div>
      </div>
    </section>
  );
}
