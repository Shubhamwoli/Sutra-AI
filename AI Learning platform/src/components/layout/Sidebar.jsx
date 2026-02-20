import React from 'react';
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    Clock,
    PlaySquare,
    MessageSquare,
    User,
    Settings,
    LogOut,
    BookOpen,
    Code,
    Brain,
    FileText,
    Layers,
    Languages,
    PenTool,
    Calendar,
    Network,
    UserCheck,
    HelpCircle,
    Pin,
    Menu,
    Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';

const navItems = [
    { name: 'My Collection', path: '/dashboard', icon: BookOpen },
    { name: 'Recent Goals', path: '/recent-goals', icon: Clock },
    { name: 'VadFlix', path: '/vadflix', icon: PlaySquare },
    { name: 'Conversational AI', path: '/chat', icon: MessageSquare, badge: 'BETA' },
    { name: 'Profile', path: '/profile', icon: User },
];

import useAuthStore from '@/store/useAuthStore';
import { useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { usePinnedToolsStore } from '@/store/usePinnedToolsStore';

const iconMap = {
    'MessageSquare': MessageSquare,
    'Code': Code,
    'Brain': Brain,
    'FileText': FileText,
    'Layers': Layers,
    'Languages': Languages,
    'PenTool': PenTool,
    'Calendar': Calendar,
    'Network': Network,
    'UserCheck': UserCheck,
    'BookOpen': BookOpen,
    'HelpCircle': HelpCircle,
};

export function Sidebar({ isCollapsed = false, onToggle }) {
    const { t } = useTranslation();
    const { user, isAuthenticated, logout } = useAuthStore();
    const navigate = useNavigate();

    const navItems = [
        { name: t('my_collection'), path: '/dashboard', icon: BookOpen },
        { name: t('intelligence_forge'), path: '/explore-tools', icon: Sparkles },
        { name: t('talk_with_sutra'), path: '/talk-with-sutra', icon: MessageSquare, badge: 'NEW' },
        { name: t('recent_goals'), path: '/recent-goals', icon: Clock },
        { name: t('sutraflix'), path: '/sutraflix', icon: PlaySquare },
        { name: t('conversational_ai'), path: '/chat', icon: MessageSquare, badge: 'BETA' },
        { name: t('profile'), path: '/profile', icon: User },
    ];

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <aside className={cn(
            "bg-transparent border-r border-transparent h-screen sticky top-0 overflow-hidden hidden md:flex flex-col transition-all duration-500 ease-in-out z-50",
            isCollapsed ? "w-24" : "w-72"
        )}>
            <div className="absolute inset-0 bg-aura opacity-50 pointer-events-none" />

            <button 
                onClick={onToggle}
                className={cn(
                    "p-10 flex items-center justify-center relative z-10 w-full hover:opacity-80 transition-opacity outline-none active:scale-95", 
                    isCollapsed && "px-6"
                )}
                title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
                {!isCollapsed ? (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="flex items-center gap-3 group"
                    >
                        <div className="relative">
                            <div className="absolute -inset-4 bg-primary/20 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                            <img 
                                src="/src/assets/sutra-logo.jpg" 
                                alt="Sutra AI" 
                                className="h-10 w-auto object-contain rounded-xl shadow-2xl relative z-10 group-hover:scale-110 cursor-pointer transition-transform duration-300" 
                            />
                        </div>
                        <span className="text-xl font-black text-foreground text-prestige tracking-tight">SUTRA AI</span>
                    </motion.div>
                ) : (
                   <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20 group relative overflow-hidden cursor-pointer transition-transform"
                    >
                         <div className="absolute inset-0 bg-linear-to-br from-white/20 to-transparent" />
                         <span className="text-white font-black text-xl text-prestige relative z-10">S</span>
                    </motion.div>
                )}
            </button>

            <nav className="flex-1 px-6 space-y-1 mt-6 relative z-10 overflow-y-auto no-scrollbar">
                {(() => {
                    const { pinnedTools } = usePinnedToolsStore();
                    if (pinnedTools.length > 0) {
                        return (
                            <div className="mb-10 animate-in fade-in slide-in-from-left-4 duration-700">
                                {!isCollapsed && (
                                    <div className="flex items-center gap-2 px-4 py-3 text-[10px] font-black text-muted-foreground/60 uppercase tracking-[0.2em] mb-2">
                                        <Pin className="w-3 h-3" />
                                        {t('fast_lane')}
                                    </div>
                                )}
                                {pinnedTools.map((tool) => {
                                    const IconComponent = iconMap[tool.icon] || MessageSquare;
                                    return (
                                        <NavLink
                                            key={tool.path}
                                            to={tool.path}
                                            className={({ isActive }) =>
                                                cn(
                                                    "flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 group relative mb-1",
                                                    isActive
                                                        ? "bg-primary text-white shadow-lg shadow-primary/20 font-bold"
                                                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                                )
                                            }
                                        >
                                            {({ isActive }) => (
                                                <>
                                                    <IconComponent className={cn("w-5 h-5 shrink-0 transition-transform group-hover:scale-110", isActive ? "text-white" : "text-muted-foreground group-hover:text-primary")} />
                                                    {!isCollapsed && <span className="flex-1 text-sm tracking-tight">{tool.titleKey ? t(tool.titleKey) : tool.title}</span>}
                                                    {isActive && <motion.div layoutId="active-pill" className="absolute right-2 w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_white]" />}
                                                </>
                                            )}
                                        </NavLink>
                                    );
                                })}
                                <div className="px-4 py-4">
                                     <div className="h-px bg-border/40" />
                                </div>
                            </div>
                        );
                    }
                    return null;
                })()}

                {!isCollapsed && (
                    <div className="px-4 py-3 text-[10px] font-black text-muted-foreground/60 uppercase tracking-[0.2em] mb-2">
                        {t('core_hub')}
                    </div>
                )}
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            cn(
                                "flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 group relative mb-1",
                                isActive
                                    ? "bg-primary text-white shadow-lg shadow-primary/20 font-bold"
                                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                            )
                        }
                    >
                        {({ isActive }) => (
                            <>
                                <item.icon className={cn("w-5 h-5 shrink-0 transition-transform group-hover:scale-110", isActive ? "text-white" : "text-muted-foreground group-hover:text-primary")} />
                                {!isCollapsed && (
                                    <>
                                        <span className="flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-sm tracking-tight">{item.name}</span>
                                        {item.badge && (
                                            <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-fuchsia-500/20 text-fuchsia-500 border border-fuchsia-500/20">
                                                {item.badge}
                                            </span>
                                        )}
                                        {isActive && <motion.div layoutId="active-pill-main" className="absolute right-2 w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_white]" />}
                                    </>
                                )}
                            </>
                        )}
                    </NavLink>
                ))}

                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 group relative mb-1 text-muted-foreground hover:bg-red-500/10 hover:text-red-500 mt-4"
                >
                    <LogOut className="w-5 h-5 shrink-0 transition-transform group-hover:scale-110 group-hover:text-red-500" />
                    {!isCollapsed && (
                        <span className="flex-1 text-left overflow-hidden text-ellipsis whitespace-nowrap text-sm tracking-tight font-medium">
                            {t('logout') || 'Log Out'}
                        </span>
                    )}
                </button>
            </nav>


        </aside>
    );
}
