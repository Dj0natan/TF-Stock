import React from 'react';
import { useInventory } from '../contexts/InventoryContext';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { FileDown, FileSpreadsheet, Printer, BarChart3 } from 'lucide-react';

const Reports = () => {
  const { movements, products, currentUser } = useInventory();

  // Prepare data for "Movements over time"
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
    .sort((a, b) => (b.quantity * b.cost_price) - (a.quantity * a.cost_price))
    .slice(0, 10)
    .map(p => ({
        name: p.name.length > 15 ? p.name.substring(0, 15) + '...' : p.name,
        value: p.quantity * p.cost_price,
        fullValue: p.quantity * p.cost_price
    }));

  const handlePrint = () => {
    window.print();
  };

  const exportToExcel = () => {
    // 1. Create CSV Headers
    const headers = ["ID", "Produto", "Código", "Categoria", "Fornecedor", "Estoque Atual", "Custo (R$)", "Venda (R$)", "Valor Total Estoque (R$)", "Local"];
    
    // 2. Map Data to CSV Rows
    const rows = products.map(p => [
        p.id,
        `"${p.name}"`, // Quote strings to handle commas
        p.code,
        p.category,
        `"${p.supplier}"`,
        p.quantity,
        p.cost_price.toFixed(2).replace('.', ','),
        p.sell_price.toFixed(2).replace('.', ','),
        (p.quantity * p.cost_price).toFixed(2).replace('.', ','),
        p.location
    ]);

    // 3. Join with delimiters
    const csvContent = [
        headers.join(";"), 
        ...rows.map(r => r.join(";"))
    ].join("\n");

    // 4. Create Blob with BOM for Excel UTF-8 compatibility
    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    // 5. Trigger Download
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Relatorio_Estoque_${new Date().toLocaleDateString()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header displayed ONLY in Print Mode */}
      <div className="hidden print:block mb-8 border-b-2 border-gray-800 pb-4">
          <div className="flex justify-between items-center">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Relatório Geral de Estoque</h1>
                <p className="text-gray-600">TF Stock - Sistema de Gestão</p>
            </div>
            <div className="text-right">
                <p className="text-sm font-bold">Gerado em:</p>
                <p className="text-sm">{new Date().toLocaleString()}</p>
                <p className="text-xs text-gray-500 mt-1">Por: {currentUser?.name}</p>
            </div>
          </div>
      </div>

      {/* Standard Screen Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 no-print">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Relatórios Gerenciais</h1>
            <p className="text-sm text-gray-500">Visão geral financeira e operacional.</p>
          </div>
          
          <div className="flex gap-2">
            <button 
                onClick={exportToExcel}
                className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition shadow-sm font-medium text-sm"
            >
                <FileSpreadsheet className="w-4 h-4 mr-2" />
                Exportar Excel
            </button>
            <button 
                onClick={handlePrint}
                className="flex items-center px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 transition shadow-sm font-medium text-sm"
            >
                <Printer className="w-4 h-4 mr-2" />
                Imprimir / PDF
            </button>
          </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        
        {/* Timeline Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 break-inside-avoid">
           <div className="flex items-center mb-4">
             <BarChart3 className="w-5 h-5 text-gray-400 mr-2" />
             <h3 className="text-lg font-bold text-gray-800">Histórico de Movimentações (Diário)</h3>
           </div>
           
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
                <div className="h-full flex items-center justify-center text-gray-400 bg-gray-50 rounded-lg">
                    Sem dados suficientes para exibir o gráfico.
                </div>
             )}
           </div>
        </div>

        {/* Top Value Products */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 break-inside-avoid">
           <h3 className="text-lg font-bold text-gray-800 mb-2">Top 10 Produtos (Valor em Estoque)</h3>
           <p className="text-sm text-gray-500 mb-6 no-print">Produtos com maior capital imobilizado (Qtd * Preço Custo).</p>
           
           <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={topValueProducts} layout="vertical" margin={{ left: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                        <XAxis type="number" tickFormatter={(val) => `R$${val}`} />
                        <YAxis dataKey="name" type="category" width={120} style={{ fontSize: '12px' }} />
                        <Tooltip formatter={(val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val)} />
                        <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} name="Valor Total" />
                    </BarChart>
                </ResponsiveContainer>
           </div>
        </div>

        {/* Detailed Table (Great for PDF Export) */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden break-inside-avoid">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-100">
                <h3 className="font-bold text-gray-800">Tabela Detalhada de Estoque</h3>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-600">
                    <thead className="bg-white text-gray-900 font-bold border-b-2 border-gray-200">
                        <tr>
                            <th className="px-6 py-3 border-r border-gray-100">Produto</th>
                            <th className="px-6 py-3 border-r border-gray-100">Categoria</th>
                            <th className="px-6 py-3 text-center border-r border-gray-100">Qtd</th>
                            <th className="px-6 py-3 text-right border-r border-gray-100">Custo Unit.</th>
                            <th className="px-6 py-3 text-right">Valor Total</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {products.map((p) => (
                            <tr key={p.id} className="hover:bg-gray-50">
                                <td className="px-6 py-3 font-medium text-gray-900">{p.name} <span className="text-gray-400 font-normal text-xs ml-1">({p.code})</span></td>
                                <td className="px-6 py-3">{p.category}</td>
                                <td className="px-6 py-3 text-center font-mono">{p.quantity}</td>
                                <td className="px-6 py-3 text-right font-mono">
                                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(p.cost_price)}
                                </td>
                                <td className="px-6 py-3 text-right font-bold text-gray-900 font-mono">
                                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(p.quantity * p.cost_price)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot className="bg-gray-100 font-bold text-gray-900 border-t-2 border-gray-200">
                        <tr>
                            <td colSpan={4} className="px-6 py-4 text-right uppercase text-xs tracking-wider">Valor Total do Estoque:</td>
                            <td className="px-6 py-4 text-right text-lg text-blue-800">
                                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(
                                    products.reduce((acc, p) => acc + (p.quantity * p.cost_price), 0)
                                )}
                            </td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </div>

      </div>
    </div>
  );
};

export default Reports;