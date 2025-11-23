import React, { useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { InventoryProvider, useInventory } from './contexts/InventoryContext';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Movements from './pages/Movements';
import Reports from './pages/Reports';
import Login from './pages/Login';
import Sales from './pages/Sales';
import UsersPage from './pages/Users';
import { Menu, AlertTriangle, X, CheckCircle, Info } from 'lucide-react';

const AlertBanner = () => {
  const { systemAlert, clearAlert } = useInventory();

  if (!systemAlert) return null;

  const styles = {
    warning: 'bg-yellow-50 border-yellow-400 text-yellow-800',
    error: 'bg-red-50 border-red-400 text-red-800',
    success: 'bg-green-50 border-green-400 text-green-800',
  };

  const icons = {
    warning: <AlertTriangle className="w-5 h-5 text-yellow-500" />,
    error: <Info className="w-5 h-5 text-red-500" />,
    success: <CheckCircle className="w-5 h-5 text-green-500" />,
  };

  return (
    <div className={`fixed top-4 right-4 z-50 max-w-md w-full p-4 rounded-lg border-l-4 shadow-lg flex items-start space-x-3 animate-fade-in-down alert-banner no-print ${styles[systemAlert.type]}`}>
      <div className="flex-shrink-0">
        {icons[systemAlert.type]}
      </div>
      <div className="flex-1">
        <p className="font-medium">{systemAlert.message}</p>
      </div>
      <button onClick={clearAlert} className="text-gray-500 hover:text-gray-700">
        <X className="w-5 h-5" />
      </button>
    </div>
  );
};

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden print-content">
      <Sidebar isOpen={isSidebarOpen} toggle={() => setIsSidebarOpen(!isSidebarOpen)} />
      
      <div className="flex-1 flex flex-col overflow-hidden relative print-content">
        <AlertBanner />

        {/* Mobile Header - Hidden on Print */}
        <header className="lg:hidden flex items-center justify-between p-4 bg-white border-b border-gray-200 mobile-header no-print">
           <span className="font-bold text-xl text-blue-600">TF STOCK</span>
           <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-gray-600 rounded-lg hover:bg-gray-100">
             <Menu className="w-6 h-6" />
           </button>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-4 lg:p-8 print-content">
          {children}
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
    
    return (
        <Routes>
            <Route path="/login" element={!currentUser ? <Login /> : <Navigate to="/" />} />
            <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/products" element={<PrivateRoute><Products /></PrivateRoute>} />
            <Route path="/sales" element={<PrivateRoute><Sales /></PrivateRoute>} />
            <Route path="/movements" element={<PrivateRoute><Movements /></PrivateRoute>} />
            <Route path="/reports" element={<PrivateRoute><Reports /></PrivateRoute>} />
            <Route path="/users" element={<PrivateRoute><UsersPage /></PrivateRoute>} />
        </Routes>
    );
}

const App = () => {
  return (
    <InventoryProvider>
      <Router>
        <AppRoutes />
      </Router>
    </InventoryProvider>
  );
};

export default App;