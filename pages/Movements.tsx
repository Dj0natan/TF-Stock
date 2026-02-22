import React, { useState, useMemo } from 'react';
import { useInventory } from '../contexts/InventoryContext';
import { MovementType, UserRole } from '../types';
import { ArrowDownCircle, ArrowUpCircle, AlertCircle, Save, Search, Filter, History, Calendar, User } from 'lucide-react';

const Movements = () => {
  const { products, movements, registerMovement, currentUser } = useInventory();
  
  // Form State
  const [selectedProductId, setSelectedProductId] = useState('');
  const [type, setType] = useState<MovementType>(MovementType.IN);
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // History Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<MovementType | 'ALL'>('ALL');

  const canMove = currentUser?.role !== UserRole.VIEWER;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId) return;

    registerMovement({
      product_id: selectedProductId,
      type,
      quantity: Number(quantity),
      reason,
      user_id: currentUser?.id || 'unknown',
      user_name: currentUser?.name || 'Unknown'
    });

    setSuccessMessage('Movimentação registrada!');
    setQuantity(1);
    setReason('');
    
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const filteredMovements = useMemo(() => {
    return movements.filter(mov => {
      const matchesSearch = 
        mov.product_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        mov.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        mov.reason.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesType = filterType === 'ALL' ? true : mov.type === filterType;

      return matchesSearch && matchesType;
    });
  }, [movements, searchTerm, filterType]);

  const selectedProduct = products.find(p => p.id === selectedProductId);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center">
          <History className="w-6 h-6 mr-2 text-blue-600" />
          Controle de Movimentações
        </h1>
      </div>

      {!canMove && (
         <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-r-lg">
            <div className="flex">
               <div className="flex-shrink-0">
                  <AlertCircle className="h-5 w-5 text-yellow-400" />
               </div>
               <div className="ml-3">
                  <p className="text-sm text-yellow-700">
                     Apenas visualização permitida. Para registrar entradas ou saídas, contate um administrador.
                  </p>
               </div>
            </div>
         </div>
      )}

      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center shadow-sm animate-bounce-short">
          <ArrowDownCircle className="w-5 h-5 mr-2" />
          {successMessage}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: Registration Form */}
        <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden sticky top-6">
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-100">
                    <h2 className="font-bold text-gray-800">Nova Movimentação</h2>
                </div>
                
                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    {/* Type Selectors */}
                    <div className="grid grid-cols-3 gap-2">
                        <button
                            type="button"
                            onClick={() => setType(MovementType.IN)}
                            disabled={!canMove}
                            className={`flex flex-col items-center justify-center p-2 rounded-lg border transition-all ${type === MovementType.IN ? 'border-green-500 bg-green-50 text-green-700 ring-1 ring-green-500' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                        >
                            <ArrowDownCircle className="w-5 h-5 mb-1" />
                            <span className="text-xs font-bold">Entrada</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setType(MovementType.OUT)}
                            disabled={!canMove}
                            className={`flex flex-col items-center justify-center p-2 rounded-lg border transition-all ${type === MovementType.OUT ? 'border-red-500 bg-red-50 text-red-700 ring-1 ring-red-500' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                        >
                            <ArrowUpCircle className="w-5 h-5 mb-1" />
                            <span className="text-xs font-bold">Saída</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setType(MovementType.ADJUSTMENT)}
                            disabled={!canMove}
                            className={`flex flex-col items-center justify-center p-2 rounded-lg border transition-all ${type === MovementType.ADJUSTMENT ? 'border-blue-500 bg-blue-50 text-blue-700 ring-1 ring-blue-500' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                        >
                            <AlertCircle className="w-5 h-5 mb-1" />
                            <span className="text-xs font-bold">Ajuste</span>
                        </button>
                    </div>

                    {/* Inputs */}
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Produto</label>
                        <select 
                            required 
                            value={selectedProductId} 
                            onChange={(e) => setSelectedProductId(e.target.value)}
                            disabled={!canMove}
                            className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm"
                        >
                            <option value="">Selecione...</option>
                            {products.map(p => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                        </select>
                    </div>

                    {selectedProduct && (
                        <div className="bg-blue-50 p-3 rounded-lg text-sm flex justify-between items-center border border-blue-100">
                            <span className="text-blue-800">Estoque Atual:</span>
                            <span className="font-bold text-blue-900 text-lg">{selectedProduct.quantity} un</span>
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Quantidade</label>
                        <input 
                            type="number" 
                            min="1" 
                            required 
                            value={quantity}
                            disabled={!canMove}
                            onChange={(e) => setQuantity(e.target.valueAsNumber)}
                            className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Motivo</label>
                        <input 
                            type="text" 
                            required 
                            value={reason}
                            disabled={!canMove}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder={type === MovementType.IN ? "Ex: Compra NF-123" : "Ex: Consumo interno"}
                            className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                        />
                    </div>

                    <button 
                        type="submit" 
                        disabled={!canMove || !selectedProductId}
                        className="w-full flex items-center justify-center px-4 py-3 bg-gray-900 text-white font-bold rounded-lg hover:bg-black transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                    >
                        <Save className="w-4 h-4 mr-2" />
                        Confirmar
                    </button>
                </form>
            </div>
        </div>

        {/* RIGHT COLUMN: History Table */}
        <div className="lg:col-span-2 space-y-4">
            {/* Filters */}
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-4 justify-between items-center">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input 
                        type="text"
                        placeholder="Buscar por produto, usuário ou motivo..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                    />
                </div>
                <div className="flex items-center space-x-2 w-full sm:w-auto">
                    <Filter className="w-4 h-4 text-gray-500" />
                    <select 
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value as any)}
                        className="flex-1 sm:w-40 p-2 border border-gray-200 rounded-lg text-sm focus:outline-none bg-white cursor-pointer"
                    >
                        <option value="ALL">Todas</option>
                        <option value={MovementType.IN}>Entradas</option>
                        <option value={MovementType.OUT}>Saídas</option>
                        <option value={MovementType.ADJUSTMENT}>Ajustes</option>
                    </select>
                </div>
            </div>

            {/* List */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-600">
                        <thead className="bg-gray-50 text-gray-900 font-medium border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3">Data/Hora</th>
                                <th className="px-6 py-3">Produto</th>
                                <th className="px-6 py-3">Tipo</th>
                                <th className="px-6 py-3">Qtd</th>
                                <th className="px-6 py-3">Motivo</th>
                                <th className="px-6 py-3">Usuário</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredMovements.map((mov) => (
                                <tr key={mov.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-3 whitespace-nowrap">
                                        <div className="flex items-center text-gray-500">
                                            <Calendar className="w-3 h-3 mr-1.5" />
                                            {new Date(mov.date).toLocaleDateString()} 
                                            <span className="text-xs ml-1 text-gray-400">{new Date(mov.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-3 font-medium text-gray-900">{mov.product_name}</td>
                                    <td className="px-6 py-3">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border
                                            ${mov.type === MovementType.IN ? 'bg-green-50 text-green-700 border-green-100' : 
                                              mov.type === MovementType.OUT ? 'bg-red-50 text-red-700 border-red-100' : 
                                              'bg-blue-50 text-blue-700 border-blue-100'}`}>
                                            {mov.type === MovementType.IN && <ArrowDownCircle className="w-3 h-3 mr-1" />}
                                            {mov.type === MovementType.OUT && <ArrowUpCircle className="w-3 h-3 mr-1" />}
                                            {mov.type === MovementType.ADJUSTMENT && <AlertCircle className="w-3 h-3 mr-1" />}
                                            {mov.type}
                                        </span>
                                    </td>
                                    <td className="px-6 py-3 font-mono font-bold text-gray-800">{mov.quantity}</td>
                                    <td className="px-6 py-3 text-gray-500 max-w-xs truncate" title={mov.reason}>
                                        {mov.reason}
                                    </td>
                                    <td className="px-6 py-3">
                                        <div className="flex items-center">
                                            <User className="w-3 h-3 mr-1 text-gray-400" />
                                            {mov.user_name}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredMovements.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-gray-400 bg-gray-50/50">
                                        <History className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                        <p>Nenhuma movimentação encontrada com os filtros atuais.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Movements;