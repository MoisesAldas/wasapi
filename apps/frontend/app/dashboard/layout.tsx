import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { Sidebar } from "../../components/Sidebar";
import { Search, Bell, HelpCircle } from "lucide-react";
import { Zap } from "lucide-react";
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <div className="min-h-screen bg-[#000000] text-[#e5e2e1] font-sans selection:bg-primary/30 relative">
      <Sidebar />

      <main className="md:ml-64 min-h-screen relative overflow-x-hidden">
        
        {/* Background Decorative Gradients */}
        <div className="fixed top-0 right-0 w-full h-full -z-10 pointer-events-none overflow-hidden">
          <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-primary/5 blur-[120px] rounded-full"></div>
          <div className="absolute bottom-[-10%] left-[20%] w-[40%] h-[40%] bg-secondary/5 blur-[120px] rounded-full"></div>
        </div>

        {/* TopNavBar Anchor */}
        <header className="fixed top-0 right-0 left-0 md:left-64 z-40 bg-black/40 backdrop-blur-2xl shadow-2xl shadow-black/50 flex justify-between items-center px-6 md:px-12 py-4 md:py-6 max-w-full mx-auto transition-all duration-500 border-b border-white/5">
          <div className="flex items-center gap-6 w-full md:w-auto">
            <div className="relative group w-full md:w-64 lg:w-96">
              <span className="absolute inset-y-0 left-4 flex items-center text-white/30 group-focus-within:text-primary transition-colors">
                <Search size={16} />
              </span>
              <input 
                type="text" 
                placeholder="Search knowledge or metrics..." 
                className="bg-[#0e0e0e] border border-white/5 rounded-full py-2 pl-10 pr-6 text-sm w-full focus:outline-none focus:border-primary/30 focus:ring-4 focus:ring-primary/5 transition-all placeholder-white/20 text-white"
              />
            </div>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <div className="flex items-center gap-6">
              <button className="text-white/40 hover:text-white/70 transition-colors duration-500">
                <Bell size={20} />
              </button>
              <button className="text-white/40 hover:text-white/70 transition-colors duration-500">
                <HelpCircle size={20} />
              </button>
            </div>
            <div className="h-10 w-10 rounded-full border border-white/10 flex items-center justify-center p-0.5 relative">
              <UserButton afterSignOutUrl="/" appearance={{ elements: { userButtonAvatarBox: "w-full h-full" } }} />
            </div>
          </div>
        </header>

        {/* Content Canvas */}
        <div className="pt-32 pb-12 px-6 md:px-12 flex flex-col justify-start min-h-[calc(100vh)] w-full">
          {children}
        </div>
      </main>

      {/* Contextual Floating Action Button */}
      <button className="fixed bottom-12 right-12 bg-gradient-to-br from-primary to-primary-container text-on-primary-container p-5 rounded-2xl shadow-2xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all duration-500 group z-50">
        <div className="flex items-center gap-3">
          <Zap size={24} className="group-hover:rotate-12 transition-transform" />
          <span className="font-bold tracking-tight">New Campaign</span>
        </div>
      </button>

    </div>
  );
}
