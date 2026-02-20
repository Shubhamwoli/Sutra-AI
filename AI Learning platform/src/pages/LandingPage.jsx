import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { 
    X, Mail, Lock, Facebook, Chrome, ChevronDown, Globe, Loader2
} from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import { toast } from 'sonner';

function SplashScreen({ onComplete }) {
    const letters = ['S', 'U', 'T', 'R', 'A', ' ', 'A', 'I'];
    
    useEffect(() => {
        const timer = setTimeout(() => {
            onComplete();
        }, 3500);
        return () => clearTimeout(timer);
    }, [onComplete]);

    return (
        <motion.div 
            className="fixed inset-0 z-100 bg-black flex flex-col items-center justify-center"
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
        >
            <motion.img 
                src="/src/assets/sutra-logo.jpg" 
                alt="Sutra AI Logo" 
                className="w-24 h-24 md:w-32 md:h-32 rounded-2xl shadow-2xl mb-8"
                initial={{ opacity: 0, scale: 0, rotate: -180 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{
                    duration: 0.8,
                    type: "spring",
                    stiffness: 100,
                    damping: 12
                }}
            />
            
            <div className="flex items-center">
                {letters.map((letter, index) => (
                    <motion.span
                        key={index}
                        className={`text-6xl md:text-8xl font-black text-white tracking-tight ${letter === ' ' ? 'mx-4' : ''}`}
                        initial={{ opacity: 0, y: 50, scale: 0.5 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{
                            delay: 0.5 + index * 0.15,
                            duration: 0.4,
                            type: "spring",
                            stiffness: 120,
                            damping: 10
                        }}
                    >
                        {letter === ' ' ? '' : letter}
                    </motion.span>
                ))}
            </div>
            
            <motion.div
                className="absolute bottom-1/3 h-1 bg-white/50 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: '300px' }}
                transition={{ delay: 2.0, duration: 0.8, ease: "easeOut" }}
            />
        </motion.div>
    );
}

export default function LandingPage() {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const [showSplash, setShowSplash] = useState(true);
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [isLangOpen, setIsLangOpen] = useState(false);
    const [authMode, setAuthMode] = useState('login');
    const { login, user } = useAuthStore();
    const [isLoading, setIsLoading] = useState(false);
    const [authEmail, setAuthEmail] = useState('');
    const [firstName, setFirstName] = useState('');
    const [middleName, setMiddleName] = useState('');
    const [lastName, setLastName] = useState('');
    const [password, setPassword] = useState('');

    const languages = [
        { code: 'en', name: 'English' },
        { code: 'es', name: 'Español' },
        { code: 'hi', name: 'हिंदी' },
        { code: 'fr', name: 'Français' },
        { code: 'ar', name: 'العربية' },
        { code: 'de', name: 'Deutsch' },
        { code: 'jp', name: '日本語' },
        { code: 'pt', name: 'Português' },
        { code: 'ne', name: 'नेपाली' },
        { code: 'it', name: 'Italiano' },
        { code: 'ko', name: '한국어' },
        { code: 'ru', name: 'Русский' },
        { code: 'zh', name: '中文' },
        { code: 'tr', name: 'Türkçe' },
        { code: 'vi', name: 'Tiếng Việt' },
        { code: 'bn', name: 'বাংলা' },
        { code: 'nl', name: 'Nederlands' }
    ];

    const changeLanguage = (code) => {
        i18n.changeLanguage(code);
        setIsLangOpen(false);
        toast.success(`Language changed to ${languages.find(l => l.code === code).name}`);
    };

    const handleAuth = (e) => {
        e.preventDefault();
        setIsLoading(true);
        setTimeout(() => {
            const fullName = authMode === 'signup' ? `${firstName} ${middleName ? middleName + ' ' : ''}${lastName}` : (user?.name || 'User');
            login({ 
                email: authEmail, 
                name: fullName,
                firstName: authMode === 'signup' ? firstName : '',
                middleName: authMode === 'signup' ? middleName : '',
                lastName: authMode === 'signup' ? lastName : ''
            });
            toast.success(`${authMode === 'login' ? 'Logged in' : 'Signed up'} successfully!`);
            navigate(authMode === 'signup' ? '/onboarding' : '/dashboard');
        }, 1500);
    };

    return (
        <>
            <AnimatePresence>
                {showSplash && (
                    <SplashScreen onComplete={() => setShowSplash(false)} />
                )}
            </AnimatePresence>

            <div className="min-h-screen bg-background text-foreground flex flex-col font-sans overflow-hidden relative">

            <header className="px-6 py-4 flex items-center justify-between max-w-7xl mx-auto w-full z-50 relative">
                <div className="flex items-center gap-2">
                    <img 
                        src="/src/assets/sutra-logo.jpg" 
                        alt="Sutra AI Logo" 
                        className="h-10 w-auto object-contain rounded-lg shadow-lg ring-1 ring-border"
                    />
                    <span className="text-xl font-extrabold text-foreground tracking-tight ml-2">SUTRA AI</span>
                </div>

                <div className="relative">
                    <button 
                        onClick={() => setIsLangOpen(!isLangOpen)}
                        className="flex items-center gap-1.5 font-black text-[10px] tracking-[0.15em] text-muted-foreground hover:text-primary transition-all uppercase group"
                    >
                        <span>{t('select_language')}: {languages.find(l => l.code === i18n.language)?.name || 'English'}</span>
                        <ChevronDown size={14} className={`transition-all ${isLangOpen ? 'rotate-180' : ''}`} />
                    </button>

                    <AnimatePresence>
                        {isLangOpen && (
                            <>
                                <div className="fixed inset-0 z-40 bg-black/5" onClick={() => setIsLangOpen(false)} />
                                <motion.div
                                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                    className="absolute right-0 sm:-right-24 mt-4 w-[280px] sm:w-[520px] bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] border border-slate-100 p-8 z-50 overflow-visible"
                                >
                                    <div className="absolute -top-2 right-6 sm:right-[110px] w-4 h-4 bg-white border-t border-l border-slate-100 rotate-45" />
                                    
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1">
                                        {languages.map((lang) => (
                                            <button
                                                key={lang.code}
                                                onClick={() => changeLanguage(lang.code)}
                                                className={`flex items-center gap-4 p-3 rounded-2xl transition-all text-left group ${
                                                    i18n.language === lang.code 
                                                    ? 'text-violet-600' 
                                                    : 'hover:bg-slate-50 text-slate-500'
                                                }`}
                                            >
                                                <span className="font-bold text-sm tracking-tight flex-1">{lang.name}</span>
                                                {i18n.language === lang.code && (
                                                    <div className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                </motion.div>
                            </>
                        )}
                    </AnimatePresence>
                </div>
            </header>

            <main className="flex-1 flex flex-col md:flex-row items-center justify-center max-w-7xl mx-auto w-full px-6 py-12 relative z-10">
                
                <div className="flex-1 max-w-xl flex flex-col items-center md:items-start text-center md:text-left space-y-8">
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        animate={!showSplash ? { opacity: 1, x: 0 } : { opacity: 0, x: -50 }}
                        transition={{ delay: 0.2, duration: 0.8 }}
                        className="mb-6 space-y-1"
                    >
                        <h1 className="text-5xl md:text-6xl font-black text-foreground tracking-tighter leading-none">
                            {t('SUTRA AI')}
                        </h1>
                        <p className="text-xl md:text-2xl text-primary font-medium italic tracking-wide lowercase">
                            {t('tagline')}
                        </p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={!showSplash ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
                        transition={{ delay: 0.4, duration: 0.5 }}
                        className="flex flex-col gap-4"
                    >
                        <button 
                            onClick={() => {
                                setAuthMode('signup');
                                setIsAuthModalOpen(true);
                            }}
                            className="bg-violet-600 hover:bg-violet-500 text-white px-10 py-4 rounded-2xl font-extrabold text-lg shadow-[0_4px_0_0_rgb(76,29,149)] active:shadow-none active:translate-y-1 transition-all uppercase tracking-wide w-full sm:w-80"
                        >
                            {t('get_started')}
                        </button>
                        <button 
                            onClick={() => {
                                setAuthMode('login');
                                setIsAuthModalOpen(true);
                            }}
                            className="bg-card hover:bg-accent text-card-foreground border-2 border-border px-10 py-4 rounded-2xl font-extrabold text-lg shadow-[0_4px_0_0_rgba(0,0,0,0.05)] active:shadow-none active:translate-y-1 transition-all uppercase tracking-wide w-full sm:w-80"
                        >
                            {t('login_signup')}
                        </button>
                    </motion.div>
                </div>

                <div className="flex-1 w-full h-[500px] relative mt-12 md:mt-0 flex items-center justify-center perspective-1000">
                    
                    <motion.div
                        className="absolute w-[300px] h-[300px] rounded-full bg-violet-400/30 blur-3xl z-0"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={!showSplash ? { 
                            scale: [0, 1.2, 1, 1.1, 1],
                            opacity: [0, 0.6, 0.4, 0.5, 0.4]
                        } : { scale: 0, opacity: 0 }}
                        transition={{ 
                            duration: 3, 
                            times: [0, 0.3, 0.6, 0.8, 1],
                            ease: "easeOut"
                        }}
                    />

                    <motion.div
                        initial={{ scale: 0.5, opacity: 0, rotate: -8, y: 120 }}
                        animate={!showSplash ? { 
                            scaleX: [0.5, 1.1, 0.95, 1],
                            scaleY: [0.5, 0.9, 1.05, 1],
                            opacity: 1, 
                            y: [120, -10, 0],
                            rotate: [-8, 2, 0]
                        } : { scale: 0.5, opacity: 0, y: 120 }}
                        transition={{ 
                            duration: 1.5,
                            times: [0, 0.4, 0.7, 1],
                            ease: "easeOut"
                        }}
                        className="relative z-10"
                    >
                        <div className="w-[200px] h-[380px] md:w-[220px] md:h-[420px] bg-violet-500 rounded-[2.5rem] p-2.5 shadow-2xl relative border-b-8 border-r-8 border-violet-600/50">
                            <div className="w-full h-full bg-white rounded-4xl flex flex-col items-center justify-center relative overflow-hidden border-4 border-violet-100">
                                <div className="absolute top-0 left-0 w-full h-1/3 bg-linear-to-b from-white/60 to-transparent z-10" />
                                <div className="absolute top-0 right-0 w-1/3 h-full bg-linear-to-l from-white/30 to-transparent z-10" />
                                <div className="absolute top-6 left-0 right-0 px-6 flex items-center justify-between z-15">
                                    <div className="text-sm font-bold text-violet-600">9:41</div>
                                    <div className="flex gap-1">
                                        <div className="w-1 h-1 bg-violet-500 rounded-full"></div>
                                        <div className="w-1 h-1 bg-violet-500 rounded-full"></div>
                                        <div className="w-1 h-1 bg-violet-500 rounded-full"></div>
                                    </div>
                                </div>
                                <motion.div 
                                    className="absolute inset-0 bg-violet-400 z-20 pointer-events-none"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: [0, 0.8, 0] }}
                                    transition={{ duration: 0.3, delay: 2.1, ease: "easeOut" }}
                                />
                                <div className="flex flex-col items-center z-20">
                                    <motion.h3 
                                        className="text-2xl md:text-3xl font-black text-violet-500 tracking-tight"
                                        animate={{ scale: [1, 1.04, 1], rotate: [0, 1, -1, 0] }}
                                        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                                    >
                                        SUTRA AI
                                    </motion.h3>
                                    <motion.div className="w-16 h-1 bg-violet-200 rounded-full mt-2" />
                                </div>
                            </div>
                        </div>
                    </motion.div>


                    
                </div>
            </main>

            <AnimatePresence>
                {isAuthModalOpen && (
                    <AuthModal 
                        mode={authMode} 
                        setMode={setAuthMode} 
                        onClose={() => setIsAuthModalOpen(false)}
                        onSubmit={handleAuth}
                        isLoading={isLoading}
                        email={authEmail}
                        setEmail={setAuthEmail}
                        firstName={firstName}
                        setFirstName={setFirstName}
                        middleName={middleName}
                        setMiddleName={setMiddleName}
                        lastName={lastName}
                        setLastName={setLastName}
                        password={password}
                        setPassword={setPassword}
                    />
                )}
            </AnimatePresence>

        </div>
        </>
    );
}

function AuthModal({ 
    mode, setMode, onClose, onSubmit, isLoading, 
    email, setEmail, 
    firstName, setFirstName, 
    middleName, setMiddleName, 
    lastName, setLastName,
    password, setPassword 
}) {
    const { t } = useTranslation();
    return (
        <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
        >
            <motion.div 
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[500px] bg-card/80 backdrop-blur-2xl rounded-[2.5rem] p-10 relative shadow-2xl border border-border"
            >
                <div className="absolute top-8 right-8 flex items-center gap-4">
                    <button onClick={() => setMode(mode === 'login' ? 'signup' : 'login')} className="text-[10px] font-black uppercase tracking-widest text-primary">{mode === 'login' ? t('create_account') : t('log_in')}</button>
                    <button onClick={onClose} className="text-white/40 hover:text-white transition-colors"><X size={24} /></button>
                </div>
                <h2 className="text-3xl font-black text-center mt-8 mb-10">{mode === 'login' ? t('log_in') : t('create_profile')}</h2>
                <form onSubmit={onSubmit} className="space-y-4">
                    {mode === 'signup' && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <input 
                                type="text" 
                                placeholder="First Name" 
                                value={firstName}
                                onChange={(e) => setFirstName(e.target.value)}
                                className="w-full bg-background border-2 border-border rounded-xl p-3 text-sm" 
                                required 
                            />
                            <input 
                                type="text" 
                                placeholder="Middle Name" 
                                value={middleName}
                                onChange={(e) => setMiddleName(e.target.value)}
                                className="w-full bg-background border-2 border-border rounded-xl p-3 text-sm" 
                            />
                            <input 
                                type="text" 
                                placeholder="Last Name" 
                                value={lastName}
                                onChange={(e) => setLastName(e.target.value)}
                                className="w-full bg-background border-2 border-border rounded-xl p-3 text-sm" 
                                required 
                            />
                        </div>
                    )}
                    <input 
                        type="email" 
                        placeholder={t('email_placeholder') || 'Enter your email'} 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-background border-2 border-border rounded-2xl p-4" 
                        required 
                    />
                    <input 
                        type="password" 
                        placeholder={t('password') || 'Password'} 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-background border-2 border-border rounded-2xl p-4" 
                        required 
                    />
                    <button type="submit" className="w-full bg-violet-600 text-white font-black py-4 rounded-2xl shadow-[0_4px_0_0_#4c1d95] hover:bg-violet-500 transition-all active:translate-y-1 active:shadow-none">
                        {isLoading ? <Loader2 className="w-6 h-6 animate-spin mx-auto" /> : (mode === 'login' ? t('log_in') : t('create_account'))}
                    </button>
                </form>
            </motion.div>
        </motion.div>
    );
}


