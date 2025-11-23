import React, { useState, useMemo, useEffect } from 'react';
import { useInventory } from '../contexts/InventoryContext';
import { MovementType, UserRole } from '../types';
import { Search, ShoppingCart, Plus, Minus, ArrowLeft, Image as ImageIcon, AlertCircle, CheckCircle, CreditCard, DollarSign, Wallet, X, Banknote, Clock, History, User } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

type PaymentMethod = 'DINHEIRO' | 'PIX' | 'CREDITO' | 'DEBITO';

const Sales = () => {
  const { products, movements, registerMovement, currentUser } = useInventory();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const navigate = useNavigate();
  const location = useLocation();

  // Modal & Payment States
  const [isPaymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('PIX');
  const [cashReceived, setCashReceived] = useState('');
  const [showSuccessScreen, setShowSuccessScreen] = useState(false);

  const canSell = currentUser?.role !== UserRole.VIEWER;

  useEffect(() => {
    if (location.state && location.state.productId) {
        setSelectedProductId(location.state.productId);
        setSearchTerm(''); 
        setQuantity(1);
    }
  }, [location.state]);

  // Optimized Search Logic
  const filteredProducts = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return [];

    // 1. Filter matches
    const matches = products.filter(p => 
        p.name.toLowerCase().includes(term) ||
        p.code.toLowerCase().includes(term)
    );

    // 2. Sort by relevance (Exact Code > Starts With Code > Starts With Name > Others)
    matches.sort((a, b) => {
        const aName = a.name.toLowerCase();
        const bName = b.name.toLowerCase();
        const aCode = a.code.toLowerCase();
        const bCode = b.code.toLowerCase();

        // Exact code match gets top priority
        if (aCode === term && bCode !== term) return -1;
        if (bCode === term && aCode !== term) return 1;

        // Starts with code
        if (aCode.startsWith(term) && !bCode.startsWith(term)) return -1;
        if (bCode.startsWith(term) && !aCode.startsWith(term)) return 1;

        // Starts with name
        if (aName.startsWith(term) && !bName.startsWith(term)) return -1;
        if (bName.startsWith(term) && !aName.startsWith(term)) return 1;

        return 0;
    });

    // 3. Limit results
    return matches.slice(0, 5);
  }, [products, searchTerm]);

  // Filter Recent Sales (Movements of type OUT with reason containing 'Venda')
  const recentSales = useMemo(() => {
    return movements
        .filter(m => m.type === MovementType.OUT && m.reason.toLowerCase().includes('venda'))
        .slice(0, 5);
  }, [movements]);

  const selectedProduct = useMemo(() => 
    products.find(p => p.id === selectedProductId), 
  [products, selectedProductId]);

  const totalValue = selectedProduct ? selectedProduct.sellPrice * quantity : 0;
  
  // Calculation for Change
  const numericCashReceived = parseFloat(cashReceived.replace(',', '.')) || 0;
  const changeAmount = paymentMethod === 'DINHEIRO' ? numericCashReceived - totalValue : 0;
  const isCashInsufficient = paymentMethod === 'DINHEIRO' && numericCashReceived < totalValue;

  const handleSelectProduct = (product: any) => {
    setSelectedProductId(product.id);
    setSearchTerm(''); 
    setQuantity(1);
  };

  const handleInitiateSale = () => {
    if (!selectedProduct) return;
    if (quantity > selectedProduct.quantity) {
        alert("Estoque insuficiente para esta venda.");
        return;
    }
    setPaymentModalOpen(true);
    setCashReceived('');
    setPaymentMethod('PIX');
  };

  const handleFinalizeSale = () => {
    if (!selectedProduct) return;
    
    if (isCashInsufficient) {
        return; // Block if cash is not enough
    }

    const methodLabel = {
        'DINHEIRO': 'Dinheiro',
        'PIX': 'PIX',
        'CREDITO': 'Cartão de Crédito',
        'DEBITO': 'Cartão de Débito'
    }[paymentMethod];

    registerMovement({
        productId: selectedProduct.id,
        type: MovementType.OUT,
        quantity: quantity,
        reason: `Venda - ${methodLabel}`,
        userId: currentUser?.id || 'unknown',
        userName: currentUser?.name || 'Vendedor'
    });

    setPaymentModalOpen(false);
    setShowSuccessScreen(true);
  };

  const resetSale = () => {
      setShowSuccessScreen(false);
      setSelectedProductId('');
      setQuantity(1);
  };

  // Format currency helper
  const formatCurrency = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4 mb-6">
        <button onClick={() => navigate('/')} className="p-2 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600">
             <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-bold text-gray-800">Nova Venda</h1>
      </div>

      {!canSell && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
           <div className="flex">
              <div className="flex-shrink-0">
                 <AlertCircle className="h-5 w-5 text-yellow-400" />
              </div>
              <div className="ml-3">
                 <p className="text-sm text-yellow-700">Apenas visualização permitida.</p>
              </div>
           </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Product Search */}
        <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 relative">
                <label className="block text-sm font-medium text-gray-700 mb-2">Buscar Produto</label>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input 
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Digite o nome ou código do produto..."
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        autoFocus
                    />
                    {searchTerm && (
                        <button 
                            onClick={() => setSearchTerm('')}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    )}
                </div>
                {filteredProducts.length > 0 && (
                    <div className="absolute left-0 right-0 mt-2 bg-white border border-gray-100 rounded-xl shadow-lg z-20 overflow-hidden max-h-80 overflow-y-auto">
                        {filteredProducts.map(product => (
                            <button 
                                key={product.id}
                                onClick={() => handleSelectProduct(product)}
                                className="w-full text-left px-4 py-3 hover:bg-blue-50 flex justify-between items-center border-b border-gray-50 last:border-0 transition-colors"
                            >
                                <div className="flex items-center">
                                    <div className="w-10 h-10 bg-gray-100 rounded-md mr-3 flex items-center justify-center flex-shrink-0 overflow-hidden">
                                        {product.imageUrl ? <img src={product.imageUrl} className="w-full h-full object-cover"/> : <ImageIcon className="w-5 h-5 text-gray-400" />}
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-800 line-clamp-1">{product.name}</p>
                                        <p className="text-xs text-gray-500 font-mono">{product.code} • Estoque: {product.quantity}</p>
                                    </div>
                                </div>
                                <span className="text-blue-600 font-bold text-sm whitespace-nowrap ml-2">
                                    {formatCurrency(product.sellPrice)}
                                </span>
                            </button>
                        ))}
                    </div>
                )}
                {searchTerm && filteredProducts.length === 0 && (
                    <div className="absolute left-0 right-0 mt-2 bg-white border border-gray-100 rounded-xl shadow-lg z-20 p-4 text-center text-gray-500 text-sm">
                        Nenhum produto encontrado.
                    </div>
                )}
            </div>

            {selectedProduct && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden animate-fade-in">
                    <div className="p-6 flex flex-col sm:flex-row gap-6">
                        <div className="w-full sm:w-40 h-40 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                            {selectedProduct.imageUrl ? (
                                <img src={selectedProduct.imageUrl} alt={selectedProduct.name} className="w-full h-full object-cover" />
                            ) : (
                                <ImageIcon className="w-12 h-12 text-gray-400" />
                            )}
                        </div>
                        <div className="flex-1 space-y-3">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h2 className="text-xl font-bold text-gray-800">{selectedProduct.name}</h2>
                                    <p className="text-sm text-gray-500 font-mono">{selectedProduct.code}</p>
                                </div>
                                <div className="text-right">
                                    <span className="block text-2xl font-bold text-blue-600">
                                        {formatCurrency(selectedProduct.sellPrice)}
                                    </span>
                                    <span className="text-xs text-gray-400">Unitário</span>
                                </div>
                            </div>
                            
                            <div className="flex gap-4 pt-2">
                                <div className="px-3 py-1 bg-gray-100 rounded-lg">
                                    <span className="text-xs text-gray-500 block">Estoque</span>
                                    <span className="font-bold text-gray-800">{selectedProduct.quantity} un.</span>
                                </div>
                                <div className="px-3 py-1 bg-gray-100 rounded-lg">
                                    <span className="text-xs text-gray-500 block">Local</span>
                                    <span className="font-bold text-gray-800">{selectedProduct.location || '-'}</span>
                                </div>
                            </div>
                            <p className="text-sm text-gray-600 line-clamp-2">{selectedProduct.description}</p>
                        </div>
                    </div>
                </div>
            )}
        </div>

        {/* Right Column: Action Panel & History */}
        <div className="space-y-6">
            {/* Order Summary Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col">
                <h3 className="text-lg font-bold text-gray-800 mb-6 border-b pb-4">Resumo do Pedido</h3>
                
                {selectedProduct ? (
                    <>
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 mb-3">Quantidade</label>
                            <div className="flex items-center space-x-4 mb-8">
                                <button 
                                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                    className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 transition"
                                >
                                    <Minus className="w-5 h-5" />
                                </button>
                                <span className="text-2xl font-bold w-12 text-center">{quantity}</span>
                                <button 
                                    onClick={() => setQuantity(Math.min(selectedProduct.quantity, quantity + 1))}
                                    className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 transition"
                                >
                                    <Plus className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="space-y-3 border-t border-gray-100 pt-6">
                                <div className="flex justify-between text-gray-500">
                                    <span>Subtotal</span>
                                    <span>{formatCurrency(totalValue)}</span>
                                </div>
                                <div className="flex justify-between text-xl font-bold text-gray-900 pt-2">
                                    <span>Total</span>
                                    <span>{formatCurrency(totalValue)}</span>
                                </div>
                            </div>
                        </div>

                        <button 
                            onClick={handleInitiateSale}
                            disabled={!canSell}
                            className="w-full mt-6 py-4 bg-blue-600 text-white rounded-xl flex items-center justify-center font-bold text-lg hover:bg-blue-700 transition-all transform hover:scale-[1.02] shadow-lg shadow-blue-200"
                        >
                            <ShoppingCart className="w-6 h-6 mr-2" />
                            Finalizar Venda
                        </button>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-gray-400 py-10">
                        <ShoppingCart className="w-16 h-16 mb-4 opacity-20" />
                        <p className="text-center">Selecione um produto para iniciar a venda</p>
                    </div>
                )}
            </div>

            {/* Recent Sales Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-gray-800 flex items-center">
                        <History className="w-4 h-4 mr-2 text-blue-500" />
                        Últimas Vendas
                    </h3>
                </div>
                <div className="divide-y divide-gray-50">
                    {recentSales.map((sale) => (
                        <div key={sale.id} className="px-6 py-3 hover:bg-gray-50 transition">
                            <div className="flex justify-between items-start mb-1">
                                <span className="font-medium text-gray-800 text-sm line-clamp-1">{sale.productName}</span>
                                <span className="text-xs font-bold bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">
                                    {sale.quantity} un
                                </span>
                            </div>
                            <div className="flex justify-between items-center text-xs text-gray-400">
                                <span className="flex items-center">
                                    <Clock className="w-3 h-3 mr-1" />
                                    {new Date(sale.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                </span>
                                <span className="flex items-center" title={sale.userName}>
                                    <User className="w-3 h-3 mr-1" />
                                    {sale.userName.split(' ')[0]}
                                </span>
                            </div>
                        </div>
                    ))}
                    {recentSales.length === 0 && (
                        <div className="px-6 py-8 text-center text-gray-400 text-xs">
                            Nenhuma venda registrada hoje.
                        </div>
                    )}
                </div>
            </div>
        </div>
      </div>

      {/* Payment Modal */}
      {isPaymentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all scale-100">
                {/* Modal Header */}
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                    <h3 className="text-lg font-bold text-gray-800">Finalizar Pagamento</h3>
                    <button onClick={() => setPaymentModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    {/* Total Amount Display */}
                    <div className="text-center mb-6">
                        <p className="text-sm text-gray-500 mb-1">Valor Total a Pagar</p>
                        <p className="text-4xl font-bold text-blue-600">{formatCurrency(totalValue)}</p>
                    </div>

                    {/* Payment Method Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-3">Forma de Pagamento</label>
                        <div className="grid grid-cols-2 gap-3">
                            <button 
                                onClick={() => setPaymentMethod('DINHEIRO')}
                                className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${paymentMethod === 'DINHEIRO' ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-200 hover:border-gray-300'}`}
                            >
                                <DollarSign className="w-6 h-6 mb-1" />
                                <span className="text-xs font-bold">Dinheiro</span>
                            </button>
                            <button 
                                onClick={() => setPaymentMethod('PIX')}
                                className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${paymentMethod === 'PIX' ? 'border-teal-500 bg-teal-50 text-teal-700' : 'border-gray-200 hover:border-gray-300'}`}
                            >
                                <Banknote className="w-6 h-6 mb-1" />
                                <span className="text-xs font-bold">PIX</span>
                            </button>
                            <button 
                                onClick={() => setPaymentMethod('CREDITO')}
                                className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${paymentMethod === 'CREDITO' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 hover:border-gray-300'}`}
                            >
                                <CreditCard className="w-6 h-6 mb-1" />
                                <span className="text-xs font-bold">Crédito</span>
                            </button>
                            <button 
                                onClick={() => setPaymentMethod('DEBITO')}
                                className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${paymentMethod === 'DEBITO' ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-gray-200 hover:border-gray-300'}`}
                            >
                                <Wallet className="w-6 h-6 mb-1" />
                                <span className="text-xs font-bold">Débito</span>
                            </button>
                        </div>
                    </div>

                    {/* Cash Logic */}
                    {paymentMethod === 'DINHEIRO' && (
                        <div className="bg-gray-50 p-4 rounded-xl space-y-3 border border-gray-200">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Valor Recebido</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">R$</span>
                                    <input 
                                        type="number" 
                                        value={cashReceived}
                                        onChange={(e) => setCashReceived(e.target.value)}
                                        className="w-full pl-10 p-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 font-bold text-lg"
                                        placeholder="0,00"
                                    />
                                </div>
                            </div>
                            
                            <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                                <span className="font-medium text-gray-600">Troco:</span>
                                <span className={`font-bold text-xl ${changeAmount < 0 ? 'text-red-500' : 'text-green-600'}`}>
                                    {changeAmount >= 0 ? formatCurrency(changeAmount) : 'Falta valor'}
                                </span>
                            </div>
                        </div>
                    )}

                    <button 
                        onClick={handleFinalizeSale}
                        disabled={isCashInsufficient}
                        className={`w-full py-4 rounded-xl font-bold text-white text-lg transition-all
                            ${isCashInsufficient 
                                ? 'bg-gray-300 cursor-not-allowed' 
                                : 'bg-green-600 hover:bg-green-700 shadow-lg shadow-green-200'
                            }`}
                    >
                        Confirmar Pagamento
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* Success Full Screen Overlay */}
      {showSuccessScreen && (
        <div className="fixed inset-0 z-50 bg-green-600 flex flex-col items-center justify-center text-white animate-fade-in">
            <div className="bg-white rounded-full p-6 mb-6 animate-bounce shadow-2xl">
                <CheckCircle className="w-20 h-20 text-green-600" />
            </div>
            <h2 className="text-4xl font-bold mb-2">Venda Realizada!</h2>
            <p className="text-green-100 text-lg mb-8">O estoque foi atualizado automaticamente.</p>
            
            <div className="bg-green-700 rounded-xl p-6 w-full max-w-sm mb-8 border border-green-500">
                <div className="flex justify-between mb-2">
                    <span className="text-green-200">Produto</span>
                    <span className="font-bold">{selectedProduct?.name}</span>
                </div>
                <div className="flex justify-between mb-2">
                    <span className="text-green-200">Quantidade</span>
                    <span className="font-bold">{quantity}x</span>
                </div>
                <div className="flex justify-between pt-4 border-t border-green-500">
                    <span className="text-green-200">Total Pago</span>
                    <span className="font-bold text-xl">{formatCurrency(totalValue)}</span>
                </div>
            </div>

            <button 
                onClick={resetSale}
                className="bg-white text-green-700 px-8 py-3 rounded-full font-bold hover:bg-green-50 transition shadow-lg"
            >
                Nova Venda
            </button>
        </div>
      )}
    </div>
  );
};

export default Sales;