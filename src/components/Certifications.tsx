import { useRef, useEffect, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Award,
  Check,
  ChevronDown,
  ChevronUp,
  Cloud,
  Copy,
  ExternalLink,
  Eye,
  Trophy,
  X,
} from 'lucide-react';
import { certifications, type Certification } from '../data';

gsap.registerPlugin(ScrollTrigger);

const IssuerBadge = ({
  cert,
  large = false,
}: {
  cert: Certification;
  large?: boolean;
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const sizeClass = large ? 'w-12 h-12 rounded-xl p-2.5' : 'w-10 h-10 rounded-xl p-2';
  const iconClass = large ? 'w-6 h-6' : 'w-5 h-5';

  return (
    <div
      className={`${sizeClass} bg-white/[0.04] border border-border/50 flex items-center justify-center shrink-0 overflow-hidden`}
    >
      {cert.issuerLogo && !imgFailed ? (
        <img
          src={cert.issuerLogo}
          alt={cert.issuer}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className={`w-full h-full object-contain ${
            cert.invertLogoInDark ? 'dark:invert dark:brightness-90' : ''
          }`}
        />
      ) : cert.title.toLowerCase().includes('cloud') ? (
        <Cloud className={`${iconClass} text-emerald-400`} strokeWidth={1.75} />
      ) : (
        <Award className={`${iconClass} text-emerald-400`} strokeWidth={1.75} />
      )}
    </div>
  );
};

const CertificationCard = ({
  cert,
  onSelect,
}: {
  cert: Certification;
  onSelect: (cert: Certification) => void;
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyId = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!cert.credentialId) return;
    navigator.clipboard?.writeText(cert.credentialId);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const driveUrl = cert.driveUrl?.trim();
  const verifyUrl = cert.verifyUrl?.trim();
  const hasFooter = Boolean(cert.credentialId || driveUrl || verifyUrl || cert.certificateImage);
  const isFeatured = Boolean(cert.featured);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      onClick={() => onSelect(cert)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(cert);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`View details for ${cert.title}`}
      className={`cert-card group relative flex flex-col rounded-2xl bg-white/[0.02] border border-border/50 hover:border-emerald-500/30 hover:bg-white/[0.03] transition-all duration-300 overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 ${
        isFeatured ? 'sm:col-span-2 lg:col-span-3' : ''
      }`}
    >
      {/* Top emerald hairline accent */}
      <div
        className={`h-px bg-gradient-to-r from-emerald-500/60 via-emerald-500/20 to-transparent transition-opacity duration-300 ${
          isFeatured ? 'opacity-90' : 'opacity-50 group-hover:opacity-100'
        }`}
      />

      <div
        className={`flex flex-col flex-1 ${
          isFeatured ? 'p-6 sm:p-8 gap-5' : 'p-5 sm:p-6 gap-4'
        }`}
      >
        {/* Header: Issuer badge + metadata */}
        <div className="flex items-center gap-3.5 min-w-0">
          <IssuerBadge cert={cert} large={isFeatured} />
          <div className="min-w-0">
            <p
              className={`text-foreground/90 ${
                isFeatured
                  ? 'text-base sm:text-lg font-semibold'
                  : 'text-sm font-medium truncate'
              }`}
            >
              {cert.issuer}
            </p>
            {cert.issuedDate && (
              <p className="text-xs font-mono text-muted-foreground mt-0.5">
                {cert.issuedDate}
                {cert.expiryDate ? ` · Expires ${cert.expiryDate}` : ''}
              </p>
            )}
          </div>
        </div>

        {/* Title & Optional Summary */}
        <div className={isFeatured ? 'max-w-3xl' : ''}>
          {cert.distinction && (
            <div className="mb-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 text-xs font-semibold">
                <Trophy className="w-3.5 h-3.5" />
                {cert.distinction}
              </span>
            </div>
          )}
          <h3
            className={`font-bold text-foreground group-hover:text-emerald-300 transition-colors leading-snug ${
              isFeatured ? 'text-xl sm:text-2xl font-heading' : 'text-base sm:text-lg'
            }`}
          >
            {cert.title}
          </h3>
          {cert.summary && (
            <p
              className={`text-sm text-muted-foreground leading-relaxed mt-2 ${
                isFeatured ? 'sm:text-base' : 'line-clamp-2'
              }`}
            >
              {cert.summary}
            </p>
          )}
        </div>

        {/* Skills */}
        {cert.skills && cert.skills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-auto pt-1">
            {cert.skills.slice(0, isFeatured ? 5 : 3).map((skill) => (
              <span
                key={skill}
                className="px-2.5 py-1 rounded-md bg-white/[0.03] border border-border/40 text-xs font-medium text-foreground/75"
              >
                {skill}
              </span>
            ))}
          </div>
        )}

        {/* Footer: rendered only when credentialId, verifyUrl, or certificateImage exists */}
        {hasFooter && (
          <div className="pt-3.5 border-t border-border/30 flex items-center justify-between gap-3 flex-wrap">
            {cert.credentialId ? (
              <button
                type="button"
                onClick={handleCopyId}
                title="Copy Credential ID"
                className="inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors active:scale-95"
              >
                <span className="truncate max-w-[180px] sm:max-w-[220px]">
                  ID: {cert.credentialId}
                </span>
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                ) : (
                  <Copy className="w-3.5 h-3.5 opacity-60 shrink-0" />
                )}
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              {cert.certificateImage && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                  <Eye className="w-3.5 h-3.5" />
                  Preview
                </span>
              )}
              {driveUrl && (
                <a
                  href={driveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 hover:bg-emerald-500/20 text-xs font-semibold transition-all whitespace-nowrap active:scale-95"
                >
                  View Certificate
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {verifyUrl && (
                <a
                  href={verifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 hover:bg-emerald-500/20 text-xs font-semibold transition-all whitespace-nowrap active:scale-95"
                >
                  Verify
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </motion.article>
  );
};

const CertificationModal = ({
  cert,
  onClose,
}: {
  cert: Certification;
  onClose: () => void;
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleCopy = () => {
    if (!cert.credentialId) return;
    navigator.clipboard?.writeText(cert.credentialId);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const driveUrl = cert.driveUrl?.trim();
  const verifyUrl = cert.verifyUrl?.trim();
  const hasFooter = Boolean(cert.credentialId || driveUrl || verifyUrl);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cert-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl bg-card border border-border/70 shadow-2xl overflow-hidden"
      >
        <div className="h-px bg-gradient-to-r from-emerald-500/70 via-emerald-500/25 to-transparent" />

        <div className="p-6 sm:p-8 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <IssuerBadge cert={cert} large />
              <div className="min-w-0">
                <p
                  className={`text-foreground/90 ${
                    cert.featured
                      ? 'text-base sm:text-lg font-semibold'
                      : 'text-sm font-medium'
                  }`}
                >
                  {cert.issuer}
                </p>
                {cert.issuedDate && (
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {cert.issuedDate}
                    {cert.expiryDate ? ` · Expires ${cert.expiryDate}` : ''}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/[0.06] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {cert.distinction && (
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 text-xs font-semibold">
                <Trophy className="w-3.5 h-3.5" />
                {cert.distinction}
              </span>
            </div>
          )}

          <div>
            <h3
              id="cert-modal-title"
              className="text-xl sm:text-2xl font-heading font-bold text-foreground leading-snug"
            >
              {cert.title}
            </h3>
            {cert.summary && (
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mt-2.5">
                {cert.summary}
              </p>
            )}
          </div>

          {cert.certificateImage && (
            <div className="rounded-xl overflow-hidden border border-border/50 bg-black/30">
              <img
                src={cert.certificateImage}
                alt={`${cert.title} certificate`}
                className="w-full h-auto max-h-[300px] object-contain"
              />
            </div>
          )}

          {cert.skills && cert.skills.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {cert.skills.map((skill) => (
                <span
                  key={skill}
                  className="px-3 py-1 rounded-md bg-white/[0.03] border border-border/50 text-xs font-medium text-foreground/80"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}

          {hasFooter && (
            <div className="pt-4 border-t border-border/40 flex items-center justify-between gap-3 flex-wrap">
              {cert.credentialId ? (
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.03] border border-border/50 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors"
                >
                  <span>ID: {cert.credentialId}</span>
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              ) : (
                <span />
              )}

              <div className="flex items-center gap-2 flex-wrap">
                {driveUrl && (
                  <a
                    href={driveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-background text-xs font-semibold transition-all active:scale-95 whitespace-nowrap"
                  >
                    View Certificate
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                {verifyUrl && (
                  <a
                    href={verifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/15 border border-emerald-500/35 hover:bg-emerald-500/25 text-emerald-400 text-xs font-semibold transition-all active:scale-95 whitespace-nowrap"
                  >
                    Verify Credential
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default function Certifications() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const [selectedCert, setSelectedCert] = useState<Certification | null>(null);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [showAllMobile, setShowAllMobile] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 767px)');
    const handleChange = (e: MediaQueryListEvent) => {
      setIsMobile(e.matches);
    };
    setIsMobile(mediaQuery.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (!isMobile) return;
    const timer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 300);
    return () => clearTimeout(timer);
  }, [showAllMobile, isMobile]);

  const featuredOrFirstCert =
    certifications.find((c) => c.featured) ?? certifications[0];
  const remainingCount = Math.max(0, certifications.length - 1);
  const visibleCerts =
    isMobile && !showAllMobile && featuredOrFirstCert
      ? [featuredOrFirstCert]
      : certifications;

  useEffect(() => {
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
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
            start: 'top 88%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      gsap.fromTo(
        gridRef.current,
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          delay: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: gridRef.current,
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      id="certifications"
      ref={sectionRef}
      className="py-24 md:py-32 px-6 sm:px-8 lg:px-16 bg-background relative overflow-hidden"
    >
      <div className="max-w-[1200px] mx-auto relative z-10">
        {/* Section Heading */}
        <div ref={headingRef} className="mb-10 sm:mb-12">
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-heading font-bold text-foreground mb-4 tracking-tight">
            Certifications
          </h2>
          <p className="text-muted-foreground max-w-lg text-base lg:text-lg">
            Completed coursework and credentials in cloud computing and programming
          </p>
        </div>

        {/* Certifications Grid or Empty State */}
        <div ref={gridRef}>
          {certifications.length === 0 ? (
            <div className="rounded-2xl border border-border/50 bg-white/[0.02] p-10 text-center">
              <Award className="w-8 h-8 text-emerald-400/70 mx-auto mb-3" />
              <p className="text-base font-medium text-foreground">
                No certifications added yet
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Add credentials in src/data/certifications.ts.
              </p>
            </div>
          ) : (
            <>
              <motion.div
                layout
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5"
              >
                <AnimatePresence mode="popLayout">
                  {visibleCerts.map((cert) => (
                    <CertificationCard
                      key={cert.id}
                      cert={cert}
                      onSelect={setSelectedCert}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>

              {isMobile && remainingCount > 0 && (
                <div className="mt-6 flex justify-center md:hidden">
                  <button
                    type="button"
                    onClick={() => setShowAllMobile((prev) => !prev)}
                    aria-expanded={showAllMobile}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/[0.03] border border-border/60 hover:border-emerald-500/35 hover:bg-emerald-500/[0.06] text-sm font-medium text-foreground transition-all active:scale-[0.98]"
                  >
                    {showAllMobile ? (
                      <>
                        Show less
                        <ChevronUp className="w-4 h-4 text-emerald-400" />
                      </>
                    ) : (
                      <>
                        View more
                        <ChevronDown className="w-4 h-4 text-emerald-400" />
                      </>
                    )}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Credential Detail Modal */}
      <AnimatePresence>
        {selectedCert && (
          <CertificationModal
            cert={selectedCert}
            onClose={() => setSelectedCert(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
