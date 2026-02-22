import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product, Movement, MovementType, InventoryStats, User, UserRole, Tenant } from '../types';
import { supabase } from '../lib/supabase';
import { useTheme } from './ThemeContext';

interface SystemAlert {
  message: string;
  type: 'success' | 'warning' | 'error';
}

interface InventoryContextType {
  products: Product[];
  movements: Movement[];
  categories: string[];
  addProduct: (product: Omit<Product, 'tenant_id'>) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  registerMovement: (movement: Omit<Movement, 'id' | 'date' | 'product_name' | 'tenant_id'>) => void;
  addCategory: (category: string) => void;
  removeCategory: (category: string) => void;
  getStats: () => InventoryStats;
  currentUser: User | null;
  users: User[];
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  addUser: (user: Omit<User, 'id' | 'tenant_id'>) => void;
  deleteUser: (id: string) => void;
  systemAlert: SystemAlert | null;
  clearAlert: () => void;
  expirationAlertDays: number;
  setExpirationAlertDays: (days: number) => void;
}

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

// Helper function to generate IDs safely in any environment
const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
};

// Mock Data for initialization
const INITIAL_PRODUCTS: Product[] = [
  {
    id: '1',
    tenant_id: 'default',
    code: 'TEC-001',
    name: 'Notebook Dell XPS',
    category: 'Eletrônicos',
    description: 'Notebook de alto desempenho',
    supplier: 'Dell Brasil',
    cost_price: 5000,
    sell_price: 7500,
    min_stock: 5,
    quantity: 12,
    location: 'A-12',
    image_url: 'https://images.unsplash.com/photo-1593642632823-8f78536788c6?auto=format&fit=crop&w=200&q=80',
    last_updated: new Date().toISOString()
  },
  {
    id: '2',
    tenant_id: 'default',
    code: 'PER-002',
    name: 'Mouse Logitech MX Master',
    category: 'Periféricos',
    description: 'Mouse ergonômico',
    supplier: 'Logitech',
    cost_price: 250,
    sell_price: 450,
    min_stock: 10,
    quantity: 4, // Low stock
    location: 'B-05',
    image_url: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=200&q=80',
    last_updated: new Date().toISOString()
  },
  {
    id: '3',
    tenant_id: 'default',
    code: 'OFF-003',
    name: 'Cadeira Ergonomica',
    category: 'Móveis',
    description: 'Cadeira com ajuste lombar',
    supplier: 'Herman Miller',
    cost_price: 1200,
    sell_price: 2200,
    min_stock: 3,
    quantity: 15,
    location: 'C-01',
    last_updated: new Date().toISOString()
  }
];

const INITIAL_CATEGORIES = ['Eletrônicos', 'Móveis', 'Periféricos', 'Escritório', 'Limpeza', 'Outros'];

// Default users including the requested Admin
const INITIAL_USERS: User[] = [
    {
        id: 'u-admin',
        tenant_id: 'default',
        name: 'Administrador Principal',
        email: 'admin@tfstock.com',
        username: 'Admin',
        password: 'Admin1234',
        role: UserRole.ADMIN
    },
    {
        id: 'u-op',
        tenant_id: 'default',
        name: 'Operador Padrão',
        email: 'op@tfstock.com',
        username: 'Operador',
        password: '123',
        role: UserRole.OPERATOR
    },
    {
        id: 'u-view',
        tenant_id: 'default',
        name: 'Visitante',
        email: 'view@tfstock.com',
        username: 'Leitor',
        password: '123',
        role: UserRole.VIEWER
    }
];

export const InventoryProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { tenant, setTenant, updateTheme } = useTheme();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [expirationAlertDays, setExpirationAlertDays] = useState<number>(30);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [systemAlert, setSystemAlert] = useState<SystemAlert | null>(null);
  const [loading, setLoading] = useState(true);

  // Initial Load from Supabase
  useEffect(() => {
    const fetchData = async () => {
      if (!currentUser) {
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const tenantId = currentUser.tenant_id;
        
        const [
          { data: productsData },
          { data: movementsData },
          { data: categoriesData },
          { data: usersData }
        ] = await Promise.all([
          supabase.from('products').select('*').eq('tenant_id', tenantId).order('name'),
          supabase.from('movements').select('*').eq('tenant_id', tenantId).order('date', { ascending: false }),
          supabase.from('categories').select('name').eq('tenant_id', tenantId),
          supabase.from('users').select('*').eq('tenant_id', tenantId)
        ]);

        if (productsData) setProducts(productsData);
        if (movementsData) setMovements(movementsData);
        if (categoriesData) setCategories(categoriesData.map(c => c.name));
        if (usersData) setUsers(usersData);

        // Load local settings
        const savedExpiration = localStorage.getItem('expirationAlertDays');
        if (savedExpiration) setExpirationAlertDays(parseInt(savedExpiration));

      } catch (error) {
        console.error('Error fetching data from Supabase:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [currentUser]);

  // Load currentUser on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      const user = JSON.parse(savedUser);
      setCurrentUser(user);
      
      // Fetch tenant info for the logged in user
      supabase.from('tenants').select('*').eq('id', user.tenant_id).single().then(({ data }) => {
        if (data) {
          setTenant(data as Tenant);
        }
      });
    } else {
      setLoading(false);
    }
  }, []);

  // Persistence Effects for local settings only
  useEffect(() => {
    localStorage.setItem('expirationAlertDays', expirationAlertDays.toString());
  }, [expirationAlertDays]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('currentUser', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('currentUser');
    }
  }, [currentUser]);

  // Actions
  const clearAlert = () => setSystemAlert(null);

  const addCategory = async (category: string) => {
    if (!categories.includes(category) && currentUser) {
      const { error } = await supabase.from('categories').insert([{ 
        name: category, 
        tenant_id: currentUser.tenant_id 
      }]);
      if (!error) {
        setCategories([...categories, category]);
      }
    }
  };

  const removeCategory = async (category: string) => {
    if (!currentUser) return;
    const { error } = await supabase.from('categories')
      .delete()
      .eq('name', category)
      .eq('tenant_id', currentUser.tenant_id);
    if (!error) {
      setCategories(categories.filter(c => c !== category));
    }
  };

  const registerMovement = async (data: Omit<Movement, 'id' | 'date' | 'product_name' | 'tenant_id'>) => {
    const product = products.find(p => p.id === data.product_id);
    if (!product || !currentUser) return;

    const quantityChange = data.type === MovementType.IN ? data.quantity : -data.quantity;
    const newQuantity = product.quantity + quantityChange;

    const newMovementData = {
      ...data,
      tenant_id: currentUser.tenant_id,
      date: new Date().toISOString(),
      product_name: product.name,
    };

    const { data: insertedMovement, error: moveError } = await supabase
      .from('movements')
      .insert([newMovementData])
      .select()
      .single();

    if (moveError) {
      console.error('Error registering movement:', moveError);
      return;
    }

    const updatedProduct = { 
      ...product, 
      quantity: newQuantity, 
      last_updated: new Date().toISOString() 
    };

    const { error: prodError } = await supabase
      .from('products')
      .update(updatedProduct)
      .eq('id', product.id)
      .eq('tenant_id', currentUser.tenant_id);

    if (!prodError) {
      setProducts(prev => prev.map(p => p.id === product.id ? updatedProduct : p));
      setMovements(prev => [insertedMovement as Movement, ...prev]);

      if (newQuantity <= product.min_stock) {
        setSystemAlert({
          type: 'warning',
          message: `Alerta: O produto "${product.name}" atingiu o nível crítico de estoque (${newQuantity} un).`
        });
        setTimeout(() => setSystemAlert(null), 5000);
      }
    }
  };

  const addProduct = async (product: Omit<Product, 'tenant_id'>) => {
    if (!currentUser) return;
    const productWithTenant = { ...product, tenant_id: currentUser.tenant_id };
    
    const { data: insertedProduct, error } = await supabase
      .from('products')
      .insert([productWithTenant])
      .select()
      .single();

    if (!error && insertedProduct) {
      setProducts(prev => [...prev, insertedProduct as Product]);

      if (insertedProduct.quantity > 0) {
        const initialMovement = {
          tenant_id: currentUser.tenant_id,
          product_id: insertedProduct.id,
          product_name: insertedProduct.name,
          type: MovementType.IN,
          quantity: insertedProduct.quantity,
          reason: 'Estoque Inicial',
          date: new Date().toISOString(),
          user_id: currentUser?.id || 'system',
          user_name: currentUser?.name || 'Sistema'
        };
        const { data: moveData } = await supabase.from('movements').insert([initialMovement]).select().single();
        if (moveData) setMovements(prev => [moveData as Movement, ...prev]);
      }
    }
  };

  const updateProduct = async (product: Product) => {
    if (!currentUser) return;
    const { error } = await supabase
      .from('products')
      .update(product)
      .eq('id', product.id)
      .eq('tenant_id', currentUser.tenant_id);
    if (!error) {
      setProducts(prev => prev.map(p => p.id === product.id ? product : p));
    }
  };

  const deleteProduct = async (id: string) => {
    if (!currentUser) return;
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id)
      .eq('tenant_id', currentUser.tenant_id);
    if (!error) {
      setProducts(prev => prev.filter(p => p.id !== id));
    }
  };

  const getStats = (): InventoryStats => {
    const total_products = products.length;
    const total_stock_value = products.reduce((acc, p) => acc + (p.quantity * p.cost_price), 0);
    const low_stock_count = products.filter(p => p.quantity <= p.min_stock).length;
    const recent_movements = movements.slice(0, 10);

    return { total_products, total_stock_value, low_stock_count, recent_movements };
  };

  // Auth
  const login = async (username: string, password: string): Promise<boolean> => {
    // Check for hardcoded support user
    if (username.trim().toLowerCase() === 'suptec' && password === 'suptec01') {
      const supportUser: User = {
        id: 'u-support',
        tenant_id: 'system',
        name: 'Suporte Técnico',
        email: 'suporte@tfstock.com',
        username: 'Suptec',
        role: UserRole.ADMIN
      };
      setCurrentUser(supportUser);
      return true;
    }

    const { data, error } = await supabase
      .from('users')
      .select('*')
      .ilike('username', username.trim())
      .eq('password', password)
      .single();

    if (data && !error) {
      const user = data as User;
      setCurrentUser(user);
      
      // Load tenant theme
      const { data: tenantData } = await supabase
        .from('tenants')
        .select('*')
        .eq('id', user.tenant_id)
        .single();
      
      if (tenantData) {
        setTenant(tenantData as Tenant);
      }

      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
  };

  const addUser = async (userData: Omit<User, 'id' | 'tenant_id'>) => {
    if (!currentUser) return;
    const userDataWithTenant = { ...userData, tenant_id: currentUser.tenant_id };
    const { data, error } = await supabase.from('users').insert([userDataWithTenant]).select().single();
    if (data && !error) {
      setUsers(prev => [...prev, data as User]);
    }
  };

  const deleteUser = async (id: string) => {
    if (!currentUser) return;
    const { error } = await supabase.from('users')
      .delete()
      .eq('id', id)
      .eq('tenant_id', currentUser.tenant_id);
    if (!error) {
      setUsers(prev => prev.filter(u => u.id !== id));
    }
  };

  return (
    <InventoryContext.Provider value={{
      products,
      movements,
      categories,
      addProduct,
      updateProduct,
      deleteProduct,
      registerMovement,
      addCategory,
      removeCategory,
      getStats,
      currentUser,
      users,
      login,
      logout,
      addUser,
      deleteUser,
      systemAlert,
      clearAlert,
      expirationAlertDays,
      setExpirationAlertDays
    }}>
      {!loading ? children : (
        <div className="flex items-center justify-center h-screen bg-gray-50">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600 font-medium">Carregando dados do TF Stock...</p>
          </div>
        </div>
      )}
    </InventoryContext.Provider>
  );
};

export const useInventory = () => {
  const context = useContext(InventoryContext);
  if (context === undefined) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }
  return context;
};