# UI/UX Pro Max - Design System 💎

Este documento establece las normativas visuales y de experiencia de usuario para el frontend de BotWAPI (SaaS B2B). Hemos bautizado la línea de diseño como "Pro Max".

## 1. Filosofía de Diseño
Queremos que el software luzca "Caro", "Premium" y "Robusto". Nuestro arquetipo es un mix entre Stripe, Vercel y Linear. La UI debe inspirar absoluta confianza a un empresario.

## 2. Paleta de Colores (Glass-Dark Mode)
- **Background Principal (`bg-slate-950`)**: Oscuro absoluto pero con ligero tinte azulado, no negro puro.
- **Background Secundario / Cards (`bg-slate-900`)**: Contraste sutil para separar elementos.
- **Bordes (`border-slate-800 o slate-800/50`)**: Delgados (1px) sutiles para delimitar zonas sin ser agresivos.
- **Acénto Principal (`indigo-500` - `indigo-600`)**: Color primario para botones "Call to Action" y estados activos.
- **Acentos Funcionales**:
  - Éxito/Conectado: `emerald-400` / `green-500` con glow (`bg-green-500/10`)
  - Alerta/Warning: `amber-400` / `amber-500`
  - Error/Offline: `red-400` / `red-500`

## 3. Tipografía
- **Fuente Principal**: Inter (sans-serif moderno).
- **Headings (H1, H2)**: `font-bold tracking-tight text-white`.
- **Texto Secundario (p)**: `text-slate-400` o `text-slate-300`, legible pero sin distraer la atención jerárquica.

## 4. Componentes Clave

### A. Botones "Pro Max"
- **Primary CTA**: `bg-indigo-500 hover:bg-indigo-600 shadow-lg shadow-indigo-500/20 text-white font-medium rounded-xl transition-all`. Acompañado de bordes superiores o reflejos glass (`border-t border-white/10`).
- **Secondary (Outline)**: `bg-slate-800 border border-slate-700 hover:bg-slate-700 text-white rounded-xl`.
- Siempre usan **rounded-xl** (12px), un detalle muy actual.

### B. Tarjetas (Cards)
- Aplicar `bg-slate-900 border border-slate-800 rounded-2xl`.
- Opcional: Eefectos hover sutiles `hover:border-slate-700 transition-colors`.
- **Efectos Glass/Glint**: Glows absolutos atrás de la tarjeta (`bg-indigo-500/5 blur-3xl`).

### C. Animaciones e Interacción
- Carga inicial: `animate-in fade-in slide-in-from-bottom-4 duration-500`.
- Iconos: Siempre usar `lucide-react`.

## 5. Auditoría Actual ("El Mandamiento")
- **Dashboard (/dashboard)**: 🟢 Cumple
- **Knowledge RAG (/dashboard/knowledge)**: 🟢 Cumple
- **Settings (/dashboard/settings)**: 🟢 Cumple
- **Connect QR (/dashboard/connect)**: 🟡 Será auditado ahora para aplicar esto.
- **Landing Page (/)**: 🟡 Será auditado.
