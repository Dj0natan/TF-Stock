import React, { useState } from 'react';
import { useInventory } from '../contexts/InventoryContext';
import { UserRole, User } from '../types';
import { Users as UsersIcon, Plus, Trash2, ShieldCheck, User as UserIcon, Eye, Save, X, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const UsersPage = () => {
    const { users, addUser, deleteUser, currentUser } = useInventory();
    const navigate = useNavigate();
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // States for Delete Confirmation Modal
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState<string | null>(null);
    
    // Form State
    const [formData, setFormData] = useState({
        name: '',
        username: '',
        email: '',
        password: '',
        role: UserRole.OPERATOR
    });

    // Validar se o usuário atual é ADMIN
    if (currentUser?.role !== UserRole.ADMIN) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] text-gray-500">
                <ShieldCheck className="w-16 h-16 text-gray-300 mb-4" />
                <h2 className="text-xl font-bold text-gray-700">Acesso Negado</h2>
                <p>Apenas administradores podem gerenciar usuários.</p>
                <button onClick={() => navigate('/')} className="mt-4 text-blue-600 hover:underline">Voltar ao Dashboard</button>
            </div>
        );
    }

    const handleDeleteClick = (id: string) => {
        if (id === currentUser?.id) {
            alert("Você não pode excluir seu próprio usuário enquanto está logado.");
            return;
        }
        setUserToDelete(id);
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = () => {
        if (userToDelete) {
            deleteUser(userToDelete);
            setIsDeleteModalOpen(false);
            setUserToDelete(null);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Simple Validation
        if (!formData.name || !formData.username || !formData.password) {
            alert("Preencha todos os campos obrigatórios.");
            return;
        }
        
        // Check if username exists
        if (users.some(u => u.username?.toLowerCase() === formData.username.toLowerCase())) {
            alert("Este nome de usuário já está em uso.");
            return;
        }

        addUser(formData);
        setIsModalOpen(false);
        setFormData({ name: '', username: '', email: '', password: '', role: UserRole.OPERATOR });
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 flex items-center">
                        <UsersIcon className="w-6 h-6 mr-2 text-blue-600" />
                        Gestão de Usuários
                    </h1>
                    <p className="text-sm text-gray-500">Cadastre e gerencie permissões de acesso ao sistema.</p>
                </div>
                <button 
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-sm font-medium"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    Novo Usuário
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-600">
                        <thead className="bg-gray-50 text-gray-900 font-medium border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-4">Nome</th>
                                <th className="px-6 py-4">Usuário</th>
                                <th className="px-6 py-4">Email</th>
                                <th className="px-6 py-4">Permissão</th>
                                <th className="px-6 py-4 text-right">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {users.map((user) => (
                                <tr key={user.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-900">
                                        <div className="flex items-center">
                                            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mr-3 font-bold text-xs">
                                                {user.name.charAt(0).toUpperCase()}
                                            </div>
                                            {user.name}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 font-mono">{user.username}</td>
                                    <td className="px-6 py-4 text-gray-500">{user.email}</td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                                            ${user.role === UserRole.ADMIN ? 'bg-blue-100 text-blue-800' : 
                                              user.role === UserRole.OPERATOR ? 'bg-green-100 text-green-800' : 'bg-purple-100 text-purple-800'}`}>
                                            {user.role === UserRole.ADMIN && <ShieldCheck className="w-3 h-3 mr-1" />}
                                            {user.role === UserRole.OPERATOR && <UserIcon className="w-3 h-3 mr-1" />}
                                            {user.role === UserRole.VIEWER && <Eye className="w-3 h-3 mr-1" />}
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        {user.id !== currentUser?.id && (
                                            <button 
                                                onClick={() => handleDeleteClick(user.id)}
                                                className="text-red-400 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition flex items-center justify-center ml-auto"
                                                title="Excluir Usuário"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        )}
                                        {user.id === currentUser?.id && (
                                            <span className="text-xs text-gray-400 italic">Você</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal de Cadastro */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in-up">
                        <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                            <h3 className="font-bold text-gray-800">Cadastrar Novo Usuário</h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Nome Completo</label>
                                <input 
                                    required
                                    value={formData.name}
                                    onChange={e => setFormData({...formData, name: e.target.value})}
                                    className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Usuário (Login)</label>
                                    <input 
                                        required
                                        value={formData.username}
                                        onChange={e => setFormData({...formData, username: e.target.value})}
                                        className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Senha</label>
                                    <input 
                                        required
                                        type="password"
                                        value={formData.password}
                                        onChange={e => setFormData({...formData, password: e.target.value})}
                                        className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                <input 
                                    type="email"
                                    value={formData.email}
                                    onChange={e => setFormData({...formData, email: e.target.value})}
                                    className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Nível de Acesso</label>
                                <div className="grid grid-cols-3 gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setFormData({...formData, role: UserRole.ADMIN})}
                                        className={`flex flex-col items-center justify-center p-2 rounded-lg border transition-all ${formData.role === UserRole.ADMIN ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                                    >
                                        <ShieldCheck className="w-5 h-5 mb-1" />
                                        <span className="text-xs font-bold">Admin</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setFormData({...formData, role: UserRole.OPERATOR})}
                                        className={`flex flex-col items-center justify-center p-2 rounded-lg border transition-all ${formData.role === UserRole.OPERATOR ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                                    >
                                        <UserIcon className="w-5 h-5 mb-1" />
                                        <span className="text-xs font-bold">Operador</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setFormData({...formData, role: UserRole.VIEWER})}
                                        className={`flex flex-col items-center justify-center p-2 rounded-lg border transition-all ${formData.role === UserRole.VIEWER ? 'border-purple-500 bg-purple-50 text-purple-700' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                                    >
                                        <Eye className="w-5 h-5 mb-1" />
                                        <span className="text-xs font-bold">Leitor</span>
                                    </button>
                                </div>
                            </div>

                            <button 
                                type="submit"
                                className="w-full py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition flex items-center justify-center"
                            >
                                <Save className="w-4 h-4 mr-2" />
                                Salvar Usuário
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal de Confirmação de Exclusão */}
            {isDeleteModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full p-6 animate-fade-in-up">
                        <div className="text-center">
                            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <AlertTriangle className="w-6 h-6 text-red-600" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-800 mb-2">Excluir Usuário?</h3>
                            <p className="text-sm text-gray-500 mb-6">
                                Tem certeza que deseja remover este acesso? O usuário não poderá mais fazer login no sistema.
                            </p>
                            <div className="flex gap-3 justify-center">
                                <button 
                                    onClick={() => setIsDeleteModalOpen(false)}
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

export default UsersPage;