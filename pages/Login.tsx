import React, { useState } from 'react';
import { useInventory } from '../contexts/InventoryContext';
import { UserRole } from '../types';
import { ShieldCheck, User, Eye, X, Lock, ArrowRight } from 'lucide-react';

const Login = () => {
  const { login } = useInventory();
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setError('');
    setUsername('');
    setPassword('');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) return;
    
    setIsLoading(true);
    setError('');

    // Small artificial delay to simulate network request
    setTimeout(async () => {
        const success = await login(username, password, selectedRole);
        if (!success) {
            setError('Usuário ou senha incorretos para este perfil.');
            setIsLoading(false);
        }
        // If success, the App router will redirect automatically due to currentUser change
    }, 600);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4 relative">
      <div className="max-w-md w-full bg-white rounded-xl shadow-xl overflow-hidden p-8 relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 text-blue-600 rounded-full mb-4">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900">Bem-vindo ao TF Stock</h2>
          <p className="text-gray-500 mt-2">Selecione seu nível de acesso para entrar</p>
        </div>

        <div className="space-y-4">
            <button
              type="button"
              onClick={() => handleRoleSelect(UserRole.ADMIN)}
              className="w-full flex items-center p-4 border-2 border-gray-100 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all group"
            >
              <div className="p-2 rounded-full mr-4 bg-blue-100 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold text-gray-900">Administrador</h3>
                <p className="text-xs text-gray-500">Acesso total ao sistema</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleRoleSelect(UserRole.OPERATOR)}
              className="w-full flex items-center p-4 border-2 border-gray-100 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all group"
            >
              <div className="p-2 rounded-full mr-4 bg-green-100 text-green-600 group-hover:bg-green-600 group-hover:text-white transition-colors">
                <User className="w-6 h-6" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold text-gray-900">Operador</h3>
                <p className="text-xs text-gray-500">Movimentações e Vendas</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleRoleSelect(UserRole.VIEWER)}
              className="w-full flex items-center p-4 border-2 border-gray-100 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all group"
            >
              <div className="p-2 rounded-full mr-4 bg-purple-100 text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                <Eye className="w-6 h-6" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold text-gray-900">Leitor</h3>
                <p className="text-xs text-gray-500">Apenas consulta</p>
              </div>
            </button>
        </div>
      </div>

      {/* LOGIN MODAL */}
      {selectedRole && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm animate-fade-in">
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-fade-in-up">
                  <div className="bg-gray-50 p-4 border-b border-gray-100 flex justify-between items-center">
                      <h3 className="font-bold text-gray-800 flex items-center">
                        {selectedRole === UserRole.ADMIN && <ShieldCheck className="w-5 h-5 mr-2 text-blue-600" />}
                        {selectedRole === UserRole.OPERATOR && <User className="w-5 h-5 mr-2 text-green-600" />}
                        {selectedRole === UserRole.VIEWER && <Eye className="w-5 h-5 mr-2 text-purple-600" />}
                        Login: {selectedRole === UserRole.ADMIN ? 'Administrador' : selectedRole === UserRole.OPERATOR ? 'Operador' : 'Leitor'}
                      </h3>
                      <button onClick={() => setSelectedRole(null)} className="text-gray-400 hover:text-gray-600">
                          <X className="w-5 h-5" />
                      </button>
                  </div>
                  
                  <form onSubmit={handleLogin} className="p-6 space-y-4">
                        {error && (
                            <div className="bg-red-50 text-red-600 text-xs p-3 rounded-lg border border-red-100">
                                {error}
                            </div>
                        )}

                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Usuário</label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <input 
                                    type="text" 
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                    placeholder="Digite seu usuário"
                                    autoFocus
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Senha</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <input 
                                    type="password" 
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>
                        
                        {selectedRole === UserRole.ADMIN && (
                             <p className="text-xs text-gray-400 text-center">Dica: Admin / Admin1234</p>
                        )}
                        {(selectedRole === UserRole.OPERATOR || selectedRole === UserRole.VIEWER) && (
                             <p className="text-xs text-gray-400 text-center">Dica: {selectedRole === UserRole.OPERATOR ? 'Operador' : 'Leitor'} / 123</p>
                        )}

                        <button 
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center"
                        >
                            {isLoading ? (
                                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                            ) : (
                                <>
                                    Entrar
                                    <ArrowRight className="w-4 h-4 ml-2" />
                                </>
                            )}
                        </button>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};

export default Login;