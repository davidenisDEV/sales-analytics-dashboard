"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import { 
  User, Moon, Sun, Bell, Lock, Save, ArrowLeft, Loader2, CheckCircle, Phone 
} from "lucide-react";

export default function ProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<any>(null);

  // Estados do Formulário
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState(""); // NOVO: Estado para o Telefone
  const [theme, setTheme] = useState("dark");
  const [notifications, setNotifications] = useState(true);
  
  // Estado para troca de senha
  const [newPassword, setNewPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");

  // 1. Carregar dados do Perfil
  useEffect(() => {
    const getProfile = async () => {
      // Verifica autenticação
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }
      setUser(user);

      // Busca dados da tabela 'profiles'
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (data) {
        setFullName(data.full_name || "");
        setPhone(data.phone || ""); // Carrega o telefone do banco
        setTheme(data.theme_preference || "dark");
        setNotifications(data.notifications_enabled);
        
        // Aplica o tema visualmente ao carregar para evitar "flash"
        applyTheme(data.theme_preference);
      }
      setLoading(false);
    };

    getProfile();
  }, [router]);

  // Função auxiliar para aplicar tema no HTML
  const applyTheme = (themeName: string) => {
    const root = document.documentElement;
    if (themeName === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  };

  // 2. Salvar Alterações
  const handleSave = async () => {
    setSaving(true);
    try {
      // Atualiza tabela profiles
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: fullName,
          phone: phone, // Salva o telefone novo
          theme_preference: theme,
          notifications_enabled: notifications,
          updated_at: new Date(),
        })
        .eq('id', user.id);

      if (error) throw error;

      // Se tiver senha nova, atualiza no Auth
      if (newPassword) {
        const { error: passError } = await supabase.auth.updateUser({ password: newPassword });
        if (passError) throw passError;
        setPasswordMessage("Senha atualizada com sucesso!");
        setNewPassword(""); // Limpa campo
      }

      applyTheme(theme); // Garante a aplicação do tema na hora
      alert("Perfil atualizado com sucesso!");
    } catch (error: any) {
      console.error(error);
      alert("Erro ao atualizar: " + error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300 p-6 font-sans">
      <div className="max-w-2xl mx-auto space-y-6">
        
        {/* Header com Voltar */}
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => router.push("/")} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-colors">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Meu Perfil</h1>
        </div>

        {/* Card Principal */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 border border-slate-200 dark:border-slate-800 shadow-xl">
          
          {/* Foto e Email */}
          <div className="flex items-center gap-4 mb-8 border-b border-slate-200 dark:border-slate-800 pb-8">
            <div className="h-16 w-16 bg-gradient-to-br from-emerald-500 to-blue-500 rounded-full flex items-center justify-center text-2xl font-bold text-white uppercase shadow-lg">
              {fullName ? fullName[0] : user.email[0]}
            </div>
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">Conta autenticada</p>
              <p className="text-lg font-medium text-slate-900 dark:text-white">{user.email}</p>
            </div>
          </div>

          <div className="space-y-6">
            
            {/* Nome de Exibição */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <User size={16} /> Nome de Exibição
              </label>
              <input 
                type="text" 
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg p-3 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                placeholder="Como você quer ser chamado?"
              />
            </div>

            {/* WhatsApp / Telefone */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <Phone size={16} /> WhatsApp
              </label>
              <input 
                type="tel" 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg p-3 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                placeholder="(00) 00000-0000"
              />
              <p className="text-xs text-slate-500">Usado para enviar relatórios rápidos via WhatsApp.</p>
            </div>

            {/* Aparência (Dark/Light) */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                {theme === 'dark' ? <Moon size={16} /> : <Sun size={16} />} Aparência
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => setTheme('light')}
                  className={`p-3 rounded-lg border flex items-center justify-center gap-2 transition-all ${theme === 'light' ? 'bg-emerald-100 border-emerald-500 text-emerald-700' : 'bg-slate-100 dark:bg-slate-950 border-slate-300 dark:border-slate-800 text-slate-500'}`}
                >
                  <Sun size={18} /> Claro
                </button>
                <button 
                  onClick={() => setTheme('dark')}
                  className={`p-3 rounded-lg border flex items-center justify-center gap-2 transition-all ${theme === 'dark' ? 'bg-slate-800 border-emerald-500 text-emerald-400' : 'bg-slate-100 dark:bg-slate-950 border-slate-300 dark:border-slate-800 text-slate-500'}`}
                >
                  <Moon size={18} /> Escuro
                </button>
              </div>
            </div>

            {/* Notificações */}
            <div className="flex items-center justify-between p-4 bg-slate-100 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <Bell size={20} className="text-slate-500" />
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">Notificações por Email</p>
                  <p className="text-xs text-slate-500">Receber resumos semanais de vendas</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" checked={notifications} onChange={(e) => setNotifications(e.target.checked)} className="sr-only peer" />
                <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
              </label>
            </div>

            {/* Alterar Senha */}
            <div className="space-y-2 pt-4 border-t border-slate-200 dark:border-slate-800">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <Lock size={16} /> Alterar Senha
              </label>
              <input 
                type="password" 
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg p-3 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                placeholder="Digite a nova senha para alterar"
              />
              {passwordMessage && <p className="text-emerald-500 text-xs flex items-center gap-1"><CheckCircle size={12}/> {passwordMessage}</p>}
            </div>

          </div>

          {/* Botão Salvar */}
          <button 
            onClick={handleSave}
            disabled={saving}
            className="w-full mt-8 bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/20 disabled:opacity-50 active:scale-95"
          >
            {saving ? <Loader2 className="animate-spin" /> : <Save size={20} />}
            Salvar Alterações
          </button>

        </div>
      </div>
    </div>
  );
}