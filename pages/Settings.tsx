import React, { useState, useEffect } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { useInventory } from '../contexts/InventoryContext';
import { Palette, Globe, Image as ImageIcon, Save, RefreshCw, Layout } from 'lucide-react';

const Settings = () => {
  const { tenant, updateTheme } = useTheme();
  const { currentUser } = useInventory();
  
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    primary_color: '#3b82f6',
    secondary_color: '#1d4ed8',
    background_color: '#f3f4f6',
    logo_url: '',
    header_text: '',
    footer_text: '',
  });

  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (tenant) {
      setFormData({
        name: tenant.name || '',
        slug: tenant.slug || '',
        primary_color: tenant.primary_color || '#3b82f6',
        secondary_color: tenant.secondary_color || '#1d4ed8',
        background_color: tenant.background_color || '#f3f4f6',
        logo_url: tenant.logo_url || '',
        header_text: tenant.header_text || '',
        footer_text: tenant.footer_text || '',
      });
    }
  }, [tenant]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateTheme(formData);
      alert('Configurações de marca salvas com sucesso!');
    } catch (error) {
      console.error('Failed to save settings:', error);
    } finally {
      setIsSaving(false);
    }
  };

  if (currentUser?.role !== 'ADMIN') {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100 max-w-md">
          <Palette className="w-12 h-12 text-amber-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-amber-900 mb-2">Acesso Restrito</h2>
          <p className="text-amber-700">Apenas administradores podem alterar as configurações de marca do sistema.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Configurações de Marca</h2>
          <p className="text-gray-500">Personalize a identidade visual do seu sistema whitelabel.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Visual Preview */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-6 flex items-center">
              <RefreshCw className="w-4 h-4 mr-2" /> Pré-visualização
            </h3>
            
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-gray-100 space-y-4" style={{ backgroundColor: formData.background_color }}>
                <div className="h-10 rounded-lg flex items-center px-3 gap-2 shadow-sm" style={{ background: `linear-gradient(to right, ${formData.primary_color}, ${formData.secondary_color})` }}>
                  {formData.logo_url ? (
                    <img src={formData.logo_url} alt="Logo" className="h-5 w-auto" />
                  ) : (
                    <div className="w-5 h-5 bg-white/20 rounded"></div>
                  )}
                  <div className="h-2 w-20 bg-white/30 rounded"></div>
                </div>
                
                <div className="grid grid-cols-3 gap-2">
                  <div className="h-20 bg-white rounded-lg shadow-sm border border-gray-50 p-2 space-y-2">
                    <div className="h-2 w-full bg-gray-100 rounded"></div>
                    <div className="h-4 w-1/2 rounded" style={{ backgroundColor: formData.primary_color }}></div>
                  </div>
                  <div className="h-20 bg-white rounded-lg shadow-sm border border-gray-50 p-2 space-y-2">
                    <div className="h-2 w-full bg-gray-100 rounded"></div>
                    <div className="h-4 w-1/2 rounded" style={{ backgroundColor: formData.secondary_color }}></div>
                  </div>
                  <div className="h-20 bg-white rounded-lg shadow-sm border border-gray-50 p-2 space-y-2">
                    <div className="h-2 w-full bg-gray-100 rounded"></div>
                    <div className="h-4 w-1/2 rounded" style={{ backgroundColor: formData.primary_color, opacity: 0.5 }}></div>
                  </div>
                </div>

                <div className="h-8 w-full bg-white rounded-lg shadow-sm border border-gray-50 flex items-center justify-center">
                  <div className="h-2 w-24 bg-gray-100 rounded"></div>
                </div>
              </div>
              
              <p className="text-[10px] text-gray-400 text-center italic">
                * Representação aproximada da interface.
              </p>
            </div>
          </div>

          <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
            <h4 className="text-blue-900 font-bold text-sm mb-2 flex items-center">
              <Globe className="w-4 h-4 mr-2" /> URL de Acesso Direto
            </h4>
            <p className="text-blue-700 text-xs mb-3">
              Seus clientes podem acessar o sistema diretamente com sua marca através deste link:
            </p>
            <div className="bg-white p-2 rounded-lg border border-blue-200 font-mono text-[10px] text-blue-600 break-all">
              {window.location.origin}/#/app/{formData.slug}/login
            </div>
          </div>
        </div>

        {/* Configuration Form */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Basic Info */}
              <div className="space-y-4 md:col-span-2">
                <h3 className="text-sm font-bold text-gray-800 flex items-center">
                  <Layout className="w-4 h-4 mr-2" /> Informações Básicas
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Nome da Empresa</label>
                    <div className="flex items-center gap-3 p-2 bg-gray-50 rounded-xl border border-gray-200 focus-within:ring-2 focus-within:ring-primary transition-all">
                      <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center border border-gray-100 shadow-sm">
                        <Layout className="w-5 h-5 text-gray-400" />
                      </div>
                      <input 
                        type="text" 
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="flex-1 bg-transparent border-none focus:ring-0 text-sm font-medium"
                        placeholder="Nome da sua empresa"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Slug da URL</label>
                    <div className="flex items-center gap-3 p-2 bg-gray-50 rounded-xl border border-gray-200 focus-within:ring-2 focus-within:ring-primary transition-all">
                      <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center border border-gray-100 shadow-sm">
                        <Globe className="w-5 h-5 text-gray-400" />
                      </div>
                      <div className="flex-1 flex items-center">
                        <span className="text-gray-400 text-xs mr-1">app/</span>
                        <input 
                          type="text" 
                          value={formData.slug}
                          onChange={(e) => setFormData({...formData, slug: e.target.value.toLowerCase().replace(/\s+/g, '-')})}
                          className="flex-1 bg-transparent border-none focus:ring-0 text-sm font-mono"
                          placeholder="minha-empresa"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Colors */}
              <div className="space-y-4 md:col-span-2 pt-4 border-t border-gray-50">
                <h3 className="text-sm font-bold text-gray-800 flex items-center">
                  <Palette className="w-4 h-4 mr-2" /> Paleta de Cores
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1 text-center">Cor Primária</label>
                    <div className="flex items-center justify-center p-4 bg-gray-50 rounded-xl border border-gray-200 h-24">
                      <div className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-white shadow-md">
                        <input 
                          type="color" 
                          value={formData.primary_color}
                          onChange={(e) => setFormData({...formData, primary_color: e.target.value})}
                          className="absolute inset-0 w-[200%] h-[200%] -translate-x-1/4 -translate-y-1/4 cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1 text-center">Cor Secundária</label>
                    <div className="flex items-center justify-center p-4 bg-gray-50 rounded-xl border border-gray-200 h-24">
                      <div className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-white shadow-md">
                        <input 
                          type="color" 
                          value={formData.secondary_color}
                          onChange={(e) => setFormData({...formData, secondary_color: e.target.value})}
                          className="absolute inset-0 w-[200%] h-[200%] -translate-x-1/4 -translate-y-1/4 cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1 text-center">Cor de Fundo</label>
                    <div className="flex items-center justify-center p-4 bg-gray-50 rounded-xl border border-gray-200 h-24">
                      <div className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-white shadow-md">
                        <input 
                          type="color" 
                          value={formData.background_color}
                          onChange={(e) => setFormData({...formData, background_color: e.target.value})}
                          className="absolute inset-0 w-[200%] h-[200%] -translate-x-1/4 -translate-y-1/4 cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Assets */}
              <div className="space-y-4 md:col-span-2 pt-4 border-t border-gray-50">
                <h3 className="text-sm font-bold text-gray-800 flex items-center">
                  <ImageIcon className="w-4 h-4 mr-2" /> Ativos e Textos
                </h3>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">URL do Logotipo (PNG/SVG)</label>
                    <div className="flex items-center gap-3 p-2 bg-gray-50 rounded-xl border border-gray-200 focus-within:ring-2 focus-within:ring-primary transition-all">
                      <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center border border-gray-100 shadow-sm">
                        <ImageIcon className="w-5 h-5 text-gray-400" />
                      </div>
                      <input 
                        type="text" 
                        value={formData.logo_url}
                        onChange={(e) => setFormData({...formData, logo_url: e.target.value})}
                        placeholder="https://exemplo.com/logo.png"
                        className="flex-1 bg-transparent border-none focus:ring-0 text-sm"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Texto do Cabeçalho</label>
                      <div className="flex items-center gap-3 p-2 bg-gray-50 rounded-xl border border-gray-200 focus-within:ring-2 focus-within:ring-primary transition-all">
                        <input 
                          type="text" 
                          value={formData.header_text}
                          onChange={(e) => setFormData({...formData, header_text: e.target.value})}
                          placeholder="Ex: Gestão Inteligente"
                          className="flex-1 bg-transparent border-none focus:ring-0 text-sm"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Texto do Rodapé</label>
                      <div className="flex items-center gap-3 p-2 bg-gray-50 rounded-xl border border-gray-200 focus-within:ring-2 focus-within:ring-primary transition-all">
                        <input 
                          type="text" 
                          value={formData.footer_text}
                          onChange={(e) => setFormData({...formData, footer_text: e.target.value})}
                          placeholder="Ex: © 2024 Minha Empresa"
                          className="flex-1 bg-transparent border-none focus:ring-0 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-50 flex justify-end">
              <button 
                type="submit"
                disabled={isSaving}
                className="bg-primary text-white px-8 py-3 rounded-xl font-bold flex items-center shadow-lg shadow-primary/20 hover:opacity-90 transition-all active:scale-95"
              >
                {isSaving ? (
                  <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                ) : (
                  <Save className="w-5 h-5 mr-2" />
                )}
                Salvar Alterações
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Settings;
