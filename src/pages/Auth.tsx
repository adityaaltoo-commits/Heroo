import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { User, Mail, Lock, ArrowRight, Github, Chrome, LogOut, Shield } from 'lucide-react';
import { cn } from '../lib/utils';
import { useCart } from '../context/CartContext';
import { Link, useNavigate } from 'react-router-dom';

const Auth = () => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const { user, login, signOut, isAdmin } = useCart();
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    await login();
    navigate('/');
  };

  if (user) {
    return (
      <div className="pt-32 pb-20 px-6 min-h-screen flex items-center justify-center bg-gray-50 dark:bg-black/95">
        <div className="max-w-md w-full bg-white dark:bg-white/5 p-8 md:p-12 border border-black/5 dark:border-white/5 shadow-2xl relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-neon-blue" />
          <div className="text-center mb-10">
            <div className="w-20 h-20 bg-neon-blue/10 rounded-full flex items-center justify-center mx-auto mb-6">
              {user.photoURL ? (
                <img src={user.photoURL} alt="" className="w-full h-full rounded-full object-cover" />
              ) : (
                <User size={40} className="text-neon-blue" />
              )}
            </div>
            <h1 className="font-orbitron text-2xl font-black tracking-tighter uppercase mb-2">
              {user.displayName || 'REBEL'}
            </h1>
            <p className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">
              {user.email}
            </p>
          </div>

          <div className="space-y-4">
            {isAdmin && (
              <Link to="/admin" className="w-full flex items-center justify-center gap-3 py-4 bg-black dark:bg-neon-blue text-white dark:text-black font-bold tracking-widest hover:scale-105 transition-all">
                <Shield size={18} /> ACCESS ADMIN PANEL
              </Link>
            )}
            <button 
              onClick={signOut}
              className="w-full flex items-center justify-center gap-3 py-4 border border-black/10 dark:border-white/10 font-bold tracking-widest hover:bg-red-500 hover:text-white transition-all"
            >
              <LogOut size={18} /> LOGOUT
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-20 px-6 min-h-screen flex items-center justify-center bg-gray-50 dark:bg-black/95">
      <div className="max-w-md w-full">
        <div className="bg-white dark:bg-white/5 p-8 md:p-12 border border-black/5 dark:border-white/5 shadow-2xl relative overflow-hidden">
          {/* Neon Accent */}
          <div className="absolute top-0 left-0 w-full h-1 bg-neon-blue" />
          
          <div className="text-center mb-10">
            <h1 className="font-orbitron text-3xl font-black tracking-tighter uppercase mb-2 dark:text-white">
              JOIN THE REBELLION
            </h1>
            <p className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">
              INITIALIZE YOUR IDENTITY
            </p>
          </div>

          <div className="space-y-8">
            <div className="p-6 bg-neon-blue/5 border border-neon-blue/20 rounded-lg text-center">
              <p className="text-xs text-neon-blue font-bold tracking-widest leading-relaxed uppercase">
                WE CURRENTLY ONLY SUPPORT GOOGLE AUTHENTICATION FOR MAXIMUM SECURITY AND SEAMLESS ACCESS.
              </p>
            </div>

            <button 
              onClick={handleGoogleLogin}
              className="w-full flex items-center justify-center gap-3 py-4 bg-black dark:bg-neon-blue text-white dark:text-black font-bold tracking-widest hover:scale-105 transition-all group"
            >
              <Chrome size={20} className="group-hover:rotate-12 transition-transform" /> 
              CONTINUE WITH GOOGLE
            </button>
          </div>

          <div className="mt-12 pt-8 border-t border-black/5 dark:border-white/5 text-center">
            <p className="text-[9px] text-black/40 dark:text-white/40 tracking-[0.2em] uppercase leading-loose">
              BY CONTINUING, YOU AGREE TO OUR <br />
              <Link to="/privacy" className="text-neon-blue hover:underline">TERMS OF SERVICE</Link> & <Link to="/privacy" className="text-neon-blue hover:underline">PRIVACY POLICY</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
