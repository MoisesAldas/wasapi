"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { ShieldCheck, Zap, Server, Activity, ArrowRight, Shield } from "lucide-react";
import QRCode from "react-qr-code";

export default function ConnectGatewayPage() {
  const { getToken, isLoaded, isSignedIn } = useAuth();
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [connected, setConnected] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [dots, setDots] = useState("");

  // Loading animation FX
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading && !connected) {
      interval = setInterval(() => {
        setDots(p => p.length > 2 ? "" : p + ".");
      }, 500);
    }
    return () => clearInterval(interval);
  }, [loading, connected]);

  // Polling Real-Time
  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;

    let pollInterval: NodeJS.Timeout;

    const checkStatus = async () => {
      try {
        const token = await getToken();
        if (!token) return;

        // Comprobamos status (no borra sesión en el backend porque ya lo corregimos)
        const resStatus = await fetch("http://localhost:3001/api/bot/status", {
          headers: { "Authorization": `Bearer ${token}` }
        });

        if (resStatus.ok) {
          const data = await resStatus.json();
          if (data.ready) {
            setConnected(true);
            setLoading(false);
            setQrCode(null);
            return; 
          }
        }

        // Si no está listo, pedimos código QR
        const resQr = await fetch("http://localhost:3001/api/bot/qr", {
          headers: { "Authorization": `Bearer ${token}` }
        });

        if (resQr.ok) {
          const data = await resQr.json();
          if (data.qr) {
            setQrCode(data.qr);
            setLoading(false);
          }
        }
      } catch (error) {
        console.error("Error al obtener estado:", error);
      }
    };

    checkStatus();
    pollInterval = setInterval(checkStatus, 4000);

    return () => clearInterval(pollInterval);
  }, [isLoaded, isSignedIn, getToken]);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-7xl mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-120px)] relative">
      
      {/* Artistic Background Element */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Main Gateway UI */}
      <section className="relative z-10 w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        
        {/* Instructions Column */}
        <div className="space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[0.6875rem] font-bold tracking-widest uppercase">
            <ShieldCheck size={14} className="text-primary" />
            Conexión Segura
          </div>
          
          <div className="space-y-4">
            <h2 className="text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.1] text-white">
              Vincule su <span className="text-primary">Instancia</span> de WhatsApp
            </h2>
            <p className="text-lg text-slate-400 max-w-md font-light">
              Habilite la automatización inteligente sincronizando su cuenta con el núcleo neural de Vendedor IA.
            </p>
          </div>

          <div className="space-y-6 pt-4">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-[#2a2a2a]/50 border border-white/5 flex items-center justify-center flex-shrink-0">
                <span className="text-primary font-bold">1</span>
              </div>
              <div>
                <p className="font-medium text-slate-200">Abra WhatsApp en su teléfono</p>
                <p className="text-sm text-slate-500">Vaya a Configuración &gt; Dispositivos Vinculados</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-[#2a2a2a]/50 border border-white/5 flex items-center justify-center flex-shrink-0">
                <span className="text-primary font-bold">2</span>
              </div>
              <div>
                <p className="font-medium text-slate-200">Escanea el código con tu WhatsApp</p>
                <p className="text-sm text-slate-500">Apunta tu cámara hacia el marco de la derecha</p>
              </div>
            </div>
          </div>
        </div>

        {/* QR Code Container: Polished Aluminum / iPhone Aesthetic */}
        <div className="relative flex justify-center mt-12 md:mt-0">
          {/* Green Glow Aura if ready, or Blueish glow if wait */}
          <div className={`absolute inset-0 blur-[80px] rounded-full scale-75 animate-pulse transition-all duration-1000 ${connected ? 'bg-emerald-500/20' : 'bg-primary/10'}`}></div>
          
          <div className="relative w-full aspect-square max-w-[360px] p-1 rounded-[3rem] bg-gradient-to-b from-white/10 to-transparent shadow-2xl shadow-black/80">
            <div className="w-full h-full bg-[#0e0e0e] backdrop-blur-3xl rounded-[2.8rem] flex flex-col items-center justify-center p-8 border border-white/5 relative overflow-hidden">
              
              {/* Glass reflection top highlight */}
              <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/5 to-transparent pointer-events-none"></div>

              {/* QR Frame */}
              <div className="relative w-full aspect-square bg-black rounded-3xl p-6 flex flex-col items-center justify-center overflow-hidden border border-white/10 shadow-inner">
                {loading && !qrCode && !connected && (
                   <div className="flex flex-col items-center justify-center gap-4 text-center">
                     <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                     <p className="text-sm font-medium text-primary uppercase tracking-widest mt-4">Restaurando sesión<br/>encriptada{dots}</p>
                   </div>
                )}

                {connected && (
                  <div className="flex flex-col items-center justify-center text-center animate-in zoom-in duration-500">
                    <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mb-6">
                      <ShieldCheck size={40} className="text-emerald-500 animate-pulse" />
                    </div>
                    <p className="text-lg font-bold text-white mb-2">Instancia Activa</p>
                    <p className="text-xs text-slate-400 max-w-[200px]">Su número de WhatsApp está sincronizado y listo para respuestas automatizadas.</p>
                  </div>
                )}

                {qrCode && !connected && (
                  <>
                    <div className="absolute inset-0 bg-primary/5 backdrop-blur-3xl"></div>
                    <div className="relative bg-white rounded-2xl p-4 z-10 shadow-[0_0_30px_rgba(255,255,255,0.2)] flex items-center justify-center aspect-square w-[220px]">
                      <QRCode 
                        value={qrCode} 
                        size={180}
                        style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                        viewBox={`0 0 256 256`}
                      />
                    </div>
                    
                    {/* Corner Focus Brackets */}
                    <div className="absolute top-6 left-6 w-8 h-8 border-t-2 border-l-2 border-primary/50 rounded-tl-xl z-20"></div>
                    <div className="absolute top-6 right-6 w-8 h-8 border-t-2 border-r-2 border-primary/50 rounded-tr-xl z-20"></div>
                    <div className="absolute bottom-6 left-6 w-8 h-8 border-b-2 border-l-2 border-primary/50 rounded-bl-xl z-20"></div>
                    <div className="absolute bottom-6 right-6 w-8 h-8 border-b-2 border-r-2 border-primary/50 rounded-br-xl z-20"></div>
                  </>
                )}
              </div>

              {/* Status Footer Inside Frame */}
              <div className="mt-8 flex items-center gap-3 relative z-10">
                {connected ? (
                  <>
                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></div>
                    <span className="font-sans tracking-widest text-[0.6875rem] uppercase text-emerald-400 font-semibold">Túnel Estabecido</span>
                  </>
                ) : (
                  <>
                    <div className="w-2 h-2 rounded-full bg-primary animate-ping"></div>
                    <span className="font-sans tracking-widest text-[0.6875rem] uppercase text-primary font-semibold">Esperando Escaneo</span>
                  </>
                )}
              </div>

            </div>
          </div>
        </div>

      </section>

      {/* Connection Metadata Bento */}
      <div className="w-full max-w-5xl mt-24 grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
        <div className="p-8 rounded-3xl bg-[#1c1b1b]/80 border border-white/5 space-y-3 shadow-lg shadow-black/20">
          <Zap className="text-primary mb-4" size={24} />
          <h4 className="text-sm font-semibold text-slate-200 uppercase tracking-widest">Latencia Zero</h4>
          <p className="text-xs text-slate-500 leading-relaxed">Infraestructura dedicada para procesamiento en tiempo real de mensajes entrantes de WhatsApp.</p>
        </div>
        <div className="p-8 rounded-3xl bg-[#1c1b1b]/80 border border-white/5 space-y-3 shadow-lg shadow-black/20">
          <Shield className="text-primary mb-4" size={24} />
          <h4 className="text-sm font-semibold text-slate-200 uppercase tracking-widest">Encriptación E2E</h4>
          <p className="text-xs text-slate-500 leading-relaxed">Sus datos nunca tocan nuestros discos. Procesamiento efímero por WebSockets y seguro.</p>
        </div>
        <div className="p-8 rounded-3xl bg-[#1c1b1b]/80 border border-white/5 space-y-3 shadow-lg shadow-black/20">
          <Activity className="text-primary mb-4" size={24} />
          <h4 className="text-sm font-semibold text-slate-200 uppercase tracking-widest">Monitoreo 24/7</h4>
          <p className="text-xs text-slate-500 leading-relaxed">Estado de conexión validado automáticamente con ping constante y auto-reconexión de sesión Baileys.</p>
        </div>
      </div>

    </div>
  );
}
