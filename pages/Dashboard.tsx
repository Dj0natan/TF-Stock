import React, { useState } from 'react';
import { useInventory } from '../contexts/InventoryContext';
import { Package, AlertTriangle, DollarSign, TrendingUp, Sparkles, RefreshCw } from 'lucide-react';
import { generateStockInsights } from '../services/geminiService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import ReactMarkdown from 'react-markdown';

const Dashboard = () => {
  const { getStats, products, movements } = useInventory();
  const stats = getStats();
  const [insight, setInsight] = useState<string>('');
  const [isLoadingInsight, setIsLoadingInsight] = useState(false);

  const handleGenerateInsight = async () => {
    setIsLoadingInsight(true);
    const result = await generateStockInsights(products, movements);
    setInsight(result);
    setIsLoadingInsight(false);
  };

  // Prepare data for charts
  const categoryData = products.reduce((acc: any[], curr) => {
    const existing = acc.find(item => item.name === curr.category);
    if (existing) {
      existing.value += curr.quantity;
    } else {
      acc.push({ name: curr.category, value: curr.quantity });
    }
    return acc;
  }, []);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  // Recent movements formatted for chart (last 7 days logic simplified to just generic recent counts by type)
  const movementStats = [
    { name: 'Entradas', value: movements.filter(m => m.type === 'ENTRADA').length },
    { name: 'Saídas', value: movements.filter(m => m.type === 'SAIDA').length },
    { name: 'Ajustes', value: movements.filter(m => m.type === 'AJUSTE').length },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
          <div className="p-3 bg-blue-100 rounded-full mr-4">
            <Package className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Total Produtos</p>
            <h3 className="text-2xl font-bold text-gray-800">{stats.totalProducts}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
          <div className="p-3 bg-green-100 rounded-full mr-4">
            <DollarSign className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Valor em Estoque</p>
            <h3 className="text-2xl font-bold text-gray-800">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(stats.totalStockValue)}
            </h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
          <div className="p-3 bg-red-100 rounded-full mr-4">
            <AlertTriangle className="w-6 h-6 text-red-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Estoque Baixo</p>
            <h3 className="text-2xl font-bold text-red-600">{stats.lowStockCount}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
          <div className="p-3 bg-purple-100 rounded-full mr-4">
            <TrendingUp className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Movimentações</p>
            <h3 className="text-2xl font-bold text-gray-800">{movements.length}</h3>
          </div>
        </div>
      </div>

      {/* AI Assistant Section */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-6 h-6 text-yellow-300" />
            <h2 className="text-lg font-bold">Assistente Inteligente Gemini</h2>
          </div>
          <button 
            onClick={handleGenerateInsight}
            disabled={isLoadingInsight}
            className="flex items-center px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg backdrop-blur-sm transition text-sm font-medium disabled:opacity-50"
          >
            {isLoadingInsight ? <RefreshCw className="w-4 h-4 animate-spin mr-2" /> : null}
            {isLoadingInsight ? 'Analisando...' : 'Gerar Análise de Estoque'}
          </button>
        </div>
        
        {insight && (
          <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm text-sm leading-relaxed max-h-60 overflow-y-auto custom-scrollbar">
            <ReactMarkdown>{insight}</ReactMarkdown>
          </div>
        )}
        {!insight && !isLoadingInsight && (
            <p className="text-indigo-100 text-sm opacity-90">
                Clique para analisar os níveis de estoque e receber sugestões de compras e estratégias.
            </p>
        )}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Estoque por Categoria</h3>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={categoryData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            fill="#8884d8"
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {categoryData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Volume de Movimentações</h3>
             <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={movementStats}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip cursor={{fill: 'transparent'}} />
                        <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={50} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
      </div>
      
      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="text-lg font-bold text-gray-800">Últimas Movimentações</h3>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">
                <thead className="bg-gray-50 text-gray-900 font-medium">
                    <tr>
                        <th className="px-6 py-3">Produto</th>
                        <th className="px-6 py-3">Tipo</th>
                        <th className="px-6 py-3">Qtd</th>
                        <th className="px-6 py-3">Data</th>
                        <th className="px-6 py-3">Usuário</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {stats.recentMovements.map(mov => (
                        <tr key={mov.id} className="hover:bg-gray-50">
                            <td className="px-6 py-3 font-medium text-gray-900">{mov.productName}</td>
                            <td className="px-6 py-3">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                                    ${mov.type === 'ENTRADA' ? 'bg-green-100 text-green-800' : 
                                      mov.type === 'SAIDA' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                    {mov.type}
                                </span>
                            </td>
                            <td className="px-6 py-3">{mov.quantity}</td>
                            <td className="px-6 py-3">{new Date(mov.date).toLocaleDateString()}</td>
                            <td className="px-6 py-3">{mov.userName}</td>
                        </tr>
                    ))}
                    {stats.recentMovements.length === 0 && (
                        <tr>
                            <td colSpan={5} className="px-6 py-8 text-center text-gray-400">Nenhuma movimentação recente</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
