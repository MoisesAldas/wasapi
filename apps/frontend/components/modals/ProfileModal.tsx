"use client";

import { useState } from "react";
import { Building2, Sparkles, ArrowRight, Loader2 } from "lucide-react";

interface ProfileModalProps {
  isOpen: boolean;
  onComplete: (nombre: string) => void;
  getToken: () => Promise<string | null>;
}

export function ProfileModal({ isOpen, onComplete, getToken }: ProfileModalProps) {
  const [nombre, setNombre] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) return;

    setLoading(true);
    setError("");

    try {
      const token = await getToken();
      const res = await fetch("http://localhost:3001/api/empresas", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ nombre: nombre.trim() })
      });

      if (!res.ok) throw new Error("Error al actualizar");

      onComplete(nombre.trim());
    } catch (err) {
      setError("No pudimos guardar el nombre. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-500">
      <div className="w-full max-w-lg overflow-hidden obsidian-glass rounded-[2.5rem] border border-white/10 shadow-2xl relative animate-in zoom-in-95 duration-500">
        {/* Glow Decor */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/20 blur-[80px] rounded-full"></div>
        
        <div className="p-10 space-y-8 relative z-10">
          <div className="text-center space-y-4">
            <div className="w-20 h-20 bg-primary/10 border border-primary/20 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(var(--primary-rgb),0.1)]">
              <Building2 size={40} className="text-primary" />
            </div>
            <h2 className="text-4xl font-bold tracking-tight text-white">Identidad de <span className="text-primary">Marca</span></h2>
            <p className="text-white/40 text-lg">Para que el bot sepa a quién representa, por favor define el nombre de tu empresa.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-3">
              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30 ml-1">Nombre de la Organización</label>
              <input 
                autoFocus
                type="text" 
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. Boutique Elegance"
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all text-xl placeholder:text-white/5"
                required
                disabled={loading}
              />
            </div>

            <button 
              type="submit"
              disabled={loading || !nombre.trim()}
              className="group w-full py-5 bg-white text-black rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all duration-500 enabled:hover:bg-primary enabled:hover:text-white enabled:hover:shadow-[0_20px_40px_rgba(var(--primary-rgb),0.3)] disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={24} />
                  <span>Sincronizando...</span>
                </>
              ) : (
                <>
                  <Sparkles size={24} />
                  <span>Comenzar Ahora</span>
                  <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>
            
            {error && <p className="text-red-400 text-sm text-center animate-pulse">{error}</p>}
          </form>
        </div>
      </div>
    </div>
  );
}
