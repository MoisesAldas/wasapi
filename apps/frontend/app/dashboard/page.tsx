"use client";

import { useAuth } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import { 
  Network, 
  Send, 
  TrendingUp, 
  BrainCircuit, 
  Database, 
  Verified, 
  Calendar,
  Activity,
  Bot
} from "lucide-react";
import Link from "next/link";
import { ProfileModal } from "@/components/modals/ProfileModal";

interface DashboardStats {
  botActivo: boolean;
  mensajesEnviados: number;
  mensajesRecibidos: number;
  limiteMensajes: number;
  whatsappConectado: boolean;
  nombrePlan: string;
  nombreEmpresa: string;
  perfilCompletado: boolean;
}

export default function DashboardPage() {
  const { getToken, isLoaded, isSignedIn } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [showProfileModal, setShowProfileModal] = useState(false);

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      const fetchData = async () => {
        try {
          const token = await getToken();
          
          const [resMe, resStatus] = await Promise.all([
            fetch("http://localhost:3001/api/empresas/me", {
              headers: { "Authorization": `Bearer ${token}` }
            }),
            fetch("http://localhost:3001/api/bot/status", {
              headers: { "Authorization": `Bearer ${token}` }
            })
          ]);

          let meData: any = {};
          let statusData: any = { ready: false };

          if (resMe.ok) meData = await resMe.json();
          if (resStatus.ok) statusData = await resStatus.json();

          setStats({
            botActivo: meData.botActivo || false,
            mensajesEnviados: meData.mensajesEnviados || 0,
            mensajesRecibidos: meData.mensajesRecibidos || 0,
            limiteMensajes: meData.limiteMensajes || 1000,
            nombrePlan: meData.nombrePlan || "Gratuito",
            nombreEmpresa: meData.nombreEmpresa || "",
            perfilCompletado: meData.perfilCompletado ?? true,
            whatsappConectado: statusData.ready || false
          });

          if (meData.perfilCompletado === false) {
            setShowProfileModal(true);
          }
        } catch (error) {
          console.error(error);
        } finally {
          setLoading(false);
        }
      };

      fetchData();
    }
  }, [isLoaded, isSignedIn, getToken]);

  const handleToggleBot = async () => {
    try {
      if (!stats) return;
      
      const previousActivo = stats.botActivo;
      setStats({ ...stats, botActivo: !stats.botActivo });
      
      const token = await getToken();
      const res = await fetch("http://localhost:3001/api/bot/toggle", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ activo: !previousActivo })
      });

      if (!res.ok) {
        setStats({ ...stats, botActivo: previousActivo });
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // Calculate percentage format for Progress Bar
  const usagePercentage = stats ? Math.min((stats.mensajesEnviados / stats.limiteMensajes) * 100, 100) : 0;

  return (
    <div className="space-y-12 max-w-7xl mx-auto py-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      <ProfileModal 
        isOpen={showProfileModal}
        getToken={getToken}
        onComplete={(nombre) => {
          setShowProfileModal(false);
          if (stats) setStats({ ...stats, nombreEmpresa: nombre, perfilCompletado: true });
        }}
      />

      {/* Hero Header */}
      <section className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-4xl font-semibold tracking-tight text-white mb-2">
            Bienvenido, <span className="text-primary">{stats?.nombreEmpresa || 'Emprendedor'}</span>
          </h2>
          <p className="text-on-surface-variant/50 max-w-2xl text-white/50">
            Real-time oversight of your automated authority engine. Monitoring neural throughput and deployment health.
          </p>
        </div>
        
        {/* Toggle Bot Quick Action */}
        <button 
          onClick={handleToggleBot}
          className={`flex items-center gap-3 px-6 py-3 rounded-full font-bold uppercase tracking-widest text-xs transition-all duration-500 hover:scale-105 shadow-lg ${
            stats?.botActivo 
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-emerald-500/10 hover:bg-emerald-500/20' 
              : 'bg-red-500/10 text-red-400 border border-red-500/20 shadow-red-500/10 hover:bg-red-500/20'
          }`}
        >
          <Bot size={16} />
          {stats?.botActivo ? 'IA Activada (Haz clic para Pausar)' : 'IA Pausada (Haz clic para Activar)'}
        </button>
      </section>

      {/* Metric Grid: iOS 18-style Bento */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        
        {/* Widget 1: WhatsApp Status */}
        <Link href="/dashboard/connect" className="obsidian-glass rounded-3xl p-8 aspect-square flex flex-col justify-between hover:scale-105 transition-all duration-500 group shadow-lg shadow-black/40 relative overflow-hidden bg-[#1c1b1b]/80 border border-white/5">
          <div className="flex justify-between items-start relative z-10">
            <div className={`p-3 rounded-2xl ${stats?.whatsappConectado ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
              <Network size={24} />
            </div>
            <span className="text-[10px] font-bold tracking-widest text-white/20 uppercase">Network</span>
          </div>
          <div className="relative z-10">
            <p className="text-white/50 text-sm font-medium mb-1">WhatsApp Status</p>
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full shadow-[0_0_15px_rgba(16,185,129,0.5)] ${stats?.whatsappConectado ? 'bg-emerald-500 animate-pulse' : 'bg-red-500 shadow-red-500/50'}`}></div>
              <h3 className="text-3xl font-bold tracking-tight text-white">{stats?.whatsappConectado ? 'Active' : 'Offline'}</h3>
            </div>
            <div className="mt-4 flex items-center gap-2 text-xs text-white/40">
              <Activity size={14} />
              <span>{stats?.whatsappConectado ? 'Latency: 12ms' : 'Desconectado'}</span>
            </div>
          </div>
        </Link>

        {/* Widget 2: Messages Sent */}
        <div className="obsidian-glass rounded-3xl p-8 aspect-square flex flex-col justify-between hover:scale-105 transition-all duration-500 group shadow-lg shadow-black/40 bg-[#1c1b1b]/80 border border-white/5">
          <div className="flex justify-between items-start">
            <div className="p-3 rounded-2xl bg-primary/10 text-primary">
              <Send size={24} />
            </div>
            <div className="flex items-center gap-1 text-emerald-400 text-xs font-bold">
              <TrendingUp size={14} />
              <span>Mensajes</span>
            </div>
          </div>
          <div>
            <p className="text-white/50 text-sm font-medium mb-1">Messages Sent</p>
            <div className="flex items-end gap-2">
              <h3 className="text-4xl font-bold tracking-tight text-white">{stats?.mensajesEnviados}</h3>
              <span className="text-sm font-medium text-white/30 mb-1">/ {stats?.limiteMensajes}</span>
            </div>
            <div className="mt-4 w-full h-8 flex items-end gap-1">
              <div className={`w-full bg-primary/20 transition-colors rounded-t-sm`} style={{ height: `${usagePercentage > 20 ? 40 : 10}%` }}></div>
              <div className={`w-full bg-primary/20 transition-colors rounded-t-sm`} style={{ height: `${usagePercentage > 40 ? 60 : 10}%` }}></div>
              <div className={`w-full bg-primary/40 transition-colors rounded-t-sm`} style={{ height: `${usagePercentage > 60 ? 80 : 10}%` }}></div>
              <div className={`w-full bg-primary/60 transition-colors rounded-t-sm relative group-hover:bg-primary/80`}>
                 <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] bg-primary text-black font-bold px-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">{usagePercentage.toFixed(0)}%</div>
                 <div className="w-full h-full" style={{ height: `100%` }}></div>
              </div>
              <div className={`w-full bg-primary/20 transition-colors rounded-t-sm`} style={{ height: `50%` }}></div>
            </div>
          </div>
        </div>

        {/* Widget 3: AI Training */}
        <Link href="/dashboard/knowledge" className="obsidian-glass rounded-3xl p-8 aspect-square flex flex-col justify-between hover:scale-105 transition-all duration-500 group shadow-lg shadow-black/40 bg-[#1c1b1b]/80 border border-white/5">
          <div className="flex justify-between items-start">
            <div className="p-3 rounded-2xl bg-secondary/10 text-secondary">
              <BrainCircuit size={24} />
            </div>
            <span className="text-[10px] font-bold tracking-widest text-white/20 uppercase">Neural</span>
          </div>
          <div>
            <p className="text-white/50 text-sm font-medium mb-1">Vector Brain</p>
            <h3 className="text-4xl font-bold tracking-tight text-white">100% <span className="text-lg font-normal text-white/30">Activo</span></h3>
            <p className="mt-2 text-xs text-white/40 flex items-center gap-2">
              <Database size={14} />
              Base de Conocimiento
            </p>
            <div className="mt-4 h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-primary to-secondary w-[100%] rounded-full animate-pulse"></div>
            </div>
          </div>
        </Link>

        {/* Widget 4: Active Plan */}
        <div className="obsidian-glass rounded-3xl p-8 aspect-square flex flex-col justify-between hover:scale-105 transition-all duration-500 group shadow-lg shadow-black/40 relative overflow-hidden bg-[#1c1b1b]/80 border border-white/5">
          <div className="absolute -top-12 -right-12 w-32 h-32 bg-amber-500/5 blur-3xl rounded-full"></div>
          <div className="flex justify-between items-start relative z-10">
            <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-400">
              <Verified size={24} />
            </div>
            <span className="text-[10px] font-bold tracking-widest text-white/20 uppercase">Billing</span>
          </div>
          <div className="relative z-10">
            <p className="text-white/50 text-sm font-medium mb-1">Active Plan</p>
            <h3 className="text-2xl font-bold tracking-tight text-white leading-tight capitalize">{stats?.nombrePlan}</h3>
            <div className="mt-6 p-4 rounded-2xl bg-white/5 flex items-center gap-3">
              <Calendar size={18} className="text-amber-400" />
              <div>
                <p className="text-[10px] text-white/30 uppercase tracking-wider">Límite</p>
                <p className="text-xs font-semibold text-white/70">{stats?.limiteMensajes} mensajes/mes</p>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Detailed Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 obsidian-glass rounded-3xl p-10 min-h-[400px] bg-[#1c1b1b]/80 border border-white/5">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h4 className="text-xl font-bold text-white">Interaction Log</h4>
              <p className="text-sm text-white/40">Conteo global de Mensajes Recibidos</p>
            </div>
            <div className="flex gap-2">
              <span className="px-4 py-2 rounded-full bg-white/5 text-xs text-white/70 border border-white/5 cursor-pointer hover:bg-white/10 transition-colors">Ver Detalles</span>
            </div>
          </div>
          <div className="flex flex-col items-center justify-center pt-8 text-white/30">
            <Activity size={48} className="mb-4 opacity-20" />
            <h1 className="text-6xl font-black text-white/80 mb-2">{stats?.mensajesRecibidos}</h1>
            <p className="uppercase tracking-widest text-xs font-bold">Mensajes Entrantes Procesados</p>
          </div>
        </div>
        
        <div className="obsidian-glass rounded-3xl p-8 flex flex-col bg-[#1c1b1b]/80 border border-white/5">
          <h4 className="text-lg font-bold text-white mb-6">Recent Authority Logs</h4>
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className={`mt-1 w-2 h-2 rounded-full shadow-[0_0_8px_rgba(137,206,255,0.6)] animate-pulse ${stats?.whatsappConectado ? 'bg-emerald-500' : 'bg-primary'}`}></div>
              <div>
                <p className="text-sm text-white/80 leading-snug">
                  {stats?.whatsappConectado ? 'Conexión a Meta WhatsApp activa y escuchando...' : 'Esperando conexión QR de WhatsApp...'}
                </p>
                <p className="text-[10px] text-white/30 mt-1 uppercase tracking-widest">Ahora</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="mt-1 w-2 h-2 rounded-full bg-white/10"></div>
              <div>
                <p className="text-sm text-white/60 leading-snug">Sistema inicializado correctamente. Plan {stats?.nombrePlan} activado.</p>
                <p className="text-[10px] text-white/30 mt-1 uppercase tracking-widest">Sistema</p>
              </div>
            </div>
          </div>
          <Link href="/dashboard/settings" className="mt-auto w-full py-4 rounded-2xl bg-white/5 border border-white/10 text-white/70 text-sm font-medium hover:bg-white/10 transition-colors text-center inline-block">
            Modificar Prompt Base
          </Link>
        </div>
      </div>
    </div>
  );
}
