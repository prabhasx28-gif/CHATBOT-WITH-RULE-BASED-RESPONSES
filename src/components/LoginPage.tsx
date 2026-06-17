import React, { useState } from 'react';
import { 
  Lock, 
  Mail, 
  Sparkles, 
  Compass, 
  Terminal, 
  Github, 
  KeyRound,
  Eye,
  EyeOff,
  UserCheck
} from 'lucide-react';

interface LoginPageProps {
  onLoginSuccess: (email: string, role: string) => void;
  defaultEmail?: string;
}

export default function LoginPage({ onLoginSuccess, defaultEmail = 'prabhasladdu403@gmail.com' }: LoginPageProps) {
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState('••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<'reviewer' | 'developer' | 'designer'>('reviewer');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handlePresetFill = (presetEmail: string, role: 'reviewer' | 'developer' | 'designer') => {
    setEmail(presetEmail);
    setSelectedRole(role);
    setPassword('security_sandbox_auth');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setErrorMsg('Please enter a valid credential email.');
      return;
    }
    
    setIsLoading(true);
    setErrorMsg('');
    
    // Smooth high-fidelity authentic loading transition
    setTimeout(() => {
      setIsLoading(false);
      onLoginSuccess(email, selectedRole);
    }, 850);
  };

  return (
    <div className="min-h-screen bg-[#E7DBFC] flex flex-col items-center justify-center p-4 selection:bg-[#640DFB] selection:text-white relative overflow-hidden">
      {/* Repeating background lavender blueprint grid dot pattern */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-[0.25]"
        style={{ 
          backgroundImage: 'radial-gradient(#640DFB 1.5px, transparent 1.5px)', 
          backgroundSize: '24px 24px' 
        }} 
      />

      {/* Login Screen Frame */}
      <div className="w-full max-w-md bg-white border border-gray-900/10 rounded-[32px] p-6 sm:p-8 shadow-[0_25px_50px_-12px_rgba(100,13,251,0.15)] relative z-10 transition-all duration-300">
        
        {/* Banner Logo Symbol */}
        <div className="text-center mb-6">
          <div className="mx-auto w-12 h-12 bg-gradient-to-tr from-[#640DFB] to-[#9345FF] rounded-2xl flex items-center justify-center text-white shadow-md shadow-purple-200 mb-3 animate-pulse">
            <KeyRound className="w-5.5 h-5.5" />
          </div>
          <h1 className="text-2xl font-black text-gray-950 font-sans tracking-tight uppercase">
            Sign In To Workspace
          </h1>
          <p className="text-xs text-purple-900/50 uppercase font-mono tracking-widest mt-1">
            interactive design & diagnostic sandbox
          </p>
        </div>

        {/* Diagnostic Role Quick Selection Chips */}
        <div className="mb-6 select-none">
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono mb-2">
            Select Preview Profile:
          </label>
          <div className="grid grid-cols-3 gap-2">
            
            <button
              type="button"
              onClick={() => handlePresetFill(defaultEmail, 'reviewer')}
              className={`px-3 py-2 rounded-xl text-center transition-all border shrink-0 text-[10.5px] font-bold capitalize cursor-pointer ${
                selectedRole === 'reviewer'
                  ? 'bg-violet-50 text-[#640DFB] border-[#640DFB] shadow-sm'
                  : 'bg-gray-50 hover:bg-gray-100 text-gray-500 border-gray-200/60'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5 mx-auto mb-1 opacity-75" />
              <span>Reviewer</span>
            </button>

            <button
              type="button"
              onClick={() => handlePresetFill('developer@ai-sandbox.dev', 'developer')}
              className={`px-3 py-2 rounded-xl text-center transition-all border shrink-0 text-[10.5px] font-bold capitalize cursor-pointer ${
                selectedRole === 'developer'
                  ? 'bg-violet-50 text-[#640DFB] border-[#640DFB] shadow-sm'
                  : 'bg-gray-50 hover:bg-gray-100 text-gray-500 border-gray-200/60'
              }`}
            >
              <Terminal className="w-3.5 h-3.5 mx-auto mb-1 opacity-75" />
              <span>Developer</span>
            </button>

            <button
              type="button"
              onClick={() => handlePresetFill('craft.designer@ai-sandbox.dev', 'designer')}
              className={`px-3 py-2 rounded-xl text-center transition-all border shrink-0 text-[10.5px] font-bold capitalize cursor-pointer ${
                selectedRole === 'designer'
                  ? 'bg-violet-50 text-[#640DFB] border-[#640DFB] shadow-sm'
                  : 'bg-gray-50 hover:bg-gray-100 text-gray-500 border-gray-200/60'
              }`}
            >
              <Compass className="w-3.5 h-3.5 mx-auto mb-1 opacity-75" />
              <span>Designer</span>
            </button>

          </div>
        </div>

        {/* Input Credential Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Email input field */}
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono mb-1.5 pl-1">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 pointer-events-none">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter workspace email"
                className="w-full bg-[#F0F2F5] text-gray-800 placeholder-gray-400 text-xs rounded-xl pl-9.5 pr-4 py-3 border border-transparent focus:outline-none focus:bg-white focus:border-[#640DFB]/30 transition-all font-sans"
              />
            </div>
          </div>

          {/* Password field */}
          <div>
            <div className="flex justify-between items-center mb-1.5 pl-1">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono">
                Access Token / Crypt-Pin
              </label>
              <span className="text-[10px] text-purple-900/40 font-mono select-none">Mock Mode</span>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 pointer-events-none">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password pattern"
                className="w-full bg-[#F0F2F5] text-gray-800 placeholder-gray-400 text-xs rounded-xl pl-9.5 pr-10 py-3 border border-transparent focus:outline-none focus:bg-white focus:border-[#640DFB]/30 transition-all font-sans"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="text-rose-600 text-[11px] font-semibold bg-rose-50 border border-rose-100 p-2.5 rounded-xl block">
              {errorMsg}
            </div>
          )}

          {/* Submit Signin Trigger Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#640DFB] hover:bg-[#520bc7] disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-xs font-bold py-3.5 rounded-xl transition-all shadow-md shadow-violet-100 uppercase tracking-widest relative overflow-hidden flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                <span>Authenticating Token...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Launch Interactive Specs</span>
              </>
            )}
          </button>

        </form>

        {/* Footer info box containing default credential metrics for convenience */}
        <div className="mt-6 pt-5 border-t border-gray-100/80 text-center select-none">
          <p className="text-[10.5px] text-gray-400 leading-relaxed">
            Using active target workspace credential preset:
            <span className="block text-gray-800 font-extrabold mt-1 font-mono">{defaultEmail}</span>
          </p>
        </div>

      </div>

      {/* Micro copyright footer */}
      <footer className="mt-8 relative z-10 text-center select-none">
        <p className="text-[10px] font-mono text-purple-900/40 uppercase tracking-widest">
          Secured Sandbox Terminal • UTC 2026
        </p>
      </footer>
    </div>
  );
}
