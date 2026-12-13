import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { timelineEvents } from '../data/timeline.js';
import PortfolioTerminal from './PortfolioTerminal.jsx';
import ProjectShowcase from './ProjectShowcase.jsx';
import SkillConstellation from './SkillConstellation.jsx';
import CareerTimeline from './CareerTimeline.jsx';
import HeroStage from './HeroStage.jsx';
import { Magnetic, MaskReveal, SectionHeading } from './MotionKit.jsx';
import WritingList from './WritingList.jsx';
import { projects } from '../data/projects/index.js';
import { localiseProject } from '../data/projects/localise.js';
import { goatcounterCode } from '../data/site.js';
import { postHref, projectHref } from '../lib/links.js';

const BASE_URL = `${import.meta.env.BASE_URL}/`;
export default function PortfolioGrid({ posts }) {
  const [language, setLanguage] = useState('en');
  const [theme, setTheme] = useState('dark');
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState('');
  const [selectedCommand, setSelectedCommand] = useState(0);
  const paletteInputRef = useRef(null);
  const [activeNav, setActiveNav] = useState('home');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [emailDraftRequested, setEmailDraftRequested] = useState(false);
  const [bottomNavHidden, setBottomNavHidden] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const read = () => setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
    read();
    window.addEventListener('themechange', read);
    return () => window.removeEventListener('themechange', read);
  }, []);

  const t = (english, german) => language === 'de' ? german : english;
  const heroFocusAreas = language === 'de'
    ? ['LLM-Inferenz', 'LoRA-Serving', 'Vertrauenswürdige KI', 'Wissenschaftliche Bildgebung']
    : ['LLM inference', 'LoRA serving', 'Trustworthy AI', 'Scientific imaging'];
  const sectionLabels = language === 'de'
    ? { home: 'Start', projects: 'Projekte', writing: 'Texte', terminal: 'Terminal', about: 'Über mich', skills: 'Kenntnisse', certificates: 'Zertifikate', contact: 'Kontakt' }
    : { home: 'Home', projects: 'Projects', writing: 'Writing', terminal: 'Terminal', about: 'About', skills: 'Skills', certificates: 'Certificates', contact: 'Contact' };
  const bottomNavItems = [
    { id: 'home', icon: '⌂' },
    { id: 'projects', icon: '◆' },
    { id: 'terminal', icon: '>_' },
    { id: 'about', icon: '◎' },
  ];
  const commandItems = [
    { label: t('Home', 'Startseite'), keywords: 'home start hero', href: '#home' },
    { label: t('About me', 'Über mich'), keywords: 'about biography profile', href: '#about' },
    { label: t('Skills', 'Kenntnisse'), keywords: 'skills tools technology', href: '#skills' },
    { label: t('Certificates & achievements', 'Zertifikate & Auszeichnungen'), keywords: 'certificates awards', href: '#certificates' },
    { label: t('Projects', 'Projekte'), keywords: 'work portfolio', href: '#projects' },
    ...projects.map((project) => ({
      label: localiseProject(project, language).title,
      keywords: `${project.id} ${project.subtitle} ${project.tags.join(' ')}`.toLowerCase(),
      href: projectHref(project.id, language),
    })),
    ...posts.map((post) => ({ label: post[language].title, keywords: 'writing blog post text', href: postHref(post.slug, language) })),
    { label: t('Research console', 'Forschungskonsole'), keywords: 'terminal research console', href: '#terminal' },
    { label: t('Terminal: replay log-triage stream', 'Konsole: Log-Triage-Stream abspielen'), keywords: 'run triage terminal replay demo logs', action: 'terminal', command: 'run triage', href: '#terminal' },
    { label: t('Terminal: vLLM benchmark at batch 32', 'Konsole: vLLM-Benchmark bei Batch 32'), keywords: 'bench benchmark terminal vllm throughput', action: 'terminal', command: 'bench --batch 32', href: '#terminal' },
    { label: t('Contact', 'Kontakt'), keywords: 'email reach out', href: '#contact' },
    { label: t('View résumé', 'Lebenslauf ansehen'), keywords: 'cv resume pdf', action: 'resume' },
  ];
  const filteredCommands = commandItems.filter((item) => `${item.label} ${item.keywords}`.toLowerCase().includes(paletteQuery.trim().toLowerCase()));
  const localizedTimelineEvents = language === 'de' ? timelineEvents.map((event) => ({
    ...event,
    title: event.title === 'M.Sc. Artificial Intelligence' ? 'M.Sc. Künstliche Intelligenz' : event.title === 'Generative AI Engineering Intern' ? 'Praktikum im Bereich Generative KI' : 'B.Tech Informatik (KI & ML)',
    type: event.type === 'Education' ? 'Studium' : 'Berufserfahrung',
    description: event.title === 'M.Sc. Artificial Intelligence'
      ? 'Masterstudium mit Schwerpunkt auf den Grundlagen und der Entwicklung künstlicher Intelligenz.'
      : event.title === 'Generative AI Engineering Intern'
        ? 'Entwicklung und Bewertung von RAG-Prototypen mit Gemini und Vertex AI – mit Fokus auf reproduzierbare Konfigurationen und Produktionsreife.'
        : 'Schwerpunkt Künstliche Intelligenz und maschinelles Lernen; Abschlussnote 7,91/10 und 9,18 sowie 10,0 SGPA in den letzten beiden Semestern.',
    highlights: event.highlights.map((highlight) => ({
      'M.Sc. AI Candidate': 'M.Sc.-Studierende',
      'Swiss Student Permit (B)': 'Schweizer Aufenthaltsbewilligung B',
      'Lugano, Switzerland': 'Lugano, Schweiz',
      'RAG Prototypes': 'RAG-Prototypen',
      'Evaluation Frameworks': 'Evaluierungsrahmen',
      'Astronomical Denoising (learning project)': 'Astronomische Entrauschung (Lernprojekt)',
      'Group major projects: EcoShare & Swasthya': 'Gruppen-Hauptprojekte: EcoShare & Swasthya',
    }[highlight] || highlight)),
  })) : timelineEvents;

  useEffect(() => {
    const savedLanguage = window.localStorage.getItem('portfolio-language');
    if (savedLanguage === 'de' || savedLanguage === 'en') setLanguage(savedLanguage);
    // Going back from a page read in the other language restores this page as it was, so check again.
    const onRestore = (event) => {
      const latest = event.persisted && window.localStorage.getItem('portfolio-language');
      if (latest === 'de' || latest === 'en') setLanguage(latest);
    };
    window.addEventListener('pageshow', onRestore);
    return () => window.removeEventListener('pageshow', onRestore);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    try { window.localStorage.setItem('portfolio-language', language); } catch { /* Language still works for this visit. */ }
    document.title = language === 'de' ? 'Adrika Pradhan | KI-Portfolio' : 'Adrika Pradhan | AI Portfolio';
    const localizedDescription = language === 'de'
      ? 'Adrika Pradhan studiert Künstliche Intelligenz an der USI Lugano und arbeitet an LLM-Systemen, angewandtem maschinellem Lernen und wissenschaftlichen Daten.'
      : 'Adrika Pradhan is an M.Sc. Artificial Intelligence student at USI Lugano, focused on LLM systems, applied machine learning, and scientific data.';
    const description = document.querySelector('meta[name="description"]');
    if (description) description.content = localizedDescription;
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', localizedDescription);
    document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', localizedDescription);
  }, [language]);

  useEffect(() => {
    const onShortcut = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsMobileMenuOpen(false);
        setIsPaletteOpen((open) => !open);
        setPaletteQuery('');
        setSelectedCommand(0);
      }
      if (event.key === 'Escape') {
        setIsPaletteOpen(false);
        setIsResumeOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
  }, []);

  useEffect(() => {
    if (!isPaletteOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previousOverflow; };
  }, [isPaletteOpen]);

  useEffect(() => {
    if (!isResumeOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previousOverflow; };
  }, [isResumeOpen]);

  useEffect(() => {
    if (isPaletteOpen) paletteInputRef.current?.focus();
  }, [isPaletteOpen]);

  useEffect(() => {
    if (isPaletteOpen) document.getElementById(`portfolio-command-${selectedCommand}`)?.scrollIntoView({ block: 'nearest' });
  }, [isPaletteOpen, selectedCommand]);

  useEffect(() => setSelectedCommand(0), [paletteQuery]);

  const navigateToSection = (event, section) => {
    event?.preventDefault();
    const overlayWasOpen = isMobileMenuOpen || isPaletteOpen;
    setIsMobileMenuOpen(false);
    setIsPaletteOpen(false);
    setActiveNav(section);

    const hash = `#${section}`;
    if (window.location.hash !== hash) window.history.pushState(window.history.state, '', hash);

    const scrollToSection = () => {
      document.getElementById(section)?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    };

    if (overlayWasOpen) {
      window.requestAnimationFrame(() => window.requestAnimationFrame(scrollToSection));
    } else {
      scrollToSection();
    }
  };

  const runPaletteCommand = (item) => {
    if (item.action === 'resume') {
      setIsPaletteOpen(false);
      setIsResumeOpen(true);
      return;
    }
    if (item.action === 'terminal') {
      navigateToSection(null, 'terminal');
      window.setTimeout(() => window.dispatchEvent(new CustomEvent('portfolio-terminal-run', { detail: item.command })), reducedMotion ? 0 : 450);
      return;
    }
    if (item.href.startsWith('#')) {
      navigateToSection(null, item.href.slice(1));
      return;
    }
    setIsPaletteOpen(false);
    window.location.assign(item.href);
  };

  useEffect(() => {
    const sections = document.querySelectorAll('#home, #projects, #writing, #terminal, #about, #skills, #certificates, #contact');
    const observer = new IntersectionObserver((entries) => {
      const visibleSection = entries.find((entry) => entry.isIntersecting);
      if (visibleSection) setActiveNav(visibleSection.target.id);
    }, { rootMargin: '-25% 0px -65% 0px' });

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setIsMobileMenuOpen(false);
    };
    const closeOnDesktopResize = () => {
      if (window.innerWidth >= 1024) setIsMobileMenuOpen(false);
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', closeOnEscape);
    window.addEventListener('resize', closeOnDesktopResize);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
      window.removeEventListener('resize', closeOnDesktopResize);
    };
  }, [isMobileMenuOpen]);

  const skillGroups = [
    { name: 'Programming', items: ['Python', 'SQL', 'TypeScript', 'Java'] },
    { name: 'Machine Learning', items: ['PyTorch', 'TensorFlow', 'scikit-learn', 'LightGBM'] },
    { name: 'LLM Engineering', items: ['vLLM', 'PEFT / LoRA', 'Hugging Face', 'RAG'] },
    { name: 'Data & Platforms', items: ['PostgreSQL', 'Supabase RLS', 'PostGIS', 'Google Cloud'] },
  ];

  const certificatesList = [
    { name: "Microsoft Certified: Azure AI Engineer Associate (AI-102)", issuer: "Microsoft", date: "April 2026", credential: "P8376A-B25D52" },
    { name: "Building Large Language Models on Amazon Bedrock", issuer: "AWS", date: "2026" },
    { name: "Generative AI Virtual Internship", issuer: "Google Cloud / NASSCOM", date: "Jun '25 - Jul '25" }
  ];

  const achievementsList = [
    { title: "TCS CodeVita 2025", desc: "Advanced to Round 2 (Rank: 2083 / 6138)" },
    { title: "Code4Bharat Hackathon", desc: "National Semifinalist" },
    { title: "Care-a-Thon (Sukhyam)", desc: "Finalist; awarded ₹50,000 innovation grant" }
  ];

  // Back-to-top button, and a bottom bar that hides while scrolling down.
  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      setShowBackToTop(y > window.innerHeight * 1.5);
      // Wait for a clear change of direction, so a resting thumb doesn't make the menu flicker.
      if (y < 240 || y < lastY - 48) { setBottomNavHidden(false); lastY = y; }
      else if (y > lastY + 48) { setBottomNavHidden(true); lastY = y; }
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText('adrika.pradhan@usi.ch');
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 2200);
    } catch {
      window.location.href = 'mailto:adrika.pradhan@usi.ch';
    }
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(`${t('Portfolio message from', 'Portfolionachricht von')} ${contactForm.name}`);
    const body = encodeURIComponent(`${contactForm.message}\n\nFrom: ${contactForm.name}\nReply to: ${contactForm.email}`);
    window.location.href = `mailto:adrika.pradhan@usi.ch?subject=${subject}&body=${body}`;
    setEmailDraftRequested(true);
  };

  return (
      <div lang={language} className="relative min-h-screen overflow-x-clip font-sans text-ink">
      
      <a className="skip-link" href="#home">{t('Skip to content', 'Zum Inhalt springen')}</a>

      <div className="progress-rail" aria-hidden="true" />

      {/* Floating Pill Navigation Bar */}
      <div className="site-navigation sticky top-3 z-50 px-4">
        <nav className="mx-auto flex max-w-fit items-center justify-between gap-2 rounded-full border border-line bg-surface px-3 py-2 text-ink shadow-[0_14px_44px_rgba(61,109,255,0.16)] backdrop-blur-2xl sm:gap-3 sm:px-4 lg:gap-4">
          <a href="#home" onClick={(event) => navigateToSection(event, 'home')} className="px-1 font-mono text-sm font-extrabold tracking-[0.14em] text-ink">ADRIKA</a>
          <div className="hidden items-center text-xs font-semibold tracking-wide lg:flex">
            {Object.entries(sectionLabels).map(([tab, label]) => (
              <a
                key={tab}
                href={`#${tab}`}
                onClick={(event) => navigateToSection(event, tab)}
                aria-current={activeNav === tab ? 'location' : undefined}
                className={`relative whitespace-nowrap rounded-full px-2 py-2 uppercase transition-colors duration-200 xl:px-3.5 ${activeNav === tab ? 'text-ink' : 'text-muted hover:text-link'}`}
              >
                {activeNav === tab && (
                  <motion.span
                    layoutId="nav-active-pill"
                    className="absolute inset-0 rounded-full border border-line bg-mist"
                    transition={reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative">{label}</span>
              </a>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setLanguage(language === 'en' ? 'de' : 'en')}
            aria-label={language === 'en' ? 'Sprache auf Deutsch umstellen' : 'Switch language to English'}
            aria-pressed={language === 'de'}
            className="tactile min-h-9 rounded-full border border-line bg-mist px-3 text-[10px] font-mono font-semibold tracking-wide text-ink transition-colors hover:bg-tint"
          >
            {language === 'en' ? 'DE' : 'EN'}
          </button>
          <button
            type="button"
            onClick={() => window.toggleTheme()}
            aria-label={theme === 'dark' ? t('Switch to light theme', 'Helles Design einschalten') : t('Switch to dark theme', 'Dunkles Design einschalten')}
            className="tactile grid h-9 w-9 flex-none place-items-center rounded-full border border-line bg-mist text-ink transition-colors hover:bg-tint"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {theme === 'dark'
                ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>
                : <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />}
            </svg>
          </button>
          <button
            type="button"
            onClick={() => { setIsPaletteOpen(true); setIsMobileMenuOpen(false); setPaletteQuery(''); }}
            aria-label={t('Open command palette', 'Befehlspalette öffnen')}
            aria-keyshortcuts="Control+K Meta+K"
            className="hidden min-h-9 items-center gap-2 rounded-full border border-line bg-mist px-3 text-[10px] font-mono text-soft transition-colors hover:bg-tint hover:text-ink md:inline-flex"
          >
            ⌘K
          </button>
          <button
            onClick={() => setIsResumeOpen(true)}
            className="tactile min-h-9 rounded-full border border-accent-200/20 bg-gradient-to-b from-accent-600 to-accent-600 px-4 text-xs font-semibold text-white shadow-[0_5px_18px_rgba(61,109,255,0.25)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(61,109,255,0.35)] sm:px-5"
          >
            {t('CV', 'Lebenslauf')}
          </button>
        </nav>
      </div>

      {/* Mobile & tablet: floating bottom navigation */}
      <motion.nav
        aria-label={t('Quick navigation', 'Schnellnavigation')}
        className="bottom-nav fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 lg:hidden"
        animate={{ y: bottomNavHidden && !isMobileMenuOpen ? 'calc(100% + 1rem)' : '0%' }}
        transition={reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 38 }}
      >
        <div className="mb-2 flex items-center gap-1 rounded-full border border-line bg-surface p-1.5 shadow-[0_14px_44px_rgba(61,109,255,0.16)] backdrop-blur-2xl">
          {bottomNavItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(event) => navigateToSection(event, item.id)}
              aria-current={activeNav === item.id ? 'location' : undefined}
              className={`tactile relative flex min-h-12 min-w-[3.3rem] flex-col items-center justify-center whitespace-nowrap rounded-full px-1.5 text-[10px] font-medium transition-colors min-[360px]:min-w-[3.75rem] ${activeNav === item.id ? 'text-ink' : 'text-muted'}`}
            >
              {activeNav === item.id && (
                <motion.span layoutId="bottom-nav-pill" className="absolute inset-0 rounded-full bg-accent-600/20 ring-1 ring-accent-400/40" transition={reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }} />
              )}
              <span aria-hidden="true" className="relative font-mono text-sm leading-none">{item.icon}</span>
              <span className="relative mt-1">{sectionLabels[item.id]}</span>
            </a>
          ))}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            aria-label={t('Open navigation menu', 'Navigationsmenü öffnen')}
            aria-expanded={isMobileMenuOpen}
            className={`tactile relative flex min-h-12 min-w-[3.75rem] flex-col items-center justify-center rounded-full px-2 text-[10px] font-medium ${['writing', 'skills', 'certificates', 'contact'].includes(activeNav) ? 'text-ink' : 'text-muted'}`}
          >
            <span aria-hidden="true" className="font-mono text-sm leading-none">☰</span>
            <span className="mt-1">{t('More', 'Mehr')}</span>
          </button>
        </div>
      </motion.nav>

      {/* Back to top */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })}
            aria-label={t('Back to top', 'Nach oben')}
            initial={reducedMotion ? false : { opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="tactile fixed bottom-8 right-8 z-40 hidden h-11 w-11 lg:grid place-items-center rounded-full border border-line bg-surface text-ink shadow-xl backdrop-blur-xl transition-colors hover:text-ink"
          >
            ↑
          </motion.button>
        )}
      </AnimatePresence>

      {/* Mobile menu: bottom sheet */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            className="fixed inset-0 z-[60] lg:hidden"
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.2 }}
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={t('Site navigation', 'Seitennavigation')}
              initial={reducedMotion ? false : { y: '100%' }}
              animate={{ y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { y: '100%' }}
              transition={reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 360, damping: 36 }}
              drag={reducedMotion ? false : 'y'}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(event, info) => { if (info.offset.y > 90 || info.velocity.y > 500) setIsMobileMenuOpen(false); }}
              onClick={(event) => event.stopPropagation()}
              onKeyDown={(event) => {
                if (event.key !== 'Tab') return;
                const focusable = event.currentTarget.querySelectorAll('button, a[href]');
                const first = focusable[0];
                const last = focusable[focusable.length - 1];
                if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
                else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
              }}
              className="bottom-nav absolute inset-x-0 bottom-0 max-h-[85svh] overflow-y-auto rounded-t-[2rem] border-t border-line bg-gradient-to-b from-surface to-mist px-5 pt-3 shadow-[0_14px_44px_rgba(61,109,255,0.16)]"
            >
              <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" aria-hidden="true" />
              <div className="flex items-center justify-between pb-4">
                <div>
                  <p className="font-mono text-sm font-bold tracking-[0.18em] text-ink">ADRIKA</p>
                  <p className="mt-1 text-[11px] text-muted">M.Sc. AI · USI Lugano</p>
                </div>
                <button
                  type="button"
                  autoFocus
                  onClick={() => setIsMobileMenuOpen(false)}
                  aria-label={t('Close navigation menu', 'Navigationsmenü schließen')}
                  className="tactile grid h-11 w-11 place-items-center rounded-full border border-line bg-mist text-lg text-soft"
                >
                  ×
                </button>
              </div>
              <nav className="grid grid-cols-2 gap-2" aria-label={t('Mobile navigation', 'Mobile Navigation')}>
                {Object.entries(sectionLabels).map(([tab, label], index) => (
                  <motion.a
                    key={tab}
                    href={`#${tab}`}
                    onClick={(event) => navigateToSection(event, tab)}
                    aria-current={activeNav === tab ? 'location' : undefined}
                    initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: reducedMotion ? 0 : 0.05 + index * 0.035, duration: reducedMotion ? 0 : 0.22 }}
                    className={`tactile flex min-h-14 items-center gap-3 rounded-2xl border px-4 font-mono text-sm uppercase tracking-wide ${activeNav === tab ? 'border-accent-400/40 bg-accent-600/10 text-ink' : 'border-line bg-mist text-soft'}`}
                  >
                    <span className="text-[10px] text-link">0{index + 1}</span>
                    {label}
                  </motion.a>
                ))}
              </nav>
              <div className="grid grid-cols-2 gap-2 py-4">
                <button type="button" onClick={() => { setIsMobileMenuOpen(false); setIsPaletteOpen(true); setPaletteQuery(''); }} className="tactile min-h-12 rounded-2xl border border-line font-mono text-xs text-soft">{t('Search · ⌘K', 'Suchen · ⌘K')}</button>
                <button type="button" onClick={() => { setIsMobileMenuOpen(false); setIsResumeOpen(true); }} className="tactile min-h-12 rounded-2xl bg-gradient-to-b from-accent-600 to-accent-600 font-mono text-xs font-semibold text-white">{t('Resume / CV', 'Lebenslauf')}</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isPaletteOpen && (
          <motion.div
            className="fixed inset-0 z-[80] flex items-start justify-center bg-black/60 px-4 pt-[12vh] backdrop-blur-md"
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.16 }}
            onMouseDown={(event) => { if (event.target === event.currentTarget) setIsPaletteOpen(false); }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="command-palette-title"
              initial={reducedMotion ? false : { opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: reducedMotion ? 0 : 0.18 }}
              className="w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_14px_44px_rgba(61,109,255,0.16)] backdrop-blur-2xl"
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown') { event.preventDefault(); setSelectedCommand((index) => Math.min(index + 1, filteredCommands.length - 1)); }
                if (event.key === 'ArrowUp') { event.preventDefault(); setSelectedCommand((index) => Math.max(index - 1, 0)); }
                if (event.key === 'Enter' && filteredCommands[selectedCommand]) { event.preventDefault(); runPaletteCommand(filteredCommands[selectedCommand]); }
                if (event.key === 'Tab') {
                  const focusable = event.currentTarget.querySelectorAll('input, button:not([tabindex="-1"])');
                  const first = focusable[0];
                  const last = focusable[focusable.length - 1];
                  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
                  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
                }
              }}
            >
              <h2 id="command-palette-title" className="sr-only">{t('Portfolio command palette', 'Portfolio-Befehlspalette')}</h2>
              <label className="flex items-center gap-3 border-b border-line px-4 py-4 sm:px-5">
                <span aria-hidden="true" className="text-lg text-link">⌕</span>
                <input
                  ref={paletteInputRef}
                  role="combobox"
                  aria-expanded="true"
                  aria-controls="portfolio-command-list"
                  aria-activedescendant={filteredCommands.length ? `portfolio-command-${selectedCommand}` : undefined}
                  aria-label={t('Search sections, projects, and actions', 'Bereiche, Projekte und Aktionen suchen')}
                  value={paletteQuery}
                  onChange={(event) => setPaletteQuery(event.target.value)}
                  placeholder={t('Search sections, projects, CV…', 'Bereiche, Projekte, Lebenslauf suchen…')}
                  className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
                />
                <kbd className="hidden rounded-md border border-line px-2 py-1 text-[10px] text-muted sm:inline">ESC</kbd>
                <button type="button" aria-label={t('Close command palette', 'Befehlspalette schließen')} onClick={() => setIsPaletteOpen(false)} className="flex h-8 w-8 items-center justify-center rounded-lg border border-line text-muted transition-colors hover:bg-tint hover:text-ink">×</button>
              </label>
              <div id="portfolio-command-list" role="listbox" aria-label={t('Navigation commands', 'Navigationsbefehle')} className="max-h-[55vh] overflow-y-auto p-2">
                {filteredCommands.length ? filteredCommands.map((item, index) => (
                  <button
                    id={`portfolio-command-${index}`}
                    key={item.label}
                    type="button"
                    tabIndex={-1}
                    role="option"
                    aria-selected={selectedCommand === index}
                    onMouseEnter={() => setSelectedCommand(index)}
                    onClick={() => runPaletteCommand(item)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-sm transition-colors ${selectedCommand === index ? 'bg-accent-400/10 text-ink' : 'text-soft hover:bg-tint'}`}
                  >
                    <span>{item.label}</span>
                    <span className="text-xs text-muted">{item.href?.startsWith('#') ? '↵' : '↗'}</span>
                  </button>
                )) : <p className="px-3 py-8 text-center text-sm text-muted">{t('No matching commands.', 'Keine passenden Befehle.')}</p>}
              </div>
              <div className="flex items-center justify-between border-t border-line px-4 py-3 text-[10px] text-muted sm:px-5">
                <span>{t('Navigate with ↑ ↓ · select with Enter', 'Navigation mit ↑ ↓ · Auswahl mit Enter')}</span>
                <span className="font-mono">{t('PORTFOLIO', 'PORTFOLIO')}</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <HeroStage t={t} focusAreas={heroFocusAreas} onNavigate={navigateToSection} onOpenResume={() => setIsResumeOpen(true)} />

      <div className="relative z-10 mx-auto max-w-6xl space-y-24 px-4 pb-28 sm:space-y-32 sm:px-6">
        {/* SECTION: SELECTED WORK */}
        <section id="projects" className="space-y-10 pt-12 scroll-mt-28">
          <SectionHeading
            title={t('Things I’ve made', 'Was ich gemacht habe')}
            note={t('mistakes included', 'Fehler inklusive')}
            intro={t('Coursework, a hackathon, and things I built because I wanted to know the answer. Open one to see what worked and what didn’t.', 'Studienprojekte, ein Hackathon und Dinge, deren Antwort ich selbst wissen wollte. Jedes Projekt zeigt, was funktioniert hat und was nicht.')}
          />
          <ProjectShowcase language={language} />
        </section>

        {/* SECTION: WRITING */}
        <section id="writing" className="space-y-10 pt-12 scroll-mt-28">
          <SectionHeading
            title={t('Things I wrote down', 'Was ich aufgeschrieben habe')}
            note={t('short ones', 'kurz gehalten')}
          />
          <WritingList posts={posts} language={language} />
        </section>

        {/* SECTION: PORTFOLIO TERMINAL */}
        <section id="terminal" className="space-y-10 pt-12 scroll-mt-28">
          <SectionHeading
            title={t('Poke around', 'Probier es aus')}
            note={t('it’s a real terminal, sort of', 'fast ein echtes Terminal')}
            intro={t('Type a command or tap one of the suggestions to replay my log-triage run, compare inference speeds, or look at the LoRA ranks.', 'Tippe einen Befehl oder wähle einen Vorschlag: Log-Triage-Lauf abspielen, Inferenzgeschwindigkeit vergleichen oder LoRA-Ränge ansehen.')}
          />
          <div className="max-w-4xl">
            <PortfolioTerminal
              language={language}
              onOpenResume={() => setIsResumeOpen(true)}
              onNavigate={(section) => navigateToSection(null, section)}
              onLanguageChange={(lang) => setLanguage(lang)}
            />
          </div>
        </section>

        {/* SECTION: ABOUT ME */}
        <section id="about" className="space-y-10 pt-12 scroll-mt-28">
          <SectionHeading
            title={t('A bit more about me', 'Mehr über mich')}
          />

          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-16">
            <div className="max-w-2xl space-y-5 text-base leading-relaxed text-soft sm:text-lg">
              <p>{t('I studied computer science at UPES in Dehradun, India, specialising in AI and machine learning. Now I’m in Lugano for my master’s.', 'Ich habe Informatik an der UPES in Dehradun, Indien, studiert, mit Schwerpunkt KI und maschinelles Lernen. Jetzt bin ich für meinen Master in Lugano.')}</p>
              <p>
                {t('That all-black astronomy project is still on this site. The detection scores turned out to be placeholders too, so I wrote a', 'Das schwarze Astronomieprojekt ist immer noch auf dieser Seite. Auch die Erkennungswerte waren nur Platzhalter, deshalb gibt es ein')}{' '}
                <a href={projectHref('astronomical-image-processing', language)} className="font-medium text-link underline underline-offset-4 hover:text-link">{t('post-mortem', 'Post-Mortem')}</a>{' '}
                {t('instead of hiding it.', 'statt einer Ausrede.')}
              </p>
              <p>
                {t('Since then I’ve benchmarked vLLM on a single Tesla T4, served LoRA adapters from one engine, and built a firewall for coding agents. I publish the', 'Seitdem habe ich vLLM auf einer einzelnen Tesla T4 gemessen, LoRA-Adapter über eine Engine bereitgestellt und eine Firewall für Coding-Agenten gebaut. Ich veröffentliche die')}{' '}
                <a href="https://github.com/adriennie/vllm-pagedattention-benchmark" target="_blank" rel="noreferrer" className="font-medium text-link underline underline-offset-4 hover:text-link">{t('notebooks and raw results', 'Notebooks und Rohdaten')}</a>
                {t(', and say what I didn’t measure. For that benchmark, it was GPU memory.', ' und sage dazu, was ich nicht gemessen habe. Bei diesem Benchmark war es der GPU-Speicher.')}
              </p>
              <p>{t('I also spent a summer building RAG prototypes with Gemini and Vertex AI, as an intern with NASSCOM FutureSkills.', 'Außerdem habe ich einen Sommer lang im Praktikum bei NASSCOM FutureSkills RAG-Prototypen mit Gemini und Vertex AI gebaut.')}</p>
            </div>

            <dl className="h-fit rotate-1 space-y-4 bg-tone-amber p-6 text-base text-ink shadow-[0_10px_28px_rgba(14,28,64,0.12)]">
              {[
                [t('I speak', 'Ich spreche'), t('English (B2), and a little German (A1)', 'Englisch (B2) und ein wenig Deutsch (A1)')],
                [t('My B.Tech', 'Mein B.Tech'), t('7.91 out of 10', '7,91 von 10')],
                [t('Certified', 'Zertifiziert'), 'Azure AI Engineer (AI-102)'],
              ].map(([term, detail]) => (
                <div key={term}>
                  <dt className="font-hand text-xl font-bold">{term}</dt>
                  <dd>{detail}</dd>
                </div>
              ))}
            </dl>
          </div>

          <CareerTimeline events={localizedTimelineEvents} heading={t('How I got here', 'Mein Weg bisher')} />
        </section>

        {/* SECTION: SKILLS */}
        <section id="skills" className="space-y-10 pt-12 scroll-mt-28">
          <SectionHeading
            title={t('What I work with', 'Womit ich arbeite')}
            intro={t('Pick one to see where I’ve used it.', 'Wähle etwas aus, um zu sehen, wo ich es benutzt habe.')}
          />
          <SkillConstellation language={language} />
        </section>

        {/* SECTION: CERTIFICATES & ACHIEVEMENTS */}
        <section id="certificates" className="space-y-10 pt-12 scroll-mt-28">
          <SectionHeading
            title={t('Certificates and hackathons', 'Zertifikate und Hackathons')}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
            <div className="p-6 rounded-3xl border border-line bg-surface backdrop-blur-xl space-y-4">
              <h3 className="text-lg font-bold text-link font-mono">{t('Certificates', 'Zertifikate')}</h3>
              <div className="space-y-3">
                {certificatesList.map((cert, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-mist border border-accent-500/20 text-xs space-y-1">
                    <div className="font-bold text-ink">{cert.name}</div>
                    <div className="text-muted font-mono flex items-center justify-between gap-2">
                      <span>{cert.issuer} · {cert.date}</span>
                      {cert.credential && (
                        <span className="text-[10px] text-link font-mono">ID: {cert.credential}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-3xl border border-line bg-surface backdrop-blur-xl space-y-4">
              <h3 className="text-lg font-bold text-link font-mono">{t('Achievements & Hackathons', 'Auszeichnungen & Hackathons')}</h3>
              <div className="space-y-3">
                {achievementsList.map((ach, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-mist border border-accent-500/20 text-xs space-y-1">
                    <div className="font-bold text-ink">{ach.title}</div>
                    <div className="text-muted font-mono">{language === 'de' ? (idx === 0 ? 'Runde 2 erreicht (Rang: 2083 / 6138)' : idx === 1 ? 'Nationales Halbfinale' : 'Finalistin; Innovationsförderung in Höhe von ₹50.000 erhalten') : ach.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

      </div>

      {/* SECTION: CONTACT. Closes the page on the same blue stage it opened with. */}
      <div className="rounded-t-[2.5rem] bg-gradient-to-b from-stage-from to-stage-to text-white sm:rounded-t-[4rem]">
        <section id="contact" className="mx-auto max-w-6xl scroll-mt-20 space-y-12 px-4 pb-20 pt-24 sm:px-6">
          <div className="space-y-6">
            <p className="-rotate-3 font-hand text-2xl font-bold sm:text-3xl">{t('that’s me. what about you?', 'das bin ich. und du?')}</p>
            <h2 className="font-display text-[clamp(3rem,11vw,8.5rem)] font-semibold leading-[0.88] tracking-[-0.045em] text-white">
              <MaskReveal>{t('Say hi', 'Sag hallo')}</MaskReveal>
            </h2>
            <p className="max-w-xl text-base leading-relaxed text-white">{t('I’m looking for research collaborations, engineering roles and studentships in and around Lugano. Questions about a project here are welcome too.', 'Ich suche Forschungskooperationen, Entwicklungs- und Studierendenstellen in und um Lugano. Fragen zu einem Projekt sind genauso willkommen.')}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Magnetic>
              <button type="button" onClick={copyEmail} className="tactile group inline-flex min-h-14 items-center gap-3 rounded-full bg-white px-6 text-sm font-bold text-accent-700 transition-colors hover:bg-accent-100" aria-live="polite">
                <span>adrika.pradhan@usi.ch</span>
                <span className="relative grid h-7 w-7 place-items-center rounded-full bg-accent-600 text-xs text-white">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span key={emailCopied ? 'done' : 'copy'} initial={reducedMotion ? false : { scale: 0.4, opacity: 0, rotate: -40 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} exit={{ scale: 0.4, opacity: 0 }} transition={{ duration: 0.18 }}>
                      {emailCopied ? '✓' : '⧉'}
                    </motion.span>
                  </AnimatePresence>
                </span>
                <span className="sr-only">{emailCopied ? t('Email copied', 'E-Mail kopiert') : t('Copy email address', 'E-Mail-Adresse kopieren')}</span>
              </button>
            </Magnetic>
            <Magnetic>
              <a href="https://github.com/adriennie" target="_blank" rel="noreferrer" className="tactile inline-flex min-h-14 items-center rounded-full border border-white/60 px-6 text-sm font-medium transition-colors hover:bg-surface/15">GitHub ↗</a>
            </Magnetic>
            <Magnetic>
              <a href="https://www.linkedin.com/in/adrika-pradhan-3a92622ba/" target="_blank" rel="noreferrer" className="tactile inline-flex min-h-14 items-center rounded-full border border-white/60 px-6 text-sm font-medium transition-colors hover:bg-surface/15">LinkedIn ↗</a>
            </Magnetic>
            <Magnetic>
              <button type="button" onClick={() => setIsResumeOpen(true)} className="tactile inline-flex min-h-14 items-center rounded-full border border-white/60 px-6 text-sm font-medium transition-colors hover:bg-surface/15">{t('My CV', 'Mein Lebenslauf')}</button>
            </Magnetic>
          </div>

          <details className="group max-w-2xl rounded-3xl border border-line bg-surface open:pb-2">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-6 font-mono text-xs text-ink hover:text-link">
              {t('Or write a message here', 'Oder hier eine Nachricht schreiben')}
              <span className="text-link transition-transform group-open:rotate-45" aria-hidden="true">+</span>
            </summary>
            <div className="px-6 pb-4">
              {emailDraftRequested ? (
                <p className="py-6 text-sm text-ink">{t('Your email app should open with the message ready. If it didn’t, email', 'Dein E-Mail-Programm sollte sich mit der Nachricht öffnen. Falls nicht, schreib an')} <a className="text-link underline" href="mailto:adrika.pradhan@usi.ch">adrika.pradhan@usi.ch</a>.</p>
              ) : (
                <form onSubmit={handleContactSubmit} className="grid gap-3 sm:grid-cols-2">
                  <label className="sr-only" htmlFor="contact-name">{t('Your name', 'Dein Name')}</label>
                  <input id="contact-name" type="text" required autoComplete="name" placeholder={t('Your name', 'Dein Name')} value={contactForm.name} onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })} className="min-h-12 rounded-2xl border border-line bg-mist px-4 text-sm text-ink outline-none transition-colors focus:border-accent-500" />
                  <label className="sr-only" htmlFor="contact-email">{t('Your email', 'Deine E-Mail-Adresse')}</label>
                  <input id="contact-email" type="email" required autoComplete="email" placeholder={t('Your email', 'Deine E-Mail-Adresse')} value={contactForm.email} onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })} className="min-h-12 rounded-2xl border border-line bg-mist px-4 text-sm text-ink outline-none transition-colors focus:border-accent-500" />
                  <label className="sr-only" htmlFor="contact-message">{t('Your message', 'Deine Nachricht')}</label>
                  <textarea id="contact-message" rows="4" required placeholder={t('Your message', 'Deine Nachricht')} value={contactForm.message} onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })} className="contact-message rounded-2xl border border-line bg-mist px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-accent-500 sm:col-span-2" />
                  <button type="submit" className="tactile min-h-12 rounded-2xl bg-gradient-to-r from-accent-600 to-neon-600 font-mono text-xs font-bold text-white sm:col-span-2">{t('Open email draft ↗', 'E-Mail-Entwurf öffnen ↗')}</button>
                </form>
              )}
            </div>
          </details>
          <p className="font-mono text-[11px] text-white"><a href="tel:+41767516652" className="hover:underline">+41 767516652</a> · Lugano, CH</p>
        </section>

      {/* Global Page Footer */}
      <footer className="border-t border-white/25 py-12 pb-28 text-xs text-white lg:pb-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center sm:text-left">
            <p className="font-hand text-xl font-bold">Adrika Pradhan</p>
            <p className="text-[11px] text-white">
              {t('M.Sc. Artificial Intelligence · USI Lugano, Switzerland', 'M.Sc. Künstliche Intelligenz · USI Lugano, Schweiz')}
            </p>
            {goatcounterCode && (
              <p className="text-[11px] text-white">
                {t('Visits are counted without cookies, using', 'Besuche werden ohne Cookies gezählt, mit')} <a href="https://www.goatcounter.com/help/privacy" target="_blank" rel="noreferrer" className="underline">GoatCounter</a>.
              </p>
            )}
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <a href="https://github.com/adriennie" target="_blank" rel="noreferrer" className="hover:underline transition-colors">GitHub ↗</a>
            <a href="https://www.linkedin.com/in/adrika-pradhan-3a92622ba/" target="_blank" rel="noreferrer" className="hover:underline transition-colors">LinkedIn ↗</a>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })}
              className="hover:underline transition-colors ml-2"
            >
              ↑ {t('Top', 'Nach oben')}
            </button>
          </div>
        </div>
      </footer>
      </div>

      {/* Resume Modal */}
      <AnimatePresence>
        {isResumeOpen && (
          <motion.div 
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
            role="presentation"
            onClick={() => setIsResumeOpen(false)}
          >
            <motion.div 
              initial={reducedMotion ? false : { scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="resume-modal-title"
              onKeyDown={(event) => {
                if (event.key !== 'Tab') return;
                const focusable = event.currentTarget.querySelectorAll('button, a[href]');
                const first = focusable[0];
                const last = focusable[focusable.length - 1];
                if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
                else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
              }}
              className="bg-surface border border-accent-500/30 rounded-3xl max-w-5xl w-full p-6 space-y-6 shadow-2xl relative"
            >
              <div className="flex items-center justify-between border-b border-line pb-4">
                <div>
                  <h3 id="resume-modal-title" className="text-xl font-bold text-ink">{t('Adrika Pradhan — Resume', 'Adrika Pradhan — Lebenslauf')}</h3>
                  <p className="text-xs text-link font-mono mt-0.5">{t('M.Sc. Artificial Intelligence, USI Lugano', 'M.Sc. Künstliche Intelligenz, USI Lugano')}</p>
                </div>
                <button 
                  autoFocus
                  type="button"
                  aria-label={t('Close résumé', 'Lebenslauf schließen')}
                  onClick={() => setIsResumeOpen(false)}
                  className="p-2 text-muted hover:text-ink rounded-xl bg-mist transition-colors"
                >
                  ✕
                </button>
              </div>

              <iframe src={`${BASE_URL}resume.pdf#view=FitH`} title={t('Adrika Pradhan resume PDF', 'Lebenslauf von Adrika Pradhan als PDF')} className="h-[65vh] w-full rounded-xl bg-surface" />

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-line">
                <button 
                  type="button"
                  onClick={() => setIsResumeOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-mono text-muted hover:text-ink"
                >
                  {t('Close', 'Schließen')}
                </button>
                <a 
                  href={`${BASE_URL}resume.pdf`} 
                  download 
                  className="px-4 py-2 rounded-xl text-xs font-mono font-medium bg-accent-600 text-white font-bold hover:bg-accent-400 transition-colors flex items-center gap-2"
                >
                  {t('Download PDF ↗', 'PDF herunterladen ↗')}
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
