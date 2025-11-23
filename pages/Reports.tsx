import React from 'react';
import { useInventory } from '../contexts/InventoryContext';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const Reports = () => {
  const { movements, products } = useInventory();

  // Prepare data for "Movements over time"
  // Group by date
  const movementsByDate = movements.reduce((acc: any, curr) => {
    const date = new Date(curr.date).toLocaleDateString();
    if (!acc[date]) {
      acc[date] = { date, entrada: 0, saida: 0 };
    }
    if (curr.type === 'ENTRADA') acc[date].entrada += curr.quantity;
    if (curr.type === 'SAIDA') acc[date].saida += curr.quantity;
    return acc;
  }, {});

  const timelineData = Object.values(movementsByDate).sort((a: any, b: any) => 
     new Date(a.date.split('/').reverse().join('-')).getTime() - new Date(b.date.split('/').reverse().join('-')).getTime()
  );

  // Top products by stock value
  const topValueProducts = [...products]
    .sort((a, b) => (b.quantity * b.costPrice) - (a.quantity * a.costPrice))
    .slice(0, 10)
    .map(p => ({
        name: p.name.length > 15 ? p.name.substring(0, 15) + '...' : p.name,
        value: p.quantity * p.costPrice
    }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Relatórios Gerenciais</h1>

      <div className="grid grid-cols-1 gap-6">
        
        {/* Timeline Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
           <h3 className="text-lg font-bold text-gray-800 mb-2">Histórico de Movimentações (Diário)</h3>
           <p className="text-sm text-gray-500 mb-6">Fluxo de entrada e saída de produtos ao longo do tempo.</p>
           
           <div className="h-80 w-full">
             {timelineData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={timelineData as any[]}>
                        <defs>
                            <linearGradient id="colorIn" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                            </linearGradient>
                            <linearGradient id="colorOut" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                                <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <XAxis dataKey="date" />
                        <YAxis />
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <Tooltip />
                        <Area type="monotone" dataKey="entrada" stroke="#10b981" fillOpacity={1} fill="url(#colorIn)" name="Entradas" />
                        <Area type="monotone" dataKey="saida" stroke="#ef4444" fillOpacity={1} fill="url(#colorOut)" name="Saídas" />
                    </AreaChart>
                </ResponsiveContainer>
             ) : (
                <div className="h-full flex items-center justify-center text-gray-400">
                    Sem dados suficientes para exibir o gráfico.
                </div>
             )}
           </div>
        </div>

        {/* Top Value Products */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
           <h3 className="text-lg font-bold text-gray-800 mb-2">Top 10 Produtos (Valor em Estoque)</h3>
           <p className="text-sm text-gray-500 mb-6">Produtos com maior capital imobilizado (Qtd * Preço Custo).</p>
           
           <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={topValueProducts} layout="vertical" margin={{ left: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                        <XAxis type="number" tickFormatter={(val) => `R$${val}`} />
                        <YAxis dataKey="name" type="category" width={120} />
                        <Tooltip formatter={(val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val)} />
                        <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} name="Valor Total" />
                    </BarChart>
                </ResponsiveContainer>
           </div>
        </div>

      </div>
    </div>
  );
};

export default Reports;
