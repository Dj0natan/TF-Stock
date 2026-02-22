import React, { useState, useMemo } from 'react';
import { useInventory } from '../contexts/InventoryContext';
import { Package, AlertTriangle, DollarSign, TrendingUp, Sparkles, RefreshCw, Calendar, CreditCard, ShoppingBag, ArrowUpRight, Clock, Box, Activity, ChevronRight } from 'lucide-react';
import { generateStockInsights } from '../services/geminiService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, AreaChart, Area } from 'recharts';
import ReactMarkdown from 'react-markdown';
import { MovementType } from '../types';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const { getStats, products, movements, expirationAlertDays } = useInventory();
  const stats = getStats();
  const [insight, setInsight] = useState<string>('');
  const [isLoadingInsight, setIsLoadingInsight] = useState(false);
  const navigate = useNavigate();

  const handleGenerateInsight = async () => {
    setIsLoadingInsight(true);
    const result = await generateStockInsights(products, movements);
    setInsight(result);
    setIsLoadingInsight(false);
  };

  const formatCurrency = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  // --- SALES METRICS ---
  const salesMetrics = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    oneWeekAgo.setHours(0, 0, 0, 0);

    const getPrice = (productId: string) => products.find(p => p.id === productId)?.sell_price || 0;
    const salesMovements = movements.filter(m => m.type === MovementType.OUT);
    const salesToday = salesMovements.filter(m => {
        const mDate = new Date(m.date);
        mDate.setHours(0,0,0,0);
        return mDate.getTime() === today.getTime();
    });
    const salesWeek = salesMovements.filter(m => new Date(m.date) >= oneWeekAgo);

    const revenueToday = salesToday.reduce((acc, m) => acc + (m.quantity * getPrice(m.product_id)), 0);
    const revenueWeek = salesWeek.reduce((acc, m) => acc + (m.quantity * getPrice(m.product_id)), 0);
    const avgTicket = salesToday.length > 0 ? revenueToday / salesToday.length : 0;

    return { revenueToday, revenueWeek, itemsSoldToday: salesToday.reduce((acc, m) => acc + m.quantity, 0), transactionsCount: salesToday.length, avgTicket };
  }, [movements, products]);

  // --- EXPIRING COUNT ---
  const expiringCount = useMemo(() => {
    const today = new Date();
    return products.filter(p => {
        if (!p.expiration_date) return false;
        const expDate = new Date(p.expiration_date);
        const diffTime = expDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= expirationAlertDays;
    }).length;
  }, [products, expirationAlertDays]);

  // --- CHARTS DATA ---
  const categoryData = products.reduce((acc: any[], curr) => {
    const existing = acc.find(item => item.name === curr.category);
    if (existing) { existing.value += curr.quantity; } 
    else { acc.push({ name: curr.category, value: curr.quantity }); }
    return acc;
  }, []);

  const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

  const movementStats = [
    { name: 'Entradas', value: movements.filter(m => m.type === MovementType.IN).length },
    { name: 'Saídas', value: movements.filter(m => m.type === MovementType.OUT).length },
    { name: 'Ajustes', value: movements.filter(m => m.type === MovementType.ADJUSTMENT).length },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* SECTION 1: FINANCIAL OVERVIEW */}
      <div>
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center">
             <Activity className="w-4 h-4 mr-2" /> Performance Financeira
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Main Revenue Card */}
            <div className="col-span-1 md:col-span-2 bg-gradient-to-br from-indigo-600 to-blue-700 rounded-2xl p-6 text-white shadow-xl shadow-indigo-200 relative overflow-hidden group">
                <div className="absolute -right-6 -top-6 bg-white/10 w-32 h-32 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
                <div className="relative z-10 flex justify-between items-start">
                    <div>
                        <p className="text-indigo-100 font-medium mb-1">Faturamento Hoje</p>
                        <h3 className="text-4xl font-bold tracking-tight">{formatCurrency(salesMetrics.revenueToday)}</h3>
                        <div className="mt-4 flex items-center gap-2">
                            <span className="bg-white/20 text-white text-xs px-2 py-1 rounded-md backdrop-blur-sm flex items-center">
                                <TrendingUp className="w-3 h-3 mr-1" /> +{salesMetrics.transactionsCount} Vendas
                            </span>
                            <span className="text-xs text-indigo-100 opacity-80">Última atualização: agora</span>
                        </div>
                    </div>
                    <div className="p-3 bg-white/10 rounded-xl backdrop-blur-md">
                        <DollarSign className="w-8 h-8 text-white" />
                    </div>
                </div>
            </div>

            {/* Weekly Stat */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow group">
                <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-emerald-50 rounded-xl group-hover:bg-emerald-100 transition-colors">
                        <Calendar className="w-6 h-6 text-emerald-600" />
                    </div>
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">7 Dias</span>
                </div>
                <p className="text-gray-500 text-sm font-medium">Acumulado Semanal</p>
                <h3 className="text-2xl font-bold text-gray-800 mt-1">{formatCurrency(salesMetrics.revenueWeek)}</h3>
            </div>

            {/* Ticket Average */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow group">
                <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-violet-50 rounded-xl group-hover:bg-violet-100 transition-colors">
                        <CreditCard className="w-6 h-6 text-violet-600" />
                    </div>
                </div>
                <p className="text-gray-500 text-sm font-medium">Ticket Médio (Dia)</p>
                <h3 className="text-2xl font-bold text-gray-800 mt-1">{formatCurrency(salesMetrics.avgTicket)}</h3>
            </div>
          </div>
      </div>

      {/* SECTION 2: INVENTORY HEALTH */}
      <div>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center">
             <Box className="w-4 h-4 mr-2" /> Saúde do Estoque
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Total Value */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-center relative overflow-hidden">
                <div className="absolute right-0 top-0 w-24 h-full bg-gradient-to-l from-gray-50 to-transparent"></div>
                <p className="text-gray-500 text-sm font-medium relative z-10">Valor em Estoque</p>
                <h3 className="text-2xl font-bold text-gray-800 mt-1 relative z-10">{formatCurrency(stats.total_stock_value)}</h3>
                <div className="mt-3 text-xs text-gray-400 relative z-10">{stats.total_products} produtos cadastrados</div>
            </div>

            {/* Low Stock Alert */}
            <div 
                onClick={() => navigate('/products', { state: { filter: 'lowStock' } })}
                className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 cursor-pointer hover:border-red-200 hover:shadow-md transition-all group relative overflow-hidden"
            >
                <div className="absolute right-0 top-0 w-1 bg-red-500 h-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="flex justify-between items-center">
                    <div>
                        <p className="text-gray-500 text-sm font-medium group-hover:text-red-600 transition-colors">Estoque Crítico</p>
                        <h3 className="text-3xl font-bold text-red-600 mt-1">{stats.low_stock_count}</h3>
                        <p className="text-xs text-red-400 mt-1 font-medium">Itens abaixo do mínimo</p>
                    </div>
                    <div className="p-3 bg-red-50 rounded-full group-hover:bg-red-100 transition-colors">
                        <AlertTriangle className="w-6 h-6 text-red-500" />
                    </div>
                </div>
            </div>

            {/* Expiring Alert */}
            <div 
                onClick={() => navigate('/products', { state: { filter: 'expiring' } })}
                className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 cursor-pointer hover:border-orange-200 hover:shadow-md transition-all group relative overflow-hidden"
            >
                <div className="absolute right-0 top-0 w-1 bg-orange-500 h-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="flex justify-between items-center">
                    <div>
                        <p className="text-gray-500 text-sm font-medium group-hover:text-orange-600 transition-colors">Vencimento Próximo</p>
                        <h3 className="text-3xl font-bold text-orange-600 mt-1">{expiringCount}</h3>
                        <p className="text-xs text-orange-400 mt-1 font-medium">Nos próximos {expirationAlertDays} dias</p>
                    </div>
                    <div className="p-3 bg-orange-50 rounded-full group-hover:bg-orange-100 transition-colors">
                        <Clock className="w-6 h-6 text-orange-500" />
                    </div>
                </div>
            </div>

            {/* Quick Action */}
            <div 
                onClick={() => navigate('/products')}
                className="bg-gray-900 p-6 rounded-2xl shadow-lg cursor-pointer hover:bg-gray-800 transition-colors flex flex-col items-center justify-center text-center group"
            >
                <div className="p-3 bg-white/10 rounded-full mb-3 group-hover:scale-110 transition-transform">
                    <Package className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-white font-bold">Gerenciar Produtos</h3>
                <p className="text-gray-400 text-xs mt-1 group-hover:text-gray-300">Ir para inventário <ChevronRight className="w-3 h-3 inline" /></p>
            </div>
        </div>
      </div>

      {/* SECTION 3: ANALYTICS & AI */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* AI Insight */}
        <div className="lg:col-span-3 bg-gradient-to-r from-gray-900 via-slate-800 to-gray-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5">
                <Sparkles className="w-64 h-64" />
            </div>
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 relative z-10 border-b border-gray-700 pb-4">
                <div className="flex items-center space-x-3">
                    <div className="p-2 bg-indigo-500/20 rounded-lg">
                        <Sparkles className="w-6 h-6 text-indigo-400" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-white">Gemini AI Insights</h2>
                        <p className="text-gray-400 text-xs">Inteligência Artificial aplicada ao seu estoque</p>
                    </div>
                </div>
                <button 
                    onClick={handleGenerateInsight}
                    disabled={isLoadingInsight}
                    className="mt-4 sm:mt-0 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center shadow-lg shadow-indigo-500/30"
                >
                    {isLoadingInsight ? <RefreshCw className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
                    {isLoadingInsight ? 'Analisando...' : 'Gerar Nova Análise'}
                </button>
            </div>

            <div className="relative z-10 bg-white/5 rounded-xl p-6 backdrop-blur-sm min-h-[120px]">
                {insight ? (
                    <div className="prose prose-invert prose-sm max-w-none">
                        <ReactMarkdown>{insight}</ReactMarkdown>
                    </div>
                ) : (
                    <div className="text-center text-gray-400 py-4">
                        <p>Clique em "Gerar Nova Análise" para receber dicas estratégicas sobre compras e reposição.</p>
                    </div>
                )}
            </div>
        </div>

        {/* Charts: Composition */}
        <div className="lg:col-span-1 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-base font-bold text-gray-800 mb-6 flex items-center">
                <PieChart className="w-4 h-4 mr-2 text-gray-400" /> Distribuição por Categoria
            </h3>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={categoryData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                            stroke="none"
                        >
                            {categoryData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip 
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                        />
                        <Legend verticalAlign="bottom" height={36} iconType="circle" />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Charts: Movements */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-base font-bold text-gray-800 mb-6 flex items-center">
                <BarChart className="w-4 h-4 mr-2 text-gray-400" /> Fluxo de Movimentações
            </h3>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={movementStats} barSize={60}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                        <Tooltip 
                            cursor={{fill: '#f8fafc'}}
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                        />
                        <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                             {movementStats.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={index === 0 ? '#10B981' : index === 1 ? '#EF4444' : '#3B82F6'} />
                             ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;