"use client";

import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import { Lock, Mail, Loader2, ArrowRight, User, Phone } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Novos estados para cadastro
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');

  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const router = useRouter();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isSignUp) {
        // CADASTRO: Envia Email, Senha e METADADOS (Nome e Telefone)
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              phone: phone
            }
          }
        });
        if (error) throw error;
        alert('Cadastro realizado! Faça login para continuar.');
        setIsSignUp(false); // Volta para tela de login
      } else {
        // LOGIN
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        router.push('/');
      }
    } catch (error: any) {
      alert(error.message || 'Erro na autenticação');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400 mb-2">
            Sales Analytics
          </h1>
          <p className="text-slate-400">
            {isSignUp ? 'Crie sua conta profissional' : 'Bem-vindo de volta, gestor.'}
          </p>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          
          {/* Campos EXTRAS só aparecem no cadastro */}
          {isSignUp && (
            <>
              <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                <label className="text-sm text-slate-300 ml-1">Nome Completo</label>
                <div className="relative">
                  <User className="absolute left-3 top-3 text-slate-500" size={18} />
                  <input
                    type="text"
                    required={isSignUp}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2.5 pl-10 text-slate-100 focus:border-emerald-500 outline-none"
                    placeholder="Seu Nome"
                  />
                </div>
              </div>

              <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                <label className="text-sm text-slate-300 ml-1">WhatsApp</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 text-slate-500" size={18} />
                  <input
                    type="tel"
                    required={isSignUp}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2.5 pl-10 text-slate-100 focus:border-emerald-500 outline-none"
                    placeholder="(00) 00000-0000"
                  />
                </div>
              </div>
            </>
          )}

          <div className="space-y-2">
            <label className="text-sm text-slate-300 ml-1">E-mail Corporativo</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 text-slate-500" size={18} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2.5 pl-10 text-slate-100 focus:border-emerald-500 outline-none"
                placeholder="nome@empresa.com"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm text-slate-300 ml-1">Senha</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 text-slate-500" size={18} />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2.5 pl-10 text-slate-100 focus:border-emerald-500 outline-none"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3 rounded-lg transition-all flex items-center justify-center gap-2 mt-6 disabled:opacity-50 shadow-lg shadow-emerald-900/20"
          >
            {loading ? <Loader2 className="animate-spin" /> : <ArrowRight size={20} />}
            {isSignUp ? 'Finalizar Cadastro' : 'Acessar Dashboard'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-slate-400 text-sm hover:text-emerald-400 transition-colors"
          >
            {isSignUp ? 'Já tem conta? Fazer Login' : 'Não tem conta? Cadastre-se agora'}
          </button>
        </div>
      </div>
    </div>
  );
}