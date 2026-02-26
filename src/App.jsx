import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import {
  MessageSquare,
  Globe,
  Zap,
  Clock,
  X,
  Menu,
  Check,
  Mail,
  Bot,
  Palette,
  Plug,
  GraduationCap,
  HeadphonesIcon,
  RefreshCw,
  PhoneOff,
  WifiOff,
  ChevronRight,
  Send,
  ArrowDown,
  Sparkles,
  MonitorSmartphone,
} from "lucide-react";

/* ═══════════════════════════════════════
   HOOKS
   ═══════════════════════════════════════ */

function usePrefersReducedMotion() {
  const [r, setR] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setR(mq.matches);
    const h = (e) => setR(e.matches);
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, []);
  return r;
}

function useCountUp(end, duration = 2200, ref) {
  const [count, setCount] = useState(0);
  const inView = useInView(ref, { once: true, margin: "-50px" });
  useEffect(() => {
    if (!inView) return;
    let s = null, f;
    const step = (ts) => {
      if (!s) s = ts;
      const p = Math.min((ts - s) / duration, 1);
      setCount(Math.round((1 - Math.pow(1 - p, 3)) * end));
      if (p < 1) f = requestAnimationFrame(step);
    };
    f = requestAnimationFrame(step);
    return () => cancelAnimationFrame(f);
  }, [end, duration, inView]);
  return count;
}

/* ═══════════════════════════════════════
   NETWORK CANVAS
   ═══════════════════════════════════════ */

function NetworkCanvas() {
  const canvasRef = useRef(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId, nodes = [];
    const COUNT = 55, DIST = 150;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const { width: w, height: h } = canvas.getBoundingClientRect();
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const init = () => {
      const { width: w, height: h } = canvas.getBoundingClientRect();
      nodes = Array.from({ length: COUNT }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 1.8 + 0.8, g: Math.random() < 0.28,
      }));
    };

    const draw = () => {
      const { width: w, height: h } = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, w, h);
      if (!reduced) {
        nodes.forEach((n) => {
          n.x += n.vx; n.y += n.vy;
          if (n.x < 0 || n.x > w) n.vx *= -1;
          if (n.y < 0 || n.y > h) n.vy *= -1;
        });
      }
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < DIST) {
            const a = (1 - d / DIST) * 0.14;
            const green = nodes[i].g && nodes[j].g;
            ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.strokeStyle = green ? `rgba(52,211,153,${a * 1.6})` : `rgba(59,130,246,${a})`;
            ctx.lineWidth = 0.7; ctx.stroke();
          }
        }
      }
      nodes.forEach((n) => {
        const gr = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r * 5);
        gr.addColorStop(0, n.g ? "rgba(16,185,129,0.22)" : "rgba(59,130,246,0.18)");
        gr.addColorStop(1, "transparent");
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r * 5, 0, Math.PI * 2); ctx.fillStyle = gr; ctx.fill();
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = n.g ? "rgba(52,211,153,0.7)" : "rgba(96,165,250,0.5)"; ctx.fill();
      });
      animId = requestAnimationFrame(draw);
    };

    resize(); init(); draw();
    const onR = () => { resize(); init(); };
    window.addEventListener("resize", onR);
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", onR); };
  }, [reduced]);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />;
}

/* ═══════════════════════════════════════
   REUSABLE COMPONENTS
   ═══════════════════════════════════════ */

function Section({ id, children, className = "", dark = false }) {
  return (
    <section id={id} className={`relative py-20 md:py-28 px-4 sm:px-6 lg:px-8 overflow-hidden ${dark ? "bg-[#0B1F3A]" : "bg-[#0E2A4A]"} ${className}`}>
      <div className="relative z-10 max-w-6xl mx-auto">{children}</div>
    </section>
  );
}

function FadeIn({ children, delay = 0, className = "", y = 40 }) {
  const reduced = usePrefersReducedMotion();
  return (
    <motion.div initial={reduced ? {} : { opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }} className={className}>
      {children}
    </motion.div>
  );
}

/* Section title with green accent on last word(s) */
function SectionTitle({ tag, title, greenText, subtitle }) {
  return (
    <FadeIn className="text-center mb-14">
      {tag && (
        <span className="inline-block mb-4 px-5 py-1.5 rounded-full text-xs font-bold tracking-[0.15em] uppercase border border-emerald-500/25 text-emerald-400 bg-emerald-500/[0.07]">
          {tag}
        </span>
      )}
      <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold leading-tight">
        <span className="text-white">{title} </span>
        {greenText && <span className="text-emerald-400">{greenText}</span>}
      </h2>
      {subtitle && <p className="mt-4 text-base md:text-lg text-blue-200/60 max-w-2xl mx-auto leading-relaxed">{subtitle}</p>}
    </FadeIn>
  );
}

function FeatureCard({ icon: Icon, title, description, delay = 0 }) {
  return (
    <FadeIn delay={delay}>
      <div className="group relative h-full rounded-2xl border border-white/[0.06] bg-white/[0.03] backdrop-blur-sm p-7 transition-all duration-300 hover:border-emerald-500/20 hover:bg-white/[0.05] hover:shadow-[0_0_30px_rgba(16,185,129,0.06)]">
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/20 to-blue-500/20 text-emerald-400 transition-colors group-hover:text-emerald-300"><Icon size={24} /></div>
        <h3 className="mb-2 text-lg font-semibold text-white">{title}</h3>
        <p className="text-sm leading-relaxed text-blue-200/60">{description}</p>
      </div>
    </FadeIn>
  );
}

function KpiCard({ value, suffix = "", label, delay = 0 }) {
  const ref = useRef(null);
  const count = useCountUp(parseInt(value), 2200, ref);
  return (
    <FadeIn delay={delay}>
      <div ref={ref} className="group relative text-center p-8 rounded-2xl border border-white/[0.06] bg-white/[0.03] backdrop-blur-sm transition-all duration-300 hover:border-emerald-500/20 hover:shadow-[0_0_40px_rgba(16,185,129,0.08)]">
        <div className="text-5xl md:text-6xl font-extrabold bg-gradient-to-r from-emerald-400 to-emerald-300 bg-clip-text text-transparent group-hover:drop-shadow-[0_0_12px_rgba(52,211,153,0.4)]">{count}{suffix}</div>
        <p className="mt-3 text-sm text-blue-200/60 font-medium">{label}</p>
      </div>
    </FadeIn>
  );
}

function Stepper({ steps }) {
  return (
    <div className="grid md:grid-cols-4 gap-6">
      {steps.map((s, i) => (
        <FadeIn key={i} delay={i * 0.12}>
          <div className="relative text-center group">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 text-white font-bold text-lg shadow-lg shadow-emerald-500/20 transition-transform group-hover:scale-110">{i + 1}</div>
            {i < steps.length - 1 && <div className="hidden md:block absolute top-7 left-[calc(50%+36px)] w-[calc(100%-72px)] h-px bg-gradient-to-r from-emerald-500/40 to-transparent" />}
            <h4 className="text-base font-semibold text-white mb-1">{s.title}</h4>
            <p className="text-sm text-blue-200/60">{s.desc}</p>
          </div>
        </FadeIn>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════
   TOAST & DEMO MODAL
   ═══════════════════════════════════════ */

function Toast({ message, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 4000); return () => clearTimeout(t); }, [onClose]);
  return (
    <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }}
      className="fixed bottom-6 right-6 z-[100] flex items-center gap-3 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-medium text-white shadow-xl shadow-emerald-600/30">
      <Check size={18} />{message}
    </motion.div>
  );
}

function DemoModal({ isOpen, onClose }) {
  const [form, setForm] = useState({ name: "", club: "", email: "", whatsapp: "", message: "" });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [toast, setToast] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Nombre requerido";
    if (!form.club.trim()) e.club = "Club requerido";
    if (!form.email.trim()) e.email = "Email requerido";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Email inválido";
    return e;
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (!Object.keys(errs).length) {
      setSubmitted(true); setToast(true);
      setTimeout(() => { onClose(); setSubmitted(false); setForm({ name: "", club: "", email: "", whatsapp: "", message: "" }); }, 2000);
    }
  };

  const ch = (f) => (e) => { setForm((p) => ({ ...p, [f]: e.target.value })); if (errors[f]) setErrors((p) => ({ ...p, [f]: undefined })); };

  useEffect(() => {
    if (!isOpen) return;
    const h = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [isOpen, onClose]);

  const ic = (f) => `w-full rounded-xl border ${errors[f] ? "border-red-400/60" : "border-white/10"} bg-white/[0.05] px-4 py-3 text-sm text-white placeholder-blue-200/40 outline-none transition-colors focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30`;

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose} aria-modal="true" role="dialog" aria-label="Solicitar demostración">
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }} className="relative w-full max-w-lg rounded-2xl border border-white/[0.08] bg-[#0E2A4A] p-7 shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <button onClick={onClose} className="absolute top-4 right-4 text-blue-200/40 hover:text-white transition-colors" aria-label="Cerrar modal"><X size={20} /></button>
              <h3 className="text-xl font-bold text-white mb-1">Solicitar demostración</h3>
              <p className="text-sm text-blue-200/60 mb-6">Completá el formulario y te contactamos.</p>
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div><input type="text" placeholder="Nombre y apellido *" value={form.name} onChange={ch("name")} className={ic("name")} aria-label="Nombre y apellido" aria-required="true" />{errors.name && <p className="mt-1 text-xs text-red-400">{errors.name}</p>}</div>
                <div><input type="text" placeholder="Nombre del club *" value={form.club} onChange={ch("club")} className={ic("club")} aria-label="Nombre del club" aria-required="true" />{errors.club && <p className="mt-1 text-xs text-red-400">{errors.club}</p>}</div>
                <div><input type="email" placeholder="Email *" value={form.email} onChange={ch("email")} className={ic("email")} aria-label="Email" aria-required="true" />{errors.email && <p className="mt-1 text-xs text-red-400">{errors.email}</p>}</div>
                <input type="tel" placeholder="WhatsApp (opcional)" value={form.whatsapp} onChange={ch("whatsapp")} className={ic("whatsapp")} aria-label="WhatsApp" />
                <textarea placeholder="Mensaje (opcional)" rows={3} value={form.message} onChange={ch("message")} className={ic("message") + " resize-none"} aria-label="Mensaje" />
                <button type="submit" disabled={submitted} className="w-full rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-semibold text-white transition-all hover:bg-emerald-400 hover:shadow-[0_0_24px_rgba(16,185,129,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0E2A4A] disabled:opacity-50">
                  {submitted ? "Enviado ✓" : "Enviar solicitud"}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>{toast && <Toast message="¡Listo! Te contactaremos pronto." onClose={() => setToast(false)} />}</AnimatePresence>
    </>
  );
}

/* ═══════════════════════════════════════
   NAVBAR — clean, links only, green underline
   ═══════════════════════════════════════ */

function Navbar({ onDemo }) {
  const [scrolled, setScrolled] = useState(false);
  const [mob, setMob] = useState(false);
  const [active, setActive] = useState("");

  const links = [
    { label: "Desafío", href: "#desafio" }, { label: "Solución", href: "#solucion" },
    { label: "Servicios", href: "#servicios" }, { label: "Beneficios", href: "#beneficios" },
    { label: "Proceso", href: "#proceso" }, { label: "Contacto", href: "#contacto" },
  ];

  useEffect(() => { const h = () => setScrolled(window.scrollY > 40); window.addEventListener("scroll", h, { passive: true }); return () => window.removeEventListener("scroll", h); }, []);

  useEffect(() => {
    const obs = new IntersectionObserver((es) => { es.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }); }, { rootMargin: "-30% 0px -60% 0px" });
    links.forEach((l) => { const el = document.getElementById(l.href.slice(1)); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, []);

  const go = (href) => { setMob(false); document.querySelector(href)?.scrollIntoView({ behavior: "smooth" }); };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-[#0B1F3A]/80 backdrop-blur-xl shadow-lg shadow-black/10 border-b border-white/[0.04]" : "bg-transparent"}`} role="navigation" aria-label="Main navigation">
      <div className="max-w-6xl mx-auto flex items-center justify-between px-4 sm:px-6 h-16 md:h-[72px]">
        {/* Logo */}
        <a href="#" className="flex items-center gap-2.5 text-white font-bold text-xl tracking-tight" aria-label="CLUBOT Home">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-blue-500">
            <Bot size={18} className="text-white" />
          </div>
          CLUBOT
        </a>

        {/* Desktop links — centered, clean, with green underline */}
        <div className="hidden lg:flex items-center gap-8">
          {links.map((l) => (
            <button key={l.href} onClick={() => go(l.href)}
              className={`relative pb-1 text-sm font-medium transition-colors hover:text-white ${active === l.href.slice(1) ? "text-white" : "text-blue-200/50"}`}>
              {l.label}
              {active === l.href.slice(1) && (
                <motion.div layoutId="navInd" className="absolute -bottom-0.5 left-0 right-0 h-[3px] rounded-full bg-emerald-400" transition={{ type: "spring", stiffness: 400, damping: 30 }} />
              )}
            </button>
          ))}
        </div>

        {/* CTA button — desktop only */}
        <button onClick={onDemo} className="hidden lg:inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-emerald-400 hover:shadow-[0_0_20px_rgba(16,185,129,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400">
          Solicitar demostración
        </button>

        {/* Mobile hamburger */}
        <button className="lg:hidden text-white p-2" onClick={() => setMob(!mob)} aria-label="Toggle menu" aria-expanded={mob}>
          {mob ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <AnimatePresence>
        {mob && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="lg:hidden bg-[#0B1F3A]/95 backdrop-blur-xl border-t border-white/[0.04] overflow-hidden">
            <div className="px-4 py-4 space-y-1">
              {links.map((l) => <button key={l.href} onClick={() => go(l.href)} className={`block w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${active === l.href.slice(1) ? "text-emerald-400 bg-emerald-500/10" : "text-blue-200/60 hover:text-white hover:bg-white/[0.04]"}`}>{l.label}</button>)}
              <button onClick={() => { setMob(false); onDemo(); }} className="mt-2 w-full rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-white">Solicitar demostración</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

/* ═══════════════════════════════════════
   HERO — matching screenshot style
   ═══════════════════════════════════════ */

function Hero({ onDemo }) {
  return (
    <section id="hero" className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#0B1F3A]">
      <NetworkCanvas />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0B1F3A]/30 via-transparent to-[#0B1F3A] pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0B1F3A]/40 via-transparent to-[#0B1F3A]/40 pointer-events-none" />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-t from-emerald-500/[0.06] to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/4 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-blue-500/[0.05] to-transparent rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center pt-24 pb-16">
        <FadeIn>
          <div className="inline-flex items-center gap-2 mb-8 px-4 py-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 text-sm font-medium backdrop-blur-sm">
            <Sparkles size={14} /> Chatbot con IA + Página web moderna
          </div>
        </FadeIn>

        {/* H1 — two lines: white top, green/blue gradient bottom */}
        <FadeIn delay={0.1}>
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold leading-[1.1] tracking-tight">
            <span className="text-white">CLUBOT: Tecnología pensada</span>
            <br />
            <span className="bg-gradient-to-r from-emerald-400 via-emerald-300 to-blue-400 bg-clip-text text-transparent">
              desde adentro del club
            </span>
          </h1>
        </FadeIn>

        <FadeIn delay={0.2}>
          <p className="mt-7 text-base sm:text-lg md:text-xl text-blue-200/60 max-w-2xl mx-auto leading-relaxed">
            Mejorá la atención al socio y optimizá la gestión diaria con soluciones diseñadas para clubes que entienden tu realidad.
          </p>
        </FadeIn>

        {/* Buttons — matching screenshot: green filled + outlined */}
        <FadeIn delay={0.3}>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button onClick={onDemo}
              className="group flex items-center gap-2.5 rounded-xl bg-emerald-500 px-8 py-4 text-base font-semibold text-white transition-all hover:bg-emerald-400 hover:shadow-[0_0_30px_rgba(16,185,129,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400">
              Solicitar demostración
              <ChevronRight size={18} className="transition-transform group-hover:translate-x-0.5" />
            </button>
            <button onClick={() => document.getElementById("solucion")?.scrollIntoView({ behavior: "smooth" })}
              className="flex items-center gap-2.5 rounded-xl border-2 border-emerald-500/30 bg-transparent px-8 py-4 text-base font-semibold text-emerald-400 transition-all hover:border-emerald-500/50 hover:bg-emerald-500/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400">
              Ver cómo funciona
            </button>
          </div>
        </FadeIn>

        <FadeIn delay={0.45}>
          <div className="mt-14 flex flex-wrap items-center justify-center gap-3">
            {["Atención 24/7", "Integración total", "IA Conversacional"].map((b, i) => (
              <span key={i} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium text-blue-200/70 border border-white/[0.06] bg-white/[0.04] backdrop-blur-sm">
                <Check size={12} className="text-emerald-400" />{b}
              </span>
            ))}
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════
   FOOTER
   ═══════════════════════════════════════ */

function Footer() {
  return (
    <footer className="bg-[#071528] border-t border-white/[0.04] py-10 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2 text-white font-bold text-lg">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-blue-500"><Bot size={15} className="text-white" /></div>
          CLUBOT
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-4 text-sm text-blue-200/50">
          <a href="mailto:info@clubot.com" className="flex items-center gap-1.5 hover:text-emerald-400 transition-colors"><Mail size={14} /> info@clubot.com</a>
          <a href="https://www.clubot.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-emerald-400 transition-colors"><Globe size={14} /> www.clubot.com</a>
        </div>
        <p className="text-xs text-blue-200/30">© {new Date().getFullYear()} CLUBOT. Todos los derechos reservados.</p>
      </div>
    </footer>
  );
}

/* ═══════════════════════════════════════
   APP
   ═══════════════════════════════════════ */

export default function App() {
  const [modalOpen, setModalOpen] = useState(false);
  const openDemo = useCallback(() => setModalOpen(true), []);
  const closeDemo = useCallback(() => setModalOpen(false), []);

  return (
    <div className="min-h-screen bg-[#0B1F3A] text-white" style={{ fontFamily: "'DM Sans', 'Outfit', system-ui, sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;0,9..40,800&family=Outfit:wght@400;500;600;700;800&display=swap" rel="stylesheet" />

      <Navbar onDemo={openDemo} />
      <Hero onDemo={openDemo} />

      {/* ── Desafío ── */}
      <Section id="desafio" dark>
        <SectionTitle tag="El problema" title="El desafío" greenText="actual de los clubes" subtitle="La gestión diaria consume recursos que deberían ir a lo más importante: los socios." />
        <div className="grid md:grid-cols-3 gap-6">
          <FeatureCard icon={PhoneOff} title="Sobrecarga administrativa" description="Llamadas, WhatsApp y mails repetitivos que consumen horas de tu equipo cada día." delay={0} />
          <FeatureCard icon={Clock} title="Atención limitada" description="Fuera de horario y los fines de semana, los socios no tienen a quién consultar." delay={0.1} />
          <FeatureCard icon={WifiOff} title="Presencia digital débil" description="Web desactualizada que no refleja la identidad ni la actividad real del club." delay={0.2} />
        </div>
      </Section>

      {/* ── Solución ── */}
      <Section id="solucion">
        <SectionTitle tag="La solución" title="CLUBOT: La solución" greenText="integral" subtitle="Tecnología diseñada para clubes, no adaptada de otros rubros." />
        <div className="grid md:grid-cols-2 gap-10 items-center">
          <FadeIn>
            <div className="space-y-5">
              {[
                { icon: Bot, text: "Atención automatizada 24/7 con inteligencia artificial" },
                { icon: Globe, text: "Presencia digital profesional y moderna" },
                { icon: Plug, text: "Integración total entre todos los servicios" },
                { icon: Zap, text: "Reducción inmediata de carga operativa" },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-4 group">
                  <div className="flex-shrink-0 mt-0.5 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 transition-colors group-hover:bg-emerald-500/20"><item.icon size={20} /></div>
                  <p className="text-blue-100/80 text-base leading-relaxed">{item.text}</p>
                </div>
              ))}
            </div>
          </FadeIn>
          <FadeIn delay={0.15}>
            <div className="relative rounded-2xl border border-white/[0.06] bg-white/[0.03] p-6 backdrop-blur-sm overflow-hidden">
              <div className="aspect-[4/3] rounded-xl bg-gradient-to-br from-[#0B1F3A] to-[#1E3A8A] flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-blue-500/5" />
                <div className="text-center relative z-10">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-blue-500 mx-auto mb-4 shadow-xl shadow-emerald-500/20"><Bot size={32} className="text-white" /></div>
                  <p className="text-white font-semibold text-lg">CLUBOT</p>
                  <p className="text-blue-200/50 text-sm mt-1">Tu asistente virtual</p>
                </div>
                <div className="absolute bottom-4 left-4 right-4 space-y-2">
                  <div className="bg-white/[0.08] rounded-xl rounded-bl-sm px-4 py-2 text-xs text-blue-200/60 max-w-[70%]">¿Cuánto es la cuota social?</div>
                  <div className="bg-emerald-500/20 rounded-xl rounded-br-sm px-4 py-2 text-xs text-emerald-200 max-w-[80%] ml-auto">La cuota social vigente es de $15.000. ¿Querés saber las formas de pago?</div>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </Section>

      {/* ── Servicios ── */}
      <Section id="servicios" dark>
        <SectionTitle tag="Servicios" title="Dos soluciones, una" greenText="experiencia" subtitle="Chatbot con IA y página web trabajan juntos para potenciar tu club." />
        <div className="grid md:grid-cols-2 gap-8">
          <FadeIn>
            <div className="h-full rounded-2xl border border-white/[0.06] bg-white/[0.03] backdrop-blur-sm p-8 transition-all hover:border-emerald-500/15">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/20 to-blue-500/20"><MessageSquare size={24} className="text-emerald-400" /></div>
                <h3 className="text-xl font-bold text-white">Chatbot con IA</h3>
              </div>
              <p className="text-sm text-blue-200/50 mb-5">Tu asistente virtual permanente</p>
              <ul className="space-y-3">
                {["Respuestas instantáneas: cuotas, actividades, turnos, reglamentos, eventos", "Reduce la carga operativa del equipo administrativo", "Disponibilidad total: 24 horas, 7 días, todo el año"].map((t, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-blue-100/70 leading-relaxed"><Check size={16} className="text-emerald-400 mt-0.5 flex-shrink-0" />{t}</li>
                ))}
              </ul>
            </div>
          </FadeIn>
          <FadeIn delay={0.1}>
            <div className="h-full rounded-2xl border border-white/[0.06] bg-white/[0.03] backdrop-blur-sm p-8 transition-all hover:border-emerald-500/15">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/20 to-emerald-500/20"><MonitorSmartphone size={24} className="text-blue-400" /></div>
                <h3 className="text-xl font-bold text-white">Página web institucional</h3>
              </div>
              <p className="text-sm text-blue-200/50 mb-5">Diseño moderno que representa tu club</p>
              <ul className="space-y-3">
                {["Diseño profesional que refleja la identidad de tu club", "Información actualizada y accesible para socios y visitantes", "Integración nativa con chatbot y canales de comunicación", "Optimizada para móviles, tablets y escritorio"].map((t, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-blue-100/70 leading-relaxed"><Check size={16} className="text-emerald-400 mt-0.5 flex-shrink-0" />{t}</li>
                ))}
              </ul>
            </div>
          </FadeIn>
        </div>
      </Section>

      {/* ── Beneficios ── */}
      <Section id="beneficios">
        <SectionTitle tag="Resultados" title="Beneficios" greenText="medibles" subtitle="Impacto concreto desde el primer mes de implementación." />
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          <KpiCard value="70" suffix="%" label="Reducción de consultas repetitivas" delay={0} />
          <KpiCard value="24" suffix="/7" label="Atención continua sin interrupciones" delay={0.1} />
          <KpiCard value="100" suffix="%" label="Presencia digital profesional" delay={0.2} />
        </div>
        <SectionTitle title="Qué" greenText="incluye" subtitle="Todo lo que necesitás para transformar la experiencia digital de tu club." />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            { icon: Bot, label: "Chatbot personalizado" }, { icon: Palette, label: "Página web a medida" },
            { icon: Plug, label: "Integración completa" }, { icon: GraduationCap, label: "Capacitación del equipo" },
            { icon: HeadphonesIcon, label: "Soporte técnico continuo" }, { icon: RefreshCw, label: "Actualizaciones incluidas" },
          ].map((item, i) => (
            <FadeIn key={i} delay={i * 0.06}>
              <div className="flex items-center gap-4 rounded-xl border border-white/[0.06] bg-white/[0.03] px-5 py-4 transition-all hover:border-emerald-500/20 hover:bg-white/[0.05]">
                <item.icon size={20} className="text-emerald-400 flex-shrink-0" />
                <span className="text-sm font-medium text-blue-100/80">{item.label}</span>
              </div>
            </FadeIn>
          ))}
        </div>
      </Section>

      {/* ── Proceso ── */}
      <Section id="proceso" dark>
        <SectionTitle tag="Implementación" title="Proceso simple y" greenText="acompañado" subtitle="En pocas semanas tu club tiene su solución digital funcionando." />
        <Stepper steps={[
          { title: "Reunión", desc: "Conocemos tu club, tus necesidades y definimos objetivos." },
          { title: "Configuración", desc: "Diseñamos y configuramos chatbot + web a tu medida." },
          { title: "Capacitación", desc: "Entrenamos a tu equipo para sacar el máximo provecho." },
          { title: "Lanzamiento", desc: "Activamos todo y te acompañamos post-lanzamiento." },
        ]} />
      </Section>

      {/* ── Cierre + CTA final ── */}
      <Section id="contacto">
        <div className="text-center max-w-3xl mx-auto">
          <FadeIn>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold leading-tight">
              <span className="text-white">Liberá tiempo para lo que </span>
              <span className="text-emerald-400">realmente importa</span>
            </h2>
          </FadeIn>
          <FadeIn delay={0.1}><p className="mt-5 text-base md:text-lg text-blue-200/60 leading-relaxed">Tecnología confiable, cercana y moderna. Diseñada para que tu club crezca con vos.</p></FadeIn>
          <FadeIn delay={0.2}>
            <button onClick={openDemo} className="group mt-10 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-8 py-4 text-base font-semibold text-white transition-all hover:bg-emerald-400 hover:shadow-[0_0_36px_rgba(16,185,129,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400">
              Solicitar demostración <Send size={18} className="transition-transform group-hover:translate-x-0.5" />
            </button>
          </FadeIn>
        </div>
      </Section>

      <Footer />
      <DemoModal isOpen={modalOpen} onClose={closeDemo} />
    </div>
  );
}
