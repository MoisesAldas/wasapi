"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { Loader2, ArrowRight, Building2, Sparkles } from "lucide-react";

export default function OnboardingPage() {
  const router = useRouter();
  const { isLoaded, isSignedIn, getToken } = useAuth();
  
  const [step, setStep] = useState(1); // 1: Input Name, 2: Syncing
  const [nombre, setNombre] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) return;
    
    setStep(2);
    setLoading(true);

    try {
      const token = await getToken();
      
      // Sincronizar (esto creará la empresa si no existe o usará la existente)
      const resSync = await fetch("http://localhost:3001/api/empresas/sync", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ nombre: nombre.trim() })
      });

      if (!resSync.ok) throw new Error("Error al sincronizar");

      // Si ya existía por el "Lazy Init", actualizamos el nombre por si acaso
      await fetch("http://localhost:3001/api/empresas", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ nombre: nombre.trim() })
      });

      router.push("/dashboard");
    } catch (err) {
      console.error(err);
      setError("No pudimos configurar tu cuenta. Por favor intenta de nuevo.");
      setStep(1);
      setLoading(false);
    }
  };

  if (!isLoaded) return null;

  return (
    <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/10 blur-[120px] rounded-full"></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        {step === 1 ? (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl">
                <Building2 size={32} className="text-primary" />
              </div>
              <h1 className="text-4xl font-bold tracking-tight">Bienvenido a su <span className="text-primary">Nueva Era</span></h1>
              <p className="text-white/40">Defina el nombre de su organización para comenzar la integración neural.</p>
            </div>

            <form onSubmit={handleStart} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-white/30 ml-1">Nombre de la Empresa</label>
                <input 
                  autoFocus
                  type="text" 
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej. Mi Tienda de Ropa"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all text-lg placeholder:text-white/10"
                  required
                />
              </div>

              <button 
                type="submit"
                className="group w-full py-4 bg-white text-black rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-primary transition-all duration-500 hover:text-white shadow-xl hover:shadow-primary/20"
              >
                Configurar Inteligencia
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </button>
            </form>

            {error && <p className="text-red-400 text-sm text-center animate-pulse">{error}</p>}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center space-y-8 text-center animate-in zoom-in duration-500">
            <div className="relative">
              <div className="w-24 h-24 border-2 border-primary/20 rounded-full animate-ping absolute inset-0"></div>
              <div className="w-24 h-24 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
              <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary" size={32} />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold">Iniciando Sincronización</h2>
              <p className="text-white/40">Estamos vinculando "{nombre}" con la red Baileys y preparando sus embeddings vectoriales...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
