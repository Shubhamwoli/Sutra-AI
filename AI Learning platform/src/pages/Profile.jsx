import React from 'react';
import { motion } from 'framer-motion';
import { 
    User, 
    Mail, 
    Settings, 
    Award, 
    Clock, 
    BookOpen, 
    ChevronRight,
    Camera,
    Sparkles
} from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import { useCollectionStore } from '../store/useCollectionStore';
import { useStore } from '../store/useStore';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

export default function Profile() {
    const { user, logout } = useAuthStore();
    const { collection } = useCollectionStore();
    const { history, educationLevel } = useStore();
    const navigate = useNavigate();

    const stats = [
        { label: 'Saved Material', value: collection.length.toString(), icon: BookOpen, color: 'blue' },
        { label: 'Total Activities', value: history.length.toString(), icon: Clock, color: 'violet' },
        { label: 'Learning Status', value: 'Active', icon: Award, color: 'amber' }
    ];

    const menuItems = [
        { label: 'Browse Collection', icon: BookOpen, path: '/dashboard' },
        { label: 'Recent Activity', icon: Clock, path: '/history' },
        { label: 'Global Achievements', icon: Award, path: '/achievements' }
    ];

    return (
        <div className="max-w-4xl mx-auto space-y-12 pb-20">
            {/* Profile Header */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-card/20 backdrop-blur-3xl border border-white/5 rounded-[3rem] p-10 relative overflow-hidden shadow-2xl"
            >
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] -mr-32 -mt-32" />
                
                <div className="relative flex flex-col md:flex-row items-center gap-10">
                    <div className="relative group">
                        <div className="w-32 h-32 rounded-3xl bg-primary/20 flex items-center justify-center border-4 border-primary/30 overflow-hidden shadow-2xl transition-transform group-hover:scale-105">
                            {user?.avatar ? (
                                <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                            ) : (
                                <User className="w-16 h-16 text-primary" />
                            )}
                        </div>
                        <button className="absolute -bottom-2 -right-2 p-3 bg-primary rounded-xl text-white shadow-xl hover:scale-110 transition-transform">
                            <Camera className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="flex-1 text-center md:text-left space-y-4">
                        <div className="space-y-1">
                            <h1 className="text-4xl font-black tracking-tight text-white">{user?.name || 'User'}</h1>
                            <p className="text-muted-foreground font-medium flex items-center justify-center md:justify-start gap-2">
                                <Mail className="w-4 h-4" />
                                {user?.email || 'user@example.com'}
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                            {educationLevel && (
                                <span className="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-muted-foreground text-xs font-black uppercase tracking-widest">
                                    {educationLevel}
                                </span>
                            )}
                        </div>
                    </div>

                </div>
            </motion.div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {stats.map((stat, idx) => (
                    <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 * idx }}
                        className="bg-card/20 backdrop-blur-2xl border border-white/5 rounded-4xl p-8 space-y-4 shadow-xl text-center md:text-left"
                    >
                        <div className={cn(
                            "w-12 h-12 rounded-xl flex items-center justify-center mx-auto md:mx-0 shadow-lg",
                            `bg-${stat.color}-500/20 text-${stat.color}-400`
                        )}>
                            <stat.icon className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-4xl font-black text-white">{stat.value}</p>
                            <p className="text-sm font-black uppercase tracking-widest text-muted-foreground/60">{stat.label}</p>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Account Menu */}
            <div className="bg-card/20 backdrop-blur-2xl border border-white/5 rounded-[2.5rem] p-6 shadow-2xl overflow-hidden">
                <div className="space-y-2">
                    {menuItems.map((item, idx) => (
                        <button
                            key={idx}
                            onClick={() => navigate(item.path)}
                            className="w-full flex items-center justify-between p-6 rounded-2xl hover:bg-white/5 transition-all group"
                        >
                            <div className="flex items-center gap-6">
                                <div className="p-3 bg-white/5 rounded-xl text-muted-foreground group-hover:bg-primary/20 group-hover:text-primary transition-colors">
                                    <item.icon className="w-6 h-6" />
                                </div>
                                <span className="text-xl font-bold text-foreground">{item.label}</span>
                            </div>
                            <ChevronRight className="w-6 h-6 text-muted-foreground group-hover:translate-x-1 group-hover:text-primary transition-all" />
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
