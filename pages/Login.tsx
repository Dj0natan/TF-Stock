import React, { useState } from 'react';
import { useInventory } from '../contexts/InventoryContext';
import { UserRole } from '../types';
import { ShieldCheck, User, Eye } from 'lucide-react';

const Login = () => {
  const { login } = useInventory();
  const [selectedRole, setSelectedRole] = useState<UserRole>(UserRole.ADMIN);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    login(selectedRole);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100">
      <div className="max-w-md w-full bg-white rounded-xl shadow-xl overflow-hidden p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 text-blue-600 rounded-full mb-4">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900">Bem-vindo ao Nexus</h2>
          <p className="text-gray-500 mt-2">Selecione seu nível de acesso para entrar</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="grid grid-cols-1 gap-4">
            <button
              type="button"
              onClick={() => setSelectedRole(UserRole.ADMIN)}
              className={`flex items-center p-4 border-2 rounded-lg transition-all ${selectedRole === UserRole.ADMIN ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-200'}`}
            >
              <div className={`p-2 rounded-full mr-4 ${selectedRole === UserRole.ADMIN ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-500'}`}>
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold text-gray-900">Administrador</h3>
                <p className="text-sm text-gray-500">Acesso total ao sistema</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSelectedRole(UserRole.OPERATOR)}
              className={`flex items-center p-4 border-2 rounded-lg transition-all ${selectedRole === UserRole.OPERATOR ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-200'}`}
            >
              <div className={`p-2 rounded-full mr-4 ${selectedRole === UserRole.OPERATOR ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-500'}`}>
                <User className="w-6 h-6" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold text-gray-900">Operador</h3>
                <p className="text-sm text-gray-500">Movimentações de estoque</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSelectedRole(UserRole.VIEWER)}
              className={`flex items-center p-4 border-2 rounded-lg transition-all ${selectedRole === UserRole.VIEWER ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-200'}`}
            >
              <div className={`p-2 rounded-full mr-4 ${selectedRole === UserRole.VIEWER ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-500'}`}>
                <Eye className="w-6 h-6" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold text-gray-900">Leitor</h3>
                <p className="text-sm text-gray-500">Apenas consulta</p>
              </div>
            </button>
          </div>

          <button
            type="submit"
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Acessar Sistema
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
