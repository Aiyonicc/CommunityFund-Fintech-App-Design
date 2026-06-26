import { useState, useEffect, useRef } from "react";
import {
  Home, Users, Wallet, Bell, User, ArrowLeft, ArrowRight,
  Plus, Search, ChevronRight, Check, X, Shield, Star,
  TrendingUp, Clock, Vote, CreditCard, Download, Upload,
  Send, Smartphone, FileText, Camera, AlertCircle,
  HandCoins, BadgeCheck, Zap, Gift, Settings, HelpCircle,
  LogOut, ChevronDown, MoreHorizontal, Eye, ThumbsUp, ThumbsDown,
  Calendar, Activity, PiggyBank, Target, Award, Flame,
  Building2, Lock, Globe, Copy, Share2, PhoneCall,
  MessageSquare, Video, Filter, BarChart2, ShieldAlert, Sun, Moon
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as ChartTooltip,
  ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line
} from "recharts";
import confetti from "canvas-confetti";
import { translations } from "./translations";

// ─── Types ───────────────────────────────────────────────────────────────────
type Screen =
  | "splash" | "login" | "otp" | "kyc"
  | "home" | "groups" | "create-group" | "group-detail"
  | "committee" | "wallet" | "deposit" | "request-loan"
  | "voting" | "notifications" | "profile" | "settings"
  | "transactions" | "rewards" | "loan-success" | "deposit-success"
  | "emergency" | "ledger" | "admin" | "analytics" | "help";

// Helper for formatting Currency in Indian Rupees (INR)
const fmt = (n: number) => "₹" + n.toLocaleString("en-IN");

// Helper for transaction hashes (coder style)
const generateHash = () => {
  const chars = "abcdef0123456789";
  let hash = "0x";
  for (let i = 0; i < 8; i++) {
    hash += chars[Math.floor(Math.random() * chars.length)];
  }
  return hash + "..." + hash.slice(-4);
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function BackHeader({ title, onBack, action }: { title: string; onBack: () => void; action?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 bg-card border border-border rounded-xl mb-4 font-mono">
      <button onClick={onBack} className="px-3 py-1.5 rounded-lg bg-secondary text-primary border border-border text-xs cursor-pointer hover:bg-muted/80 transition-all">
        &lt; ESC_BACK
      </button>
      <h2 className="flex-1 font-bold text-sm tracking-wider uppercase text-foreground">{title}</h2>
      {action}
    </div>
  );
}

// ─── Full Website Layout with Console ───
function TerminalLayout({
  current,
  onNav,
  children,
  logs,
  walletBalance,
  trustScore,
  pendingVotes,
  language,
  setLanguage,
  theme,
  setTheme,
}: {
  language: string;
  current: Screen;
  onNav: (s: Screen) => void;
  children: React.ReactNode;
  logs: string[];
  walletBalance: number;
  trustScore: number;
  pendingVotes: number;
  language: string;
  setLanguage: (l: string) => void;
  theme: string;
  setTheme: (t: string) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const t = translations[language as 'en'|'hi'|'mr'] || translations.en;
  const tabs = [
    { id: "home" as Screen, label: t.dashboard, icon: Home },
    { id: "groups" as Screen, label: t.bc_groups, icon: Users },
    { id: "ledger" as Screen, label: t.ledger, icon: FileText },
    { id: "voting" as Screen, label: t.vote_portal, icon: Vote },
    { id: "wallet" as Screen, label: t.secure_wallet, icon: Wallet },
    { id: "analytics" as Screen, label: t.sys_analytics, icon: Activity },
    { id: "admin" as Screen, label: t.admin_cmd, icon: Shield },
    { id: "rewards" as Screen, label: t.trust_rewards, icon: Award },
    { id: "help" as Screen, label: t.help_guides, icon: HelpCircle },
    { id: "settings" as Screen, label: t.sys_settings, icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans select-none antialiased">
      {/* Top Header System Status Bar */}
      <header className="h-14 bg-card border-b border-border flex items-center justify-between px-4 z-50">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-2 rounded-lg bg-secondary text-primary md:hidden border border-border cursor-pointer"
          >
            <MoreHorizontal size={18} />
          </button>
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNav("home")}>
            <div className="w-3 h-3 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(0,255,102,0.6)]" />
            <span className="font-mono text-xs font-bold tracking-widest text-primary hover:glow-sm transition-all">
              TRUSTCIRCLE // NODE_IN_WEST
            </span>
          </div>
        </div>

        {/* Server metrics (Monospace text) */}
        <div className="hidden lg:flex items-center gap-6 font-mono text-[10px] text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <span className="text-primary font-bold">{t.node_status}</span>
            <span className="text-foreground">STABLE</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-accent font-bold">{t.latency}</span>
            <span className="text-foreground">14ms</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-yellow-500 font-bold">{t.block_height}</span>
            <span className="text-foreground">#489,102</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-red-500 font-bold">{t.consensus}</span>
            <span className="text-foreground">12/12 PEERS</span>
          </div>
        </div>

        {/* Top bar controls */}
        <div className="flex items-center gap-3">
          {/* Language Selector */}
          <div className="relative font-mono text-[10px]">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-secondary text-primary border border-border rounded-lg px-2 py-1 outline-none font-bold cursor-pointer"
            >
              <option value="en">LANG: EN</option>
              <option value="hi">LANG: HI</option>
              <option value="mr">LANG: MR</option>
            </select>
          </div>

          {/* Theme Quick Toggle */}
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="p-2 bg-secondary text-primary border border-border rounded-lg hover:bg-muted/80 transition-all cursor-pointer"
            title="Toggle Theme"
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {/* Notifications button */}
          <button onClick={() => onNav("notifications")} className="relative p-2 bg-secondary text-primary border border-border rounded-lg hover:bg-muted/80 transition-all cursor-pointer">
            <Bell size={16} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full shadow-[0_0_8px_rgba(239,68,68,0.8)] animate-ping" />
          </button>
          
          {/* Profile Quick Tag */}
          <div className="hidden sm:flex items-center gap-2 bg-secondary border border-border rounded-lg px-2.5 py-1 cursor-pointer" onClick={() => onNav("profile")}>
            <div className="w-6 h-6 rounded-full bg-primary/20 border border-primary text-primary font-mono text-[10px] font-bold flex items-center justify-center">
              SD
            </div>
            <span className="text-[10px] font-bold font-mono text-foreground">sunita_devi</span>
          </div>
        </div>
      </header>

      {/* Main Workspace Layout */}
      <div className="flex-1 flex relative overflow-hidden">
        {/* Left Navigation Sidebar */}
        <aside
          className={`${
            menuOpen ? "translate-x-0" : "-translate-x-full"
          } md:translate-x-0 fixed md:static inset-y-14 left-0 w-64 bg-sidebar border-r border-border z-40 transition-transform duration-200 flex flex-col justify-between`}
        >
          <div className="p-4 flex-1 flex flex-col gap-1 overflow-y-auto">
            <div className="mb-4 px-2 flex justify-between items-center">
              <span className="text-[10px] font-mono text-muted-foreground tracking-wider uppercase">{t.lang_node_config}</span>
              <span className="text-[9px] font-mono bg-primary/10 border border-primary/20 text-primary px-1.5 py-0.5 rounded">ONLINE</span>
            </div>
            {tabs.map((tab) => {
              const active = current === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    onNav(tab.id);
                    setMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all cursor-pointer border ${
                    active
                      ? "bg-secondary text-primary border-primary/40 shadow-[0_0_15px_rgba(0,255,102,0.05)] font-bold"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/30 border-transparent"
                  }`}
                >
                  <tab.icon size={16} />
                  <span className="font-mono text-[11px] tracking-wider">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Glowing Red Emergency Alert Button */}
          <div className="p-4 border-t border-border bg-card/40">
            <button
              onClick={() => {
                onNav("emergency");
                setMenuOpen(false);
              }}
              className="w-full bg-red-950/20 text-red-500 hover:bg-red-900/30 border border-red-500/30 py-3 rounded-lg flex items-center justify-center gap-2 font-mono text-[11px] font-bold tracking-widest cursor-pointer shadow-[0_0_15px_rgba(239,68,68,0.05)] hover:shadow-[0_0_20px_rgba(239,68,68,0.2)] transition-all"
            >
              <ShieldAlert size={14} className="animate-pulse" /> {t.emergency_trigger}
            </button>
          </div>
        </aside>

        {/* Dashboard Content Container */}
        <main className="flex-1 flex flex-col relative overflow-hidden bg-background">
          <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-24 md:pb-6 relative z-10">
            {children}
          </div>
        </main>

        {/* Right Console Log Panel (Monospace code console for real coder vibes) */}
        <aside className="hidden xl:flex w-80 bg-sidebar border-l border-border flex-col p-4 overflow-hidden justify-between">
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between mb-3 border-b border-border pb-2">
              <span className="text-[10px] font-mono font-bold text-primary tracking-widest">{t.ledger_feed}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            </div>
            <div className="flex-1 font-mono text-[10px] text-emerald-800 dark:text-emerald-400 bg-slate-100 dark:bg-black/40 rounded-lg p-3 border border-border overflow-y-auto space-y-3.5 scrollbar-thin select-text">
              {logs.map((log, idx) => (
                <div key={idx} className="leading-relaxed border-l-2 border-emerald-500/20 pl-2">
                  {log}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-border">
            <div className="bg-card rounded-xl p-4 border border-border">
              <div className="flex justify-between items-center text-xs font-mono mb-2">
                <span className="text-muted-foreground">{t.trust_index}</span>
                <span className="text-primary font-bold">{trustScore}/100</span>
              </div>
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary" style={{ width: `${trustScore}%` }} />
              </div>
              
              <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-border/50 text-[10px] font-mono">
                <div>
                  <span className="text-muted-foreground block font-bold">{t.bal_index}</span>
                  <span className="text-foreground font-semibold">{fmt(walletBalance)}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block font-bold">{t.pend_votes}</span>
                  <span className="text-accent font-semibold">{pendingVotes} ACTIVES</span>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Navigation Menu */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border px-2 py-2 flex justify-around z-40">
        {[
          { id: "home" as Screen, icon: Home, label: "Home" },
          { id: "groups" as Screen, icon: Users, label: "Groups" },
          { id: "voting" as Screen, icon: Vote, label: "Voting" },
          { id: "wallet" as Screen, icon: Wallet, label: "Wallet" },
          { id: "profile" as Screen, icon: User, label: "Profile" },
        ].map((tab) => {
          const active = current === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onNav(tab.id)}
              className="flex flex-col items-center gap-0.5 py-1 text-xs cursor-pointer"
              style={{ color: active ? "#00FF66" : "#64748B" }}
            >
              <tab.icon size={18} />
              <span className={`text-[8px] font-semibold font-mono ${active ? "text-primary" : "text-slate-400"}`}>
                {tab.label.toUpperCase()}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Entry Screens ───

// Splash Boot Loader Screen
function SplashScreen({ onNext, language }: { onNext: () => void; language: string }) {
  const t = translations[language as 'en'|'hi'|'mr'] || translations.en;
  const [bootLogs, setBootLogs] = useState<string[]>([]);
  
  useEffect(() => {
    const logs = [
      t.sys_init,
      t.module_secure,
      t.ledger_sync,
      t.block_discovery,
      t.validation,
      t.security_check,
      t.sys_status,
      t.tagline,
    ];

    let current = 0;
    const interval = setInterval(() => {
      if (current < logs.length) {
        setBootLogs((prev) => [...prev, logs[current]]);
        current++;
      } else {
        clearInterval(interval);
        setTimeout(onNext, 500);
      }
    }, 280);

    return () => clearInterval(interval);
  }, [onNext]);

  return (
    <div className="h-screen w-screen flex flex-col justify-center items-center bg-black p-4 font-mono select-none">
      <div className="w-full max-w-lg bg-card border border-border p-6 rounded-2xl shadow-[0_0_35px_rgba(0,255,102,0.08)] relative">
        {/* Terminal Header Decoration */}
        <div className="absolute top-4 right-4 flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500/40" />
          <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/40" />
          <div className="w-2.5 h-2.5 rounded-full bg-primary/70 animate-pulse" />
        </div>
        
        <div className="flex items-center gap-3 mb-6 border-b border-border pb-3">
          <Users size={32} className="text-primary" />
          <div>
            <h1 className="text-xl font-extrabold text-white tracking-widest">
              TRUST<span className="text-primary">CIRCLE</span>
            </h1>
            <span className="text-[8px] text-muted-foreground uppercase tracking-widest">{t.tagline}</span>
          </div>
        </div>

        <div className="space-y-2 h-44 overflow-y-auto text-[11px] text-primary/95 select-none leading-relaxed">
          {bootLogs.map((l, i) => (
            <div key={i} className="flex gap-2">
              <span className="text-muted-foreground select-none">&gt;</span>
              <span>{l}</span>
            </div>
          ))}
          {bootLogs.length < 8 && (
            <div className="flex gap-2 items-center animate-pulse">
              <span className="text-muted-foreground">&gt;</span>
              <div className="w-1.5 h-3.5 bg-primary" />
            </div>
          )}
        </div>

        <div className="border-t border-border pt-4 mt-4 flex items-center justify-between text-[10px] text-muted-foreground">
          <span>HOST: TRUSTCIRCLE.SYS</span>
          <span>PORT: 8443 (SECURE)</span>
        </div>
      </div>
    </div>
  );
}

// Phone Number Auth Screen
function LoginScreen({ onNext, language, setLanguage, theme, setTheme }: { onNext: () => void; language: string; setLanguage: (l: string) => void; theme: string; setTheme: (t: string) => void }) {
  const [phone, setPhone] = useState("");
  const t = translations[language as 'en'|'hi'|'mr'] || translations.en;

  return (
    <div className="h-screen w-screen flex flex-col justify-center items-center bg-background p-4 font-sans select-none relative">
      {/* Floating Theme Toggle in Top Right */}
      <div className="absolute top-4 right-4 z-50">
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-2 bg-secondary text-primary border border-border rounded-lg hover:bg-muted/80 transition-all cursor-pointer"
          title="Toggle Theme"
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>
      <div className="w-full max-w-md bg-card border border-border p-6 rounded-2xl shadow-[0_0_30px_rgba(0,255,102,0.04)] space-y-6">
        <div className="text-center">
          <div className="w-14 h-14 rounded-xl bg-secondary border border-border flex items-center justify-center mx-auto mb-4">
            <Users size={28} className="text-primary" />
          </div>
          <h2 className="text-xl font-mono font-bold text-foreground tracking-wider">{t.system_auth}</h2>
          <p className="text-xs text-muted-foreground font-mono mt-1">&gt; {t.link_mobile}</p>
        </div>

        {/* Language selector in login card */}
        <div className="space-y-2">
          <label className="text-[9px] font-mono text-muted-foreground uppercase block tracking-wider">{t.select_lang}</label>
          <div className="grid grid-cols-3 gap-2">
            {[{ id: "en", label: "English" }, { id: "hi", label: "हिंदी" }, { id: "mr", label: "मराठी" }].map(l => (
              <button
                key={l.id}
                onClick={() => setLanguage(l.id)}
                className={`py-2 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer ${language === l.id ? "bg-secondary text-primary border-primary shadow-[0_0_8px_rgba(0,255,102,0.15)]" : "bg-card text-muted-foreground border-border hover:text-foreground"}`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* Input */}
        <div className="space-y-2">
          <label className="text-[9px] font-mono text-muted-foreground uppercase block tracking-wider">{t.enter_mobile}</label>
          <div className="bg-background rounded-xl border border-border p-3 flex items-center gap-3">
            <div className="flex items-center gap-1 pr-2.5 border-r border-border text-xs font-mono text-muted-foreground font-bold">
              <span>🇮🇳</span>
              <span>+91</span>
            </div>
            <input
              type="tel"
              placeholder={t.enter_mobile}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
              className="flex-1 text-foreground font-mono font-bold text-sm outline-none bg-transparent placeholder-muted-foreground"
            />
            {phone.length === 10 && <Check size={16} className="text-primary animate-pulse" />}
          </div>
        </div>

        <button
          onClick={onNext}
          className="w-full bg-primary hover:bg-primary/95 text-primary-foreground py-3.5 rounded-xl font-mono font-bold text-xs tracking-wider cursor-pointer transition-all shadow-[0_0_15px_rgba(0,255,102,0.2)] hover:shadow-[0_0_22px_rgba(0,255,102,0.35)] active:scale-98"
        >
          {t.auth_signin}
        </button>

        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-border" />
          <span className="text-[9px] text-muted-foreground font-mono uppercase tracking-wider">alternates</span>
          <div className="flex-1 h-px bg-border" />
        </div>

        <div className="grid grid-cols-2 gap-2">
          {["Google Auth", "WhatsApp Sync"].map((m) => (
            <button key={m} className="bg-card border border-border hover:border-muted-foreground rounded-xl py-2.5 flex items-center justify-center gap-2 text-xs font-mono text-muted-foreground hover:text-foreground cursor-pointer transition-all">
              <span className="w-2 h-2 rounded-full bg-primary" />
              <span>{m}</span>
            </button>
          ))}
        </div>

        <p className="text-center font-mono text-[9px] text-muted-foreground leading-normal border-t border-border pt-4">
          CONSENSUS SYSTEM: SECURE DATA TRANSMISSION ENFORCED BY TRUSTCIRCLE PROTOCOLS.
        </p>
      </div>
    </div>
  );
}

// OTP Passcode Validation Screen
function OTPScreen({ onNext, onBack, language }: { onNext: () => void; onBack: () => void; language: string }) {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const t = translations[language as 'en'|'hi'|'mr'] || translations.en;
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const handle = (i: number, val: string) => {
    if (!/^\d*$/.test(val)) return;
    const next = [...otp];
    next[i] = val.slice(-1);
    setOtp(next);
    if (val && i < 5) refs.current[i + 1]?.focus();
  };

  const filled = otp.every((d) => d !== "");

  return (
    <div className="h-screen w-screen flex flex-col justify-center items-center bg-background p-4 font-sans select-none">
      <div className="w-full max-w-md bg-card border border-border p-6 rounded-2xl shadow-[0_0_30px_rgba(0,255,102,0.04)] space-y-6">
        <div>
          <button onClick={onBack} className="px-3 py-1.5 rounded-lg bg-secondary text-primary border border-border text-xs font-mono cursor-pointer mb-4 hover:bg-muted/80 transition-all">
            &lt; ESC_BACK
          </button>
          <h2 className="text-xl font-mono font-bold text-foreground tracking-wider">{t.verify_passcode}</h2>
          <p className="text-xs text-muted-foreground font-mono mt-1">&gt; {t.enter_otp}</p>
        </div>

        <div className="flex gap-2 justify-center">
          {otp.map((digit, i) => (
            <input
              key={i}
              ref={(el) => { refs.current[i] = el; }}
              type="tel"
              maxLength={1}
              value={digit}
              onChange={(e) => handle(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Backspace" && !digit && i > 0) refs.current[i - 1]?.focus();
              }}
              className="w-12 h-14 text-center text-lg font-mono font-bold rounded-xl border outline-none transition-all bg-background"
              style={{
                borderColor: digit ? "var(--primary)" : "var(--border)",
                color: "var(--primary)",
                boxShadow: digit ? "0 0 10px var(--primary)" : "none",
              }}
            />
          ))}
        </div>

        <div className="text-center font-mono">
          <p className="text-[10px] text-muted-foreground">{t.otp_countdown}</p>
          <button className="text-primary font-bold text-xs mt-1 hover:underline cursor-pointer">{t.resend_token}</button>
        </div>

        <button
          onClick={onNext}
          disabled={!filled}
          className="w-full py-3.5 rounded-xl font-mono font-bold text-xs tracking-wider transition-all cursor-pointer"
          style={{
            background: filled ? "var(--primary)" : "var(--muted)",
            boxShadow: filled ? "0 0 15px var(--primary)" : "none",
            color: filled ? "var(--primary-foreground)" : "var(--muted-foreground)",
            border: filled ? "1px solid var(--primary)" : "1px solid var(--border)"
          }}
        >
          {t.confirm_passcode}
        </button>
      </div>
    </div>
  );
}

// KYC Verification Screen
function KYCScreen({ onNext, onBack, language }: { onNext: () => void; onBack: () => void; language: string }) {
  const [step, setStep] = useState(0);
  const steps = ["Aadhaar", "PAN Card", "Selfie", "Done"];
  const t = translations[language as 'en'|'hi'|'mr'] || translations.en;

  const advance = () => {
    if (step < 3) setStep(step + 1);
    else onNext();
  };

  const content = [
    {
      icon: FileText, title: t.aadhaar_val, subtitle: t.aadhaar_desc,
      field: t.aadhaar_placeholder, btn: t.link_aadhaar,
    },
    {
      icon: CreditCard, title: t.pan_val, subtitle: t.pan_desc,
      field: t.pan_placeholder, btn: t.validate_pan,
    },
    {
      icon: Camera, title: t.facial_val, subtitle: t.facial_desc,
      field: null, btn: t.start_cam,
    },
    {
      icon: BadgeCheck, title: t.kyc_done, subtitle: t.kyc_done_desc,
      field: null, btn: t.launch_console,
    },
  ];

  const curr = content[step];
  const Icon = curr.icon;

  return (
    <div className="h-screen w-screen flex flex-col justify-center items-center bg-background p-4 font-sans select-none">
      <div className="w-full max-w-lg bg-card border border-border p-6 rounded-2xl shadow-[0_0_30px_rgba(0,255,102,0.04)] space-y-6">
        <div>
          <button onClick={onBack} className="px-3 py-1.5 rounded-lg bg-secondary text-primary border border-border text-xs font-mono cursor-pointer mb-4 hover:bg-muted/80 transition-all">
            &lt; ESC_BACK
          </button>
          <h2 className="text-xl font-mono font-bold text-foreground tracking-wider">{t.kyc_sync}</h2>
          <p className="text-xs text-muted-foreground font-mono mt-1">&gt; {t.kyc_desc}</p>
        </div>

        {/* Progress Grid */}
        <div className="grid grid-cols-4 gap-2">
          {steps.map((s, i) => (
            <div key={s} className="space-y-1">
              <div className={`h-1.5 rounded-full transition-all ${i <= step ? "bg-primary shadow-[0_0_8px_rgba(0,255,102,0.4)]" : "bg-muted"}`} />
              <span className={`text-[8px] font-mono block text-center ${i <= step ? "text-primary font-bold" : "text-muted-foreground"}`}>{s.toUpperCase()}</span>
            </div>
          ))}
        </div>

        {/* Scanner card */}
        <div className={`bg-background rounded-xl p-6 text-center border border-border relative overflow-hidden ${step === 3 ? "border-primary/45 shadow-[inset_0_0_15px_rgba(0,255,102,0.05)] animate-pulse" : ""}`}>
          {step === 2 && <div className="absolute inset-x-0 top-0 h-0.5 bg-accent/50 animate-bounce" />}
          
          <div className={`w-14 h-14 rounded-xl flex items-center justify-center mx-auto mb-4 border ${step === 3 ? "bg-primary/10 border-primary text-primary" : "bg-secondary border-border text-primary"}`}>
            <Icon size={24} />
          </div>
          <h3 className="text-xs font-mono font-bold text-foreground uppercase tracking-wider">{curr.title}</h3>
          <p className="text-xs text-muted-foreground mt-2 leading-relaxed font-sans">{curr.subtitle}</p>

          {curr.field && (
            <div className="mt-4 bg-card rounded-lg border border-border p-3">
              <input placeholder={curr.field} className="w-full font-mono text-xs text-foreground bg-transparent outline-none placeholder-muted-foreground font-bold" />
            </div>
          )}

          {step === 2 && (
            <div className="mt-4 border border-dashed border-border rounded-lg py-6 flex flex-col items-center justify-center gap-2 bg-card">
              <div className="w-10 h-10 rounded-full border border-border flex items-center justify-center text-muted-foreground bg-secondary">
                <Camera size={18} />
              </div>
              <p className="text-[9px] font-mono text-muted-foreground uppercase">CRITICAL_NODE: SYSTEM_CAM_ACTIVE</p>
            </div>
          )}

          {step === 3 && (
            <div className="mt-4 flex gap-2 justify-center">
              {["FACE_LOCK: OK", "UIDAI: VERIFIED", "PAN_INDEX: ACTIVE"].map((b) => (
                <div key={b} className="bg-primary/10 border border-primary/25 rounded px-2.5 py-1 text-center font-mono">
                  <span className="text-[9px] font-bold text-primary">{b}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={advance}
          className="w-full bg-primary hover:bg-primary/95 text-primary-foreground py-3.5 rounded-xl font-mono font-bold text-xs tracking-wider cursor-pointer active:scale-98 transition-all shadow-[0_0_12px_rgba(0,255,102,0.2)] hover:shadow-[0_0_20px_rgba(0,255,102,0.3)]"
        >
          {curr.btn}
        </button>
      </div>
    </div>
  );
}

// ─── Main Content Screen Components ───

// Home Dashboard Screen
function HomeScreen({
  onNav,
  walletBalance,
  pendingVotes,
  groups,
  language,
}: {
  onNav: (s: Screen) => void;
  walletBalance: number;
  pendingVotes: number;
  groups: any[];
  language: string;
}) {
  const t = translations[language as 'en'|'hi'|'mr'] || translations.en;
  return (
    <div className="space-y-6">
      {/* Top Banner Area */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h2 className="text-xl font-mono font-bold text-foreground tracking-wide">{t.sys_dashboard}</h2>
          <p className="text-xs text-muted-foreground mt-1">{t.logged_in_user} <span className="font-mono text-primary font-bold">sunita_devi</span>. {t.verified_trust}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono bg-secondary border border-border text-foreground px-2.5 py-1 rounded-lg">
            {t.last_sync}
          </span>
        </div>
      </div>

      {/* Grid Dashboard Components */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Wallet Balance widget (Glassmorphic coder card) */}
        <div className="bg-gradient-to-br from-card to-background border border-primary/30 p-5 rounded-2xl shadow-[0_4px_20px_rgba(0,255,102,0.03)] relative overflow-hidden flex flex-col justify-between h-48">
          <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-primary/5 -translate-y-1/2 translate-x-1/4 pointer-events-none" />
          
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest font-bold">{t.secure_wallet_bal}</p>
              <h3 className="text-3xl font-mono font-extrabold mt-1 text-foreground tracking-tighter">
                {fmt(walletBalance)}
              </h3>
            </div>
            <div className="bg-primary/10 border border-primary/25 rounded-lg px-2 py-1 font-mono text-[9px] text-primary font-bold">
              {t.node_liquid}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 font-mono text-[10px] mt-4 pt-3 border-t border-border">
            <div>
              <span className="text-muted-foreground block text-[9px]">BC_COMMITTEE</span>
              <span className="text-foreground font-bold">{t.active_bc}</span>
            </div>
            <div>
              <span className="text-muted-foreground block text-[9px]">NEXT_DUE</span>
              <span className="text-accent font-bold">{t.next_due}</span>
            </div>
            <div>
              <span className="text-muted-foreground block text-[9px]">RATE_LIMIT</span>
              <span className="text-yellow-500 font-bold">{t.rate_limit}</span>
            </div>
          </div>
        </div>

        {/* Quick Stats Grid widgets */}
        <div className="grid grid-cols-2 gap-4 h-48">
          <button
            onClick={() => onNav("voting")}
            className="bg-card hover:bg-muted/30 border border-border rounded-2xl p-4 flex flex-col justify-between text-left transition-all cursor-pointer hover:-translate-y-0.5 shadow-sm"
          >
            <div className="w-10 h-10 bg-orange-950/20 border border-orange-500/30 rounded-xl flex items-center justify-center text-orange-400">
              <Vote size={18} />
            </div>
            <div>
              <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-wider block font-bold">{t.pending_votes_title}</p>
              <p className="text-2xl font-mono font-bold text-orange-400 mt-1">{pendingVotes} {t.queued}</p>
            </div>
          </button>
          
          <div className="bg-card border border-border rounded-2xl p-4 flex flex-col justify-between text-left">
            <div className="w-10 h-10 bg-cyan-950/20 border border-cyan-500/30 rounded-xl flex items-center justify-center text-accent">
              <Zap size={18} />
            </div>
            <div>
              <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-wider block font-bold">{t.emergency_credit}</p>
              <p className="text-xs font-mono font-bold text-accent mt-2">{t.system_secured}</p>
            </div>
          </div>
        </div>

        {/* Ledger reserves info */}
        <div className="bg-card border border-border p-4 rounded-2xl h-48 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-border pb-2">
            <span className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-wider">{t.node_fin_health}</span>
            <span className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_rgba(0,255,102,0.4)]" />
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-muted-foreground">{t.consensus_reserves}</span>
              <span className="text-foreground font-bold">₹1,11,500</span>
            </div>
            <div className="flex justify-between text-xs font-mono">
              <span className="text-muted-foreground">{t.repayment_ratio}</span>
              <span className="text-accent font-bold">98.4% CAP</span>
            </div>
            <div className="flex justify-between text-xs font-mono">
              <span className="text-muted-foreground">{t.risk_audit}</span>
              <span className="text-primary font-bold">EXCELLENT</span>
            </div>
          </div>

          <button onClick={() => onNav("ledger")} className="w-full bg-secondary border border-border hover:bg-muted text-primary text-[10px] font-mono font-bold py-2 rounded-lg text-center cursor-pointer transition-all uppercase">
            {t.check_ledger}
          </button>
        </div>
      </div>

      {/* Quick Action Matrix Panel */}
      <div>
        <h3 className="font-mono text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">{t.operational_cmd}</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
          {[
            { icon: Plus, label: "{t.create_bc}", screen: "create-group" as Screen, color: "text-primary border-primary/30 bg-primary/5 hover:bg-primary/10" },
            { icon: Users, label: "{t.join_bc}", screen: "groups" as Screen, color: "text-accent border-accent/30 bg-accent/5 hover:bg-accent/10" },
            { icon: Download, label: "{t.deposit}", screen: "deposit" as Screen, color: "text-yellow-500 border-yellow-500/30 bg-yellow-500/5 hover:bg-yellow-500/10" },
            { icon: HandCoins, label: "{t.loan_req}", screen: "request-loan" as Screen, color: "text-purple-400 border-purple-400/30 bg-purple-400/5 hover:bg-purple-400/10" },
            { icon: Vote, label: "{t.voting}", screen: "voting" as Screen, color: "text-orange-400 border-orange-400/30 bg-orange-400/5 hover:bg-orange-400/10" },
            { icon: Wallet, label: "{t.wallet}", screen: "wallet" as Screen, color: "text-cyan-400 border-cyan-400/30 bg-cyan-400/5 hover:bg-cyan-400/10" },
            { icon: ShieldAlert, label: "{t.emergency}", screen: "emergency" as Screen, color: "text-red-500 border-red-500/30 bg-red-500/5 hover:bg-red-500/10" },
          ].map(({ icon: Icon, label, screen, color }) => (
            <button
              key={label}
              onClick={() => onNav(screen)}
              className={`border p-4 rounded-xl flex flex-col items-center gap-2 text-center transition-all cursor-pointer hover:-translate-y-0.5 shadow-sm hover:shadow ${color}`}
            >
              <div className="p-1 rounded-lg">
                <Icon size={18} />
              </div>
              <span className="font-mono text-[9px] tracking-tight">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Bottom rows: BC Groups and transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* BC Groups list */}
        <div className="bg-card border border-border p-4 rounded-2xl">
          <div className="flex justify-between items-center mb-4 border-b border-border pb-2">
            <h3 className="font-mono text-xs font-bold text-foreground uppercase tracking-wider">{t.active_chit_pools}</h3>
            <button onClick={() => onNav("groups")} className="text-primary font-mono text-[10px] font-bold hover:underline cursor-pointer">
              {t.see_all_groups}
            </button>
          </div>
          <div className="space-y-3">
            {groups.slice(0, 2).map((g) => (
              <div key={g.id} className="bg-background border border-border hover:border-primary/30 rounded-xl p-4 transition-all">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-lg bg-secondary text-primary border border-border flex items-center justify-center">
                    <Users size={16} />
                  </div>
                  <div className="flex-1">
                    <p className="font-mono font-bold text-foreground text-xs">{g.name}</p>
                    <p className="text-[10px] text-muted-foreground font-mono mt-0.5">{g.members} {`${g.members} ${t.peers_policy} ${fmt(g.contribution)}`}</p>
                  </div>
                  <div className="text-right font-mono">
                    <p className="font-bold text-primary text-xs">{fmt(g.pot)}</p>
                    <p className="text-[8px] text-muted-foreground uppercase font-bold">{t.current_pool}</p>
                  </div>
                </div>
                
                {/* Micro-Progress Bar */}
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${(g.currentCycle / g.cycle) * 100}%` }} />
                </div>
                <div className="flex justify-between font-mono text-[9px] text-muted-foreground mt-1.5">
                  <span>TERM: Month {g.currentCycle}/{g.cycle}</span>
                  <span className="text-primary font-bold">{t.next_payout} {g.nextWinner}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent consensus events */}
        <div className="bg-card border border-border p-4 rounded-2xl">
          <div className="flex justify-between items-center mb-4 border-b border-border pb-2">
            <h3 className="font-mono text-xs font-bold text-foreground uppercase tracking-wider">{t.secured_events}</h3>
            <button onClick={() => onNav("transactions")} className="text-primary font-mono text-[10px] font-bold hover:underline cursor-pointer">
              VIEW_ALL_EVENTS &gt;
            </button>
          </div>
          
          <div className="bg-background border border-border rounded-xl divide-y divide-border overflow-hidden">
            {[
              { label: "BC Payout Received", date: "15 Jun 2025", hash: "0x3e8a...a41c", amount: 24000, type: "credit" },
              { label: "Monthly BC Contribution", date: "10 Jun 2025", hash: "0x89ad...e5f2", amount: 2000, type: "debit" },
              { label: "Emergency Loan Sanctioned", date: "28 May 2025", hash: "0xf12a...d64b", amount: 5000, type: "debit" },
            ].map((t, idx) => (
              <div key={idx} className="flex items-center gap-3 p-3 text-xs font-mono">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${t.type === "credit" ? "bg-primary/10 border border-primary/20 text-primary" : "bg-red-500/10 border border-red-500/20 text-red-500"}`}>
                  {t.type === "credit" ? <Download size={14} /> : <Upload size={14} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-foreground text-xs truncate">{t.label}</p>
                  <p className="text-[9px] text-muted-foreground mt-0.5">{t.date} · Hash: {t.hash}</p>
                </div>
                <p className={`font-bold text-xs ${t.type === "credit" ? "text-primary" : "text-red-500"}`}>
                  {t.type === "credit" ? "+" : "-"}{fmt(t.amount)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Groups Screen
function GroupsScreen({
  onNav,
  groups,
  onJoinGroup,
  language,
}: {
  onNav: (s: Screen) => void;
  groups: any[];
  onJoinGroup: (id: number) => void;
  language: string;
}) {
  const t = translations[language as 'en'|'hi'|'mr'] || translations.en;
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");

  const filteredGroups = groups.filter((g) => {
    const matchesSearch = g.name.toLowerCase().includes(query.toLowerCase());
    if (filter === "all") return matchesSearch;
    if (filter === "my") return matchesSearch && g.type === "active";
    if (filter === "nearby") return matchesSearch && g.id === 3;
    if (filter === "public") return matchesSearch && g.type === "open";
    if (filter === "private") return matchesSearch && g.type === "active" && g.id === 1;
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h2 className="text-xl font-mono font-bold text-foreground tracking-wide">{t.bc_groups_disc}</h2>
          <p className="text-xs text-muted-foreground mt-1">Discover, monitor, and synchronize with democratic savings pools</p>
        </div>
        <button
          onClick={() => onNav("create-group")}
          className="bg-primary hover:bg-primary/95 text-primary-foreground px-4 py-2.5 rounded-xl font-mono text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_10px_rgba(0,255,102,0.15)] hover:shadow-[0_0_18px_rgba(0,255,102,0.3)] transition-all"
        >
          <Plus size={16} /> INITIALIZE_NEW_BC
        </button>
      </div>

      {/* Filter and Search controls */}
      <div className="bg-card border border-border p-4 rounded-xl grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Search */}
        <div className="flex items-center gap-2.5 bg-background rounded-lg border border-border px-3 py-2.5 md:col-span-2">
          <Search size={16} className="text-muted-foreground flex-shrink-0" />
          <input
            placeholder="Search active chit fund pools by key..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent border-0 outline-none text-xs font-mono text-foreground placeholder-slate-600 font-bold"
          />
          <Filter size={14} className="text-muted-foreground" />
        </div>
        
        {/* Filters */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 font-mono text-[9px] whitespace-nowrap self-center justify-start md:justify-end">
          {["all", "my", "nearby", "public", "private"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-2 rounded-lg font-bold border transition-all cursor-pointer capitalize ${
                filter === f
                  ? "bg-secondary text-primary border-primary/40 shadow-[0_0_8px_rgba(0,255,102,0.08)]"
                  : "bg-card text-muted-foreground border-border hover:text-foreground"
              }`}
            >
              {f === "all" ? "All Pools" : f === "my" ? "My BCs" : f}
            </button>
          ))}
        </div>
      </div>

      {/* Pools Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredGroups.map((g) => {
          const pct = Math.round((g.currentCycle / g.cycle) * 100);
          return (
            <div key={g.id} className="bg-card border border-border rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden hover:border-primary/40 transition-all">
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-secondary text-primary border border-border flex items-center justify-center flex-shrink-0">
                    <Users size={20} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-mono font-bold text-foreground text-sm">{g.name}</p>
                      {g.type === "open" ? (
                        <span className="font-mono text-[8px] bg-primary/10 border border-primary/25 text-primary px-1.5 py-0.5 rounded font-bold uppercase animate-pulse">Open</span>
                      ) : (
                        <span className="font-mono text-[8px] bg-secondary border border-border text-muted-foreground px-1.5 py-0.5 rounded font-bold uppercase">Active</span>
                      )}
                    </div>
                    <p className="text-[10px] text-muted-foreground font-mono mt-0.5">{g.members}/{g.max} peers registered</p>
                  </div>
                  
                  {/* Gauge */}
                  <div className="relative w-10 h-10 flex-shrink-0">
                    <svg className="w-10 h-10 -rotate-90" viewBox="0 0 48 48">
                      <circle cx="24" cy="24" r="19" fill="none" stroke="#111827" strokeWidth="4.5" />
                      <circle cx="24" cy="24" r="19" fill="none" stroke={g.type === "open" ? "#00F0FF" : "#00FF66"} strokeWidth="4.5" strokeDasharray={`${2 * Math.PI * 19}`} strokeDashoffset={`${2 * Math.PI * 19 * (1 - pct / 100)}`} strokeLinecap="round" />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-[9px] font-mono font-bold text-foreground">{pct}%</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-4 font-mono text-[10px] text-center">
                  <div className="bg-background rounded-lg p-2 border border-border">
                    <p className="text-[8px] text-muted-foreground uppercase font-bold">Contribution</p>
                    <p className="font-bold text-foreground text-xs mt-0.5">{fmt(g.contribution)}</p>
                  </div>
                  <div className="bg-background rounded-lg p-2 border border-border">
                    <p className="text-[8px] text-muted-foreground uppercase font-bold">Current Pot</p>
                    <p className="font-bold text-primary text-xs mt-0.5">{fmt(g.pot)}</p>
                  </div>
                  <div className="bg-background rounded-lg p-2 border border-border">
                    <p className="text-[8px] text-muted-foreground uppercase font-bold">Next Payout</p>
                    <p className="font-bold text-foreground text-xs mt-0.5 truncate">{g.nextWinner.split(" ")[0]}</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => onNav("group-detail")}
                  className="flex-1 bg-secondary text-primary border border-border hover:bg-muted font-mono text-[10px] font-bold py-2.5 rounded-lg text-center cursor-pointer transition-all uppercase"
                >
                  Inspect details
                </button>
                {g.type === "open" && (
                  <button
                    onClick={() => {
                      onJoinGroup(g.id);
                      confetti();
                    }}
                    className="bg-primary hover:bg-primary/95 text-primary-foreground font-mono text-[10px] font-bold px-4 py-2.5 rounded-lg text-center cursor-pointer transition-all uppercase"
                  >
                    Join
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Create Group Form Screen
function CreateGroupScreen({ onBack, onCreateGroup, language }: { onBack: () => void; onCreateGroup: (name: string, contribution: number, members: number, visibility: string) => void; language: string }) {
  const t = translations[language as 'en'|'hi'|'mr'] || translations.en;
  const [name, setName] = useState("");
  const [purpose, setPurpose] = useState("Savings");
  const [contribution, setContribution] = useState("2000");
  const [members, setMembers] = useState("12");
  const [interest, setInterest] = useState("2%");
  const [lateFine, setLateFine] = useState("100");
  const [repaymentDays, setRepaymentDays] = useState("90");
  const [visibility, setVisibility] = useState<"private" | "public">("private");

  const handleSubmit = () => {
    if (!name) return;
    onCreateGroup(name, Number(contribution), Number(members), visibility);
    confetti();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <BackHeader title="INITIALIZE_NEW_CHIT_POOL" onBack={onBack} />
      
      <div className="bg-card border border-border p-6 rounded-2xl space-y-6">
        {/* Core details */}
        <div className="space-y-4">
          <h3 className="font-mono text-xs font-bold text-primary uppercase tracking-wider flex items-center gap-2 border-b border-border pb-2">
            <Building2 size={16} /> [01] Core Parameters
          </h3>
          <div className="space-y-2">
            <label className="text-[10px] font-mono text-muted-foreground uppercase block font-bold">Pool Descriptor Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-background border border-border rounded-xl px-4 py-3 text-xs font-mono font-bold text-foreground outline-none placeholder-slate-700 focus:border-primary/50 transition-all"
              placeholder="e.g. Shivaji Nagar BC #4"
            />
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {["Savings", "Medical Emergency", "Business Capital", "Education Fees", "Rent Reserve", "Emergency Pool"].map((p) => (
              <button
                key={p}
                onClick={() => setPurpose(p)}
                className={`py-2 rounded-lg text-[10px] font-mono font-bold border transition-all cursor-pointer ${purpose === p ? "bg-secondary text-primary border-primary/40 shadow-[0_0_8px_rgba(0,255,102,0.1)]" : "bg-card text-muted-foreground border-border hover:text-foreground"}`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Financial metrics inputs */}
        <div className="space-y-4">
          <h3 className="font-mono text-xs font-bold text-accent uppercase tracking-wider flex items-center gap-2 border-b border-border pb-2">
            <HandCoins size={16} /> [02] Financial Ledger Rules
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { label: "{t.monthly_contrib} (INR)", value: contribution, setter: setContribution, placeholder: "e.g. 2000" },
              { label: "Max Registered Peer Capacity", value: members, setter: setMembers, placeholder: "e.g. 12" },
              { label: "Loan APR Index Rate", value: interest, setter: setInterest, placeholder: "e.g. 2%" },
              { label: "Late Payment Sanction Fine (INR)", value: lateFine, setter: setLateFine, placeholder: "e.g. 100" },
              { label: "Loan Settlement Repayment Cap (days)", value: repaymentDays, setter: setRepaymentDays, placeholder: "e.g. 90" },
            ].map(({ label, value, setter, placeholder }) => (
              <div key={label} className="space-y-2">
                <label className="text-[9px] font-mono text-muted-foreground uppercase block font-bold">{label}</label>
                <input
                  value={value}
                  onChange={(e) => setter(e.target.value)}
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 text-xs font-mono font-bold text-foreground outline-none focus:border-accent/50 transition-all"
                  placeholder={placeholder}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Consensus voting percentages */}
        <div className="space-y-4">
          <h3 className="font-mono text-xs font-bold text-yellow-500 uppercase tracking-wider flex items-center gap-2 border-b border-border pb-2">
            <Vote size={16} /> [03] Community Consensus Policies
          </h3>
          <div className="space-y-2">
            <label className="text-[10px] font-mono text-muted-foreground block font-bold">Minimum Consent Threshold for Loan Disbursal</label>
            <div className="flex gap-2 font-mono text-xs">
              {["51%", "60%", "75%", "100%"].map((p) => (
                <button key={p} className="flex-1 py-2.5 rounded-xl font-bold bg-background text-muted-foreground border border-border hover:border-primary hover:text-primary transition-all cursor-pointer">
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Visibility configuration */}
        <div className="space-y-4">
          <h3 className="font-mono text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2 border-b border-border pb-2">
            <Globe size={16} /> [04] Node Network Visibility
          </h3>
          <div className="grid grid-cols-2 gap-4 font-mono">
            {[
              { id: "private" as const, icon: Lock, title: "PRIVATE_NODE", subtitle: "Invitation key consensus authorization required" },
              { id: "public" as const, icon: Globe, title: "PUBLIC_NODE", subtitle: "Open join interface broadcasted on ledger network" },
            ].map(({ id, icon: Icon, title, subtitle }) => (
              <button
                key={id}
                onClick={() => setVisibility(id)}
                className={`flex flex-col items-center text-center gap-1.5 p-4 rounded-xl border transition-all cursor-pointer ${visibility === id ? "bg-secondary text-primary border-primary/50 shadow-[0_0_15px_rgba(0,255,102,0.06)]" : "bg-background border-border text-muted-foreground hover:text-foreground"}`}
              >
                <Icon size={20} />
                <span className="font-bold text-xs">{title}</span>
                <span className="text-[8px] text-muted-foreground leading-normal mt-0.5">{subtitle}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Invites Generation */}
        <div className="bg-background rounded-xl border border-border p-4 space-y-3 font-mono">
          <h4 className="text-[10px] font-bold text-foreground flex items-center gap-2 uppercase">
            <Share2 size={14} className="text-purple-400" /> Share Invitation Key
          </h4>
          <div className="flex gap-2">
            <div className="flex-1 bg-card rounded-lg px-4 py-2 border border-border flex items-center">
              <span className="text-[9px] text-muted-foreground font-mono">trustcircle.net/auth/join-hash/7f82c49b</span>
            </div>
            <button className="bg-secondary text-primary border border-border px-4 py-2 rounded-lg flex items-center gap-1.5 text-xs font-bold cursor-pointer hover:bg-muted/80">
              <Copy size={13} /> COPY_LINK
            </button>
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={!name}
          className="w-full bg-primary hover:bg-primary/95 text-primary-foreground py-4 rounded-xl font-mono font-bold text-xs tracking-widest cursor-pointer shadow-[0_0_15px_rgba(0,255,102,0.2)] transition-all"
        >
          GENERATE_POOL_CONSENSUS_KEYS &gt;&gt;
        </button>
      </div>
    </div>
  );
}

// Group Detail View Screen
function GroupDetailScreen({
  onBack,
  onNav,
  onPayBC,
  language,
}: {
  onBack: () => void;
  onNav: (s: Screen) => void;
  onPayBC: () => void;
  language: string;
}) {
  const t = translations[language as 'en'|'hi'|'mr'] || translations.en;
  const [tab, setTab] = useState("overview");

  const members = [
    { name: "Sunita Devi (You)", role: "Admin", paid: true, avatar: "SD" },
    { name: "Ramesh Kumar", role: "Member", paid: true, avatar: "RK" },
    { name: "Meena Devi", role: "Member", paid: true, avatar: "MD" },
    { name: "Priya Mehta", role: "Member", paid: false, avatar: "PM" },
    { name: "Anil Sharma", role: "Member", roleDesc: "Consensus Node", paid: true, avatar: "AS" },
  ];

  const committeeMonths = [
    { month: "Jan 2025", winner: "Sunita Devi", pot: 24000, status: "completed" },
    { month: "Feb 2025", winner: "Ramesh Kumar", pot: 24000, status: "completed" },
    { month: "Mar 2025", winner: "Meena Devi", pot: 24000, status: "completed" },
    { month: "Apr 2025", winner: "Priya Mehta", pot: 24000, status: "current" },
    { month: "May 2025", winner: "Anil Sharma", pot: 24000, status: "upcoming" },
    { month: "Jun 2025", winner: "You (Estimated)", pot: 24000, status: "upcoming" },
  ];

  return (
    <div className="space-y-6 font-mono">
      {/* Top details cards */}
      <div className="bg-card border border-border p-5 rounded-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-4 mb-4">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="p-2 rounded-lg bg-secondary text-primary border border-border text-xs cursor-pointer hover:bg-muted/85 transition-all">
              &lt; BACK
            </button>
            <div>
              <h2 className="text-base font-bold text-foreground">Shivaji Nagar BC #1</h2>
              <p className="text-[10px] text-muted-foreground mt-0.5">Pool Address: <span className="text-primary font-bold">0x489bc10d29ae</span> · 12 Peers registered</p>
            </div>
          </div>
          
          <div className="flex gap-2">
            <button onClick={onPayBC} className="bg-primary hover:bg-primary/95 text-primary-foreground px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all shadow-[0_0_10px_rgba(0,255,102,0.15)] uppercase">
              Pay monthly_contribution
            </button>
            <button onClick={() => onNav("committee")} className="bg-secondary border border-border hover:bg-muted text-primary px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all uppercase">
              Payout rotation timeline
            </button>
          </div>
        </div>

        {/* Highlight widgets */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "POOL_CAPACITY", value: fmt(24000), color: "text-primary" },
            { label: "MONTHLY_RATE", value: fmt(2000), color: "text-foreground" },
            { label: "NEXT_LEDGER_ROTATION", value: "10 Jul 2025", color: "text-yellow-500" },
            { label: "TERM_SEQUENCE", value: "Month 4 of 6", color: "text-accent" },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-background rounded-xl p-3 border border-border text-center">
              <span className="text-[8px] text-muted-foreground block font-bold">{label}</span>
              <span className={`text-xs font-bold mt-1 block ${color}`}>{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border bg-card rounded-xl p-1 gap-1">
        {["overview", "members", "timeline", "rules"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2 text-xs font-bold capitalize rounded-lg transition-all cursor-pointer ${
              tab === t ? "bg-secondary text-primary border border-primary/20 font-bold" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Tab Contents */}
      <div className="bg-card border border-border p-5 rounded-2xl">
        {tab === "overview" && (
          <div className="space-y-4">
            <div className="bg-background border border-border p-4 rounded-xl space-y-3">
              <h3 className="text-xs font-bold text-foreground border-b border-border pb-1.5">CURRENT_CYCLE_PAYOUT_RECIPIENT</h3>
              <div className="flex items-center gap-3 bg-secondary/30 border border-border rounded-xl p-3">
                <div className="w-10 h-10 bg-primary/20 border border-primary text-primary rounded-full flex items-center justify-center font-bold text-sm">PM</div>
                <div>
                  <p className="font-bold text-foreground text-xs">Priya Mehta</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">Validated payout allocation index: {fmt(24000)} (10 Jul)</p>
                </div>
                <Star size={16} className="text-yellow-500 ml-auto fill-yellow-500 animate-pulse" />
              </div>
            </div>
            
            <div className="bg-background border border-border p-4 rounded-xl">
              <h3 className="text-xs font-bold text-foreground border-b border-border pb-1.5 mb-3">CONSENSUS_COMPLIANCE</h3>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary" style={{ width: "66%" }} />
              </div>
              <div className="flex justify-between text-[9px] text-muted-foreground mt-1.5">
                <span>Month rotation completion index: 66%</span>
                <span className="text-accent font-bold">Ledger synchronized</span>
              </div>
            </div>
          </div>
        )}

        {tab === "members" && (
          <div className="bg-background border border-border rounded-xl divide-y divide-border overflow-hidden">
            {members.map((m) => (
              <div key={m.name} className="flex items-center justify-between p-3.5 text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-secondary text-primary border border-border font-bold flex items-center justify-center text-xs">
                    {m.avatar}
                  </div>
                  <div>
                    <p className="font-bold text-foreground">{m.name}</p>
                    <p className="text-[9px] text-muted-foreground uppercase">{m.role}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${m.paid ? "bg-primary/10 border border-primary/20 text-primary" : "bg-red-500/10 border border-red-500/20 text-red-500"}`}>
                    {m.paid ? "VERIFIED_PAID" : "DEBT_PENDING"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "timeline" && (
          <div className="space-y-3">
            {committeeMonths.map((m, i) => (
              <div
                key={i}
                className={`border rounded-xl p-4 flex items-center justify-between ${
                  m.status === "current"
                    ? "bg-primary/5 border-primary/40 shadow-[0_0_12px_rgba(0,255,102,0.05)]"
                    : m.status === "completed"
                    ? "bg-background border-border"
                    : "bg-background border-border/40 opacity-50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold border ${m.status === "completed" ? "bg-primary/10 border-primary text-primary" : m.status === "current" ? "bg-secondary border-primary text-primary" : "bg-card border-border text-muted-foreground"}`}>
                    {m.status === "completed" ? <Check size={14} /> : i + 1}
                  </div>
                  <div>
                    <p className="font-bold text-foreground text-xs">{m.month}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">Rec: {m.winner}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-foreground text-xs">{fmt(m.pot)}</p>
                  <span className={`text-[9px] font-bold ${m.status === "completed" ? "text-primary" : m.status === "current" ? "text-accent" : "text-muted-foreground"}`}>
                    {m.status === "completed" ? "TRANSFERRED" : m.status === "current" ? "IN_PROGRESS" : "UPCOMING"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "rules" && (
          <div className="bg-background border border-border rounded-xl p-4 divide-y divide-border/60">
            {[
              ["MONTHLY_BC_CONTRIBUTION", "₹2,000.00"],
              ["LOAN_INTEREST_RATE_APR", "2.0% Monthly"],
              ["LATE_PENALTY_INDEX", "₹100.00 / day"],
              ["CONSENSUS_APPROVAL_THRESHOLD", "75% Yes votes"],
              ["ROTATION_LEDGER_SYNC_DAY", "Every Sunday 20:00 IST"],
              ["MAX_SETTLE_PERIOD", "90 days"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between items-center py-2.5 text-xs">
                <span className="text-muted-foreground">{k}</span>
                <span className="text-foreground font-bold">{v}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Committee Rotate Timeline Screen
function CommitteeScreen({ onBack, language }: { onBack: () => void; language: string }) {
  const t = translations[language as 'en'|'hi'|'mr'] || translations.en;
  const committeeMonths = [
    { month: "Jan 2025", member: "Sunita Devi", amount: 24000, status: "completed", date: "15 Jan" },
    { month: "Feb 2025", member: "Ramesh Kumar", amount: 24000, status: "completed", date: "15 Feb" },
    { month: "Mar 2025", member: "Meena Devi", amount: 24000, status: "completed", date: "15 Mar" },
    { month: "Apr 2025", member: "Priya Mehta", amount: 24000, status: "current", date: "15 Apr" },
    { month: "May 2025", member: "Anil Sharma", amount: 24000, status: "upcoming", date: "15 May" },
    { month: "Jun 2025", member: "Sunita Devi", amount: 24000, status: "upcoming", date: "15 Jun" },
  ];

  return (
    <div className="space-y-6 font-mono">
      <BackHeader title="ROTATE_LEDGER_TIMELINE" onBack={onBack} />
      
      <div className="bg-card border border-border p-5 rounded-2xl">
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <p className="text-[10px] text-muted-foreground uppercase font-bold">Shivaji Nagar BC #1</p>
            <h3 className="text-lg font-bold text-foreground mt-1">Pool Rotation: Month 4 of 6</h3>
          </div>
          <div className="flex gap-4 text-xs">
            <div><span className="text-muted-foreground block text-[9px]">TOTAL_RESERVES</span><span className="font-bold text-foreground">₹1,11,500</span></div>
            <div><span className="text-muted-foreground block text-[9px]">ROTATED_POT</span><span className="font-bold text-primary">₹24,000 / mo</span></div>
            <div><span className="text-muted-foreground block text-[9px]">PEERS_SYNCED</span><span className="font-bold text-accent">12/12</span></div>
          </div>
        </div>

        {/* Custom High-Tech Monospace Timeline */}
        <div className="relative pl-8 space-y-6 border-l-2 border-border ml-4">
          {committeeMonths.map((m, i) => (
            <div key={i} className="relative">
              {/* Timeline dot decoration */}
              <div className={`absolute -left-[41px] top-1.5 w-5 h-5 rounded-full border flex items-center justify-center ${m.status === "completed" ? "bg-primary border-primary text-primary-foreground" : m.status === "current" ? "bg-secondary border-primary text-primary animate-pulse" : "bg-card border-border text-muted-foreground"}`}>
                {m.status === "completed" ? <Check size={11} /> : <div className="w-1.5 h-1.5 rounded-full bg-current" />}
              </div>

              <div className={`rounded-xl p-4 border transition-all ${m.status === "current" ? "bg-primary/5 border-primary/50 shadow-[0_0_15px_rgba(0,255,102,0.06)]" : "bg-background border-border hover:border-border/80"}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div>
                    <span className="font-bold text-foreground text-xs">{m.month} rotation</span>
                    <p className="text-[10px] text-muted-foreground mt-0.5">Authorized payout peer winner: <span className="text-primary font-bold">{m.member}</span></p>
                  </div>
                  <div className="sm:text-right font-mono">
                    <p className="font-bold text-foreground text-xs">{fmt(m.amount)}</p>
                    <span className={`text-[9px] font-bold ${m.status === "completed" ? "text-primary" : m.status === "current" ? "text-accent" : "text-muted-foreground"}`}>
                      {m.status === "completed" ? "CONSENSUS_TRANSFERRED" : m.status === "current" ? "MUTAL_PAYMENT_ACTIVE" : "UPCOMING_QUEUE"}
                    </span>
                  </div>
                </div>
                {m.status === "current" && (
                  <div className="mt-3.5 pt-3.5 border-t border-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px]">
                    <div className="flex items-center gap-2">
                      <div className="flex -space-x-1.5">
                        {["SD", "RK", "MD", "PM", "AS"].map(a => (
                          <div key={a} className="w-5 h-5 rounded-full bg-secondary border border-border text-[8px] font-bold flex items-center justify-center text-primary">{a}</div>
                        ))}
                      </div>
                      <span className="text-muted-foreground">9 of 12 peers validated payments</span>
                    </div>
                    <span className="text-accent font-bold">Est execution: 15 Apr 2025</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Wallet Screen
function WalletScreen({
  onNav,
  walletBalance,
  transactions,
  language,
}: {
  onNav: (s: Screen) => void;
  walletBalance: number;
  transactions: any[];
  language: string;
}) {
  const t = translations[language as 'en'|'hi'|'mr'] || translations.en;
  return (
    <div className="space-y-6 font-mono text-xs">
      <div className="border-b border-border pb-5">
        <h2 className="text-xl font-bold text-foreground tracking-wide">{t.secure_wallet_mod}</h2>
        <p className="text-xs text-muted-foreground mt-1">Review private assets, load funds, execute transfers, or audit due payments</p>
      </div>

      {/* Main card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-gradient-to-br from-card to-background border border-primary/20 p-6 rounded-2xl flex flex-col justify-between h-56 relative overflow-hidden shadow-[0_4px_25px_rgba(0,255,102,0.03)]">
          <div className="absolute top-0 right-0 w-44 h-44 rounded-full bg-primary/5 -translate-y-1/2 translate-x-1/4 pointer-events-none" />
          
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">TOTAL_LIQUID_RESERVES</span>
              <h3 className="text-4xl font-extrabold text-foreground mt-1 tracking-tight">{fmt(walletBalance)}</h3>
            </div>
            <div className="bg-primary/10 border border-primary/25 rounded px-2.5 py-1 text-primary font-bold text-[9px]">
              AUDITED_LEDGER_OK
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 border-t border-border pt-4 mt-6">
            <div>
              <span className="text-muted-foreground block text-[9px]">SAVED_CAPITAL</span>
              <span className="text-foreground font-bold text-xs">₹12,000.00</span>
            </div>
            <div>
              <span className="text-muted-foreground block text-[9px]">ROTATING_BC</span>
              <span className="text-foreground font-bold text-xs">₹6,400.00</span>
            </div>
            <div>
              <span className="text-muted-foreground block text-[9px]">ACTIVE_BORROWED</span>
              <span className="text-orange-400 font-bold text-xs">₹5,000.00</span>
            </div>
          </div>
        </div>

        {/* Quick Operations grid */}
        <div className="bg-card border border-border p-5 rounded-2xl flex flex-col justify-between h-56">
          <span className="text-[9px] text-muted-foreground uppercase font-bold tracking-wider">Asset Operations</span>
          <div className="grid grid-cols-3 gap-3 my-4">
            {[
              { label: "Deposit", icon: Download, screen: "deposit" as Screen, color: "text-primary border-primary/20 bg-primary/5 hover:bg-primary/10" },
              { label: "Withdraw", icon: Upload, screen: "transactions" as Screen, color: "text-yellow-500 border-yellow-500/20 bg-yellow-500/5 hover:bg-yellow-500/10" },
              { label: "Transfer", icon: Send, screen: "transactions" as Screen, color: "text-accent border-accent/20 bg-accent/5 hover:bg-accent/10" },
            ].map(({ label, icon: Icon, screen, color }) => (
              <button
                key={label}
                onClick={() => onNav(screen)}
                className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 text-center cursor-pointer transition-all ${color}`}
              >
                <Icon size={16} />
                <span className="text-[9px] font-bold">{label}</span>
              </button>
            ))}
          </div>
          <p className="text-[9px] text-muted-foreground leading-normal font-mono">Note: Transactions undergo instant signature hashing before blockchain ledger synchronization.</p>
        </div>
      </div>

      {/* Due Payments alerts */}
      <div className="bg-card border border-border p-5 rounded-2xl">
        <h3 className="text-xs font-bold text-foreground border-b border-border pb-2 mb-4 uppercase tracking-wider">{t.action_required_pending}</h3>
        <div className="space-y-3">
          {[
            { id: 1, name: "Shivaji Nagar BC #1", due: "10 Jul 2025", amount: 2000 },
            { id: 2, name: "Mahila Bachat Gat #2", due: "10 Jul 2025", amount: 1500 },
          ].map((c) => (
            <div key={c.id} className="bg-background border border-border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded bg-secondary text-primary border border-border flex items-center justify-center">
                  <Users size={15} />
                </div>
                <div>
                  <p className="font-bold text-foreground text-xs">{c.name}</p>
                  <p className="text-[9px] text-muted-foreground mt-0.5">Rotational contribution due: {c.due}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 justify-between sm:justify-end">
                <span className="font-bold text-foreground text-xs">{fmt(c.amount)}</span>
                <button onClick={() => onNav("deposit")} className="bg-primary hover:bg-primary/95 text-primary-foreground px-4 py-2 rounded-lg font-bold text-[10px] cursor-pointer uppercase transition-all shadow-[0_0_8px_rgba(0,255,102,0.1)]">
                  RESOLVE_DEBT
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Transaction History Widget */}
      <div className="bg-card border border-border p-5 rounded-2xl">
        <div className="flex justify-between items-center mb-4 border-b border-border pb-2">
          <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">{t.audited_records}</h3>
          <button onClick={() => onNav("transactions")} className="text-primary font-bold hover:underline cursor-pointer">
            VIEW_FULL_AUDIT &gt;
          </button>
        </div>
        <div className="bg-background border border-border rounded-xl divide-y divide-border overflow-hidden">
          {transactions.slice(0, 4).map((t) => (
            <div key={t.id} className="flex items-center justify-between p-3.5">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${t.type === "credit" ? "bg-primary/10 border-primary/20 text-primary" : "bg-red-500/10 border-red-500/20 text-red-500"}`}>
                  {t.type === "credit" ? <Download size={14} /> : <Upload size={14} />}
                </div>
                <div>
                  <p className="font-bold text-foreground text-xs">{t.label}</p>
                  <p className="text-[9px] text-muted-foreground mt-0.5">Hash: {t.hash} · Source: {t.group}</p>
                </div>
              </div>
              <div className="text-right">
                <p className={`font-bold text-xs ${t.type === "credit" ? "text-primary" : "text-red-500"}`}>
                  {t.type === "credit" ? "+" : "-"}{fmt(t.amount)}
                </p>
                <span className="text-[8px] text-muted-foreground uppercase font-bold">COMPLETED</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Deposit Form Screen
function DepositScreen({
  onBack,
  onDepositConfirm,
}: {
  onBack: () => void;
  onDepositConfirm: (amount: number, target: string, method: string) => void;
}) {
  const [amount, setAmount] = useState("2000");
  const [target, setTarget] = useState("Shivaji Nagar BC");
  const [method, setMethod] = useState("upi");
  const [upiId, setUpiId] = useState("sunita@upi");

  const handlePay = () => {
    const amt = Number(amount);
    if (isNaN(amt) || amt <= 0) return;
    onDepositConfirm(amt, target, method);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 font-mono text-xs">
      <BackHeader title="LOAD_CAPITAL_FUNDS" onBack={onBack} />
      
      <div className="bg-card border border-border p-6 rounded-2xl space-y-6">
        {/* Amount Input */}
        <div className="bg-background border border-border p-6 rounded-xl text-center">
          <p className="text-muted-foreground text-[10px] uppercase font-bold mb-2">Input Allocation Amount</p>
          <div className="flex items-center justify-center gap-1.5">
            <span className="text-2xl font-bold text-muted-foreground">₹</span>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="text-3xl font-extrabold text-primary outline-none w-44 text-center bg-transparent border-b border-border/40 focus:border-primary pb-1"
            />
          </div>
          <div className="flex gap-2 justify-center mt-5">
            {["500", "1000", "2000", "5000"].map((a) => (
              <button key={a} onClick={() => setAmount(a)} className={`px-4 py-2 rounded-lg text-xs font-bold border transition-all cursor-pointer ${amount === a ? "bg-secondary text-primary border-primary/40" : "bg-card text-muted-foreground border-border hover:text-foreground"}`}>₹{a}</button>
            ))}
          </div>
        </div>

        {/* Target Destination selector */}
        <div className="space-y-3">
          <h3 className="font-bold text-foreground uppercase tracking-wider">Select target_pool Node</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              { id: "Shivaji Nagar BC", label: "Shivaji Nagar BC #1", type: "BC Contribution" },
              { id: "Wallet", label: "Self Wallet Liquidity", type: "General Savings Pool" },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTarget(t.id)}
                className={`p-4 rounded-xl border text-left flex items-start gap-3 transition-all cursor-pointer ${target === t.id ? "bg-secondary text-primary border-primary/40 shadow-[0_0_10px_rgba(0,255,102,0.05)]" : "bg-background border-border text-muted-foreground hover:text-foreground"}`}
              >
                <div className="p-1 rounded bg-card border border-border">
                  <Users size={15} />
                </div>
                <div>
                  <p className="font-bold text-xs text-foreground">{t.label}</p>
                  <p className="text-[9px] text-muted-foreground mt-0.5">{t.type}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Method selection */}
        <div className="space-y-3">
          <h3 className="font-bold text-foreground uppercase tracking-wider">Payment Protocol Routing</h3>
          <div className="grid grid-cols-3 gap-3">
            {[
              { id: "upi", label: "UPI Instant", icon: "⚡" },
              { id: "card", label: "Card Sync", icon: "💳" },
              { id: "bank", label: "Net Bank Link", icon: "🏦" },
            ].map(({ id, label, icon }) => (
              <button key={id} onClick={() => setMethod(id)} className={`py-3 rounded-xl flex flex-col items-center gap-1 border transition-all cursor-pointer ${method === id ? "bg-secondary border-primary/40 text-primary shadow-[0_0_8px_rgba(0,255,102,0.05)]" : "bg-background border-transparent text-muted-foreground hover:text-foreground"}`}>
                <span className="text-lg">{icon}</span>
                <span className="text-[10px] font-bold">{label}</span>
              </button>
            ))}
          </div>
          {method === "upi" && (
            <div className="bg-background rounded-lg border border-border p-3 flex items-center gap-2">
              <input
                placeholder="Enter UPI Access Key ID (e.g. name@upi)"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="flex-1 text-xs outline-none bg-transparent text-foreground placeholder-slate-700 font-bold"
              />
              <Check size={16} className="text-primary animate-pulse" />
            </div>
          )}
        </div>

        {/* Encryption alert */}
        <div className="flex items-center gap-2 bg-primary/5 border border-primary/20 rounded-xl p-3 text-primary">
          <Shield size={16} className="flex-shrink-0 animate-pulse" />
          <p className="text-[10px] font-bold">256-BIT CRYPTOGRAPHIC SSL CHANNEL ACTIVE // REGULATED P2P TRANSFERS ONLY</p>
        </div>

        <button
          onClick={handlePay}
          className="w-full bg-primary hover:bg-primary/95 text-primary-foreground py-4 rounded-xl font-bold tracking-widest transition-all cursor-pointer shadow-[0_0_15px_rgba(0,255,102,0.2)]"
        >
          CONFIRM_DEPOSIT_AND_SYNC_LEDGER &gt;&gt;
        </button>
      </div>
    </div>
  );
}

// Request Loan Screen
function RequestLoanScreen({
  onBack,
  onRequestLoanConfirm,
  language,
}: {
  onBack: () => void;
  onRequestLoanConfirm: (amount: number, purpose: string, duration: number) => void;
  language: string;
}) {
  const t = translations[language as 'en'|'hi'|'mr'] || translations.en;
  const [amount, setAmount] = useState(8000);
  const [purpose, setPurpose] = useState("Medical");
  const [duration, setDuration] = useState(90);
  const [desc, setDesc] = useState("");

  const handleRequest = () => {
    onRequestLoanConfirm(amount, purpose, duration);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 font-mono text-xs">
      <BackHeader title="INITIATE_LOAN_consensus_REQUEST" onBack={onBack} />
      
      <div className="bg-card border border-border p-6 rounded-2xl space-y-6">
        {/* Slider */}
        <div className="bg-background border border-border p-5 rounded-xl">
          <div className="text-center mb-4">
            <span className="text-muted-foreground text-[10px] uppercase font-bold">Target borrow_amount</span>
            <p className="text-3xl font-extrabold text-primary mt-1">{fmt(amount)}</p>
          </div>
          <input
            type="range"
            min={1000}
            max={25000}
            step={500}
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="w-full accent-primary bg-muted rounded-lg h-2 cursor-pointer"
          />
          <div className="flex justify-between text-[9px] text-muted-foreground mt-2">
            <span>Limit min: ₹1,000</span>
            <span>Limit max: ₹25,000</span>
          </div>

          <div className="mt-4 bg-secondary/20 border border-border rounded-xl p-3.5 space-y-1.5">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Interest multiplier index (2%/mo):</span>
              <span className="font-bold text-foreground">+{fmt(Math.round(amount * 0.02))} / mo</span>
            </div>
            <div className="flex justify-between text-xs border-t border-border/40 pt-1.5 mt-1.5">
              <span className="text-muted-foreground">Total repayment index due:</span>
              <span className="font-bold text-primary">{fmt(Math.round(amount * 1.06))}</span>
            </div>
          </div>
        </div>

        {/* Purpose Grid */}
        <div className="space-y-3">
          <h3 className="font-bold text-foreground uppercase tracking-wider">Credit Purpose Index</h3>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "Medical", icon: "🏥" },
              { label: "Education", icon: "📚" },
              { label: "Business", icon: "💼" },
              { label: "Rent", icon: "🏠" },
              { label: "Emergency", icon: "⚡" },
              { label: "Other", icon: "📝" },
            ].map(({ label, icon }) => (
              <button
                key={label}
                onClick={() => setPurpose(label)}
                className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border transition-all cursor-pointer ${purpose === label ? "bg-secondary border-primary/40 text-primary shadow-[0_0_8px_rgba(0,255,102,0.05)] font-bold" : "bg-background border-transparent text-muted-foreground hover:text-foreground"}`}
              >
                <span className="text-lg">{icon}</span>
                <span className="text-[10px] font-bold">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Description textarea */}
        <div className="space-y-2">
          <h3 className="font-bold text-foreground uppercase tracking-wider">Peer explanation details</h3>
          <textarea
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            className="w-full bg-background border border-border rounded-xl p-3 text-xs text-foreground outline-none placeholder-slate-700 focus:border-primary/50 transition-all resize-none"
            rows={3}
            placeholder="Briefly state target goals. Concrete parameters build consensus vote approvals fast..."
          />
        </div>

        {/* Duration */}
        <div className="space-y-3">
          <h3 className="font-bold text-foreground uppercase tracking-wider">Repayment period cap</h3>
          <div className="grid grid-cols-3 gap-2">
            {[30, 60, 90].map((d) => (
              <button
                key={d}
                onClick={() => setDuration(d)}
                className={`py-3 rounded-xl font-bold border transition-all cursor-pointer ${duration === d ? "bg-primary text-primary-foreground border-primary shadow-[0_0_10px_rgba(0,255,102,0.15)]" : "bg-background border-border text-muted-foreground hover:text-foreground"}`}
              >
                {d} Days
              </button>
            ))}
          </div>
        </div>

        {/* Consensus note */}
        <div className="flex items-start gap-3 bg-orange-500/5 border border-orange-500/25 rounded-xl p-3.5 text-orange-400">
          <AlertCircle size={18} className="flex-shrink-0 mt-0.5 animate-pulse" />
          <p className="text-[10px] font-bold leading-relaxed uppercase">
            WARNING: Loan request will be broadcasted to peer validation pool. Requires &gt;=75% approval threshold score to authorize liquidity release.
          </p>
        </div>

        <button
          onClick={handleRequest}
          className="w-full bg-primary hover:bg-primary/95 text-primary-foreground py-4 rounded-xl font-bold tracking-widest transition-all cursor-pointer shadow-[0_0_15px_rgba(0,255,102,0.2)]"
        >
          BROADCAST_LOAN_PROPOSAL &gt;&gt;
        </button>
      </div>
    </div>
  );
}

// Community Voting Screen
function VotingScreen({
  onBack,
  onCastVote,
  requests,
  language,
}: {
  onBack: () => void;
  onCastVote: (id: number, decision: "yes" | "no") => void;
  requests: any[];
  language: string;
}) {
  const t = translations[language as 'en'|'hi'|'mr'] || translations.en;
  return (
    <div className="space-y-6 font-mono text-xs">
      <div className="border-b border-border pb-5">
        <h2 className="text-xl font-bold text-foreground tracking-wide">COMMUNITY_CONSENSUS_VOTE</h2>
        <p className="text-xs text-muted-foreground mt-1">Review active credit request indices, review peer reasoning metrics, and broadcast your consensus votes</p>
      </div>

      <div className="bg-secondary/15 border border-primary/20 rounded-xl p-3.5 flex items-center gap-3 text-primary text-[10px] font-bold">
        <Shield size={16} />
        <span>ANONYMOUS_SIGNATURE: Votes are hashed on consensus tree and cannot be altered post-broadcast.</span>
      </div>

      {/* Requests */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {requests.map((r) => {
          const yPct = Math.round((r.yesVotes / (r.yesVotes + r.noVotes || 1)) * 100);
          return (
            <div key={r.id} className="bg-card border border-border rounded-2xl p-5 space-y-4 flex flex-col justify-between hover:border-primary/30 transition-all">
              <div className="space-y-3.5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-secondary text-primary border border-border font-bold flex items-center justify-center">
                    {r.avatar}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-foreground text-xs">{r.name}</p>
                    <p className="text-[9px] text-muted-foreground mt-0.5">Pool: {r.group}</p>
                  </div>
                  <div className="bg-orange-500/10 border border-orange-500/25 text-orange-400 rounded-lg px-2.5 py-1 flex items-center gap-1.5 text-[10px]">
                    <Clock size={12} className="animate-pulse" />
                    <span className="font-bold">{r.timeLeft} LEFT</span>
                  </div>
                </div>

                <div className="bg-background rounded-xl p-4 border border-border space-y-2">
                  <span className="text-[9px] text-muted-foreground uppercase font-bold">Requested Allocation</span>
                  <p className="text-2xl font-bold text-primary">{fmt(r.amount)}</p>
                  <p className="text-[11px] text-foreground font-sans leading-relaxed mt-1">&gt; "{r.reason}"</p>
                </div>

                {/* Progress bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[9px] font-bold">
                    <span className="text-primary">YES: {r.yesVotes}</span>
                    <span className="text-foreground">{yPct}% APPROVAL SCORE</span>
                    <span className="text-red-500">NO: {r.noVotes}</span>
                  </div>
                  <div className="h-2.5 bg-muted rounded-full overflow-hidden flex">
                    <div className="h-full bg-primary" style={{ width: `${yPct}%` }} />
                    <div className="h-full bg-red-500" style={{ width: `${100 - yPct}%` }} />
                  </div>
                  <p className="text-[9px] text-center text-muted-foreground font-bold">ESTIMATED VALIDATOR CONSENSUS: {r.totalVoters - r.yesVotes - r.noVotes} PEERS INACTIVE</p>
                </div>
              </div>

              {/* Vote actions */}
              {!r.voted ? (
                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-border/50">
                  <button
                    onClick={() => {
                      onCastVote(r.id, "yes");
                      confetti();
                    }}
                    className="py-2.5 rounded-lg border border-primary/30 text-primary hover:bg-primary/10 font-bold cursor-pointer transition-all flex items-center justify-center gap-1.5 uppercase"
                  >
                    <ThumbsUp size={14} /> Vote YES
                  </button>
                  <button
                    onClick={() => onCastVote(r.id, "no")}
                    className="py-2.5 rounded-lg border border-red-500/30 text-red-500 hover:bg-red-500/10 font-bold cursor-pointer transition-all flex items-center justify-center gap-1.5 uppercase"
                  >
                    <ThumbsDown size={14} /> Vote NO
                  </button>
                </div>
              ) : (
                <div className={`py-3.5 rounded-xl border text-center font-bold tracking-widest uppercase ${r.voted === "yes" ? "bg-primary/5 border-primary/30 text-primary" : "bg-red-500/5 border-red-500/30 text-red-500"}`}>
                  {r.voted === "yes" ? "SIGNATURE_VOTED_YES ✓" : "SIGNATURE_VOTED_NO ✓"}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Decision logs history */}
      <div className="bg-card border border-border p-5 rounded-2xl">
        <h3 className="text-xs font-bold text-foreground uppercase border-b border-border pb-2 mb-4 tracking-wider">Transparent Consensus Log history</h3>
        <div className="space-y-2">
          {[
            { name: "Kavita Singh", amount: 5000, reason: "Business seed capital", result: "APPROVED", score: 83, hash: "0x3e18...29fa" },
            { name: "Anil Gupta", amount: 12000, reason: "Consumer device purchase", result: "REJECTED", score: 40, hash: "0xc049...f2bc" },
          ].map((h, idx) => (
            <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-background border border-border rounded-xl">
              <div>
                <p className="font-bold text-foreground text-xs">{h.name}</p>
                <p className="text-[9px] text-muted-foreground mt-0.5">Alloc: {fmt(h.amount)} · Reason: "{h.reason}" · Hash: {h.hash}</p>
              </div>
              <div className="flex items-center gap-3 justify-between sm:justify-end">
                <span className="font-bold text-muted-foreground text-[10px]">{h.score}% CONSENSUS</span>
                <span className={`px-2.5 py-0.5 rounded text-[9px] font-bold font-mono border ${h.result === "APPROVED" ? "bg-primary/10 border-primary/20 text-primary" : "bg-red-500/10 border-red-500/20 text-red-500"}`}>
                  {h.result}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Notifications Screen
function NotificationsScreen({
  onNav,
  notifications,
  language,
}: {
  onNav: (s: Screen) => void;
  notifications: any[];
  language: string;
}) {
  const t = translations[language as 'en'|'hi'|'mr'] || translations.en;
  const iconMap: Record<string, { icon: any; color: string; bg: string }> = {
    vote: { icon: Vote, color: "text-orange-400 border-orange-400/20", bg: "bg-orange-500/10" },
    reminder: { icon: Clock, color: "text-primary border-primary/20", bg: "bg-primary/10" },
    approved: { icon: BadgeCheck, color: "text-accent border-accent/20", bg: "bg-accent/10" },
    joined: { icon: Users, color: "text-purple-400 border-purple-400/20", bg: "bg-purple-500/10" },
    meeting: { icon: Calendar, color: "text-cyan-400 border-cyan-400/20", bg: "bg-cyan-500/10" },
  };

  return (
    <div className="space-y-6 font-mono text-xs">
      <div className="flex justify-between items-center border-b border-border pb-5">
        <div>
          <h2 className="text-xl font-bold text-foreground tracking-wide">NOTIFICATIONS_CENTRAL</h2>
          <p className="text-xs text-muted-foreground mt-1">Alerts registry and peer-to-peer event broadcasts</p>
        </div>
        <button className="text-primary font-bold hover:underline cursor-pointer">
          DISMISS_ALL_UNREAD &gt;
        </button>
      </div>

      <div className="bg-card border border-border rounded-2xl divide-y divide-border overflow-hidden">
        {notifications.map((n) => {
          const meta = iconMap[n.type] || iconMap.vote;
          const Icon = meta.icon;
          return (
            <button
              key={n.id}
              onClick={() => onNav("home")}
              className={`w-full text-left px-5 py-4 flex items-start gap-4 transition-all hover:bg-muted/20 border-b border-transparent ${n.unread ? "bg-secondary/15" : "bg-card"}`}
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 border ${meta.bg} ${meta.color}`}>
                <Icon size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-bold text-foreground text-xs">{n.title}</p>
                  {n.unread && <div className="w-1.5 h-1.5 bg-primary rounded-full animate-ping" />}
                </div>
                <p className="text-[11px] text-muted-foreground mt-1 leading-normal font-sans">{n.body}</p>
                <p className="text-[9px] text-muted-foreground/60 mt-1.5 font-mono">{n.time} · BROADCAST_ID: #NT-{n.id}82</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// Profile Screen
function ProfileScreen({
  onNav,
  walletBalance,
  trustScore,
  language,
}: {
  onNav: (s: Screen) => void;
  walletBalance: number;
  trustScore: number;
  language: string;
}) {
  const t = translations[language as 'en'|'hi'|'mr'] || translations.en;
  return (
    <div className="space-y-6 font-mono text-xs">
      <div className="border-b border-border pb-5">
        <h2 className="text-xl font-bold text-foreground tracking-wide">USER_REGISTRY_METRICS</h2>
        <p className="text-xs text-muted-foreground mt-1">Review verified peer configuration, security links, credentials index, and system logs</p>
      </div>

      {/* Main card */}
      <div className="bg-card border border-border p-6 rounded-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-full bg-primary/20 border-2 border-primary text-xl font-extrabold text-primary flex items-center justify-center">
                SD
              </div>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-secondary border border-border rounded-full flex items-center justify-center text-primary">
                <BadgeCheck size={14} />
              </div>
            </div>
            
            <div className="space-y-1">
              <h3 className="text-base font-bold text-foreground">Sunita Devi</h3>
              <p className="text-xs text-muted-foreground">Mobile node: +91 98765 43210 · Verified Peer ID: #528b-f41c</p>
              <div className="flex items-center gap-1.5 bg-primary/10 border border-primary/20 rounded-md px-2 py-0.5 text-[9px] text-primary w-fit font-bold">
                <Star size={11} className="fill-current" />
                <span>CONSENSUS TRUST INDEX: {trustScore}/100</span>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <button onClick={() => onNav("rewards")} className="bg-primary hover:bg-primary/95 text-primary-foreground px-4 py-2.5 rounded-lg text-xs font-bold cursor-pointer transition-all uppercase shadow-[0_0_10px_rgba(0,255,102,0.1)]">
              View unlocked rewards
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-border">
          {[
            { label: "TOTAL_PEER_SAVINGS", value: "₹45,200.00", color: "text-primary" },
            { label: "CONSENSUS_LOANS_TAKEN", value: "2 Claims", color: "text-yellow-500" },
            { label: "LOANS_FULLY_REPAID", value: "2 Settlements", color: "text-accent" },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-background border border-border p-3.5 rounded-xl text-center">
              <span className="text-[8px] text-muted-foreground block font-bold">{label}</span>
              <span className={`text-sm font-bold block mt-1.5 ${color}`}>{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Verification indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-primary/5 border border-primary/20 rounded-2xl p-5 flex items-center justify-between text-primary">
          <div className="flex items-center gap-3">
            <BadgeCheck size={26} />
            <div>
              <p className="font-bold text-foreground text-xs">KYC_NODES_SYNCHRONIZED</p>
              <p className="text-[9px] text-muted-foreground font-mono mt-0.5">Linked keys: Aadhaar, PAN, Facial biometric index</p>
            </div>
          </div>
          <span className="text-[9px] bg-primary/10 border border-primary/25 rounded px-2.5 py-0.5 font-bold">SECURED</span>
        </div>

        <div className="bg-card border border-border rounded-2xl p-5 flex items-center justify-between text-muted-foreground hover:text-foreground transition-all cursor-pointer" onClick={() => onNav("rewards")}>
          <div className="flex items-center gap-3">
            <Award size={26} className="text-yellow-400" />
            <div>
              <p className="font-bold text-foreground text-xs">TRUST_SCORE_RANKING</p>
              <p className="text-[9px] text-muted-foreground font-mono mt-0.5">Top 5% participant contributor in शिवाजी नगर region</p>
            </div>
          </div>
          <ChevronRight size={16} />
        </div>
      </div>

      {/* Menu Settings link lists */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden divide-y divide-border">
        {[
          { label: "01_MUTABLE_USER_SETTINGS", icon: Settings, screen: "settings" as Screen },
          { label: "02_TRANSACTION_AUDIT_LOG", icon: Activity, screen: "transactions" as Screen },
          { label: "03_HELP_DESK_SUPPORT", icon: HelpCircle, screen: "help" as Screen },
          { label: "04_GOVERNMENT_COMPLIANCE_INFO", icon: Shield, screen: null },
        ].map(({ label, icon: Icon, screen }) => (
          <button
            key={label}
            onClick={() => screen && onNav(screen)}
            className="w-full flex items-center justify-between p-4 bg-card hover:bg-muted/15 transition-all text-left text-xs font-mono cursor-pointer border-transparent"
          >
            <div className="flex items-center gap-3">
              <Icon size={16} className="text-primary" />
              <span className="text-muted-foreground hover:text-foreground font-semibold">{label}</span>
            </div>
            <ChevronRight size={14} className="text-muted-foreground" />
          </button>
        ))}
      </div>

      <button
        onClick={() => {
          window.location.reload();
        }}
        className="w-full bg-red-950/20 hover:bg-red-900/30 text-red-500 border border-red-500/20 p-4 rounded-xl flex items-center justify-center gap-3 font-mono font-bold tracking-widest cursor-pointer transition-all"
      >
        <LogOut size={16} /> SYSTEM_TERMINAL_LOGOUT
      </button>
    </div>
  );
}

// Financial Transparency Ledger Screen
function LedgerScreen({ transactions, language }: { transactions: any[]; language: string }) {
  const t = translations[language as 'en'|'hi'|'mr'] || translations.en;
  return (
    <div className="space-y-6 font-mono text-xs">
      <div className="border-b border-border pb-5">
        <h2 className="text-xl font-bold text-foreground tracking-wide">TRANSPARENCY_LEDGER_AUDIT</h2>
        <p className="text-xs text-muted-foreground mt-1">Review cryptographically signed Chit Fund peer-to-peer records</p>
      </div>

      {/* Ledger Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: "TOTAL_CONSENSUS_POOL_RESERVES", value: "₹1,11,500.00", color: "text-primary" },
          { label: "DEPLOYED_ACTIVE_LOANS", value: "₹5,000.00", color: "text-yellow-500" },
          { label: "RESERVE_CAP_RATIO", value: "94.7% SECURED", color: "text-accent" },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-card border border-border p-4 rounded-xl text-center">
            <span className="text-[8px] text-muted-foreground block font-bold">{label}</span>
            <span className={`text-base font-extrabold block mt-1.5 ${color}`}>{value}</span>
          </div>
        ))}
      </div>

      {/* Recharts Pool reserves visualization */}
      <div className="bg-card border border-border p-5 rounded-2xl">
        <h3 className="text-xs font-bold text-foreground mb-4 uppercase tracking-wider">Pool reserves growth index projection</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={[
                { name: "Jan", Reserves: 12000, Loans: 2000 },
                { name: "Feb", Reserves: 34000, Loans: 5000 },
                { name: "Mar", Reserves: 58000, Loans: 8000 },
                { name: "Apr", Reserves: 82000, Loans: 6000 },
                { name: "May", Reserves: 96000, Loans: 5000 },
                { name: "Jun", Reserves: 111500, Loans: 5000 },
              ]}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="reservesGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" stroke="#64748B" fontSize={10} tickLine={false} />
              <YAxis stroke="#64748B" fontSize={10} tickLine={false} />
              <ChartTooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", color: "var(--foreground)", fontSize: 10, fontFamily: "monospace" }} />
              <Area type="monotone" dataKey="Reserves" stroke="var(--primary)" strokeWidth={2} fillOpacity={1} fill="url(#reservesGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="px-5 py-3 bg-muted border-b border-border flex justify-between items-center">
          <span className="text-[10px] font-bold text-foreground uppercase tracking-wider">Cryptographic ledger database</span>
          <span className="text-[9px] text-muted-foreground">AUTO_REPLICATING_INDEX</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono whitespace-nowrap">
            <thead>
              <tr className="border-b border-border text-muted-foreground uppercase text-[9px] font-bold">
                <th className="p-4">timestamp</th>
                <th className="p-4">peer node</th>
                <th className="p-4">action descriptor</th>
                <th className="p-4">amount</th>
                <th className="p-4">hash keys</th>
                <th className="p-4 text-right">status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {transactions.map((t, idx) => (
                <tr key={idx} className="hover:bg-muted/15 transition-all text-xs">
                  <td className="p-4 text-muted-foreground">{t.date} 12:40</td>
                  <td className="p-4 text-foreground font-bold">{t.group === "Wallet" ? "sunita_devi" : "ramesh_kumar"}</td>
                  <td className="p-4 text-foreground">{t.label}</td>
                  <td className={`p-4 font-bold ${t.type === "credit" ? "text-primary" : "text-red-500"}`}>
                    {t.type === "credit" ? "+" : "-"}{fmt(t.amount)}
                  </td>
                  <td className="p-4 text-muted-foreground select-all">{t.hash}</td>
                  <td className="p-4 text-right text-primary font-bold">VERIFIED_SECURE</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Emergency Loan Screen
function EmergencyLoanScreen({
  onBack,
  onEmergencyConfirm,
  language,
}: {
  onBack: () => void;
  onEmergencyConfirm: (amount: number, reason: string) => void;
  language: string;
}) {
  const t = translations[language as 'en'|'hi'|'mr'] || translations.en;
  const [amount, setAmount] = useState(5000);
  const [reason, setReason] = useState("Medical Emergency");
  const [liveVotes, setLiveVotes] = useState({ yes: 0, no: 0, required: 9 });

  const handleTrigger = () => {
    onEmergencyConfirm(amount, reason);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 font-mono text-xs">
      <BackHeader title="SYS_ALERT: CRITICAL_EMERGENCY_DISPATCH" onBack={onBack} />
      
      <div className="bg-card border border-red-500/30 p-6 rounded-2xl space-y-6 shadow-[0_0_25px_rgba(239,68,68,0.05)] relative overflow-hidden">
        {/* Warning Indicator */}
        <div className="flex items-start gap-3 bg-red-950/20 border border-red-500/25 p-4 rounded-xl text-red-500">
          <ShieldAlert size={22} className="flex-shrink-0 animate-ping" />
          <div className="space-y-1">
            <h4 className="font-bold uppercase tracking-wider text-xs">EMERGENCY_DISPATCH_PORTAL_ACTIVE</h4>
            <p className="text-[9px] leading-normal uppercase">
              WARNING: Rapid release loan requests skip standard monthly BC cycles. Peer consensus votes are launched with high priority (10 min expiration threshold). Fake claims impact user Trust index severely.
            </p>
          </div>
        </div>

        {/* Amount range slider */}
        <div className="bg-background border border-border p-5 rounded-xl">
          <div className="text-center mb-4">
            <span className="text-muted-foreground text-[9px] uppercase font-bold">Target borrow allocation index</span>
            <p className="text-3xl font-extrabold text-red-500 mt-1">{fmt(amount)}</p>
          </div>
          <input
            type="range"
            min={1000}
            max={10000}
            step={500}
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="w-full accent-red-500 bg-muted rounded-lg h-2 cursor-pointer"
          />
          <div className="flex justify-between text-[9px] text-muted-foreground mt-2">
            <span>Min: ₹1,000</span>
            <span>Max limit: ₹10,000</span>
          </div>
        </div>

        {/* Reason selects */}
        <div className="space-y-3">
          <h3 className="font-bold text-foreground uppercase tracking-wider">Emergency cause descriptors</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {[
              { label: "Medical Emergency", icon: "🏥" },
              { label: "Accident / Liability", icon: "🚗" },
              { label: "Family Crisis", icon: "🔥" },
            ].map(({ label, icon }) => (
              <button
                key={label}
                onClick={() => setReason(label)}
                className={`flex flex-col items-center py-3 rounded-xl border transition-all cursor-pointer ${reason === label ? "bg-red-950/20 border-red-500/40 text-red-500 shadow-[0_0_8px_rgba(239,68,68,0.1)] font-bold" : "bg-background border-transparent text-muted-foreground hover:text-foreground"}`}
              >
                <span className="text-lg">{icon}</span>
                <span className="text-[9px] font-bold mt-1">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Validator status info */}
        <div className="bg-background border border-border p-4 rounded-xl space-y-3 font-mono">
          <h4 className="text-[10px] font-bold text-foreground uppercase tracking-widest">Consensus validation details</h4>
          <div className="grid grid-cols-2 gap-4 text-[10px]">
            <div>
              <span className="text-muted-foreground block text-[9px]">EST_VALIDATION_TIME</span>
              <span className="text-foreground font-bold">5m 30s</span>
            </div>
            <div>
              <span className="text-muted-foreground block text-[9px]">ACTIVE_VALIDATOR_PEERS</span>
              <span className="text-accent font-bold">12 Node operators</span>
            </div>
          </div>
        </div>

        <button
          onClick={handleTrigger}
          className="w-full bg-red-600 hover:bg-red-700 text-foreground py-4 rounded-xl font-bold tracking-widest cursor-pointer transition-all shadow-[0_0_15px_rgba(239,68,68,0.3)] hover:shadow-[0_0_22px_rgba(239,68,68,0.55)] active:scale-98"
        >
          EXECUTE_EMERGENCY_DISPATCH_REQUEST !!
        </button>
      </div>
    </div>
  );
}

// System Admin controls Dashboard Screen
function AdminScreen({
  groups,
  onApproveQueue,
  onModifyRules,
}: {
  groups: any[];
  onApproveQueue: (msg: string) => void;
  onModifyRules: (fine: number, interest: number) => void;
}) {
  const [lateFine, setLateFine] = useState(100);
  const [interestIndex, setInterestIndex] = useState(2);
  const [notifyMsg, setNotifyMsg] = useState("");

  const handleUpdateRules = () => {
    onModifyRules(lateFine, interestIndex);
    confetti();
  };

  const queue = [
    { name: "Kavita Sharma", location: "Dharavi Region", kyc: "VERIFIED", regDate: "Just now" },
    { name: "Sunil Deshmukh", location: "Shivaji Nagar Region", kyc: "VERIFIED", regDate: "1 hour ago" },
  ];

  return (
    <div className="space-y-6 font-mono text-xs">
      <div className="border-b border-border pb-5">
        <h2 className="text-xl font-bold text-foreground tracking-wide">ADMINISTRATOR_COMMAND_PANEL</h2>
        <p className="text-xs text-muted-foreground mt-1">Review pending member credentials, modify policy rules, and launch custom consensus sessions</p>
      </div>

      {/* Grid columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Verification queue */}
        <div className="bg-card border border-border p-5 rounded-2xl space-y-4">
          <h3 className="text-xs font-bold text-foreground border-b border-border pb-2 uppercase tracking-wider flex items-center gap-2">
            <Users size={16} className="text-primary" /> PENDING_MEMBER_VALIDATION_QUEUE
          </h3>
          <div className="space-y-3">
            {queue.map((q, idx) => (
              <div key={idx} className="bg-background border border-border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="font-bold text-foreground text-xs">{q.name}</p>
                  <p className="text-[9px] text-muted-foreground mt-0.5">Region: {q.location} · Registry: {q.regDate}</p>
                </div>
                <div className="flex gap-2 justify-between sm:justify-end">
                  <span className="text-[9px] bg-primary/10 border border-primary/20 text-primary px-2 py-1 rounded font-bold uppercase self-center">{q.kyc}</span>
                  <button
                    onClick={() => {
                      onApproveQueue(q.name);
                      confetti();
                    }}
                    className="bg-primary hover:bg-primary/95 text-primary-foreground font-bold px-3 py-1.5 rounded-lg text-[9px] cursor-pointer uppercase transition-all"
                  >
                    Authorize
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Policy Configuration parameters */}
        <div className="bg-card border border-border p-5 rounded-2xl space-y-4">
          <h3 className="text-xs font-bold text-foreground border-b border-border pb-2 uppercase tracking-wider flex items-center gap-2">
            <Settings size={16} className="text-accent" /> LEDGER_RULE_PARAMETERS_CONFIGURATION
          </h3>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between font-mono text-[10px]">
                <span className="text-muted-foreground font-bold">LATE_PENALTY_FINE:</span>
                <span className="text-foreground font-bold">₹{lateFine}.00 / day</span>
              </div>
              <input
                type="range"
                min={50}
                max={500}
                step={10}
                value={lateFine}
                onChange={(e) => setLateFine(Number(e.target.value))}
                className="w-full accent-primary bg-muted rounded-lg h-1.5 cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between font-mono text-[10px]">
                <span className="text-muted-foreground font-bold">LOAN_INTEREST_INDEX_APR:</span>
                <span className="text-foreground font-bold">{interestIndex}.0% / Month</span>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                step={0.5}
                value={interestIndex}
                onChange={(e) => setInterestIndex(Number(e.target.value))}
                className="w-full accent-primary bg-muted rounded-lg h-1.5 cursor-pointer"
              />
            </div>

            <button
              onClick={handleUpdateRules}
              className="w-full bg-secondary hover:bg-muted border border-border text-primary font-bold py-2.5 rounded-xl cursor-pointer transition-all uppercase text-[10px] tracking-wider"
            >
              Update rules tree parameters
            </button>
          </div>
        </div>
      </div>

      {/* Voting session triggers */}
      <div className="bg-card border border-border p-5 rounded-2xl space-y-4">
        <h3 className="text-xs font-bold text-foreground uppercase border-b border-border pb-2 tracking-wider flex items-center gap-2">
          <Vote size={16} className="text-yellow-500" /> Consensus session broadcaster
        </h3>
        <div className="flex gap-2">
          <input
            value={notifyMsg}
            onChange={(e) => setNotifyMsg(e.target.value)}
            className="flex-1 bg-background border border-border rounded-xl px-4 py-3 text-xs font-bold text-foreground outline-none placeholder-slate-700"
            placeholder="e.g. Broadcast vote: शिवाजी नगर BC rules modification consensus..."
          />
          <button
            onClick={() => {
              if (!notifyMsg) return;
              setNotifyMsg("");
              confetti();
            }}
            className="bg-primary hover:bg-primary/95 text-primary-foreground font-bold px-5 py-3 rounded-xl tracking-wider cursor-pointer uppercase transition-all shadow-[0_0_10px_rgba(0,255,102,0.1)]"
          >
            Launch_session
          </button>
        </div>
      </div>
    </div>
  );
}

// System Analytics Dashboard Screen
function AnalyticsScreen({ language }: { language: string }) {
  const t = translations[language as 'en'|'hi'|'mr'] || translations.en;
  const dataGrowth = [
    { month: "Jan", Reserves: 12000 },
    { month: "Feb", Reserves: 34000 },
    { month: "Mar", Reserves: 58000 },
    { month: "Apr", Reserves: 82000 },
    { month: "May", Reserves: 96000 },
    { month: "Jun", Reserves: 111500 },
  ];

  const dataRepayments = [
    { name: "Medical", Completed: 92, Pending: 8 },
    { name: "Education", Completed: 98, Pending: 2 },
    { name: "Business", Completed: 85, Pending: 15 },
    { name: "Rent", Completed: 90, Pending: 10 },
  ];

  const dataParticipation = [
    { name: "Sunita D.", Streak: 6 },
    { name: "Ramesh K.", Streak: 4 },
    { name: "Meena D.", Streak: 5 },
    { name: "Priya M.", Streak: 2 },
    { name: "Anil S.", Streak: 6 },
  ];

  return (
    <div className="space-y-6 font-mono text-xs">
      <div className="border-b border-border pb-5">
        <h2 className="text-xl font-bold text-foreground tracking-wide">SYSTEM_ANALYTICS_METRICS</h2>
        <p className="text-xs text-muted-foreground mt-1">Review community Chit Fund growth metrics, repayment statistics, and peer synchronization streaks</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Savings Growth */}
        <div className="bg-card border border-border p-5 rounded-2xl">
          <h3 className="text-xs font-bold text-foreground mb-4 uppercase tracking-wider">Consensus pool savings velocity</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dataGrowth}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" stroke="#64748B" fontSize={10} />
                <YAxis stroke="#64748B" fontSize={10} />
                <ChartTooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", color: "var(--foreground)", fontSize: 10 }} />
                <Line type="monotone" dataKey="Reserves" stroke="var(--primary)" strokeWidth={2.5} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Repayment metrics */}
        <div className="bg-card border border-border p-5 rounded-2xl">
          <h3 className="text-xs font-bold text-foreground mb-4 uppercase tracking-wider">Loan recovery rates by categories (%)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dataRepayments} stackOffset="expand">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" stroke="#64748B" fontSize={10} />
                <YAxis stroke="#64748B" fontSize={10} />
                <ChartTooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", color: "var(--foreground)", fontSize: 10 }} />
                <Bar dataKey="Completed" fill="var(--primary)" stackId="a" />
                <Bar dataKey="Pending" fill="var(--destructive)" stackId="a" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Participation streakers */}
        <div className="bg-card border border-border p-5 rounded-2xl">
          <h3 className="text-xs font-bold text-foreground mb-4 uppercase tracking-wider">Peer payment streak index (months)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dataParticipation}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" stroke="#64748B" fontSize={10} />
                <YAxis stroke="#64748B" fontSize={10} />
                <ChartTooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", color: "var(--foreground)", fontSize: 10 }} />
                <Bar dataKey="Streak" fill="var(--accent)" radius={[4, 4, 0, 0]}>
                  {dataParticipation.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? "var(--primary)" : "var(--accent)"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Core ratios summary */}
        <div className="bg-card border border-border p-5 rounded-2xl flex flex-col justify-between">
          <h3 className="text-xs font-bold text-foreground border-b border-border pb-2 mb-4 uppercase tracking-wider">Operational parameters summary</h3>
          <div className="space-y-4">
            {[
              { label: "POOL_UTILIZATION_INDEX", val: "4.4% (Stable)", color: "text-accent" },
              { label: "CONSENSUS_PEER_PARTICIPATION", val: "94.2% (Excellent)", color: "text-primary" },
              { label: "LOAN_RECOVERY_VELOCITY", val: "98.4% (Low-Risk)", color: "text-primary" },
              { label: "LEDGER_INTEGRITY_INDEX", val: "100% SECURE", color: "text-primary" },
            ].map((i) => (
              <div key={i.label} className="flex justify-between items-center bg-background border border-border p-3 rounded-lg">
                <span className="text-[10px] text-muted-foreground font-bold">{i.label}</span>
                <span className={`text-xs font-bold ${i.color}`}>{i.val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Rewards Screen
function RewardsScreen({ trustScore, language }: { trustScore: number; language: string }) {
  const t = translations[language as 'en'|'hi'|'mr'] || translations.en;
  return (
    <div className="space-y-6 font-mono text-xs">
      <div className="border-b border-border pb-5">
        <h2 className="text-xl font-bold text-foreground tracking-wide">TRUST_REWARDS_STREAK</h2>
        <p className="text-xs text-muted-foreground mt-1">Review earned credentials badges, participation streaks status, and regional leaderboards</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Radial Meter widget */}
        <div className="bg-gradient-to-br from-card to-background border border-primary/20 p-5 rounded-2xl text-center flex flex-col items-center justify-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-28 h-28 rounded-full bg-primary/5 pointer-events-none" />
          <span className="text-[8px] text-muted-foreground uppercase font-bold tracking-wider">CONSENSUS TRUST RATING</span>
          
          <div className="relative w-28 h-28 my-4">
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
              <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(0, 255, 102, 0.05)" strokeWidth="6" />
              <circle cx="50" cy="50" r="40" fill="none" stroke="#00FF66" strokeWidth="6" strokeDasharray={`${2 * Math.PI * 40}`} strokeDashoffset={`${2 * Math.PI * 40 * (1 - trustScore / 100)}`} strokeLinecap="round" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-extrabold text-foreground">{trustScore}</span>
              <span className="text-muted-foreground text-[8px]">/100 PTS</span>
            </div>
          </div>
          <span className="text-xs font-bold text-primary tracking-wider">EXCELLENT NODES</span>
          <span className="text-[9px] text-muted-foreground mt-1">Status: Node approved for Emergency release limits</span>
        </div>

        {/* Streak widgets */}
        <div className="bg-card border border-border p-5 rounded-2xl flex flex-col justify-between lg:col-span-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-950/20 border border-orange-500/30 rounded-xl flex items-center justify-center text-orange-400">
              <Flame size={20} className="animate-pulse" />
            </div>
            <div>
              <p className="font-bold text-foreground text-xs">6-MONTH SYSTEM STREAK</p>
              <p className="text-[9px] text-muted-foreground">Peer contribution payments finalized in due parameters without delay</p>
            </div>
            <span className="ml-auto text-xl font-bold text-orange-400 font-mono">6x</span>
          </div>

          <div className="flex gap-1.5 my-4">
            {Array.from({ length: 12 }, (_, i) => (
              <div key={i} className={`flex-1 h-6 rounded-md border ${i < 6 ? "bg-orange-500/20 border-orange-500/40" : "bg-background border-border/40"}`} />
            ))}
          </div>

          <div className="flex justify-between font-mono text-[9px] text-muted-foreground">
            <span>START: Jan 2025</span>
            <span>END_TARGET: Dec 2025</span>
          </div>
        </div>
      </div>

      {/* Badges Grid */}
      <div className="bg-card border border-border p-5 rounded-2xl">
        <h3 className="text-xs font-bold text-foreground uppercase border-b border-border pb-2 mb-4 tracking-wider">Earned Credentials Badges</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { emoji: "🏆", label: "SAVINGS_HERO", earned: true },
            { emoji: "💎", label: "DIAMOND_PEER", earned: true },
            { emoji: "⚡", label: "FAST_VALIDATOR", earned: true },
            { emoji: "🤝", label: "TRUST_ANCHOR", earned: false },
            { emoji: "🎯", label: "GOAL_RESOLVED", earned: false },
            { emoji: "👑", label: "POOL_COMMANDER", earned: false },
          ].map(({ emoji, label, earned }) => (
            <div key={label} className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-center transition-all ${earned ? "bg-primary/5 border-primary/20 text-foreground" : "bg-background border-transparent opacity-40"}`}>
              <span className="text-xl">{emoji}</span>
              <span className="text-[8px] font-bold tracking-tight block truncate w-full">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Leaderboard */}
      <div className="bg-card border border-border p-5 rounded-2xl">
        <h3 className="text-xs font-bold text-foreground border-b border-border pb-2 mb-4 uppercase tracking-wider">Regional trust index leaderboard</h3>
        <div className="space-y-2">
          {[
            { rank: 1, name: "Ramesh Kumar", score: 98, avatar: "RK" },
            { rank: 2, name: "Sunita Devi (You)", score: 92, avatar: "SD", me: true },
            { rank: 3, name: "Priya Mehta", score: 88, avatar: "PM" },
          ].map((u) => (
            <div key={u.rank} className={`flex items-center justify-between p-3 border rounded-xl ${u.me ? "bg-primary/5 border-primary/30" : "bg-background border-border"}`}>
              <div className="flex items-center gap-3">
                <span className={`text-base font-bold w-6 ${u.rank === 1 ? "text-yellow-500" : u.rank === 2 ? "text-slate-400" : "text-orange-500"}`}>{u.rank === 1 ? "🥇" : u.rank === 2 ? "🥈" : "🥉"}</span>
                <div className="w-8 h-8 rounded-full bg-secondary border border-border text-xs font-bold flex items-center justify-center text-primary">{u.avatar}</div>
                <span className={`font-bold text-xs ${u.me ? "text-primary" : "text-foreground"}`}>{u.name}</span>
              </div>
              <div className="flex items-center gap-1">
                <Star size={12} className="text-yellow-400 fill-yellow-400" />
                <span className="font-bold text-foreground text-xs">{u.score} PTS</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Help Support Center Screen
function HelpScreen({ language }: { language: string }) {
  const t = translations[language as 'en'|'hi'|'mr'] || translations.en;
  const [voiceActive, setVoiceActive] = useState(false);

  return (
    <div className="space-y-6 font-mono text-xs">
      <div className="border-b border-border pb-5">
        <h2 className="text-xl font-bold text-foreground tracking-wide">HELP_DESK_SUPPORT_SYSTEM</h2>
        <p className="text-xs text-muted-foreground mt-1">Access FAQ index, trigger voice assistance, or connect with help desks</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Voice support widget */}
        <div className="bg-card border border-border p-5 rounded-2xl flex flex-col justify-between items-center text-center h-52 relative overflow-hidden">
          <span className="text-[8px] text-muted-foreground uppercase font-bold tracking-wider">Regional Voice Console</span>
          
          <div className="my-3 flex flex-col items-center">
            <button
              onClick={() => setVoiceActive(!voiceActive)}
              className={`w-14 h-14 rounded-full border flex items-center justify-center cursor-pointer transition-all ${voiceActive ? "bg-red-500/20 border-red-500 text-red-500 shadow-[0_0_15px_rgba(239,68,68,0.3)] animate-pulse" : "bg-primary/20 border-primary text-primary hover:bg-primary/30"}`}
            >
              <Smartphone size={24} />
            </button>
            <span className="text-[10px] font-bold mt-2 text-foreground">{voiceActive ? "LISTENING..." : "ACTIVATE VOICE ASSISTANT"}</span>
          </div>

          <p className="text-[8px] text-muted-foreground leading-normal">Supports Hindi, Marathi & English speech commands for low digital literacy users.</p>
        </div>

        {/* Support lines widget */}
        <div className="bg-card border border-border p-5 rounded-2xl flex flex-col justify-between h-52 lg:col-span-2">
          <span className="text-[8px] text-muted-foreground uppercase font-bold tracking-wider">Hotline Links</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-3">
            {[
              { label: "WhatsApp Chat Help", link: "whatsapp", desc: "Start query ticket instantly" },
              { label: "Direct Phone Call Line", link: "phone", desc: "1800-XXX-XXXX hotline" },
            ].map((s) => (
              <button
                key={s.label}
                onClick={() => {
                  alert(`Configuring node to open direct chat to: support@trustcircle`);
                }}
                className="bg-background hover:bg-muted/15 border border-border p-4 rounded-xl text-left cursor-pointer transition-all"
              >
                <span className="text-foreground font-bold block text-xs">{s.label}</span>
                <span className="text-[9px] text-muted-foreground block mt-1">{s.desc}</span>
              </button>
            ))}
          </div>
          <p className="text-[8px] text-muted-foreground leading-normal">Our technical assistance staff is ready 24/7/365 to resolve block ledger queries.</p>
        </div>
      </div>

      {/* Videos Section */}
      <div className="bg-card border border-border p-5 rounded-2xl">
        <h3 className="text-xs font-bold text-foreground border-b border-border pb-2 mb-4 uppercase tracking-wider">System visual video tutorials</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { title: "How to Join a BC pool", time: "2m 15s" },
            { title: "Resolving Loan contributions", time: "1m 45s" },
            { title: "How to cast Consensus vote", time: "3m 02s" },
          ].map((v, idx) => (
            <div key={idx} className="bg-background border border-border rounded-xl p-4 flex flex-col justify-between gap-4">
              <div className="h-28 bg-card rounded-lg flex items-center justify-center border border-border/60 text-muted-foreground">
                <Video size={24} />
              </div>
              <div className="flex justify-between items-center text-[10px]">
                <span className="text-foreground font-bold">{v.title}</span>
                <span className="text-muted-foreground font-mono text-[9px]">{v.time}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* FAQ Lists */}
      <div className="bg-card border border-border p-5 rounded-2xl space-y-4">
        <h3 className="text-xs font-bold text-foreground border-b border-border pb-2 uppercase tracking-wider">Frequently Asked Questions</h3>
        <div className="space-y-3">
          {[
            { q: "What is TrustCircle?", a: "TrustCircle is a secure peer-to-peer micro-finance platform inspired by India's traditional Chit Fund / BC system, redrawn for the digital age with democratic rules control." },
            { q: "How is my money secured?", a: "Pool capitals reside in secure multi-sig contract accounts. Payout releases require cryptographic node approvals and verified trust criteria matching." },
            { q: "How does the rotating timeline work?", a: "Every month, contribution capitals are gathered into a pool. The winner is selected dynamically via rules configured inside the Admin console, rotating until all members receive payout." },
          ].map((faq, idx) => (
            <div key={idx} className="bg-background border border-border rounded-xl p-4 space-y-2">
              <span className="text-foreground font-bold text-xs">Q: {faq.q}</span>
              <p className="text-[11px] text-muted-foreground font-sans leading-relaxed">A: {faq.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Settings Screen
function SettingsScreen({
  onBack,
  language,
  setLanguage,
  theme,
  setTheme,
}: {
  onBack: () => void;
  language: string;
  setLanguage: (l: string) => void;
  theme: string;
  setTheme: (t: string) => void;
}) {
  const [notifs, setNotifs] = useState(true);
  const [biometric, setBiometric] = useState(true);

  return (
    <div className="max-w-2xl mx-auto space-y-6 font-mono text-xs">
      <BackHeader title="{t.mutable_sys_config}" onBack={onBack} />
      
      <div className="bg-card border border-border p-5 rounded-2xl space-y-4">
        {[
          {
            title: t.lang_node_config, items: [
              { label: t.app_lang_toggle, value: language === "en" ? "English" : language === "hi" ? "Hindi" : "Marathi", action: () => setLanguage(language === "en" ? "hi" : language === "hi" ? "mr" : "en"), color: "text-primary" },
            ]
          },
          {
            title: t.display_theme_config, items: [
              { label: t.theme_mode, value: theme === "dark" ? "Dark Mode" : "Light Mode", action: () => setTheme(theme === "dark" ? "light" : "dark"), color: "text-primary" },
            ]
          },
          {
            title: t.crypto_keys_sec, items: [
              { label: t.biometric_sync, toggle: biometric, onToggle: () => setBiometric(!biometric), color: "text-accent" },
              { label: t.change_pin, value: "****", color: "text-purple-400" },
            ]
          },
          {
            title: t.broadcast_alert_settings, items: [
              { label: t.push_notif_logs, toggle: notifs, onToggle: () => setNotifs(!notifs), color: "text-yellow-500" },
              { label: t.whatsapp_alerts, value: "Enabled", color: "text-emerald-400" },
            ]
          },
        ].map(({ title, items }) => (
          <div key={title} className="bg-background border border-border rounded-xl overflow-hidden">
            <div className="px-4 py-2 bg-card border-b border-border">
              <span className="text-[9px] font-bold text-muted-foreground uppercase">{title}</span>
            </div>
            <div className="divide-y divide-border">
              {items.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 text-xs font-mono">
                  <span className="text-foreground">{item.label}</span>
                  { "toggle" in item ? (
                    <button
                      onClick={item.onToggle}
                      className={`w-10 h-5 rounded-full transition-all relative border border-border cursor-pointer ${item.toggle ? "bg-primary" : "bg-muted"}`}
                    >
                      <div className={`absolute top-0.5 w-3.5 h-3.5 bg-background rounded-full shadow transition-all ${item.toggle ? "left-5.5" : "left-0.5"}`} />
                    </button>
                  ) : item.action ? (
                    <button onClick={item.action} className="text-primary hover:underline font-bold cursor-pointer">{item.value}</button>
                  ) : (
                    <span className="text-muted-foreground font-bold">{item.value}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

        <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 text-center">
          <p className="text-[10px] text-muted-foreground">TrustCircle Network Client v1.0.0</p>
          <p className="text-[9px] text-muted-foreground mt-0.5">Secure decentralised community finance console.</p>
        </div>
      </div>
    </div>
  );
}

// Full Transaction History Audit List
function TransactionsScreen({
  onBack,
  transactions,
  language,
}: {
  onBack: () => void;
  transactions: any[];
  language: string;
}) {
  const t = translations[language as 'en'|'hi'|'mr'] || translations.en;
  const [filter, setFilter] = useState("all");

  const filtered = transactions.filter((t) => {
    if (filter === "all") return true;
    if (filter === "credit") return t.type === "credit";
    if (filter === "debit") return t.type === "debit";
    return true;
  });

  return (
    <div className="space-y-6 font-mono text-xs">
      <BackHeader title="LEDGER_TRANSACTION_AUDIT_LOG" onBack={onBack} />
      
      <div className="bg-card border border-border p-4 rounded-xl flex gap-1.5 overflow-x-auto">
        {["all", "credit", "debit"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg font-bold border transition-all cursor-pointer ${
              filter === f ? "bg-secondary text-primary border-primary/30" : "bg-background text-muted-foreground border-border"
            }`}
          >
            {f === "all" ? "All Logs" : f === "credit" ? "Credits" : "Debits"}
          </button>
        ))}
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden divide-y divide-border">
        {filtered.map((t) => (
          <div key={t.id} className="flex items-center justify-between p-4 bg-card hover:bg-muted/15 transition-all">
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${t.type === "credit" ? "bg-primary/10 border-primary/20 text-primary" : "bg-red-500/10 border-red-500/20 text-red-500"}`}>
                {t.type === "credit" ? <Download size={14} /> : <Upload size={14} />}
              </div>
              <div>
                <p className="font-bold text-foreground text-xs">{t.label}</p>
                <p className="text-[9px] text-muted-foreground mt-0.5">Hash ID: {t.hash} · Target: {t.group}</p>
              </div>
            </div>
            <div className="text-right">
              <p className={`font-bold text-xs ${t.type === "credit" ? "text-primary" : "text-red-500"}`}>
                {t.type === "credit" ? "+" : "-"}{fmt(t.amount)}
              </p>
              <span className="text-[9px] text-primary font-bold">LEDGER_SYNCHRONIZED</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Success Completion Screen
function SuccessScreen({ type, amount, onDone, language }: { type: "deposit" | "loan" | "emergency"; amount: number; onDone: () => void; language: string }) {
  const t = translations[language as 'en'|'hi'|'mr'] || translations.en;
  useEffect(() => {
    const t = setTimeout(onDone, 3200);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center px-6 bg-background font-mono text-xs text-center select-none">
      <div className="w-full max-w-md bg-card border border-primary/25 p-6 rounded-2xl shadow-[0_0_40px_rgba(0,255,102,0.06)] flex flex-col items-center">
        <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary flex items-center justify-center mb-6 animate-pulse text-primary shadow-[0_0_15px_rgba(0,255,102,0.15)]">
          <Check size={32} />
        </div>
        
        <h2 className="text-base font-bold text-foreground tracking-widest uppercase">
          {type === "deposit" ? t.payment_sync_success : type === "emergency" ? t.emergency_dispatch_broadcast : t.loan_request_broadcast}
        </h2>
        <p className="text-[10px] text-muted-foreground mt-2 leading-relaxed font-sans px-4">
          {type === "deposit"
            ? `${t.payment_sync_success}: ${fmt(amount)} ${t.amt_loaded_success}`
            : type === "emergency"
            ? `${fmt(amount)} ${t.emergency_alloc_success}`
            : `${fmt(amount)} ${t.loan_prop_success}`}
        </p>

        <div className="mt-6 bg-background rounded-xl border border-border p-4 w-full font-mono text-[9px] text-left">
          <span className="text-muted-foreground uppercase block font-bold">{t.crypto_signature}</span>
          <p className="text-primary font-bold mt-1 select-all break-all">{generateHash().repeat(3).slice(0, 48)}</p>
        </div>

        <p className="text-[9px] text-muted-foreground mt-6 animate-pulse">{t.returning_to_dashboard}</p>
      </div>
    </div>
  );
}

// ─── App Root Component ───
export default function App() {
  const [screen, setScreen] = useState<Screen>("splash");
  const [history, setHistory] = useState<Screen[]>([]);
  const [language, setLanguage] = useState("en");
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("theme") || "dark";
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Stateful financial values
  const [walletBalance, setWalletBalance] = useState(18400);
  const [trustScore, setTrustScore] = useState(92);
  const [pendingVotes, setPendingVotes] = useState(2);
  const [lastAmount, setLastAmount] = useState(2000);
  const [successType, setSuccessType] = useState<"deposit" | "loan" | "emergency">("deposit");

  const [logs, setLogs] = useState<string[]>([
    "[17:20:00] SYS_INIT: TrustCircle OS initialized.",
    "[17:20:02] SECURE_PORTAL: SSL handshake complete.",
    "[17:20:15] P2P_LEDGER: Sync complete with #12 online nodes.",
    "[17:21:40] KYC_SYNC: Aadhaar validation verified.",
    "[17:22:00] LEDGER: Wallet balance established at ₹18,400.",
  ]);

  const addLog = (text: string) => {
    const time = new Date().toLocaleTimeString("en-IN", { hour12: false });
    setLogs((prev) => [`[${time}] ${text}`, ...prev.slice(0, 49)]);
  };

  const [groups, setGroups] = useState([
    { id: 1, name: "Shivaji Nagar BC #1", members: 12, max: 12, contribution: 2000, pot: 24000, cycle: 6, currentCycle: 4, nextWinner: "Priya Mehta", type: "active", color: "#00FF66" },
    { id: 2, name: "Mahila Bachat Gat #2", members: 8, max: 10, contribution: 1500, pot: 12000, cycle: 10, currentCycle: 5, nextWinner: "Sunita Devi", type: "active", color: "#00F0FF" },
    { id: 3, name: "Dharavi Savers #3", members: 6, max: 15, contribution: 500, pot: 3000, cycle: 12, currentCycle: 2, nextWinner: "Raju Kumar", type: "open", color: "#A855F7" },
  ]);

  const [transactions, setTransactions] = useState([
    { id: 1, type: "credit", label: "BC Payout Received", group: "Shivaji Nagar BC", amount: 24000, date: "15 Jun 2025", hash: "0x3e8a...a41c", icon: "in" },
    { id: 2, type: "debit", label: "Monthly Contribution", group: "Mahila Bachat Gat", amount: 1500, date: "10 Jun 2025", hash: "0x12f9...78dc", icon: "out" },
    { id: 3, type: "debit", label: "Monthly Contribution", group: "Shivaji Nagar BC", amount: 2000, date: "10 Jun 2025", hash: "0x89ad...e5f2", icon: "out" },
    { id: 4, type: "credit", label: "Loan Repayment In", group: "Dharavi Savers", amount: 600, date: "05 Jun 2025", hash: "0xc982...b13a", icon: "in" },
    { id: 5, type: "debit", label: "Emergency Loan", group: "Shivaji Nagar BC", amount: 5000, date: "28 May 2025", hash: "0xf12a...d64b", icon: "loan" },
  ]);

  const [notifications, setNotifications] = useState([
    { id: 1, type: "vote", title: "Consensus Vote Required", body: "Raju Kumar's ₹8,000 emergency loan request requires consensus vote in Dharavi Savers #3.", time: "2 min ago", unread: true },
    { id: 2, type: "reminder", title: "BC Contribution Due Warning", body: "₹2,000 contribution due for Shivaji Nagar BC #1 on 10 July.", time: "1 hour ago", unread: true },
    { id: 3, type: "approved", title: "Emergency Loan Approved 🎉", body: "Your ₹5,000 emergency loan request has achieved peer consensus. Funds cleared.", time: "Yesterday", unread: false },
    { id: 4, type: "joined", title: "New Peer Linked to Pool", body: "Kavita Sharma has linked and joined Mahila Bachat Gat #2.", time: "2 days ago", unread: false },
  ]);

  const [votingRequests, setVotingRequests] = useState([
    { id: 1, name: "Raju Kumar", avatar: "RK", amount: 8000, reason: "Medical emergency surgery for mother", group: "Dharavi Savers #3", timeLeft: "18h", yesVotes: 4, noVotes: 1, totalVoters: 6, voted: "" },
    { id: 2, name: "Meena Devi", avatar: "MD", amount: 3500, reason: "Children's school fees registration", group: "Mahila Bachat Gat #2", timeLeft: "6h", yesVotes: 5, noVotes: 0, totalVoters: 8, voted: "" },
  ]);

  const go = (s: Screen) => {
    setHistory((h) => [...h, screen]);
    setScreen(s);
  };

  const back = () => {
    const h = [...history];
    const prev = h.pop() ?? "home";
    setHistory(h);
    setScreen(prev);
  };

  // Actions Callbacks
  const handleJoinGroup = (groupId: number) => {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id === groupId) {
          addLog(`LEDGER: sunita_devi joined ${g.name} pool successfully.`);
          return { ...g, members: g.members + 1, type: "active" };
        }
        return g;
      })
    );
    // Add transaction event
    setTransactions((prev) => [
      {
        id: prev.length + 1,
        type: "debit",
        label: "BC Joined Entry Fee",
        group: groups.find(g => g.id === groupId)?.name || "Chit Fund",
        amount: 500,
        date: "Today",
        hash: generateHash(),
        icon: "out"
      },
      ...prev
    ]);
    setWalletBalance((prev) => prev - 500);
    alert(`Consensus broadcast: Successfully joined group.`);
  };

  const handleCreateGroup = (name: string, contrib: number, maxM: number, visibility: string) => {
    const newG = {
      id: groups.length + 1,
      name,
      members: 1,
      max: maxM,
      contribution: contrib,
      pot: contrib,
      cycle: 6,
      currentCycle: 1,
      nextWinner: "You (Estimated)",
      type: "active",
      color: "#00FF66"
    };
    setGroups((prev) => [...prev, newG]);
    addLog(`CONSENSUS: Created new Chit Pool ${name}. Root key generated.`);
    setScreen("home");
  };

  const handleDepositConfirm = (amount: number, targetPool: string, method: string) => {
    setWalletBalance((prev) => prev + amount);
    setTransactions((prev) => [
      {
        id: prev.length + 1,
        type: "credit",
        label: `Fund Load: ${targetPool}`,
        group: "UPI System Gateway",
        amount,
        date: "Today",
        hash: generateHash(),
        icon: "in"
      },
      ...prev
    ]);
    addLog(`LEDGER: Verified UPI deposit of ${fmt(amount)} to ${targetPool}.`);
    setLastAmount(amount);
    setSuccessType("deposit");
    setHistory([]);
    setScreen("deposit-success");
  };

  const handleRequestLoanConfirm = (amount: number, purpose: string, duration: number) => {
    // Add to voting requests
    const newRequest = {
      id: votingRequests.length + 1,
      name: "Sunita Devi (You)",
      avatar: "SD",
      amount,
      reason: `${purpose}: ${duration} days duration claim request`,
      group: "Shivaji Nagar BC #1",
      timeLeft: "24h",
      yesVotes: 0,
      noVotes: 0,
      totalVoters: 12,
      voted: ""
    };
    setVotingRequests((prev) => [newRequest, ...prev]);
    addLog(`VOTE_PROPOSAL: Broadcasted loan request of ${fmt(amount)} for peer review.`);
    setLastAmount(amount);
    setSuccessType("loan");
    setHistory([]);
    setScreen("loan-success");
  };

  const handleEmergencyConfirm = (amount: number, reasonText: string) => {
    setWalletBalance((prev) => prev + amount);
    setTransactions((prev) => [
      {
        id: prev.length + 1,
        type: "credit",
        label: `Emergency Dispatched: ${reasonText}`,
        group: "Emergency Reserves Pool",
        amount,
        date: "Today",
        hash: generateHash(),
        icon: "in"
      },
      ...prev
    ]);
    addLog(`SYS_ALERT: EMERGENCY DISPATCH SANCTIONED! Loaded ${fmt(amount)} directly.`);
    setLastAmount(amount);
    setSuccessType("emergency");
    setHistory([]);
    setScreen("loan-success");
  };

  const handleCastVote = (id: number, decision: "yes" | "no") => {
    setVotingRequests((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          addLog(`CONSENSUS: Cast vote ${decision.toUpperCase()} on Request ID #${id}.`);
          return {
            ...r,
            yesVotes: decision === "yes" ? r.yesVotes + 1 : r.yesVotes,
            noVotes: decision === "no" ? r.noVotes + 1 : r.noVotes,
            voted: decision
          };
        }
        return r;
      })
    );
    setPendingVotes((prev) => Math.max(0, prev - 1));
  };

  const handlePayBC = () => {
    setWalletBalance((prev) => prev - 2000);
    setTransactions((prev) => [
      {
        id: prev.length + 1,
        type: "debit",
        label: "BC Contribution payout",
        group: "Shivaji Nagar BC #1",
        amount: 2000,
        date: "Today",
        hash: generateHash(),
        icon: "out"
      },
      ...prev
    ]);
    addLog("LEDGER: Paid monthly BC contribution of ₹2,000 to Shivaji Nagar BC #1.");
    setLastAmount(2000);
    setSuccessType("deposit");
    setHistory([]);
    setScreen("deposit-success");
    confetti();
  };

  const handleAdminApprove = (peerName: string) => {
    addLog(`ADMIN_SYS: Approved peer registration for ${peerName}.`);
    setNotifications((prev) => [
      {
        id: prev.length + 1,
        type: "joined",
        title: "Peer registration Authorized",
        body: `Admin approved credentials synchronization for ${peerName}.`,
        time: "Just now",
        unread: true
      },
      ...prev
    ]);
    alert(`Admin access: Member approved.`);
  };

  const handleAdminModifyRules = (fine: number, interest: number) => {
    addLog(`ADMIN_SYS: Updated pool ledger rules. Fine set to ₹${fine}. Interest rate index set to ${interest}% APR.`);
    alert(`Admin access: Rules set updated successfully.`);
  };

  const renderContent = () => {
    switch (screen) {
      case "home":
        return <HomeScreen onNav={go} walletBalance={walletBalance} pendingVotes={pendingVotes} groups={groups} language={language} />;
      case "groups":
        return <GroupsScreen onNav={go} groups={groups} onJoinGroup={handleJoinGroup} language={language} />;
      case "create-group":
        return <CreateGroupScreen onBack={back} onCreateGroup={handleCreateGroup} language={language} />;
      case "group-detail":
        return <GroupDetailScreen onBack={back} onNav={go} onPayBC={handlePayBC} language={language} />;
      case "committee":
        return <CommitteeScreen onBack={back} language={language} />;
      case "wallet":
        return <WalletScreen onNav={go} walletBalance={walletBalance} transactions={transactions} language={language} />;
      case "deposit":
        return <DepositScreen onBack={back} onDepositConfirm={handleDepositConfirm} language={language} />;
      case "request-loan":
        return <RequestLoanScreen onBack={back} onRequestLoanConfirm={handleRequestLoanConfirm} language={language} />;
      case "voting":
        return <VotingScreen onBack={back} onCastVote={handleCastVote} requests={votingRequests} language={language} />;
      case "notifications":
        return <NotificationsScreen onNav={go} notifications={notifications} language={language} />;
      case "profile":
        return <ProfileScreen onNav={go} walletBalance={walletBalance} trustScore={trustScore} language={language} />;
      case "settings":
        return <SettingsScreen onBack={back} language={language} setLanguage={setLanguage} theme={theme} setTheme={setTheme} />;
      case "transactions":
        return <TransactionsScreen onBack={back} transactions={transactions} language={language} />;
      case "rewards":
        return <RewardsScreen trustScore={trustScore} language={language} />;
      case "emergency":
        return <EmergencyLoanScreen onBack={back} onEmergencyConfirm={handleEmergencyConfirm} language={language} />;
      case "ledger":
        return <LedgerScreen transactions={transactions} language={language} />;
      case "admin":
        return <AdminScreen groups={groups} onApproveQueue={handleAdminApprove} onModifyRules={handleAdminModifyRules} language={language} />;
      case "analytics":
        return <AnalyticsScreen language={language} />;
      case "help":
        return <HelpScreen />;
      default:
        return <HomeScreen onNav={go} walletBalance={walletBalance} pendingVotes={pendingVotes} groups={groups} />;
    }
  };

  // Full Screen Entry Views wrapper
  if (screen === "splash") {
    return <SplashScreen onNext={() => setScreen("login")} language={language} />;
  }
  if (screen === "login") {
    return <LoginScreen onNext={() => setScreen("otp")} language={language} setLanguage={setLanguage} theme={theme} setTheme={setTheme} />;
  }
  if (screen === "otp") {
    return <OTPScreen onNext={() => setScreen("kyc")} onBack={() => setScreen("login")} language={language} theme={theme} setTheme={setTheme} />;
  }
  if (screen === "kyc") {
    return <KYCScreen onNext={() => setScreen("home")} onBack={() => setScreen("otp")} language={language} theme={theme} setTheme={setTheme} />;
  }
  if (screen === "deposit-success") {
    return <SuccessScreen type="deposit" amount={lastAmount} onDone={() => setScreen("home")} language={language} />;
  }
  if (screen === "loan-success") {
    return <SuccessScreen type={successType} amount={lastAmount} onDone={() => setScreen("home")} language={language} />;
  }

  // Dashboard Wrapper
  return (
    <div style={{ fontFamily: "'JetBrains Mono', 'Fira Code', 'Plus Jakarta Sans', sans-serif" }}>
      <TerminalLayout
        current={screen}
        onNav={go}
        logs={logs}
        walletBalance={walletBalance}
        trustScore={trustScore}
        pendingVotes={pendingVotes}
        language={language}
        setLanguage={setLanguage}
        theme={theme}
        setTheme={setTheme}
      >
        {renderContent()}
      </TerminalLayout>
    </div>
  );
}
