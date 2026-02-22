import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Package, ArrowRightLeft, BarChart3, LogOut, UserCircle, ShoppingCart, Users, Palette } from 'lucide-react';
import { useInventory } from '../contexts/InventoryContext';
import { useTheme } from '../contexts/ThemeContext';
import { UserRole } from '../types';

const Sidebar: React.FC<{ isOpen: boolean; toggle: () => void }> = ({ isOpen, toggle }) => {
  const { logout, currentUser } = useInventory();
  const { tenant } = useTheme();

  const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/sales', icon: ShoppingCart, label: 'Vendas' },
    { to: '/products', icon: Package, label: 'Produtos' },
    { to: '/movements', icon: ArrowRightLeft, label: 'Movimentações' },
    { to: '/reports', icon: BarChart3, label: 'Relatórios' },
  ];

  return (
    <>
      {/* Mobile Backdrop - Increased z-index to 40 to cover page content (like search dropdowns) */}
      <div 
        className={`fixed inset-0 z-40 bg-black bg-opacity-50 transition-opacity lg:hidden ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={toggle}
      />

      {/* Sidebar - Increased z-index to 50 */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 sidebar-container no-print ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-center h-20 border-b border-slate-800">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center shadow-lg" style={{ backgroundColor: 'var(--color-primary)' }}>
                {tenant?.logo_url ? (
                  <img src={tenant.logo_url} alt="Logo" className="w-5 h-5 object-contain" />
                ) : (
                  <span className="font-bold text-md">TF</span>
                )}
              </div>
              <span className="text-xl font-bold tracking-wide uppercase">{tenant?.name || 'STOCK'}</span>
            </div>
          </div>

          {/* User Info */}
          <div className="p-4 border-b border-slate-800 flex items-center space-x-3">
             <UserCircle className="w-10 h-10 text-slate-400" />
             <div>
                <p className="font-medium text-sm">{currentUser?.name}</p>
                <p className="text-xs text-slate-400">{currentUser?.role}</p>
             </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => window.innerWidth < 1024 && toggle()}
                className={({ isActive }) =>
                  `flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`
                }
                style={({ isActive }) => isActive ? { backgroundColor: 'var(--color-primary)' } : {}}
              >
                <item.icon className="w-5 h-5 mr-3" />
                {item.label}
              </NavLink>
            ))}

            {/* Admin Only Link for Users */}
            {currentUser?.role === UserRole.ADMIN && (
                <>
                    <div className="pt-4 pb-2">
                        <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                            Administração
                        </p>
                    </div>
                    <NavLink
                        to="/users"
                        onClick={() => window.innerWidth < 1024 && toggle()}
                        className={({ isActive }) =>
                        `flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                            isActive
                            ? 'text-white'
                            : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                        }`
                        }
                        style={({ isActive }) => isActive ? { backgroundColor: 'var(--color-primary)' } : {}}
                    >
                        <Users className="w-5 h-5 mr-3" />
                        Usuários
                    </NavLink>
                    <NavLink
                        to="/settings"
                        onClick={() => window.innerWidth < 1024 && toggle()}
                        className={({ isActive }) =>
                        `flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                            isActive
                            ? 'text-white'
                            : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                        }`
                        }
                        style={({ isActive }) => isActive ? { backgroundColor: 'var(--color-primary)' } : {}}
                    >
                        <Palette className="w-5 h-5 mr-3" />
                        Personalizar
                    </NavLink>
                </>
            )}
          </nav>

          {/* Footer Actions */}
          <div className="p-4 border-t border-slate-800">
            <button
              onClick={logout}
              className="flex items-center justify-center w-full px-4 py-2 text-sm font-medium text-slate-400 bg-slate-800 rounded-lg hover:bg-slate-700 hover:text-white transition-colors"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sair do Sistema
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;