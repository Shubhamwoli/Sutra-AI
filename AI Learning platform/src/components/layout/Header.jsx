import React, { useState } from 'react';
import { Moon, Sun, Menu, Star, GraduationCap, ChevronDown, Globe, X } from 'lucide-react';
import { useStore } from '@/store/useStore';
import SettingsModal from '@/components/ui/SettingsModal';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';

export function Header({ toggleSidebar }) {
    const { t, i18n } = useTranslation();
    const { theme, toggleTheme, educationLevel, setEducationLevel } = useStore();
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isLevelOpen, setIsLevelOpen] = useState(false);
    const [isLangOpen, setIsLangOpen] = useState(false);

    const languages = [
        { code: 'en', name: 'English', flag: '🇺🇸' },
        { code: 'es', name: 'Español', flag: '🇪🇸' },
        { code: 'hi', name: 'हिंदी', flag: '🇮🇳' },
        { code: 'fr', name: 'Français', flag: '🇫🇷' },
        { code: 'ar', name: 'العربية', flag: '🇸🇦' },
        { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
        { code: 'jp', name: '日本語', flag: '🇯🇵' },
        { code: 'pt', name: 'Português', flag: '🇧🇷' },
        { code: 'ne', name: 'नेपाली', flag: '🇳🇵' },
        { code: 'it', name: 'Italiano', flag: '🇮🇹' },
        { code: 'ko', name: '한국어', flag: '🇰🇷' },
        { code: 'ru', name: 'Русский', flag: '🇷🇺' },
        { code: 'zh', name: '中文', flag: '🇨🇳' },
        { code: 'tr', name: 'Türkçe', flag: '🇹🇷' },
        { code: 'vi', name: 'Tiếng Việt', flag: '🇻🇳' },
        { code: 'bn', name: 'বাংলা', flag: '🇧🇩' },
        { code: 'nl', name: 'Nederlands', flag: '🇳🇱' }
    ];

    const changeLanguage = (code) => {
        i18n.changeLanguage(code);
        setIsLangOpen(false);
    };

    const levels = [
        'Class 1-3',
        'Class 4-5',
        'Class 6-8',
        'Class 9-10',
        'Class 11-12',
        'CEE Preparation',
        'IOE Preparation',
        'General'
    ];

    React.useEffect(() => {
        const handleScroll = () => {
            if (isLevelOpen) setIsLevelOpen(false);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, [isLevelOpen]);

    return (
        <>
            <header className="h-24 bg-transparent z-50 px-8 flex items-center justify-between border-b border-transparent">
                <div className="flex items-center gap-4">
                    <button
                        onClick={toggleSidebar}
                        className="md:hidden p-2 hover:bg-muted rounded-xl text-muted-foreground transition-colors"
                    >
                        <Menu className="w-6 h-6" />
                    </button>
                    <motion.div 
                        className="md:hidden flex items-center gap-2"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                         <img 
                            src="/src/assets/sutra-logo.jpg" 
                            alt="Sutra AI" 
                            className="h-8 w-auto object-contain rounded-lg shadow-sm cursor-pointer"
                        />
                        <span className="font-black text-lg text-prestige tracking-tight">SUTRA AI</span>
                    </motion.div>
                </div>

                <div className="flex items-center gap-6 ml-auto">
                    <button
                        onClick={toggleTheme}
                        className="p-3 rounded-full text-muted-foreground hover:text-primary transition-all hover:bg-primary/5 active:scale-90"
                    >
                        {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                    </button>

                    <div className="relative">
                        <button
                            onClick={() => setIsLevelOpen(!isLevelOpen)}
                            className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-primary/5 hover:bg-primary/10 border border-primary/20 transition-all group group shadow-sm"
                        >
                            <GraduationCap className="w-4 h-4 text-primary" />
                            <span className="text-sm font-bold text-primary hidden sm:block uppercase tracking-wider">
                                {educationLevel}
                            </span>
                            <ChevronDown className={`w-3 h-3 text-primary transition-transform duration-300 ${isLevelOpen ? 'rotate-180' : ''}`} />
                        </button>

                        <AnimatePresence>
                            {isLevelOpen && (
                                <>
                                    <div 
                                        className="fixed inset-0 z-40" 
                                        onClick={() => setIsLevelOpen(false)}
                                    />
                                    <motion.div 
                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                        className="absolute right-0 top-full mt-4 w-56 py-2 rounded-3xl border border-border bg-card shadow-2xl z-50 overflow-hidden glass-card"
                                    >
                                        <div className="px-4 py-2 mb-1">
                                            <span className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Select Context</span>
                                        </div>
                                        {levels.map((level) => (
                                            <button
                                                key={level}
                                                onClick={() => {
                                                    setEducationLevel(level);
                                                    setIsLevelOpen(false);
                                                }}
                                                className={`w-full px-4 py-2.5 text-left text-sm transition-colors flex items-center justify-between group/item ${
                                                    educationLevel === level
                                                        ? 'bg-primary text-white font-bold'
                                                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                                }`}
                                            >
                                                {level}
                                                {educationLevel === level && <div className="w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_white]" />}
                                            </button>
                                        ))}
                                    </motion.div>
                                </>
                            )}
                        </AnimatePresence>
                    </div>

                    <div className="relative">
                        <button
                            onClick={() => setIsLangOpen(!isLangOpen)}
                            className="flex items-center gap-1 font-black text-[10px] tracking-[0.2em] text-muted-foreground hover:text-primary transition-all uppercase group"
                        >
                            <span className="hidden sm:inline">{t('select_language')}: {languages.find(l => l.code === i18n.language)?.name || 'English'}</span>
                            <Globe className="w-4 h-4 sm:hidden" />
                            <ChevronDown size={12} className={`transition-all duration-300 ${isLangOpen ? 'rotate-180' : ''}`} />
                        </button>

                        <AnimatePresence>
                            {isLangOpen && (
                                <>
                                    <div 
                                        className="fixed inset-0 z-40" 
                                        onClick={() => setIsLangOpen(false)}
                                    />
                                    <motion.div
                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                         exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                         className="absolute right-0 sm:-right-24 mt-6 w-[280px] sm:w-[500px] glass-card rounded-[2.5rem] shadow-[0_30px_60px_rgba(0,0,0,0.15)] border border-border p-8 z-50 overflow-visible"
                                     >
                                         <div className="absolute -top-2 right-6 sm:right-[110px] w-4 h-4 bg-card border-t border-l border-border rotate-45" />

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
                                            {languages.map((lang) => (
                                                <button
                                                    key={lang.code}
                                                    onClick={() => changeLanguage(lang.code)}
                                                     className={`flex items-center gap-4 p-3.5 rounded-3xl transition-all text-left group ${
                                                         i18n.language === lang.code 
                                                         ? 'bg-primary/5 text-primary' 
                                                         : 'hover:bg-muted text-muted-foreground hover:text-foreground'
                                                     }`}
                                                 >
                                                    <span className="text-xl filter drop-shadow-sm group-hover:scale-110 transition-transform">{lang.flag}</span>
                                                    <span className="font-bold text-sm tracking-tight flex-1">{lang.name}</span>
                                                    {i18n.language === lang.code && (
                                                        <div className="w-2 h-2 rounded-full bg-primary shadow-[0_0_10px_rgba(139,92,246,0.5)]" />
                                                    )}
                                                </button>
                                            ))}
                                        </div>
                                    </motion.div>
                                </>
                            )}
                        </AnimatePresence>
                    </div>


                    <div className="hidden md:flex items-center gap-4 bg-muted/30 px-4 py-2 rounded-2xl border border-border/50">
                        <img 
                            src="/src/assets/sutra-logo.jpg" 
                            alt="Sutra AI" 
                            className="h-9 w-auto object-contain rounded-lg shadow-sm"
                        />
                        <span className="text-2xl font-black text-foreground text-prestige tracking-tight">SUTRA AI</span>
                    </div>
                </div>
            </header>

            <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
        </>
    );
}
