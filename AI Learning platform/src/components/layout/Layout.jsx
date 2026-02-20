import React, { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { useStore } from '@/store/useStore';
import { Toaster } from 'sonner';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
export function Layout() {
    const { theme } = useStore();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
    const navigate = useNavigate();
    const location = useLocation();

    const isDashboard = location.pathname === '/dashboard' || location.pathname === '/';

    useEffect(() => {
        const root = window.document.documentElement;
        root.classList.remove('light', 'dark');
        root.classList.add(theme);
    }, [theme]);

    return (
        <div className="flex min-h-screen bg-background text-foreground font-sans antialiased">
            <Toaster position="top-center" theme={theme} richColors />
            <Sidebar 
                isCollapsed={isSidebarCollapsed} 
                onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)} 
            />

            {isMobileMenuOpen && (
                <div className="fixed inset-0 z-50 md:hidden">
                    <div
                        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                        onClick={() => setIsMobileMenuOpen(false)}
                    />
                    <div className="absolute left-0 top-0 h-full w-64 bg-card z-50 animate-in slide-in-from-left">
                        <Sidebar isCollapsed={false} onToggle={null} />
                    </div>
                </div>
            )}

            <div className="flex-1 flex flex-col min-w-0">
                <Header toggleSidebar={() => setIsMobileMenuOpen(!isMobileMenuOpen)} />
                <main className="flex-1 p-6 overflow-y-auto">
                    <div className="max-w-7xl mx-auto space-y-6">
                        {!isDashboard && (
                            <button
                                onClick={() => navigate(-1)}
                                className="flex items-center gap-2 px-4 py-2 bg-[#1a1a1a] hover:bg-purple-600/90 text-white border border-white/5 rounded-xl transition-all active:scale-95 group shadow-lg hover:shadow-purple-500/20"
                            >
                                <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
                                <span className="font-medium">Back</span>
                            </button>
                        )}
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}
