"use client";

import { useEffect, useState, useRef } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import { toPng } from "html-to-image";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { 
  DollarSign, ShoppingBag, TrendingUp, UploadCloud, Loader2, 
  FileDown, PieChart as PieIcon, BarChart3, Radar, X, UserCircle, LogOut, Phone 
} from "lucide-react";
import { CategoryChartContainer, HourlyAreaChart } from "./components/Charts";

export default function Dashboard() {
  const [kpiData, setKpiData] = useState<any[]>([]);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null); // NOVO: Guarda o perfil (Nome, Tema)
  
  const router = useRouter();

  const [chartType, setChartType] = useState<'pie' | 'bar' | 'radar'>('pie');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedKpi, setSelectedKpi] = useState<any>(null);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  
  // Opções de Exportação
  const [exportOptions, setExportOptions] = useState({ 
    kpis: true, 
    charts: true,
    whatsapp: false // NOVO: Opção de WhatsApp
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- BUSCA DADOS E PERFIL ---
  useEffect(() => {
    const init = async () => {
      // 1. Pega Sessão Auth
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        router.push('/login');
        return;
      }
      setUser(session.user);

      // 2. Busca PERFIL no Banco (Para pegar o Nome Atualizado e Tema)
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();
      
      if (profileData) {
        setProfile(profileData);
        // Aplica o tema salvo no banco ao carregar
        if (profileData.theme_preference === 'dark') {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      }

      // 3. Busca Dados da API Python
      try {
        const [salesRes, analyticsRes] = await Promise.all([
          axios.get("http://127.0.0.1:8000/sales"),
          axios.get("http://127.0.0.1:8000/analytics")
        ]);
        setKpiData(salesRes.data);
        setAnalyticsData(analyticsRes.data);
      } catch (error) {
        console.error("Erro dados:", error);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [router]);

  // --- AÇÕES ---

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0] || !user) return;
    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", e.target.files[0]);
    formData.append("user_id", user.id); 

    try {
      await axios.post("http://127.0.0.1:8000/upload-csv/", formData);
      // Refresh simples recarregando a página para garantir atualização total
      window.location.reload(); 
    } catch (err) {
      alert("Erro ao enviar arquivo.");
      setIsUploading(false);
    }
  };

  const generateReport = async () => {
    setExportModalOpen(false);
    setIsUploading(true);

    // Cálculos para o texto
    const totalRevenue = kpiData.reduce((acc, curr: any) => acc + curr.total_sale, 0);
    const totalProfit = kpiData.reduce((acc, curr: any) => acc + curr.total_profit, 0);

    try {
      // GERAÇÃO DO PDF (Download Local)
      const pdf = new jsPDF('p', 'mm', 'a4');
      const width = pdf.internal.pageSize.getWidth();
      
      pdf.setFontSize(20);
      pdf.setTextColor(40);
      pdf.text(`Relatório Executivo - ${profile?.full_name || user.email}`, 10, 15);
      pdf.setFontSize(10);
      pdf.text(`Data: ${new Date().toLocaleDateString()}`, 10, 22);

      let currentY = 30;

      if (exportOptions.kpis) {
        const kpiElement = document.getElementById("report-kpis");
        if (kpiElement) {
          const dataUrl = await toPng(kpiElement, { backgroundColor: '#0f172a' });
          const imgProps = pdf.getImageProperties(dataUrl);
          const pdfHeight = (imgProps.height * width) / imgProps.width;
          pdf.text("Performance Financeira", 10, currentY);
          pdf.addImage(dataUrl, 'PNG', 0, currentY + 5, width, pdfHeight);
          currentY += pdfHeight + 20;
        }
      }

      if (exportOptions.charts) {
        const chartElement = document.getElementById("report-charts");
        if (chartElement) {
          const dataUrl = await toPng(chartElement, { backgroundColor: '#0f172a' });
          const imgProps = pdf.getImageProperties(dataUrl);
          const pdfHeight = (imgProps.height * width) / imgProps.width;
          if (currentY + pdfHeight > 280) { pdf.addPage(); currentY = 10; }
          pdf.text("Análise de Dados", 10, currentY);
          pdf.addImage(dataUrl, 'PNG', 0, currentY + 5, width, pdfHeight);
        }
      }

      pdf.save("relatorio-vendas.pdf");

      // ENVIO PARA WHATSAPP (Se marcado)
      if (exportOptions.whatsapp && profile?.phone) {
        // Formata mensagem de texto
        const message = `📊 *Resumo de Vendas - Sales Analytics*\n\n` +
          `👤 Gestor: ${profile.full_name}\n` +
          `💰 Faturamento: R$ ${totalRevenue.toFixed(2)}\n` +
          `📈 Lucro Líquido: R$ ${totalProfit.toFixed(2)}\n\n` +
          `_O relatório PDF completo foi baixado no seu dispositivo._`;
        
        // Remove caracteres não numéricos do telefone
        const cleanPhone = profile.phone.replace(/\D/g, '');
        const whatsappUrl = `https://wa.me/55${cleanPhone}?text=${encodeURIComponent(message)}`;
        
        window.open(whatsappUrl, '_blank');
      } else if (exportOptions.whatsapp && !profile?.phone) {
        alert("Para receber no WhatsApp, atualize seu número no Perfil.");
      }

    } catch (error) {
      console.error(error);
      alert("Erro ao gerar relatório.");
    } finally {
      setIsUploading(false);
    }
  };

  // Funções Auxiliares (Drill Down)
  const openKpiDetails = (title: string, type: 'revenue' | 'profit' | 'sales') => {
    let details = [];
    if (type === 'sales') {
      details = [...kpiData].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 10);
    } else if (type === 'revenue') {
      details = [...kpiData].sort((a, b) => b.total_sale - a.total_sale).slice(0, 10);
    } else {
      details = [...kpiData].sort((a, b) => b.total_profit - a.total_profit).slice(0, 10);
    }
    setSelectedKpi({ title, type, data: details });
    setModalOpen(true);
  };

  if (loading || !user) return <div className="flex h-screen bg-slate-950 items-center justify-center"><Loader2 className="animate-spin text-emerald-500 w-10 h-10" /></div>;

  // Cálculos KPIs
  const totalRevenue = kpiData.reduce((acc, curr: any) => acc + curr.total_sale, 0);
  const totalProfit = kpiData.reduce((acc, curr: any) => acc + curr.total_profit, 0);
  const margin = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : "0";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        
        <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept=".csv" />

        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
              Sales Analytics
            </h1>
            <div className="flex items-center gap-2 mt-2 text-slate-400 text-sm bg-slate-900/50 py-1 px-3 rounded-full border border-slate-800 w-fit hover:border-emerald-500/50 transition-colors">
                <UserCircle size={16} className="text-emerald-500" />
                <span>Gestor: 
                    <button 
                        onClick={() => router.push('/profile')} 
                        className="text-slate-200 font-medium ml-1 hover:text-emerald-400 hover:underline transition-all"
                    >
                        {/* AQUI ESTA A CORREÇÃO: Mostra Nome se existir, senão Email */}
                        {profile?.full_name || user.email}
                    </button>
                </span>
            </div>
          </div>
          
          <div className="flex gap-3 items-center">
            <button onClick={() => setExportModalOpen(true)} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-blue-400 rounded-lg flex items-center gap-2 text-sm border border-slate-700 transition-colors">
              <FileDown size={16} /> Exportar
            </button>
            <button onClick={() => fileInputRef.current?.click()} disabled={isUploading} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg flex items-center gap-2 text-sm disabled:opacity-50 transition-transform active:scale-95 shadow-lg shadow-emerald-900/20">
              {isUploading ? <Loader2 className="animate-spin" size={16} /> : <UploadCloud size={16} />} Importar
            </button>
            <div className="h-8 w-px bg-slate-800 mx-2"></div>
            <button onClick={handleLogout} className="p-2 text-slate-500 hover:text-red-400 rounded-lg transition-colors"><LogOut size={20} /></button>
          </div>
        </div>

        {/* KPIs Section */}
        <div id="report-kpis" className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <KpiCard title="Faturamento" value={`R$ ${totalRevenue.toLocaleString('pt-BR', {minimumFractionDigits: 2})}`} icon={<DollarSign className="text-emerald-400" />} onClick={() => openKpiDetails("Receita", "revenue")} />
          <KpiCard title="Lucro Líquido" value={`R$ ${totalProfit.toLocaleString('pt-BR', {minimumFractionDigits: 2})}`} icon={<TrendingUp className="text-blue-400" />} onClick={() => openKpiDetails("Lucro", "profit")} />
          <KpiCard title="Margem" value={`${margin}%`} icon={<TrendingUp className="text-yellow-400" />} />
          <KpiCard title="Transações" value={kpiData.length} icon={<ShoppingBag className="text-purple-400" />} onClick={() => openKpiDetails("Vendas", "sales")} />
        </div>

        {/* Charts Section */}
        {analyticsData ? (
            <div id="report-charts" className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <HourlyAreaChart data={analyticsData.hourly_data} />
                <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 h-full flex flex-col shadow-lg">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-slate-100 font-semibold flex items-center gap-2"><span className="w-1 h-6 bg-emerald-500 rounded-full"></span> Categorias</h3>
                    <div className="flex bg-slate-800 rounded-lg p-1 border border-slate-700">
                      <button onClick={() => setChartType('pie')} className={`p-2 rounded ${chartType === 'pie' ? 'bg-slate-600 text-white' : 'text-slate-400'}`}><PieIcon size={16}/></button>
                      <button onClick={() => setChartType('bar')} className={`p-2 rounded ${chartType === 'bar' ? 'bg-slate-600 text-white' : 'text-slate-400'}`}><BarChart3 size={16}/></button>
                      <button onClick={() => setChartType('radar')} className={`p-2 rounded ${chartType === 'radar' ? 'bg-slate-600 text-white' : 'text-slate-400'}`}><Radar size={16}/></button>
                    </div>
                  </div>
                  <div className="h-72 w-full flex-1">
                    <CategoryChartContainer data={analyticsData.category_data} type={chartType} />
                  </div>
                </div>
            </div>
        ) : (
          <div className="h-64 flex items-center justify-center text-slate-500 border border-dashed border-slate-800 rounded-xl bg-slate-900/50">
            Nenhum dado disponível.
          </div>
        )}

        {/* MODAL DE DETALHES KPI */}
        {modalOpen && selectedKpi && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-in fade-in">
             <div className="bg-slate-900 w-full max-w-2xl rounded-2xl border border-slate-700 shadow-2xl overflow-hidden p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold text-white">{selectedKpi.title}</h3>
                  <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white"><X /></button>
                </div>
                <div className="max-h-[60vh] overflow-y-auto">
                  <table className="w-full text-left text-slate-300">
                    <tbody>
                      {selectedKpi.data.map((item:any, i:number) => (
                        <tr key={i} className="border-b border-slate-800">
                          <td className="py-2">{item.product_name}</td>
                          <td className="py-2 text-right">R$ {item.total_sale.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
             </div>
          </div>
        )}

        {/* MODAL DE EXPORTAÇÃO (Com Opção WhatsApp) */}
        {exportModalOpen && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-in fade-in">
            <div className="bg-slate-900 w-full max-w-md rounded-2xl border border-slate-700 p-6 shadow-2xl">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-white">Exportar Relatório</h3>
                <button onClick={() => setExportModalOpen(false)} className="text-slate-400 hover:text-white"><X size={20}/></button>
              </div>
              <div className="space-y-3 mb-8">
                <label className="flex items-center gap-3 p-3 rounded-lg border border-slate-700 cursor-pointer hover:bg-slate-800">
                  <input type="checkbox" checked={exportOptions.kpis} onChange={(e) => setExportOptions({...exportOptions, kpis: e.target.checked})} className="w-5 h-5 accent-emerald-500 rounded" />
                  <span className="text-slate-200">Resumo de KPIs</span>
                </label>
                <label className="flex items-center gap-3 p-3 rounded-lg border border-slate-700 cursor-pointer hover:bg-slate-800">
                  <input type="checkbox" checked={exportOptions.charts} onChange={(e) => setExportOptions({...exportOptions, charts: e.target.checked})} className="w-5 h-5 accent-emerald-500 rounded" />
                  <span className="text-slate-200">Gráficos Analíticos</span>
                </label>
                {/* CHECKBOX WHATSAPP */}
                <label className="flex items-center gap-3 p-3 rounded-lg border border-slate-700 cursor-pointer hover:bg-slate-800">
                  <input type="checkbox" checked={exportOptions.whatsapp} onChange={(e) => setExportOptions({...exportOptions, whatsapp: e.target.checked})} className="w-5 h-5 accent-emerald-500 rounded" />
                  <div className="flex flex-col">
                    <span className="text-slate-200 flex items-center gap-2"><Phone size={14} className="text-emerald-400"/> Receber via WhatsApp</span>
                    <span className="text-xs text-slate-500">Enviaremos um resumo para {profile?.phone || "seu número"}</span>
                  </div>
                </label>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setExportModalOpen(false)} className="flex-1 py-2 text-slate-300 border border-slate-700 rounded-lg">Cancelar</button>
                <button onClick={generateReport} className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium">
                  Confirmar
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

function KpiCard({ title, value, icon, onClick }: { title: string, value: string | number, icon: any, onClick?: () => void }) {
  return (
    <div onClick={onClick} className={`bg-slate-900 p-6 rounded-xl border border-slate-800 shadow-lg ${onClick ? 'cursor-pointer hover:border-emerald-500/50' : ''}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-slate-400 font-medium text-xs uppercase tracking-wider">{title}</h3>
        <div className="p-2 bg-slate-800/50 rounded-lg">{icon}</div>
      </div>
      <p className="text-2xl font-bold text-slate-100">{value}</p>
    </div>
  );
}