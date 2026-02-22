import React, { useState, useMemo, useEffect } from 'react';
import { useInventory } from '../contexts/InventoryContext';
import { Product, UserRole } from '../types';
import { Plus, Search, Edit2, Trash2, X, AlertCircle, Settings, Image as ImageIcon, ArrowLeft, ShoppingCart, List, Save, CheckCircle, Calendar, AlertTriangle, Clock } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

type TabType = 'list' | 'register';

// Simple ID generator for fallback
const generateId = () => Date.now().toString(36) + Math.random().toString(36).substring(2);

const Products = () => {
  const { products, categories, addProduct, updateProduct, deleteProduct, currentUser, expirationAlertDays } = useInventory();
  const [activeTab, setActiveTab] = useState<TabType>('list');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all'); // all, lowStock, expiring
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  // Delete Modal States
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [productToDeleteId, setProductToDeleteId] = useState<string | null>(null);
  
  const [successMsg, setSuccessMsg] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  // Handle filter from navigation state (e.g. coming from Dashboard)
  useEffect(() => {
    if (location.state && location.state.filter) {
        setFilterType(location.state.filter);
    }
  }, [location.state]);

  // Permissions Logic
  const canEdit = currentUser?.role === UserRole.ADMIN; // Only Admin can create/edit products
  const canDelete = currentUser?.role === UserRole.ADMIN; // Only Admin can delete
  const canSell = currentUser?.role === UserRole.ADMIN || currentUser?.role === UserRole.OPERATOR; // Operators can sell

  // Helper to check expiration
  const getExpirationStatus = (dateStr?: string) => {
      if (!dateStr) return 'ok';
      const today = new Date();
      const expDate = new Date(dateStr);
      const diffTime = expDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays < 0) return 'expired';
      if (diffDays <= expirationAlertDays) return 'expiring';
      return 'ok';
  };

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesSearch = 
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase());
      
      let matchesFilter = true;
      if (filterType === 'lowStock') {
          matchesFilter = product.quantity <= product.min_stock;
      } else if (filterType === 'expiring') {
          const status = getExpirationStatus(product.expiration_date);
          matchesFilter = status === 'expired' || status === 'expiring';
      }

      return matchesSearch && matchesFilter;
    });
  }, [products, searchTerm, filterType, expirationAlertDays]);

  const handleDeleteClick = (id: string) => {
    setProductToDeleteId(id);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (productToDeleteId) {
        deleteProduct(productToDeleteId);
        setSuccessMsg('Produto excluído com sucesso!');
        setShowDeleteModal(false);
        setProductToDeleteId(null);
        setTimeout(() => setSuccessMsg(''), 3000);
    }
  };

  const handleSell = (productId: string) => {
    navigate('/sales', { state: { productId } });
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setActiveTab('register');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFormSubmit = (data: any) => {
    if (editingProduct) {
      updateProduct({ ...editingProduct, ...data, quantity: editingProduct.quantity, last_updated: new Date().toISOString() });
      setSuccessMsg('Produto atualizado com sucesso!');
    } else {
      addProduct({ ...data, id: generateId(), last_updated: new Date().toISOString() });
      setSuccessMsg('Produto cadastrado com sucesso!');
    }
    
    setTimeout(() => {
        setSuccessMsg('');
        if (editingProduct) {
            setEditingProduct(null);
            setActiveTab('list');
        }
    }, 2000);
  };

  const handleCancelEdit = () => {
    setEditingProduct(null);
    setActiveTab('list');
  };

  return (
    <div className="space-y-6">
      {/* Header Area */}
      <div className="flex flex-col space-y-4">
        <div className="flex items-center space-x-4">
          <button onClick={() => navigate(-1)} className="p-2 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600">
             <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold text-gray-800">Estoque & Produtos</h1>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white p-1 rounded-xl border border-gray-200 inline-flex w-full sm:w-auto self-start shadow-sm">
            <button 
                onClick={() => { setActiveTab('list'); setEditingProduct(null); }}
                className={`flex items-center px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'list' ? 'bg-blue-50 text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
            >
                <List className="w-4 h-4 mr-2" />
                Visão Geral
            </button>
            {canEdit && (
                <button 
                    onClick={() => setActiveTab('register')}
                    className={`flex items-center px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'register' ? 'bg-blue-50 text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
                >
                    {editingProduct ? <Edit2 className="w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                    {editingProduct ? 'Editar Produto' : 'Novo Cadastro'}
                </button>
            )}
        </div>
      </div>

      {/* Feedback Message */}
      {successMsg && (
        <div className="fixed top-20 right-8 z-50 bg-green-50 text-green-800 border border-green-200 px-6 py-4 rounded-lg shadow-lg flex items-center animate-fade-in-down">
            <CheckCircle className="w-6 h-6 mr-3 text-green-600" />
            <div>
                <h4 className="font-bold">Sucesso!</h4>
                <p className="text-sm">{successMsg}</p>
            </div>
        </div>
      )}

      {/* CONTENT: LIST VIEW */}
      {activeTab === 'list' && (
        <div className="space-y-6 animate-fade-in">
            {/* Controls */}
            <div className="flex flex-col sm:flex-row justify-between gap-4">
                <div className="bg-white p-1 rounded-lg border border-gray-200 flex-1 flex shadow-sm max-w-2xl">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Buscar por nome, código ou categoria..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100"
                        />
                    </div>
                    <div className="w-px bg-gray-200 my-1 mx-2"></div>
                    <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        className="px-4 py-2 bg-transparent text-sm text-gray-600 outline-none cursor-pointer hover:text-gray-900"
                    >
                        <option value="all">Todos Status</option>
                        <option value="lowStock">Estoque Baixo</option>
                        <option value="expiring">Validade Próxima</option>
                    </select>
                </div>

                {canEdit && (
                    <button 
                        onClick={() => setIsSettingsModalOpen(true)}
                        className="flex items-center justify-center px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition shadow-sm"
                    >
                        <Settings className="w-5 h-5 mr-2" />
                        Configurações
                    </button>
                )}
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-600">
                    <thead className="bg-gray-50 text-gray-900 font-medium border-b border-gray-200">
                    <tr>
                        <th className="px-6 py-4">Produto</th>
                        <th className="px-6 py-4">Categoria</th>
                        <th className="px-6 py-4 text-center">Local</th>
                        <th className="px-6 py-4 text-center">Estoque</th>
                        <th className="px-6 py-4 text-right">Preço Venda</th>
                        <th className="px-6 py-4 text-center">Status</th>
                        <th className="px-6 py-4 text-right">Ações</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                    {filteredProducts.map((product) => {
                        const expStatus = getExpirationStatus(product.expiration_date);
                        
                        return (
                        <tr key={product.id} className="hover:bg-gray-50 transition">
                        <td className="px-6 py-4">
                            <div className="flex items-center">
                                <div className="h-10 w-10 flex-shrink-0 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden mr-3">
                                    {product.image_url ? (
                                        <img src={product.image_url} alt={product.name} className="h-full w-full object-cover" />
                                    ) : (
                                        <ImageIcon className="w-5 h-5 text-gray-400" />
                                    )}
                                </div>
                                <div>
                                    <div className="font-medium text-gray-900">{product.name}</div>
                                    <div className="text-gray-500 text-xs font-mono">{product.code}</div>
                                </div>
                            </div>
                        </td>
                        <td className="px-6 py-4">
                            <span className="inline-block px-2 py-1 bg-gray-100 rounded text-xs text-gray-600">{product.category}</span>
                        </td>
                        <td className="px-6 py-4 text-center text-xs">
                            {product.location || '-'}
                        </td>
                        <td className="px-6 py-4 text-center font-bold">
                            {product.quantity}
                        </td>
                        <td className="px-6 py-4 text-right">
                            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.sell_price)}
                        </td>
                        <td className="px-6 py-4 text-center">
                            <div className="flex flex-col gap-1 items-center">
                                {product.quantity <= product.min_stock ? (
                                    <span className="inline-flex items-center px-2 py-1 bg-red-100 text-red-700 text-xs font-medium rounded-full w-fit">
                                        <AlertCircle className="w-3 h-3 mr-1" /> Baixo
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full w-fit">
                                        Normal
                                    </span>
                                )}
                                
                                {expStatus === 'expired' && (
                                    <span className="inline-flex items-center px-2 py-1 bg-red-600 text-white text-xs font-medium rounded-full w-fit">
                                        <AlertTriangle className="w-3 h-3 mr-1" /> Vencido
                                    </span>
                                )}
                                {expStatus === 'expiring' && (
                                    <span className="inline-flex items-center px-2 py-1 bg-orange-100 text-orange-800 text-xs font-medium rounded-full w-fit">
                                        <Clock className="w-3 h-3 mr-1" /> Vence logo
                                    </span>
                                )}
                            </div>
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                            {canSell && (
                                <button onClick={() => handleSell(product.id)} className="text-green-600 hover:text-green-800 p-1" title="Vender">
                                    <ShoppingCart className="w-4 h-4" />
                                </button>
                            )}
                            {canEdit && (
                                <button onClick={() => handleEdit(product)} className="text-blue-600 hover:text-blue-800 p-1" title="Editar">
                                    <Edit2 className="w-4 h-4" />
                                </button>
                            )}
                            {canDelete && (
                                <button onClick={() => handleDeleteClick(product.id)} className="text-red-600 hover:text-red-800 p-1" title="Excluir">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            )}
                        </td>
                        </tr>
                    )})}
                    {filteredProducts.length === 0 && (
                        <tr>
                        <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                            Nenhum produto encontrado.
                        </td>
                        </tr>
                    )}
                    </tbody>
                </table>
                </div>
            </div>
        </div>
      )}

      {/* CONTENT: REGISTRATION FORM */}
      {activeTab === 'register' && canEdit && (
          <div className="animate-fade-in max-w-5xl mx-auto">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                    <div>
                        <h2 className="text-lg font-bold text-gray-800">
                            {editingProduct ? `Editando: ${editingProduct.name}` : 'Cadastrar Novo Produto'}
                        </h2>
                        <p className="text-sm text-gray-500">Preencha as informações abaixo para registrar um item no sistema.</p>
                    </div>
                    {editingProduct && (
                        <button onClick={handleCancelEdit} className="text-sm text-gray-500 hover:text-gray-700 underline">
                            Cancelar Edição
                        </button>
                    )}
                </div>
                
                <ProductForm 
                    key={editingProduct ? editingProduct.id : 'new'}
                    initialData={editingProduct} 
                    categories={categories}
                    existingLocations={[...new Set(products.map(p => p.location).filter(Boolean))]}
                    onSubmit={handleFormSubmit}
                    onCancel={handleCancelEdit}
                    isEditing={!!editingProduct}
                />
            </div>
          </div>
      )}

      {/* Modal Settings Management (Categories + Alerts) */}
      {isSettingsModalOpen && (
          <SettingsModal onClose={() => setIsSettingsModalOpen(false)} />
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full p-6 animate-fade-in-up">
                <div className="text-center">
                    <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <AlertTriangle className="w-6 h-6 text-red-600" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-800 mb-2">Excluir Produto?</h3>
                    <p className="text-sm text-gray-500 mb-6">
                        Você tem certeza que deseja remover este item? Esta ação não poderá ser desfeita e removerá o produto da lista.
                    </p>
                    <div className="flex gap-3 justify-center">
                        <button 
                            onClick={() => setShowDeleteModal(false)}
                            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium transition"
                        >
                            Cancelar
                        </button>
                        <button 
                            onClick={confirmDelete}
                            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium transition shadow-lg shadow-red-200"
                        >
                            Sim, Excluir
                        </button>
                    </div>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

const ProductForm: React.FC<{ 
  initialData: Product | null, 
  categories: string[],
  existingLocations: string[],
  onSubmit: (data: any) => void,
  onCancel: () => void,
  isEditing: boolean
}> = ({ initialData, categories, existingLocations, onSubmit, onCancel, isEditing }) => {
  const [formData, setFormData] = useState({
    code: initialData?.code || '',
    name: initialData?.name || '',
    category: initialData?.category || '',
    description: initialData?.description || '',
    supplier: initialData?.supplier || '',
    cost_price: initialData?.cost_price || 0,
    sell_price: initialData?.sell_price || 0,
    min_stock: initialData?.min_stock || 5,
    quantity: initialData?.quantity || 0, // For initial stock
    location: initialData?.location || '',
    image_url: initialData?.image_url || '',
    expiration_date: initialData?.expiration_date || '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) : value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    if (!isEditing) {
        // Reset form if not editing
        setFormData({
            code: '', name: '', category: '', description: '', supplier: '',
            cost_price: 0, sell_price: 0, min_stock: 5, quantity: 0, location: '', image_url: '', expiration_date: ''
        });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-8">
      <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Left: Image & Basic Info */}
          <div className="lg:w-1/3 space-y-6">
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <label className="block text-sm font-medium text-gray-700 mb-2 text-center">Imagem do Produto</label>
                <div className="w-full aspect-square bg-white rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden relative mb-4 group">
                    {formData.image_url ? (
                        <img src={formData.image_url} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                        <div className="text-center text-gray-400">
                            <ImageIcon className="w-12 h-12 mx-auto mb-2" />
                            <span className="text-xs">Cole a URL abaixo</span>
                        </div>
                    )}
                </div>
                <input 
                    name="image_url" 
                    value={formData.image_url} 
                    onChange={handleChange} 
                    placeholder="https://exemplo.com/imagem.jpg" 
                    className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                />
                <p className="text-xs text-gray-400 mt-2">Recomendado: Imagens quadradas (1:1)</p>
            </div>
            
            <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                 <h3 className="text-blue-800 font-bold text-sm mb-2 flex items-center">
                    <AlertCircle className="w-4 h-4 mr-2" />
                    Dicas de Cadastro
                 </h3>
                 <ul className="text-xs text-blue-700 space-y-1 list-disc list-inside">
                    <li>Use códigos (SKU) únicos.</li>
                    <li>Categorize corretamente para facilitar a busca.</li>
                    <li>Defina um estoque mínimo para receber alertas.</li>
                 </ul>
            </div>
          </div>

          {/* Right: Fields */}
          <div className="lg:w-2/3 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-gray-700 mb-1">Nome do Produto</label>
                    <input required name="name" value={formData.name} onChange={handleChange} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Ex: Notebook Dell Inspiron 15" />
                </div>
                
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Código (SKU)</label>
                    <input required name="code" value={formData.code} onChange={handleChange} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Ex: TEC-001" />
                </div>
                
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
                    <select required name="category" value={formData.category} onChange={handleChange} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white">
                        <option value="">Selecione...</option>
                        {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Preço de Custo (R$)</label>
                    <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">R$</span>
                        <input required type="number" step="0.01" name="cost_price" value={formData.cost_price} onChange={handleChange} className="w-full pl-10 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Preço de Venda (R$)</label>
                    <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">R$</span>
                        <input required type="number" step="0.01" name="sell_price" value={formData.sell_price} onChange={handleChange} className="w-full pl-10 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Estoque Mínimo (Alerta)</label>
                    <input required type="number" name="min_stock" value={formData.min_stock} onChange={handleChange} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Localização no Estoque</label>
                    <input 
                        list="locations-list"
                        name="location" 
                        value={formData.location} 
                        onChange={handleChange} 
                        placeholder="Ex: Corredor A, Prateleira 2" 
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                    />
                    <datalist id="locations-list">
                        {existingLocations.map(loc => (
                            <option key={loc} value={loc} />
                        ))}
                    </datalist>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Data de Validade (Opcional)</label>
                    <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input 
                            type="date" 
                            name="expiration_date" 
                            value={formData.expiration_date} 
                            onChange={handleChange} 
                            className="w-full pl-10 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white" 
                        />
                    </div>
                </div>

                {/* Initial Stock Field - Only visible when NOT editing */}
                {!isEditing && (
                     <div className="bg-green-50 p-3 rounded-lg border border-green-100 md:col-span-2">
                        <label className="block text-sm font-bold text-green-800 mb-1">Quantidade Inicial (Estoque)</label>
                        <div className="flex items-center">
                            <input 
                                type="number" 
                                name="quantity" 
                                value={formData.quantity} 
                                onChange={handleChange} 
                                min="0"
                                className="flex-1 p-3 border border-green-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none bg-white" 
                            />
                            <span className="ml-3 text-sm text-green-700">unidades</span>
                        </div>
                        <p className="text-xs text-green-600 mt-1">Isso criará um registro de entrada automática no sistema.</p>
                    </div>
                )}
                
                <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Fornecedor</label>
                    <input required name="supplier" value={formData.supplier} onChange={handleChange} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>

                <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Descrição Detalhada</label>
                    <textarea name="description" value={formData.description} onChange={handleChange} rows={4} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
            </div>

            <div className="flex justify-end gap-4 mt-8 pt-6 border-t border-gray-100">
                {isEditing && (
                    <button type="button" onClick={onCancel} className="px-6 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition font-medium">
                        Cancelar
                    </button>
                )}
                <button type="submit" className="px-8 py-3 bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition font-medium flex items-center shadow-lg shadow-blue-200">
                    <Save className="w-5 h-5 mr-2" />
                    {isEditing ? 'Salvar Alterações' : 'Cadastrar Produto'}
                </button>
            </div>
          </div>
      </div>
    </form>
  );
};

const SettingsModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const { categories, addCategory, removeCategory, expirationAlertDays, setExpirationAlertDays } = useInventory();
    const [newCat, setNewCat] = useState('');
    const [activeTab, setActiveTab] = useState<'categories' | 'alerts'>('categories');

    const handleAdd = (e: React.FormEvent) => {
        e.preventDefault();
        if (newCat.trim()) {
            addCategory(newCat.trim());
            setNewCat('');
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-fade-in-up">
            <div className="flex justify-between items-center p-4 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-800">Configurações</h2>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex border-b border-gray-100">
                <button 
                    onClick={() => setActiveTab('categories')}
                    className={`flex-1 py-3 text-sm font-medium ${activeTab === 'categories' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    Categorias
                </button>
                <button 
                    onClick={() => setActiveTab('alerts')}
                    className={`flex-1 py-3 text-sm font-medium ${activeTab === 'alerts' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    Alertas
                </button>
            </div>
            
            <div className="p-4">
                {activeTab === 'categories' && (
                    <div className="space-y-4">
                        <form onSubmit={handleAdd} className="flex gap-2">
                            <input 
                                value={newCat}
                                onChange={(e) => setNewCat(e.target.value)}
                                placeholder="Nova categoria..."
                                className="flex-1 p-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                                <Plus className="w-5 h-5" />
                            </button>
                        </form>

                        <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
                            {categories.map(cat => (
                                <div key={cat} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg group">
                                    <span className="font-medium text-gray-700">{cat}</span>
                                    <button onClick={() => removeCategory(cat)} className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'alerts' && (
                    <div className="space-y-6 py-2">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Alerta de Validade</label>
                            <p className="text-xs text-gray-500 mb-3">Defina com quantos dias de antecedência o sistema deve avisar sobre produtos próximos do vencimento.</p>
                            
                            <div className="flex items-center gap-3">
                                <div className="relative flex-1">
                                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                                    <input 
                                        type="number" 
                                        min="1"
                                        max="365"
                                        value={expirationAlertDays}
                                        onChange={(e) => setExpirationAlertDays(Math.max(1, parseInt(e.target.value) || 0))}
                                        className="w-full pl-10 p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    />
                                </div>
                                <span className="text-gray-600 font-medium">Dias</span>
                            </div>
                        </div>

                        <div className="bg-orange-50 p-4 rounded-lg border border-orange-100 flex items-start gap-3">
                            <AlertTriangle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                            <div className="text-xs text-orange-800">
                                <p className="font-bold mb-1">Como funciona:</p>
                                <ul className="list-disc list-inside space-y-1">
                                    <li>Produtos vencidos ficarão <span className="font-bold text-red-600">Vermelhos</span>.</li>
                                    <li>Produtos dentro do prazo configurado acima ficarão <span className="font-bold text-orange-600">Laranjas</span>.</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="p-4 border-t border-gray-100 text-right">
                <button onClick={onClose} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium">
                    Concluir
                </button>
            </div>
          </div>
        </div>
    );
};

export default Products;