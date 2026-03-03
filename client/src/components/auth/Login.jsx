import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    Mail, Lock, Eye, EyeOff, Github,
    Chrome, Cpu, MousePointer2, Activity,
    Layers, ShieldCheck, ArrowRight
} from 'lucide-react';

const Login = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleLogin = (e) => {
        e.preventDefault();
        setIsLoading(true);
        setTimeout(() => {
            setIsLoading(false);
            navigate('/dashboard');
        }, 2000);
    };

    return (
        <div className="min-h-screen w-full bg-[#020617] text-slate-300 p-4 md:p-8 font-sans overflow-x-hidden flex items-center justify-center">
            {/* Background Ambient Glows */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px]" />
            </div>

            <div className="max-w-7xl w-full grid grid-cols-1 md:grid-cols-4 gap-4">

                {/* LEFT COLUMN: TELEMETRY */}
                <div className="md:col-span-1 space-y-4 flex flex-col">
                    {/* PROGRESS EASING (The Graph) */}
                    <GridCard className="p-6 flex-1 flex flex-col justify-between overflow-hidden min-h-[300px]">
                        <div className="space-y-1">
                            <p className="text-xs font-medium text-white">Progress Easing</p>
                            <p className="text-[10px] text-slate-500 uppercase tracking-widest">Efficiency: 96.4%</p>
                        </div>
                        <div className="flex-1 flex items-center justify-center relative py-8">
                            <svg viewBox="0 0 100 100" className="w-full h-full transform -scale-y-100">
                                <line x1="0" y1="20" x2="100" y2="20" stroke="#1e293b" strokeWidth="0.5" />
                                <line x1="0" y1="50" x2="100" y2="50" stroke="#1e293b" strokeWidth="0.5" />
                                <motion.path
                                    d="M 0 20 Q 25 20, 40 50 T 80 80 L 100 90"
                                    fill="none"
                                    stroke="url(#blueGradient)"
                                    strokeWidth="3"
                                    initial={{ pathLength: 0 }}
                                    animate={{ pathLength: 1 }}
                                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                                />
                                <defs>
                                    <linearGradient id="blueGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                        <stop offset="0%" stopColor="#3b82f6" />
                                        <stop offset="100%" stopColor="#60a5fa" />
                                    </linearGradient>
                                </defs>
                            </svg>
                        </div>
                        <div className="flex justify-between items-center text-[10px] text-blue-500 font-mono">
                            <span>REALTIME_SYNC</span>
                            <Activity size={14} className="animate-pulse" />
                        </div>
                    </GridCard>

                    {/* SKILL HUB */}
                    <GridCard className="p-5 flex items-center justify-between group">
                        <div className="flex flex-col">
                            <span className="text-[10px] uppercase tracking-tighter text-slate-500">Skill Hub</span>
                            <span className="text-white font-bold">Mastery</span>
                        </div>
                        <Layers className="text-blue-500 group-hover:rotate-90 transition-transform duration-500" />
                    </GridCard>
                </div>

                {/* CENTER COLUMN: LOGIN & PRIMARY BRANDING */}
                <div className="md:col-span-2 space-y-4">
                    {/* MAIN LOGIN FORM (Now centered) */}
                    <GridCard className="relative overflow-hidden p-8 md:p-10 border-blue-500/30 shadow-[0_0_50px_-12px_rgba(59,130,246,0.3)]">
                        <div className="relative z-10 h-full flex flex-col justify-center">
                            <div className="mb-8 text-center">
                                <h2 className="text-3xl font-bold text-white mb-2">Login</h2>
                                <p className="text-slate-400 text-sm">Secure access to your decentralized workspace.</p>
                            </div>

                            <form onSubmit={handleLogin} className="space-y-4">
                                <div className="relative group">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={18} />
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full bg-slate-950/50 border border-slate-800 text-white rounded-xl pl-12 pr-4 py-4 focus:outline-none focus:border-blue-500/50 transition-all placeholder:text-slate-600"
                                        placeholder="Email Address"
                                        required
                                    />
                                </div>

                                <div className="relative group">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={18} />
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full bg-slate-950/50 border border-slate-800 text-white rounded-xl pl-12 pr-12 py-4 focus:outline-none focus:border-blue-500/50 transition-all placeholder:text-slate-600"
                                        placeholder="Security Key"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>

                                <div className="flex items-center justify-between text-xs px-1">
                                    <a href="#" className="text-slate-500 hover:text-blue-400 transition-colors">Forgot Password?</a>
                                    <a href="#" className="text-blue-500 font-bold hover:underline tracking-tight">Create Account</a>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 group overflow-hidden relative"
                                >
                                    {isLoading ? (
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    ) : (
                                        <>
                                            <span className="relative z-10">Access Vault</span>
                                            <ArrowRight size={18} className="relative z-10 group-hover:translate-x-1 transition-transform" />
                                        </>
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-[shine_1.5s_infinite]" />
                                </button>
                            </form>
                        </div>
                        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: `radial-gradient(#3b82f6 1px, transparent 1px)`, backgroundSize: '20px 20px' }} />
                    </GridCard>

                    {/* BELOW LOGIN: JAPANESE & BRAND TILES (Centered) */}
                    <div className="grid grid-cols-2 gap-4">
                        <GridCard className="p-6 flex flex-col justify-center items-center text-center">
                            <p className="text-[9px] uppercase tracking-[0.2em] text-slate-500 mb-1">Performance Supervision</p>
                            <h3 className="text-3xl font-light text-white tracking-tighter">フィドル</h3>
                            <p className="text-[9px] text-blue-400/60 font-mono">V.042-STRING_TUNE</p>
                        </GridCard>

                        <GridCard className="p-6 flex flex-col justify-center items-center gap-2 group">
                            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform">
                                <ShieldCheck size={20} />
                            </div>
                            <span className="font-bold tracking-tighter text-white text-lg">VAULT.io</span>
                            <div className="flex items-center gap-2">
                                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                                <span className="text-[10px] font-medium text-slate-500">SYSTEM_LIVE</span>
                            </div>
                        </GridCard>
                    </div>
                </div>

                {/* RIGHT COLUMN: UTILS */}
                <div className="md:col-span-1 space-y-4 flex flex-col">
                    {/* KERNING TILE */}
                    <GridCard className="p-6 flex flex-col justify-center gap-3">
                        <p className="text-[10px] text-slate-500 text-center leading-tight">Kerning Splitting Engine</p>
                        <div className="flex justify-center items-end gap-1 h-10">
                            {[0.4, 1, 0.6, 0.8].map((h, i) => (
                                <motion.div
                                    key={i}
                                    animate={{ height: [`${h * 100}%`, `${h * 60}%`, `${h * 100}%`] }}
                                    transition={{ duration: 2, repeat: Infinity, delay: i * 0.2 }}
                                    className="w-1.5 bg-blue-500/40 rounded-full"
                                />
                            ))}
                            <span className="text-2xl font-black text-white ml-2">Tu</span>
                        </div>
                    </GridCard>

                    {/* ULTRA OPTIMIZED (Now showing full in the column) */}
                    <GridCard className="p-6 flex-1 flex flex-col items-center justify-center gap-6 overflow-hidden relative group">
                        <div className="text-center z-10">
                            <p className="text-sm font-bold text-white mb-1">Ultra Optimized</p>
                            <p className="text-[10px] text-slate-500">CORE_LOAD: 12%</p>
                        </div>

                        <div className="relative w-32 h-32 flex items-center justify-center z-10">
                            <div className="absolute inset-0 border border-dashed border-blue-500/20 rounded-full animate-[spin_15s_linear_infinite]" />
                            <div className="absolute inset-2 border border-blue-500/10 rounded-full" />
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                            >
                                <Cpu className="text-blue-500" size={32} />
                            </motion.div>
                        </div>

                        <div className="w-full bg-slate-950/50 rounded-lg p-3 border border-slate-800 z-10">
                            <div className="flex justify-between text-[9px] mb-1">
                                <span className="text-slate-500">THREAD_POOL</span>
                                <span className="text-blue-400">ACTIVE</span>
                            </div>
                            <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: "75%" }}
                                    className="h-full bg-blue-500"
                                />
                            </div>
                        </div>
                        <div className="absolute -bottom-8 -right-8 w-24 h-24 bg-blue-600/10 blur-2xl rounded-full" />
                    </GridCard>
                </div>

                {/* BOTTOM FULL-WIDTH: QUICK CONNECT 
                <GridCard className="md:col-span-4 p-6 flex items-center justify-between">
                    <div className="hidden md:block">
                        <h4 className="text-sm font-bold text-white">Quick Connect</h4>
                        <p className="text-[10px] text-slate-500">SSO & Third-party authentication</p>
                    </div>
                    <div className="flex gap-4 w-full md:w-auto justify-center">
                        <SocialBtn icon={<Github size={18} />} label="Github" />
                        <SocialBtn icon={<Chrome size={18} />} label="Google" />
                        <SocialBtn icon={<MousePointer2 size={18} />} label="Direct" />
                    </div>
                </GridCard>*/}

            </div>

            <style>{`
        @keyframes shine {
          100% { left: 125%; }
        }
      `}</style>
        </div>
    );
};

// Helper Components
const GridCard = ({ children, className }) => (
    <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className={`bg-slate-900/30 backdrop-blur-xl border border-slate-800/60 rounded-[2rem] transition-all hover:border-blue-500/40 hover:bg-slate-900/40 ${className}`}
    >
        {children}
    </motion.div>
);

const SocialBtn = ({ icon, label }) => (
    <motion.button
        whileHover={{ scale: 1.05, backgroundColor: 'rgba(59, 130, 246, 0.1)' }}
        whileTap={{ scale: 0.95 }}
        className="flex items-center gap-2 px-6 py-3 bg-slate-950/50 border border-slate-800 rounded-2xl text-slate-400 hover:text-blue-400 transition-all text-xs font-bold"
    >
        {icon}
        <span>{label}</span>
    </motion.button>
);

export default Login;
