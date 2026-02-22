import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { InventoryProvider, useInventory } from './contexts/InventoryContext';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Movements from './pages/Movements';
import Reports from './pages/Reports';
import Login from './pages/Login';
import Sales from './pages/Sales';
import UsersPage from './pages/Users';
import Settings from './pages/Settings';
import { Menu, AlertTriangle, X, CheckCircle, Info, LogOut, ArrowLeft, Shield, User, Eye, UserCircle } from 'lucide-react';
import { UserRole } from './types';

const AlertBanner = () => {
  const { systemAlert, clearAlert } = useInventory();

  if (!systemAlert) return null;

  const styles = {
    warning: 'bg-amber-50 border-amber-400 text-amber-800',
    error: 'bg-red-50 border-red-400 text-red-800',
    success: 'bg-emerald-50 border-emerald-400 text-emerald-800',
  };

  const icons = {
    warning: <AlertTriangle className="w-5 h-5 text-amber-500" />,
    error: <Info className="w-5 h-5 text-red-500" />,
    success: <CheckCircle className="w-5 h-5 text-emerald-500" />,
  };

  return (
    <div className={`fixed top-6 right-6 z-[60] max-w-md w-full p-4 rounded-xl border-l-4 shadow-2xl flex items-start space-x-3 animate-fade-in-down alert-banner no-print ${styles[systemAlert.type]}`}>
      <div className="flex-shrink-0 mt-0.5">
        {icons[systemAlert.type]}
      </div>
      <div className="flex-1">
        <p className="font-semibold text-sm">{systemAlert.message}</p>
      </div>
      <button onClick={clearAlert} className="text-gray-400 hover:text-gray-600 transition-colors">
        <X className="w-5 h-5" />
      </button>
    </div>
  );
};

// Novo Header Moderno
const TopHeader = ({ toggleSidebar }: { toggleSidebar: () => void }) => {
    const { currentUser, logout } = useInventory();
    const { tenant } = useTheme();
    const location = useLocation();
    const navigate = useNavigate();

    const isDashboard = location.pathname === '/';

    const getPageTitle = () => {
        switch(location.pathname) {
            case '/': return `Olá, ${currentUser?.name.split(' ')[0]}`;
            case '/products': return 'Gestão de Produtos';
            case '/sales': return 'Ponto de Venda';
            case '/movements': return 'Movimentações';
            case '/reports': return 'Relatórios';
            case '/users': return 'Usuários do Sistema';
            case '/settings': return 'Configurações de Marca';
            default: return 'TF Stock';
        }
    };

    const getRoleBadge = () => {
        switch(currentUser?.role) {
            case UserRole.ADMIN:
                return <span className="flex items-center text-xs font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full"><Shield className="w-3 h-3 mr-1"/> Administrador</span>;
            case UserRole.OPERATOR:
                return <span className="flex items-center text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full"><User className="w-3 h-3 mr-1"/> Operador</span>;
            default:
                return <span className="flex items-center text-xs font-bold text-gray-700 bg-gray-100 px-2 py-0.5 rounded-full"><Eye className="w-3 h-3 mr-1"/> Leitor</span>;
        }
    }

    return (
        <header className="bg-white border-b border-gray-100 h-20 px-8 flex items-center justify-between sticky top-0 z-30 shadow-sm no-print">
            <div className="flex items-center gap-4">
                <button onClick={toggleSidebar} className="lg:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-lg">
                    <Menu className="w-6 h-6" />
                </button>
                
                <div className="flex items-center gap-3">
                    {tenant?.logo_url && (
                        <img src={tenant.logo_url} alt={tenant.name} className="h-8 w-auto" />
                    )}
                    <div>
                        <h1 className="text-xl font-bold text-gray-800 tracking-tight">{getPageTitle()}</h1>
                        <p className="text-xs text-gray-400 hidden sm:block">
                            {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
                        </p>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-6">
                {/* User Profile & Actions Section */}
                <div className="flex flex-col items-end gap-1">
                    {/* Role Badge (Top Right) */}
                    {getRoleBadge()}
                    
                    {/* Action Button (Below) */}
                    {isDashboard ? (
                        <button 
                            onClick={logout}
                            className="text-xs font-medium text-red-500 hover:text-red-700 flex items-center transition-colors mt-1"
                        >
                            Sair do Sistema <LogOut className="w-3 h-3 ml-1" />
                        </button>
                    ) : (
                        <button 
                            onClick={() => navigate('/')}
                            className="text-xs font-medium text-gray-500 hover:text-blue-600 flex items-center transition-colors mt-1"
                        >
                            <ArrowLeft className="w-3 h-3 mr-1" /> Voltar ao Início
                        </button>
                    )}
                </div>

                <div className="h-10 w-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 border border-gray-200">
                    <UserCircle className="w-6 h-6" />
                </div>
            </div>
        </header>
    );
};

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-[#F8F9FC] overflow-hidden print-content font-sans">
      <Sidebar isOpen={isSidebarOpen} toggle={() => setIsSidebarOpen(!isSidebarOpen)} />
      
      <div className="flex-1 flex flex-col overflow-hidden relative print-content">
        <AlertBanner />
        
        {/* New Global Header */}
        <TopHeader toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />

        {/* Main Content */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-6 lg:p-8 print-content">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useInventory();
  return currentUser ? <Layout>{children}</Layout> : <Navigate to="/login" />;
};

const AppRoutes = () => {
    const { currentUser } = useInventory();
    const { setTenantBySlug } = useTheme();
    const location = useLocation();

    // Handle slug in URL
    useEffect(() => {
        const pathParts = location.pathname.split('/');
        // Check if we are in a slug route: /app/:slug/...
        if (pathParts[1] === 'app' && pathParts[2]) {
            setTenantBySlug(pathParts[2]);
        }
    }, [location.pathname]);
    
    return (
        <Routes>
            <Route path="/login" element={!currentUser ? <Login /> : <Navigate to="/" />} />
            <Route path="/app/:slug/login" element={!currentUser ? <Login /> : <Navigate to="/" />} />
            <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/products" element={<PrivateRoute><Products /></PrivateRoute>} />
            <Route path="/sales" element={<PrivateRoute><Sales /></PrivateRoute>} />
            <Route path="/movements" element={<PrivateRoute><Movements /></PrivateRoute>} />
            <Route path="/reports" element={<PrivateRoute><Reports /></PrivateRoute>} />
            <Route path="/users" element={<PrivateRoute><UsersPage /></PrivateRoute>} />
            <Route path="/settings" element={<PrivateRoute><Settings /></PrivateRoute>} />
            {/* Fallback for slug-based routes */}
            <Route path="/app/:slug/*" element={<AppRoutesInternal />} />
        </Routes>
    );
}

const AppRoutesInternal = () => {
    const { slug } = useParams();
    const { currentUser } = useInventory();
    
    // This is a nested router for slug-based access
    return (
        <Routes>
            <Route path="login" element={!currentUser ? <Login /> : <Navigate to={`/app/${slug}`} />} />
            <Route path="" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="products" element={<PrivateRoute><Products /></PrivateRoute>} />
            <Route path="sales" element={<PrivateRoute><Sales /></PrivateRoute>} />
            <Route path="movements" element={<PrivateRoute><Movements /></PrivateRoute>} />
            <Route path="reports" element={<PrivateRoute><Reports /></PrivateRoute>} />
            <Route path="users" element={<PrivateRoute><UsersPage /></PrivateRoute>} />
            <Route path="settings" element={<PrivateRoute><Settings /></PrivateRoute>} />
        </Routes>
    );
}

const App = () => {
  return (
    <ThemeProvider>
      <InventoryProvider>
        <Router>
          <AppRoutes />
        </Router>
      </InventoryProvider>
    </ThemeProvider>
  );
};

export default App;