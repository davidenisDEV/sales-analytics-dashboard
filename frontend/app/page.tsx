"use client";

import { useEffect, useState, useRef } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import { toPng } from "html-to-image"; // <--- Biblioteca nova importada aqui
import { 
  DollarSign, ShoppingBag, TrendingUp, UploadCloud, Loader2, 
  FileDown, PieChart as PieIcon, BarChart3, Radar, X 
} from "lucide-react";
import { CategoryChartContainer, HourlyAreaChart } from "./components/Charts";

export default function Dashboard() {
  // --- ESTADOS ---
  const [kpiData, setKpiData] = useState<any[]>([]);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  
  // Estado para Troca de Gráfico
  const [chartType, setChartType] = useState<'pie' | 'bar' | 'radar'>('pie');

  // Estado para Modais
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedKpi, setSelectedKpi] = useState<any>(null); // Dados do Drill-down
  const [exportModalOpen, setExportModalOpen] = useState(false);

  // Estado de Seleção para Exportação
  const [exportOptions, setExportOptions] = useState({
    kpis: true,
    charts: true
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- CARREGAMENTO DE DADOS ---
  const fetchData = async () => {
    try {
      const [salesRes, analyticsRes] = await Promise.all([
        axios.get("http://127.0.0.1:8000/sales"),
        axios.get("http://127.0.0.1:8000/analytics")
      ]);
      setKpiData(salesRes.data);
      setAnalyticsData(analyticsRes.data);
    } catch (error) {
      console.error(error);
      alert("Erro ao conectar com API");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  // --- UPLOAD ---
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", e.target.files[0]);

    try {
      await axios.post("http://127.0.0.1:8000/upload-csv/", formData);
      await fetchData();
      alert("Sucesso! Dashboard atualizado.");
    } catch (err) {
      alert("Erro no upload");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // --- DRILL DOWN (DETALHES DO KPI) ---
  const openKpiDetails = (title: string, type: 'revenue' | 'profit' | 'sales') => {
    // Filtra os top 10 itens baseados no tipo clicado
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

  // --- GERAÇÃO DE PDF (Versão Corrigida com html-to-image) ---
  const generatePDF = async () => {
    setExportModalOpen(false); // Fecha o modal
    setIsUploading(true); // Usa o loading do botão para feedback visual

    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const width = pdf.internal.pageSize.getWidth();
      
      // Título do PDF
      pdf.setFontSize(20);
      pdf.setTextColor(40);
      pdf.text("Relatório de Vendas - Dashboard", 10, 15);
      pdf.setFontSize(10);
      pdf.setTextColor(100);
      pdf.text(`Gerado em: ${new Date().toLocaleString()}`, 10, 22);

      let currentY = 30;

      // 1. Captura KPIs se selecionado
      if (exportOptions.kpis) {
        const kpiElement = document.getElementById("report-kpis");
        if (kpiElement) {
          // toPng gera a imagem respeitando as cores modernas (lab/oklch) do Tailwind
          const dataUrl = await toPng(kpiElement, { backgroundColor: '#0f172a' });
          
          const imgProps = pdf.getImageProperties(dataUrl);
          const pdfHeight = (imgProps.height * width) / imgProps.width;
          
          pdf.setFontSize(14);
          pdf.setTextColor(0);
          pdf.text("Resumo de Performance (KPIs)", 10, currentY);
          pdf.addImage(dataUrl, 'PNG', 0, currentY + 5, width, pdfHeight);
          currentY += pdfHeight + 20;
        }
      }

      // 2. Captura Gráficos se selecionado
      if (exportOptions.charts) {
        const chartElement = document.getElementById("report-charts");
        if (chartElement) {
          const dataUrl = await toPng(chartElement, { backgroundColor: '#0f172a' });
          
          const imgProps = pdf.getImageProperties(dataUrl);
          const pdfHeight = (imgProps.height * width) / imgProps.width;

          // Se não couber na página, cria uma nova
          if (currentY + pdfHeight > 280) { 
            pdf.addPage(); 
            currentY = 10; 
          } 
          
          pdf.setFontSize(14);
          pdf.setTextColor(0);
          pdf.text("Análise Gráfica", 10, currentY);
          pdf.addImage(dataUrl, 'PNG', 0, currentY + 5, width, pdfHeight);
        }
      }

      pdf.save("relatorio-vendas.pdf");
      
    } catch (error) {
      console.error("Erro ao gerar PDF:", error);
      alert("Erro ao gerar o PDF. Verifique o console.");
    } finally {
      setIsUploading(false); // Remove o loading
    }
  };


  if (loading) return <div className="flex h-screen bg-slate-950 items-center justify-center text-white"><Loader2 className="animate-spin" /></div>;

  // Cálculos Básicos
  const totalRevenue = kpiData.reduce((acc, curr: any) => acc + curr.total_sale, 0);
  const totalProfit = kpiData.reduce((acc, curr: any) => acc + curr.total_profit, 0);
  const totalSalesCount = kpiData.length;
  const margin = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : "0";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        
        <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept=".csv" />

        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">Sales Analytics</h1>
            <p className="text-slate-400 text-sm mt-1">Dashboard Gerencial</p>
          </div>
          
          <div className="flex gap-3">
             <button onClick={() => setExportModalOpen(true)} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-blue-400 rounded-lg flex items-center gap-2 text-sm border border-slate-700 hover:border-blue-400 transition-colors">
              <FileDown size={16} /> Exportar Relatório
            </button>
            <button onClick={() => fileInputRef.current?.click()} disabled={isUploading} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg flex items-center gap-2 text-sm disabled:opacity-50 transition-transform active:scale-95">
              {isUploading ? <Loader2 className="animate-spin" size={16} /> : <UploadCloud size={16} />} Importar CSV
            </button>
          </div>
        </div>

        {/* KPIS SECTION (ID usado pelo PDF) */}
        <div id="report-kpis" className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <KpiCard 
            title="Faturamento Total" 
            value={`R$ ${totalRevenue.toLocaleString('pt-BR', {minimumFractionDigits: 2})}`} 
            icon={<DollarSign className="text-emerald-400" />} 
            onClick={() => openKpiDetails("Maiores Vendas (Receita)", "revenue")}
          />
          <KpiCard 
            title="Lucro Líquido" 
            value={`R$ ${totalProfit.toLocaleString('pt-BR', {minimumFractionDigits: 2})}`} 
            icon={<TrendingUp className="text-blue-400" />} 
            onClick={() => openKpiDetails("Vendas Mais Lucrativas", "profit")}
          />
          <KpiCard title="Margem Média" value={`${margin}%`} icon={<TrendingUp className="text-yellow-400" />} />
          <KpiCard 
            title="Total Transações" 
            value={totalSalesCount} 
            icon={<ShoppingBag className="text-purple-400" />} 
            onClick={() => openKpiDetails("Últimas Vendas", "sales")}
          />
        </div>

        {/* CHARTS SECTION (ID usado pelo PDF) */}
        {analyticsData && (
            <div id="report-charts" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <HourlyAreaChart data={analyticsData.hourly_data} />
                
                {/* Container do Gráfico de Categorias com Botões */}
                <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 h-full flex flex-col">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-slate-100 font-semibold flex items-center gap-2">
                      <span className="w-1 h-6 bg-emerald-500 rounded-full"></span>
                      Vendas por Categoria
                    </h3>
                    {/* Botões de Troca */}
                    <div className="flex bg-slate-800 rounded-lg p-1">
                      <button onClick={() => setChartType('pie')} className={`p-2 rounded ${chartType === 'pie' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white transition-colors'}`} title="Pizza"><PieIcon size={16}/></button>
                      <button onClick={() => setChartType('bar')} className={`p-2 rounded ${chartType === 'bar' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white transition-colors'}`} title="Barras"><BarChart3 size={16}/></button>
                      <button onClick={() => setChartType('radar')} className={`p-2 rounded ${chartType === 'radar' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white transition-colors'}`} title="Radar"><Radar size={16}/></button>
                    </div>
                  </div>
                  
                  <div className="h-72 w-full flex-1">
                    <CategoryChartContainer data={analyticsData.category_data} type={chartType} />
                  </div>
                </div>
            </div>
        )}

        {/* MODAL DE DETALHES (DRILL DOWN) */}
        {modalOpen && selectedKpi && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-slate-900 w-full max-w-2xl rounded-2xl border border-slate-700 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
              <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-800/50">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <TrendingUp size={20} className="text-emerald-400" /> {selectedKpi.title}
                </h3>
                <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white transition-colors"><X /></button>
              </div>
              <div className="p-6 max-h-[60vh] overflow-y-auto custom-scrollbar">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="text-slate-400 text-sm border-b border-slate-700">
                      <th className="pb-3 font-medium pl-2">Produto</th>
                      <th className="pb-3 font-medium">Categ.</th>
                      <th className="pb-3 font-medium text-right">Qtd</th>
                      <th className="pb-3 font-medium text-right pr-2">Total (R$)</th>
                    </tr>
                  </thead>
                  <tbody className="text-slate-200">
                    {selectedKpi.data.map((item: any, idx: number) => (
                      <tr key={idx} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                        <td className="py-3 pl-2 text-sm font-medium">{item.product_name}</td>
                        <td className="py-3 text-xs text-slate-400">{item.category}</td>
                        <td className="py-3 text-sm text-right">{item.quantity}</td>
                        <td className="py-3 pr-2 text-sm text-right font-mono text-emerald-400">
                           {item.total_sale.toLocaleString('pt-BR', {minimumFractionDigits: 2})}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="text-xs text-slate-500 mt-4 text-center">Exibindo os top 10 registros mais relevantes para este indicador.</p>
              </div>
            </div>
          </div>
        )}

        {/* MODAL DE EXPORTAÇÃO */}
        {exportModalOpen && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-slate-900 w-full max-w-md rounded-2xl border border-slate-700 p-6 shadow-2xl animate-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-white">Exportar Relatório PDF</h3>
                <button onClick={() => setExportModalOpen(false)} className="text-slate-400 hover:text-white"><X size={20}/></button>
              </div>
              <p className="text-slate-400 text-sm mb-6">Selecione os módulos que deseja incluir no documento.</p>
              
              <div className="space-y-3 mb-8">
                <label className="flex items-center gap-3 p-3 rounded-lg border border-slate-700 cursor-pointer hover:bg-slate-800 transition-colors group">
                  <input type="checkbox" checked={exportOptions.kpis} onChange={(e) => setExportOptions({...exportOptions, kpis: e.target.checked})} className="w-5 h-5 accent-emerald-500 rounded cursor-pointer" />
                  <span className="text-slate-200 group-hover:text-white transition-colors">Resumo de KPIs (Cartões)</span>
                </label>
                <label className="flex items-center gap-3 p-3 rounded-lg border border-slate-700 cursor-pointer hover:bg-slate-800 transition-colors group">
                  <input type="checkbox" checked={exportOptions.charts} onChange={(e) => setExportOptions({...exportOptions, charts: e.target.checked})} className="w-5 h-5 accent-emerald-500 rounded cursor-pointer" />
                  <span className="text-slate-200 group-hover:text-white transition-colors">Gráficos Analíticos</span>
                </label>
              </div>

              <div className="flex gap-3">
                <button onClick={() => setExportModalOpen(false)} className="flex-1 py-2.5 text-slate-300 hover:text-white border border-slate-700 rounded-lg transition-colors hover:bg-slate-800">Cancelar</button>
                <button onClick={generatePDF} className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition-colors shadow-lg shadow-emerald-900/20">
                  Gerar PDF
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

// Card com suporte a Click e Efeitos de Hover
function KpiCard({ title, value, icon, onClick }: { title: string, value: string | number, icon: any, onClick?: () => void }) {
  return (
    <div 
      onClick={onClick}
      className={`bg-slate-900 p-6 rounded-xl border border-slate-800 shadow-lg shadow-slate-950/50 transition-all duration-300 relative group overflow-hidden
        ${onClick ? 'cursor-pointer hover:border-emerald-500/50 hover:shadow-emerald-900/10 active:scale-95' : ''}`}
    >
      <div className="flex items-center justify-between mb-4 relative z-10">
        <h3 className="text-slate-400 font-medium text-xs uppercase tracking-wider group-hover:text-emerald-400 transition-colors">{title}</h3>
        <div className="p-2 bg-slate-800/50 rounded-lg ring-1 ring-slate-700/50 group-hover:bg-slate-800 transition-colors">{icon}</div>
      </div>
      <p className="text-2xl font-bold text-slate-100 relative z-10">{value}</p>
      
      {/* Indicador de Clique */}
      {onClick && (
        <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-blue-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
      )}
      {onClick && <p className="text-[10px] text-emerald-500/70 mt-2 font-medium tracking-wide opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0">CLIQUE PARA DETALHES</p>}
    </div>
  );
}