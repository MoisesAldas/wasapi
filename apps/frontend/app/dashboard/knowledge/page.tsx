"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { 
  BrainCircuit, 
  Upload, 
  FileText, 
  Database, 
  Globe, 
  Paperclip,
  Activity,
  Zap,
  HardDrive,
  Trash2
} from "lucide-react";

export default function KnowledgeBase() {
  const { getToken, isLoaded, isSignedIn } = useAuth();
  
  const [recursos, setRecursos] = useState<any[]>([]);
  const [texto, setTexto] = useState("");
  const [entrenando, setEntrenando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [loadingInitial, setLoadingInitial] = useState(true);

  const fetchRecursos = async () => {
    try {
      const token = await getToken();
      if (!token) return;

      const res = await fetch("http://localhost:3001/api/conocimiento", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setRecursos(data);
      }
    } catch (error) {
      console.error("Error cargando recursos:", error);
    } finally {
      setLoadingInitial(false);
    }
  };

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      fetchRecursos();
    }
  }, [isLoaded, isSignedIn, getToken]);

  const handleEntrenar = async () => {
    if (!texto.trim()) return;
    
    setEntrenando(true);
    setMensaje("");
    
    try {
      const token = await getToken();
      const res = await fetch("http://localhost:3001/api/conocimiento", {
        method: "POST",
        headers: { 
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contenido: texto,
          tipo: "general"
        })
      });

      if (res.ok) {
        setMensaje("Conocimiento inyectado al Vector Brain.");
        setTexto("");
        await fetchRecursos(); // Recargar lista
      } else {
        const err = await res.json();
        setMensaje(`Error: ${err.error || "No se pudo inyectar el conocimiento"}`);
      }
    } catch (error) {
      console.error("Error al inyectar conocimiento:", error);
      setMensaje("Error de red al intentar inyectar conocimiento.");
    } finally {
      setEntrenando(false);
      // Limpiar el mensaje de éxito después de 3 segundos
      setTimeout(() => setMensaje(""), 3000);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const token = await getToken();
      const res = await fetch(`http://localhost:3001/api/conocimiento/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });

      if (res.ok) {
        // Optimistic UI update
        setRecursos(recursos.filter(r => r.id !== id));
      }
    } catch (error) {
      console.error("Error al eliminar recurso", error);
    }
  };

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-7xl mx-auto">
      
      {/* Header Section */}
      <section className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <BrainCircuit className="text-primary text-3xl" size={32} />
          <h2 className="text-4xl font-bold tracking-tight text-white/90">Cerebro Vectorial RAG</h2>
        </div>
        <p className="text-on-surface-variant/70 max-w-2xl leading-relaxed">
          Deploy knowledge into the AI's neural architecture. Upload documents or sync live databases to create high-fidelity context for automated authority.
        </p>
      </section>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* Left Column: Training Form */}
        <div className="col-span-1 lg:col-span-4">
          <div className="space-y-8 sticky top-24">
            <div>
              <h3 className="text-xl font-semibold mb-2 text-slate-100">Entrenar IA</h3>
              <p className="text-xs text-white/40 uppercase tracking-widest font-medium">Neural Injection Module</p>
            </div>
            
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-white/50 ml-1">Contexto de la Fuente</label>
                <textarea 
                  className="w-full bg-[#111111] border-none rounded-[1.25rem] p-5 text-sm focus:outline-none focus:ring-1 focus:ring-white/10 transition-all resize-none text-slate-200 placeholder-white/20" 
                  placeholder="Pega aquí el texto, URLs de productos, FAQs o reglas de negocio que quieres que la IA aprenda..." 
                  rows={4}
                  value={texto}
                  onChange={(e) => setTexto(e.target.value)}
                ></textarea>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold text-white/50 ml-1">Carga de Documentos</label>
                <div className="border border-dashed border-white/10 rounded-[1.25rem] p-8 flex flex-col items-center justify-center gap-3 hover:border-white/20 transition-all cursor-pointer group bg-transparent">
                  <Upload className="text-3xl text-white/20 group-hover:text-white/40 transition-colors" size={28} />
                  <div className="text-center">
                    <p className="text-sm font-semibold text-white/80">Suelte PDF, DOCX o CSV</p>
                    <p className="text-[10px] text-white/30">Próximamente</p>
                  </div>
                </div>
              </div>

              {mensaje && <p className={`text-sm font-medium px-2 ${mensaje.includes('Error') ? 'text-red-400' : 'text-emerald-400'}`}>{mensaje}</p>}

              <button 
                onClick={handleEntrenar}
                disabled={entrenando || !texto.trim()}
                className="w-full bg-[#1b435b] text-[#93c5fd] py-4 rounded-[1.25rem] font-semibold text-sm tracking-tight hover:bg-[#225472] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-2"
              >
                {entrenando ? (
                  <div className="flex gap-2 items-center"><Zap size={16} className="animate-spin" /> Inyectando...</div>
                ) : (
                  <><Zap size={16} /> Inyectar Conocimiento</>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Knowledge Grid */}
        <div className="col-span-1 lg:col-span-8 space-y-6">
          <div className="flex justify-between items-end">
            <div>
              <h3 className="text-xl font-semibold text-slate-100">Knowledge Fragments</h3>
              <p className="text-xs text-white/40">Active data clusters in neural storage</p>
            </div>
            <div className="hidden sm:flex gap-2">
              <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-bold rounded-full uppercase tracking-widest">{recursos.length} Fragments</span>
              <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 text-[10px] font-bold rounded-full uppercase tracking-widest">Activo</span>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {loadingInitial && (
              <div className="col-span-2 flex justify-center py-12">
                 <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}

            {!loadingInitial && recursos.length === 0 && (
              <div className="col-span-2 bg-[#2a2a2a]/50 p-12 rounded-3xl border border-white/5 flex flex-col items-center justify-center text-center">
                <Database size={48} className="text-white/10 mb-4" />
                <p className="text-slate-300 font-medium mb-1">Cerebro vacío</p>
                <p className="text-xs text-slate-500">Inyecta algo de conocimiento en el panel izquierdo para que el Bot lo utilice.</p>
              </div>
            )}

            {!loadingInitial && recursos.map((recurso) => (
              <div key={recurso.id} className="bg-[#1c1b1b]/80 p-6 rounded-3xl border border-white/5 group hover:bg-[#2a2a2a]/80 transition-all duration-500 flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                    <FileText size={20} />
                  </div>
                  <button 
                    onClick={() => handleDelete(recurso.id)}
                    className="p-2 text-white/20 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-colors"
                    title="Eliminar recurso"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <h4 className="font-semibold text-sm mb-1 text-slate-200 uppercase tracking-widest text-[10px]">{recurso.tipo}</h4>
                <p className="text-sm text-on-surface-variant/80 line-clamp-3 leading-relaxed mb-4 flex-1">
                  {recurso.contenido}
                </p>
                <div className="flex items-center justify-between pt-4 border-t border-white/5 mt-auto">
                  <span className="text-[10px] text-white/30 truncate max-w-[150px]">ID: {recurso.id.split('-')[0]}...</span>
                  <span className="flex items-center gap-1 text-primary text-[10px] font-bold uppercase tracking-widest">
                    <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse"></span> Vectorizado
                  </span>
                </div>
              </div>
            ))}

          </div>

          {!loadingInitial && recursos.length > 0 && (
            <div className="flex justify-center pt-4">
              <button className="text-xs font-bold uppercase tracking-widest text-primary hover:text-primary-focus transition-colors flex items-center gap-2 group">
                Exploración Completa
                <span className="text-sm group-hover:translate-x-1 transition-transform">&rarr;</span>
              </button>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
