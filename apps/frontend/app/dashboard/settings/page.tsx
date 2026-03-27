"use client";

import { useAuth } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import { Bot, Save, AlertCircle, FileText, Settings2, Building2 } from "lucide-react";
import Link from "next/link";

export default function SettingsPage() {
  const { getToken, isLoaded, isSignedIn } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    nombre: "",
    promptSistema: "",
    documentoConocimiento: "",
    maxTokens: 500,
    temperatura: 0.7,
  });

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      const fetchConfig = async () => {
        try {
          const token = await getToken();
          const res = await fetch("http://localhost:3001/api/empresas/me", {
            headers: { "Authorization": `Bearer ${token}` }
          });
          if (res.ok) {
            const data = await res.json();
            setFormData({
              nombre: data.nombreEmpresa || data.nombre || "",
              promptSistema: data.promptSistema || "",
              documentoConocimiento: data.documentoConocimiento || "",
              maxTokens: data.maxTokens || 500,
              temperatura: data.temperatura || 0.7,
            });
          }
        } catch (error) {
          console.error('[FETCH_CONFIG_ERROR]', error);
        } finally {
          setLoading(false);
        }
      };
      fetchConfig();
    }
  }, [isLoaded, isSignedIn, getToken]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);

    try {
      const token = await getToken();
      // 1. Guardar Configuración del Bot
      const resBot = await fetch("http://localhost:3001/api/bot/config", {
        method: "PUT",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          promptSistema: formData.promptSistema,
          documentoConocimiento: formData.documentoConocimiento,
          maxTokens: formData.maxTokens,
          temperatura: formData.temperatura,
        })
      });

      // 2. Guardar Datos de la Empresa (Nombre)
      const resEmpresa = await fetch("http://localhost:3001/api/empresas", {
        method: "PUT",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ nombre: formData.nombre })
      });

      if (resBot.ok && resEmpresa.ok) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (error) {
      console.error('[SAVE_CONFIG_ERROR]', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      
      {/* Cabecera */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Link href="/dashboard" className="text-indigo-400 hover:text-indigo-300 text-sm font-medium mb-2 inline-block">
            &larr; Volver al Panel
          </Link>
          <h2 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <Settings2 className="text-indigo-500" />
            Configuración de IA
          </h2>
          <p className="text-slate-400 mt-1">Personaliza el comportamiento, tono y conocimiento de tu agente de ventas.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Perfil de la Empresa */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <Building2 size={120} />
          </div>
          
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2 relative z-10">
            <Building2 className="text-indigo-400" size={24} />
            Perfil de la Organización
          </h3>
          
          <div className="relative z-10">
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Nombre Público de la Empresa
            </label>
            <input
              type="text"
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              placeholder="Ej. Mi Negocio Internacional"
              className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              required
            />
          </div>
        </div>

        {/* Identidad de la IA */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <Bot size={120} />
          </div>
          
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2 relative z-10">
            <Bot className="text-indigo-400" size={24} />
            Identidad y Comportamiento
          </h3>
          
          <div className="relative z-10 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Prompt del Sistema (Rol)
              </label>
              <textarea
                value={formData.promptSistema}
                onChange={(e) => setFormData({ ...formData, promptSistema: e.target.value })}
                placeholder="Eres el mejor vendedor empático de nuestra tienda. Tu objetivo es ayudar amablemente a los clientes a encontrar lo que necesitan..."
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 min-h-[120px] resize-y"
                required
              />
              <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                <AlertCircle size={12} />
                Define quién es la IA, cómo debe hablar y cuáles son sus límites.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-800/50">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Nivel de Creatividad (Temperatura: {formData.temperatura})
                </label>
                <input
                  type="range"
                  min="0"
                  max="1.5"
                  step="0.1"
                  value={formData.temperatura}
                  onChange={(e) => setFormData({ ...formData, temperatura: parseFloat(e.target.value) })}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
                <div className="flex justify-between text-xs text-slate-500 mt-2">
                  <span>Preciso / Robótico</span>
                  <span>Creativo / Fluido</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Largo de Respuesta ({formData.maxTokens} tokens)
                </label>
                <input
                  type="range"
                  min="100"
                  max="1500"
                  step="50"
                  value={formData.maxTokens}
                  onChange={(e) => setFormData({ ...formData, maxTokens: parseInt(e.target.value) })}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
                <div className="flex justify-between text-xs text-slate-500 mt-2">
                  <span>Respuestas cortas</span>
                  <span>Párrafos largos</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Base de Conocimiento */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <FileText size={120} />
          </div>
          
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2 relative z-10">
            <FileText className="text-indigo-400" size={24} />
            Documento de Conocimiento
          </h3>
          
          <div className="relative z-10">
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Información de la Empresa, Productos y Precios
            </label>
            <textarea
              value={formData.documentoConocimiento}
              onChange={(e) => setFormData({ ...formData, documentoConocimiento: e.target.value })}
              placeholder="1. Horarios: Lunes a Viernes de 9am a 6pm.&#10;2. Tenemos pantalones azules a $25 y camisetas blancas a $10.&#10;3. Direccion: Av Principal 123..."
              className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 min-h-[300px] resize-y font-mono text-sm"
            />
            <p className="text-xs text-slate-500 mt-3 flex items-start gap-1">
              <AlertCircle size={14} className="shrink-0 mt-0.5" />
              <span>
                La IA utilizará esta información como su memoria principal para responder a los clientes. 
                Sé detallado. Incluye preguntas frecuentes, precios, links de pago o políticas de devolución.
              </span>
            </p>
          </div>
        </div>

        {/* Botón de Guardado */}
        <div className="sticky bottom-6 flex items-center justify-between bg-slate-800/80 backdrop-blur-xl border border-slate-700 p-4 rounded-2xl shadow-2xl">
          <div>
            {success && (
              <span className="text-green-400 font-medium text-sm animate-in fade-in slide-in-from-left-4">
                Configuración guardada exitosamente ✓
              </span>
            )}
          </div>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-white font-medium rounded-xl shadow-lg shadow-indigo-500/20"
          >
            {saving ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <Save size={18} />
            )}
            Guardar Cambios
          </button>
        </div>

      </form>
    </div>
  );
}
