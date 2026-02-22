import React, { useState, useMemo, useEffect } from 'react';
import { useInventory } from '../contexts/InventoryContext';
import { MovementType, UserRole, Product } from '../types';
import { Search, ShoppingCart, Plus, Minus, ArrowLeft, Image as ImageIcon, AlertCircle, CheckCircle, CreditCard, DollarSign, Wallet, X, Banknote, Trash2 } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

type PaymentMethod = 'DINHEIRO' | 'PIX' | 'CREDITO' | 'DEBITO';

interface CartItem {
    product: Product;
    quantity: number;
    subtotal: number;
}

const Sales = () => {
  const { products, registerMovement, currentUser } = useInventory();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const navigate = useNavigate();
  const location = useLocation();

  // Cart State
  const [cart, setCart] = useState<CartItem[]>([]);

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

    const matches = products.filter(p => 
        p.name.toLowerCase().includes(term) ||
        p.code.toLowerCase().includes(term)
    );

    return matches.slice(0, 5);
  }, [products, searchTerm]);

  const selectedProduct = useMemo(() => 
    products.find(p => p.id === selectedProductId), 
  [products, selectedProductId]);

  const handleSelectProduct = (product: Product) => {
    setSelectedProductId(product.id);
    setSearchTerm(''); 
    setQuantity(1);
  };

  const addToCart = () => {
      if (!selectedProduct) return;

      // Check current cart quantity for this product
      const existingItemIndex = cart.findIndex(item => item.product.id === selectedProduct.id);
      const currentCartQty = existingItemIndex >= 0 ? cart[existingItemIndex].quantity : 0;

      // Stock Validation
      if (currentCartQty + quantity > selectedProduct.quantity) {
          alert(`Estoque insuficiente! Disponível: ${selectedProduct.quantity}, No Carrinho: ${currentCartQty}, Tentando adicionar: ${quantity}`);
          return;
      }

      if (existingItemIndex >= 0) {
          // Update existing item
          const updatedCart = [...cart];
          updatedCart[existingItemIndex].quantity += quantity;
          updatedCart[existingItemIndex].subtotal = updatedCart[existingItemIndex].quantity * selectedProduct.sell_price;
          setCart(updatedCart);
      } else {
          // Add new item
          setCart([...cart, {
              product: selectedProduct,
              quantity: quantity,
              subtotal: quantity * selectedProduct.sell_price
          }]);
      }

      // Reset selection
      setSelectedProductId('');
      setQuantity(1);
  };

  const removeFromCart = (index: number) => {
      const newCart = [...cart];
      newCart.splice(index, 1);
      setCart(newCart);
  };

  const cartTotal = cart.reduce((acc, item) => acc + item.subtotal, 0);

  // Calculation for Change
  const numericCashReceived = parseFloat(cashReceived.replace(',', '.')) || 0;
  const changeAmount = paymentMethod === 'DINHEIRO' ? numericCashReceived - cartTotal : 0;
  const isCashInsufficient = paymentMethod === 'DINHEIRO' && numericCashReceived < cartTotal;

  const handleInitiatePayment = () => {
    if (cart.length === 0) return;
    setPaymentModalOpen(true);
    setCashReceived('');
    setPaymentMethod('PIX');
  };

  const handleFinalizeSale = () => {
    if (isCashInsufficient) return;

    const methodLabel = {
        'DINHEIRO': 'Dinheiro',
        'PIX': 'PIX',
        'CREDITO': 'Cartão de Crédito',
        'DEBITO': 'Cartão de Débito'
    }[paymentMethod];

    // Process each item in cart
    cart.forEach(item => {
        registerMovement({
            product_id: item.product.id,
            type: MovementType.OUT,
            quantity: item.quantity,
            reason: `Venda - ${methodLabel}`,
            user_id: currentUser?.id || 'unknown',
            user_name: currentUser?.name || 'Vendedor'
        });
    });

    setPaymentModalOpen(false);
    setShowSuccessScreen(true);
  };

  const resetSale = () => {
      setShowSuccessScreen(false);
      setCart([]);
      setSelectedProductId('');
      setQuantity(1);
  };

  const formatCurrency = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4 mb-6">
        <button onClick={() => navigate('/')} className="p-2 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600">
             <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-bold text-gray-800">Nova Venda (PDV)</h1>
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
        {/* Left Column: Product Search & Selection */}
        <div className="lg:col-span-2 space-y-6">
            
            {/* Search Box */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 relative z-10">
                <label className="block text-sm font-medium text-gray-700 mb-2">Buscar Produto</label>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input 
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Digite o nome ou código..."
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-900"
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
                    <div className="absolute left-0 right-0 mt-2 bg-white border border-gray-100 rounded-xl shadow-lg overflow-hidden max-h-80 overflow-y-auto">
                        {filteredProducts.map(product => (
                            <button 
                                key={product.id}
                                onClick={() => handleSelectProduct(product)}
                                className="w-full text-left px-4 py-3 hover:bg-blue-50 flex justify-between items-center border-b border-gray-50 last:border-0 transition-colors"
                            >
                                <div className="flex items-center">
                                    <div className="w-10 h-10 bg-gray-100 rounded-md mr-3 flex items-center justify-center flex-shrink-0 overflow-hidden">
                                        {product.image_url ? <img src={product.image_url} className="w-full h-full object-cover"/> : <ImageIcon className="w-5 h-5 text-gray-400" />}
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-800 line-clamp-1">{product.name}</p>
                                        <p className="text-xs text-gray-500 font-mono">{product.code} • Disp: {product.quantity}</p>
                                    </div>
                                </div>
                                <span className="text-blue-600 font-bold text-sm whitespace-nowrap ml-2">
                                    {formatCurrency(product.sell_price)}
                                </span>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Selected Product Detail Area */}
            {selectedProduct && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden animate-fade-in p-6">
                    <div className="flex flex-col sm:flex-row gap-6 mb-6">
                        <div className="w-full sm:w-32 h-32 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                            {selectedProduct.image_url ? (
                                <img src={selectedProduct.image_url} alt={selectedProduct.name} className="w-full h-full object-cover" />
                            ) : (
                                <ImageIcon className="w-10 h-10 text-gray-400" />
                            )}
                        </div>
                        <div className="flex-1">
                            <h2 className="text-xl font-bold text-gray-800 mb-1">{selectedProduct.name}</h2>
                            <p className="text-sm text-gray-500 font-mono mb-3">{selectedProduct.code}</p>
                            <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                                <span className="text-gray-600 text-sm">Preço Unitário</span>
                                <span className="font-bold text-blue-600 text-lg">{formatCurrency(selectedProduct.sell_price)}</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-4 border-t border-gray-100 pt-6">
                        <div className="flex items-center space-x-4 bg-gray-50 rounded-lg p-1">
                            <button 
                                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                className="p-3 rounded-md hover:bg-white hover:shadow-sm text-gray-600 transition"
                            >
                                <Minus className="w-4 h-4" />
                            </button>
                            <span className="text-xl font-bold w-12 text-center text-gray-800">{quantity}</span>
                            <button 
                                onClick={() => setQuantity(Math.min(selectedProduct.quantity, quantity + 1))}
                                className="p-3 rounded-md hover:bg-white hover:shadow-sm text-gray-600 transition"
                            >
                                <Plus className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="flex-1 w-full text-center sm:text-left sm:pl-4">
                             <p className="text-xs text-gray-500 uppercase">Subtotal Item</p>
                             <p className="text-lg font-bold text-gray-800">{formatCurrency(quantity * selectedProduct.sell_price)}</p>
                        </div>

                        <button 
                            onClick={addToCart}
                            disabled={!canSell}
                            className="w-full sm:w-auto px-8 py-3 bg-blue-600 text-white rounded-lg flex items-center justify-center font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-200"
                        >
                            <ShoppingCart className="w-5 h-5 mr-2" />
                            Adicionar ao Pedido
                        </button>
                    </div>
                </div>
            )}
            
            {!selectedProduct && (
                 <div className="bg-gray-50 border border-gray-200 border-dashed rounded-xl p-10 flex flex-col items-center justify-center text-gray-400">
                     <ShoppingCart className="w-12 h-12 mb-3 opacity-20" />
                     <p>Use a busca acima para selecionar um produto</p>
                 </div>
            )}
        </div>

        {/* Right Column: Order Summary (Cart) */}
        <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col h-full min-h-[500px]">
                <div className="p-6 border-b border-gray-100 bg-gray-50 rounded-t-xl">
                    <h3 className="text-lg font-bold text-gray-800 flex items-center">
                        <ShoppingCart className="w-5 h-5 mr-2 text-blue-600" />
                        Resumo do Pedido
                    </h3>
                </div>
                
                {/* Cart Items List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar max-h-[400px]">
                    {cart.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400 py-10">
                            <p className="text-sm">O carrinho está vazio.</p>
                        </div>
                    ) : (
                        cart.map((item, index) => (
                            <div key={`${item.product.id}-${index}`} className="flex justify-between items-center p-3 bg-white border border-gray-100 rounded-lg shadow-sm hover:border-blue-200 transition">
                                <div className="flex-1 min-w-0 pr-3">
                                    <p className="font-bold text-gray-800 text-sm truncate">{item.product.name}</p>
                                    <p className="text-xs text-gray-500">
                                        {item.quantity}x {formatCurrency(item.product.sell_price)}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-blue-600 text-sm">{formatCurrency(item.subtotal)}</p>
                                    <button 
                                        onClick={() => removeFromCart(index)}
                                        className="text-red-400 hover:text-red-600 text-xs mt-1 flex items-center ml-auto"
                                    >
                                        <Trash2 className="w-3 h-3 mr-1" /> Remover
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Totals & Actions */}
                <div className="p-6 border-t border-gray-100 bg-gray-50 rounded-b-xl mt-auto">
                    <div className="flex justify-between items-center mb-6">
                        <span className="text-gray-600 font-medium">Total Geral</span>
                        <span className="text-2xl font-bold text-gray-900">{formatCurrency(cartTotal)}</span>
                    </div>

                    <button 
                        onClick={handleInitiatePayment}
                        disabled={cart.length === 0 || !canSell}
                        className={`w-full py-4 rounded-xl font-bold text-white text-lg transition-all flex items-center justify-center
                            ${cart.length === 0 || !canSell
                                ? 'bg-gray-300 cursor-not-allowed' 
                                : 'bg-green-600 hover:bg-green-700 shadow-lg shadow-green-200 transform hover:scale-[1.02]'
                            }`}
                    >
                        <CheckCircle className="w-6 h-6 mr-2" />
                        Finalizar Compra
                    </button>
                </div>
            </div>
        </div>
      </div>

      {/* Payment Modal */}
      {isPaymentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all scale-100">
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                    <h3 className="text-lg font-bold text-gray-800">Pagamento</h3>
                    <button onClick={() => setPaymentModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    <div className="text-center mb-6">
                        <p className="text-sm text-gray-500 mb-1">Total a Pagar</p>
                        <p className="text-4xl font-bold text-blue-600">{formatCurrency(cartTotal)}</p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-3">Forma de Pagamento</label>
                        <div className="grid grid-cols-2 gap-3">
                            <button 
                                onClick={() => setPaymentMethod('DINHEIRO')}
                                className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${paymentMethod === 'DINHEIRO' ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-200 hover:border-gray-300 text-gray-600'}`}
                            >
                                <DollarSign className="w-6 h-6 mb-1" />
                                <span className="text-xs font-bold">Dinheiro</span>
                            </button>
                            <button 
                                onClick={() => setPaymentMethod('PIX')}
                                className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${paymentMethod === 'PIX' ? 'border-teal-500 bg-teal-50 text-teal-700' : 'border-gray-200 hover:border-gray-300 text-gray-600'}`}
                            >
                                <Banknote className="w-6 h-6 mb-1" />
                                <span className="text-xs font-bold">PIX</span>
                            </button>
                            <button 
                                onClick={() => setPaymentMethod('CREDITO')}
                                className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${paymentMethod === 'CREDITO' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 hover:border-gray-300 text-gray-600'}`}
                            >
                                <CreditCard className="w-6 h-6 mb-1" />
                                <span className="text-xs font-bold">Crédito</span>
                            </button>
                            <button 
                                onClick={() => setPaymentMethod('DEBITO')}
                                className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${paymentMethod === 'DEBITO' ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-gray-200 hover:border-gray-300 text-gray-600'}`}
                            >
                                <Wallet className="w-6 h-6 mb-1" />
                                <span className="text-xs font-bold">Débito</span>
                            </button>
                        </div>
                    </div>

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
                                        className="w-full pl-10 p-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 font-bold text-lg text-gray-900"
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
                        Confirmar e Imprimir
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
            <p className="text-green-100 text-lg mb-8">Estoque atualizado com sucesso.</p>
            
            <div className="bg-green-700 rounded-xl p-6 w-full max-w-sm mb-8 border border-green-500">
                <div className="flex justify-between mb-4 pb-4 border-b border-green-600">
                    <span className="text-green-200">Itens no pedido</span>
                    <span className="font-bold">{cart.length}</span>
                </div>
                <div className="space-y-2 mb-4">
                    {cart.slice(0, 3).map((item, idx) => (
                        <div key={idx} className="flex justify-between text-sm">
                            <span className="text-green-100 truncate w-2/3">{item.product.name}</span>
                            <span className="font-mono">{item.quantity}x</span>
                        </div>
                    ))}
                    {cart.length > 3 && <p className="text-xs text-green-300 text-center">+ {cart.length - 3} outros itens...</p>}
                </div>
                <div className="flex justify-between pt-4 border-t border-green-500">
                    <span className="text-green-200">Total Pago</span>
                    <span className="font-bold text-xl">{formatCurrency(cartTotal)}</span>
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