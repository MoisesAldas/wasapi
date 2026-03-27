import { SignedOut, SignedIn, SignInButton, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { Zap, ArrowRight, LayoutDashboard, BrainCircuit, Network } from "lucide-react";

export default function Home() {
  return (
    <div className="antialiased selection:bg-primary/30 selection:text-primary dark">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex justify-between items-center w-full px-6 md:px-12 py-6 bg-transparent h-20">
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold tracking-tighter text-primary">Vendedor IA</span>
        </div>
        <div className="hidden md:flex items-center gap-12">
          <Link href="/dashboard" className="text-primary font-semibold text-sm tracking-tight">Dashboard</Link>
          <Link href="/dashboard/knowledge" className="text-white/40 hover:text-white/70 transition-colors duration-500 text-sm tracking-tight">Vector Brain</Link>
          <Link href="/dashboard/connect" className="text-white/40 hover:text-white/70 transition-colors duration-500 text-sm tracking-tight">WhatsApp</Link>
          <Link href="/dashboard/settings" className="text-white/40 hover:text-white/70 transition-colors duration-500 text-sm tracking-tight">Settings</Link>
        </div>
        <div className="flex items-center gap-6">
          <SignedIn>
            <UserButton appearance={{ elements: { userButtonAvatarBox: "w-8 h-8 rounded-full border border-white/10" } }} />
          </SignedIn>
          <SignedOut>
            <SignInButton mode="modal">
              <button className="text-sm font-semibold text-white/70 hover:text-white transition-colors duration-500">
                Iniciar Sesión
              </button>
            </SignInButton>
          </SignedOut>
        </div>
      </nav>

      <main className="relative min-h-screen flex flex-col items-center justify-center pt-20 px-6 overflow-hidden">
        {/* Background Ambient Glows */}
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] -z-10 opacity-30 pointer-events-none"></div>
        <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-secondary/10 rounded-full blur-[150px] -z-10 opacity-20 pointer-events-none"></div>
        
        {/* Hero Section */}
        <section className="max-w-5xl w-full text-center mt-20 mb-24 z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full obsidian-glass mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <Zap size={14} className="text-primary" />
            <span className="text-[0.6875rem] font-medium uppercase tracking-widest text-on-surface-variant/70">Automated Authority</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-on-surface leading-tight mb-8">
            IA para WhatsApp que <br className="hidden md:block" />
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Sí Vende
            </span>
          </h1>
          <p className="text-lg md:text-xl text-on-surface-variant/70 max-w-2xl mx-auto mb-12 font-light leading-relaxed">
            Transforma tus conversaciones en conversiones automáticas con el cerebro artificial más avanzado entrenado para cerrar ventas 24/7.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <SignedOut>
              <SignInButton mode="modal">
                <button className="apple-glow px-10 py-5 bg-gradient-to-br from-primary to-primary-container text-on-primary-fixed font-semibold rounded-2xl hover:scale-105 transition-all duration-500 flex items-center gap-2 group">
                  Comenzar ahora
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform duration-500" />
                </button>
              </SignInButton>
            </SignedOut>
            <SignedIn>
              <Link href="/dashboard">
                <button className="apple-glow px-10 py-5 bg-gradient-to-br from-primary to-primary-container text-on-primary-fixed font-semibold rounded-2xl hover:scale-105 transition-all duration-500 flex items-center gap-2 group">
                  Ir al Dashboard
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform duration-500" />
                </button>
              </Link>
            </SignedIn>
            <Link href="/sign-up">
              <button className="px-10 py-5 obsidian-glass text-on-surface font-medium rounded-2xl hover:bg-white/5 hover:scale-105 transition-all duration-500">
                Ver Demo
              </button>
            </Link>
          </div>
        </section>

        {/* Features Grid */}
        <section className="max-w-6xl w-full grid grid-cols-1 md:grid-cols-3 gap-8 p-4 md:p-12 z-10">
          {/* Card 1 */}
          <div className="obsidian-glass p-10 rounded-3xl group hover:scale-105 transition-all duration-500 flex flex-col items-start gap-6">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
              <LayoutDashboard size={28} className="text-primary" />
            </div>
            <div className="space-y-3">
              <h3 className="text-xl font-semibold text-on-surface tracking-tight">Automated Sales</h3>
              <p className="text-on-surface-variant/50 leading-relaxed text-sm">
                Nuestro motor de IA no solo responde dudas, guía al usuario a través del funnel hasta el cierre del pago sin intervención humana.
              </p>
            </div>
          </div>

          {/* Card 2 */}
          <div className="obsidian-glass p-10 rounded-3xl group hover:scale-105 transition-all duration-500 flex flex-col items-start gap-6 md:translate-y-6">
            <div className="w-14 h-14 rounded-2xl bg-secondary/10 flex items-center justify-center">
              <BrainCircuit size={28} className="text-secondary" />
            </div>
            <div className="space-y-3">
              <h3 className="text-xl font-semibold text-on-surface tracking-tight">RAG Intelligence</h3>
              <p className="text-on-surface-variant/50 leading-relaxed text-sm">
                Entrena a tu vendedor con tus propios documentos y manuales. Respuestas precisas basadas en tu conocimiento real de tu negocio.
              </p>
            </div>
          </div>

          {/* Card 3 */}
          <div className="obsidian-glass p-10 rounded-3xl group hover:scale-105 transition-all duration-500 flex flex-col items-start gap-6">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Network size={28} className="text-primary" />
            </div>
            <div className="space-y-3">
              <h3 className="text-xl font-semibold text-on-surface tracking-tight">Instant Connection</h3>
              <p className="text-on-surface-variant/50 leading-relaxed text-sm">
                Integración nativa con WhatsApp Business. Implementación en minutos, escalabilidad global inmediata sincronizada de por vida.
              </p>
            </div>
          </div>
        </section>

        {/* Visual Anchor */}
        <section className="w-full max-w-7xl mt-32 relative z-10 hidden md:block">
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent z-10 pointer-events-none"></div>
          <div className="rounded-3xl overflow-hidden border border-white/5 shadow-2xl shadow-black/50">
            <div className="h-[600px] w-full bg-surface-container-lowest relative flex items-center justify-center">
              {/* Optional Placeholder for screenshot, we'll use gradients here */}
              <div className="absolute inset-0 w-full h-full opacity-40 mix-blend-luminosity bg-gradient-to-br from-indigo-900 via-slate-900 to-black"></div>
              <div className="relative z-20 flex flex-col items-center gap-12 text-center px-12">
                <div className="p-8 obsidian-glass rounded-2xl max-w-3xl">
                  <h2 className="text-3xl font-bold tracking-tighter mb-4 text-white">Potencia tu Alcance</h2>
                  <p className="text-on-surface-variant/70">Visualiza el flujo de tus clientes en tiempo real. Decisiones basadas en datos, ejecutadas por la inteligencia espacial de Vendedor IA.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="w-full max-w-6xl py-24 mt-24 border-t border-white/5 flex flex-col md:flex-row justify-between items-start gap-12 z-10">
          <div className="space-y-6">
            <div className="text-2xl font-bold tracking-tighter text-primary">Vendedor IA</div>
            <p className="text-sm text-on-surface-variant/40 max-w-xs">
              Liderando la revolución de la automatización en el comercio conversacional del mañana.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-16">
            <div className="space-y-4">
              <h4 className="text-[0.6875rem] font-bold uppercase tracking-widest text-on-surface-variant">Producto</h4>
              <ul className="space-y-2 text-sm text-on-surface-variant/60">
                <li className="hover:text-primary transition-colors cursor-pointer">Características</li>
                <li className="hover:text-primary transition-colors cursor-pointer">Precios</li>
                <li className="hover:text-primary transition-colors cursor-pointer">API Docs</li>
              </ul>
            </div>
            <div className="space-y-4">
              <h4 className="text-[0.6875rem] font-bold uppercase tracking-widest text-on-surface-variant">Compañía</h4>
              <ul className="space-y-2 text-sm text-on-surface-variant/60">
                <li className="hover:text-primary transition-colors cursor-pointer">Sobre nosotros</li>
                <li className="hover:text-primary transition-colors cursor-pointer">Blog</li>
                <li className="hover:text-primary transition-colors cursor-pointer">Contacto</li>
              </ul>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
