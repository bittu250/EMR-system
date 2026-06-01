import React, { useState } from 'react';
import { useEMR } from '@/contexts/EMRContext';
import { Stethoscope, Shield, FileCheck, Activity, ArrowRight, Eye, EyeOff } from 'lucide-react';

export default function LoginScreen() {
  const { login } = useEMR();
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSignup, setIsSignup] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError('Please enter your name'); return; }
    if (!password.trim()) { setError('Please enter a password'); return; }
    if (password.length < 4) { setError('Password must be at least 4 characters'); return; }
    login(name.trim(), password);
  };

  const features = [
    { icon: <FileCheck size={20} />, title: 'Complete Documentation', desc: 'Enforce 100% medical history completeness with real-time validation' },
    { icon: <Activity size={20} />, title: 'HL7 FHIR R4', desc: 'Automatic conversion to interoperable FHIR resources' },
    { icon: <Shield size={20} />, title: 'Structured Data', desc: 'Multi-step wizard ensures no field is ever missed' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-1 flex-col justify-center px-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-blue-600/10 via-transparent to-transparent" />
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center shadow-xl shadow-blue-600/30">
              <Stethoscope size={28} className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">MedRecord</h1>
              <p className="text-blue-300 text-sm">FHIR R4 Electronic Medical Records</p>
            </div>
          </div>
          <h2 className="text-4xl font-bold text-white leading-tight mb-4">
            Comparative Analysis of<br />
            <span className="text-blue-400">Medical Documentation</span><br />
            Completeness
          </h2>
          <p className="text-slate-400 text-lg mb-10 max-w-lg">
            A structured digital system with HL7 FHIR integration that enforces mandatory completion of all medical history fields.
          </p>
          <div className="space-y-5">
            {features.map((f, i) => (
              <div key={i} className="flex items-start gap-4 group">
                <div className="w-10 h-10 bg-blue-600/20 rounded-xl flex items-center justify-center text-blue-400 group-hover:bg-blue-600/30 transition-colors flex-shrink-0">
                  {f.icon}
                </div>
                <div>
                  <h3 className="text-white font-semibold text-sm">{f.title}</h3>
                  <p className="text-slate-400 text-sm">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        {/* Decorative elements */}
        <div className="absolute bottom-10 left-16 text-slate-700 text-xs font-mono">
          {"{"} resourceType: "Patient", meta: {"{"} profile: ["hl7.org/fhir/R4"] {"}"} {"}"}
        </div>
      </div>

      {/* Right panel - Login form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-11 h-11 bg-blue-600 rounded-xl flex items-center justify-center">
              <Stethoscope size={22} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">MedRecord</h1>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl">
            <h2 className="text-2xl font-bold text-white mb-1">
              {isSignup ? 'Create Account' : 'Welcome Back'}
            </h2>
            <p className="text-slate-400 text-sm mb-6">
              {isSignup ? 'Register as a healthcare provider' : 'Sign in to access the EMR system'}
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => { setName(e.target.value); setError(''); }}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
                  placeholder="Dr. Jane Smith"
                />
              </div>

              {isSignup && (
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Email</label>
                  <input
                    type="email"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
                    placeholder="doctor@hospital.org"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => { setPassword(e.target.value); setError(''); }}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all pr-12"
                    placeholder="Enter password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {isSignup && (
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Specialty</label>
                  <select className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all">
                    <option value="" className="bg-slate-800">Select specialty</option>
                    <option value="general" className="bg-slate-800">General Practice</option>
                    <option value="internal" className="bg-slate-800">Internal Medicine</option>
                    <option value="surgery" className="bg-slate-800">Surgery</option>
                    <option value="pediatrics" className="bg-slate-800">Pediatrics</option>
                    <option value="cardiology" className="bg-slate-800">Cardiology</option>
                    <option value="neurology" className="bg-slate-800">Neurology</option>
                  </select>
                </div>
              )}

              {error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-2.5 text-red-400 text-sm">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-blue-600/25 hover:shadow-blue-500/30"
              >
                {isSignup ? 'Create Account' : 'Sign In'}
                <ArrowRight size={18} />
              </button>
            </form>

            <div className="mt-5 text-center">
              <button
                onClick={() => { setIsSignup(!isSignup); setError(''); }}
                className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
              >
                {isSignup ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
              </button>
            </div>
          </div>

          <p className="text-center text-slate-600 text-xs mt-6">
            Health Informatics Research Project &middot; HL7 FHIR R4 Compliant
          </p>
        </div>
      </div>
    </div>
  );
}
