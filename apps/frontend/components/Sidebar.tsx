"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, BrainCircuit, Network, Settings, LogOut, Zap } from "lucide-react";

export function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Vector Brain", href: "/dashboard/knowledge", icon: BrainCircuit },
    { name: "WhatsApp", href: "/dashboard/connect", icon: Network },
    { name: "Settings", href: "/dashboard/settings", icon: Settings },
  ];

  return (
    <aside className="hidden md:flex flex-col fixed left-0 top-0 h-screen z-50 p-6 bg-black/40 backdrop-blur-2xl rounded-r-3xl border-r border-white/10 w-64 shadow-2xl shadow-black/50">
      
      {/* Brand Anchor */}
      <div className="mb-12 px-4 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary-container flex items-center justify-center shadow-lg shadow-primary/20">
          <Network className="text-on-primary-fixed w-4 h-4" />
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tighter text-[#89ceff]">Vendedor IA</h1>
          <p className="text-[10px] uppercase text-white/40 font-medium tracking-widest">Automated Authority</p>
        </div>
      </div>

      {/* Navigation Items */}
      <nav className="flex flex-col gap-2 font-['Inter'] tracking-tight text-sm font-medium flex-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-500 scale-100 hover:scale-102 ${
                isActive
                  ? "bg-primary/10 text-primary font-semibold"
                  : "text-white/40 hover:text-white/70 hover:bg-white/5"
              }`}
            >
              <item.icon size={20} className={isActive ? "text-primary" : "text-white/40"} />
              <span className="tracking-widest uppercase text-[0.6875rem]">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Profile Anchor */}
      <div className="mt-auto">
        <button className="w-full py-4 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-primary to-primary-container text-on-primary-fixed font-semibold text-sm hover:scale-105 transition-all duration-500 shadow-xl shadow-primary/10">
          <Zap size={16} /> New Training
        </button>
      </div>

    </aside>
  );
}
