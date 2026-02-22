import React, { useState } from 'react';
import { useInventory } from '../contexts/InventoryContext';
import { useTheme } from '../contexts/ThemeContext';
import { ShieldCheck, User, Lock, ArrowRight, Package } from 'lucide-react';

const Login = () => {
  const { login } = useInventory();
  const { tenant } = useTheme();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
        setError("Por favor, preencha todos os campos.");
        return;
    }

    setIsLoading(true);
    setError('');

    // Small artificial delay to simulate network request
    setTimeout(async () => {
        const success = await login(username, password);
        if (!success) {
            setError('Usuário ou senha incorretos. Verifique suas credenciais.');
            setIsLoading(false);
        }
        // If success, the App router will redirect automatically due to currentUser change
    }, 600);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4 relative" style={{ backgroundColor: 'var(--color-bg)' }}>
        {/* Background Decoration */}
        <div className="absolute inset-0 z-0 overflow-hidden">
             <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full opacity-20 blur-3xl" style={{ backgroundColor: 'var(--color-primary)' }}></div>
             <div className="absolute top-[40%] -right-[10%] w-[40%] h-[60%] rounded-full opacity-20 blur-3xl" style={{ backgroundColor: 'var(--color-secondary)' }}></div>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden relative z-10 animate-fade-in-up">
            <div className="p-8 text-center" style={{ background: `linear-gradient(to right, var(--color-primary), var(--color-secondary))` }}>
                <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                    {tenant?.logo_url ? (
                        <img src={tenant.logo_url} alt={tenant.name} className="w-10 h-10 object-contain" />
                    ) : (
                        <Package className="w-8 h-8 text-white" />
                    )}
                </div>
                <h2 className="text-2xl font-bold text-white tracking-wide uppercase">{tenant?.name || 'TF STOCK'}</h2>
                <p className="text-white/80 text-sm mt-1">{tenant?.header_text || 'Sistema de Controle de Estoque'}</p>
            </div>
                  
            <form onSubmit={handleLogin} className="p-8 space-y-6">
                <div className="text-center mb-2">
                    <h3 className="text-gray-800 font-bold text-lg">Acesse sua conta</h3>
                    <p className="text-gray-400 text-sm">Entre com suas credenciais abaixo</p>
                </div>

                {error && (
                    <div className="bg-red-50 text-red-600 text-xs p-3 rounded-lg border border-red-100 flex items-start">
                         <span className="font-bold mr-1">Erro:</span> {error}
                    </div>
                )}

                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Usuário</label>
                        <div className="relative group">
                            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors w-5 h-5" />
                            <input 
                                type="text" 
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all bg-gray-50 focus:bg-white"
                                placeholder="Digite seu usuário"
                                autoFocus
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Senha</label>
                        <div className="relative group">
                            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors w-5 h-5" />
                            <input 
                                type="password" 
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all bg-gray-50 focus:bg-white"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>
                </div>

                <button 
                    type="submit"
                    disabled={isLoading}
                    className="w-full text-white font-bold py-3.5 rounded-xl hover:opacity-90 transition-all transform active:scale-[0.98] flex items-center justify-center shadow-lg shadow-primary/30"
                    style={{ backgroundColor: 'var(--color-primary)' }}
                >
                    {isLoading ? (
                        <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    ) : (
                        <>
                            Entrar
                            <ArrowRight className="w-5 h-5 ml-2" />
                        </>
                    )}
                </button>

                <div className="mt-6 text-center">
                    <div className="inline-block px-4 py-2 bg-gray-50 rounded-lg border border-gray-100">
                        <p className="text-xs text-gray-500 font-medium">Primeiro acesso?</p>
                        <p className="text-xs text-gray-400 mt-1">
                            Use: <span className="font-mono text-gray-600 font-bold">Admin</span> / <span className="font-mono text-gray-600 font-bold">Admin1234</span>
                        </p>
                    </div>
                </div>
            </form>
        </div>
        
        <div className="absolute bottom-6 text-center text-gray-400 text-xs">
            &copy; {new Date().getFullYear()} {tenant?.name || 'TF Stock'}. {tenant?.footer_text || 'Todos os direitos reservados.'}
        </div>
    </div>
  );
};

export default Login;
