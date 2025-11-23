import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product, Movement, MovementType, InventoryStats, User, UserRole } from '../types';

interface SystemAlert {
  message: string;
  type: 'success' | 'warning' | 'error';
}

interface InventoryContextType {
  products: Product[];
  movements: Movement[];
  categories: string[];
  addProduct: (product: Product) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  registerMovement: (movement: Omit<Movement, 'id' | 'date' | 'productName'>) => void;
  addCategory: (category: string) => void;
  removeCategory: (category: string) => void;
  getStats: () => InventoryStats;
  currentUser: User | null;
  users: User[];
  login: (username: string, password: string, role: UserRole) => Promise<boolean>;
  logout: () => void;
  addUser: (user: Omit<User, 'id'>) => void;
  deleteUser: (id: string) => void;
  systemAlert: SystemAlert | null;
  clearAlert: () => void;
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
    code: 'TEC-001',
    name: 'Notebook Dell XPS',
    category: 'Eletrônicos',
    description: 'Notebook de alto desempenho',
    supplier: 'Dell Brasil',
    costPrice: 5000,
    sellPrice: 7500,
    minStock: 5,
    quantity: 12,
    location: 'A-12',
    imageUrl: 'https://images.unsplash.com/photo-1593642632823-8f78536788c6?auto=format&fit=crop&w=200&q=80',
    lastUpdated: new Date().toISOString()
  },
  {
    id: '2',
    code: 'PER-002',
    name: 'Mouse Logitech MX Master',
    category: 'Periféricos',
    description: 'Mouse ergonômico',
    supplier: 'Logitech',
    costPrice: 250,
    sellPrice: 450,
    minStock: 10,
    quantity: 4, // Low stock
    location: 'B-05',
    imageUrl: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=200&q=80',
    lastUpdated: new Date().toISOString()
  },
  {
    id: '3',
    code: 'OFF-003',
    name: 'Cadeira Ergonomica',
    category: 'Móveis',
    description: 'Cadeira com ajuste lombar',
    supplier: 'Herman Miller',
    costPrice: 1200,
    sellPrice: 2200,
    minStock: 3,
    quantity: 15,
    location: 'C-01',
    lastUpdated: new Date().toISOString()
  }
];

const INITIAL_CATEGORIES = ['Eletrônicos', 'Móveis', 'Periféricos', 'Escritório', 'Limpeza', 'Outros'];

// Default users including the requested Admin
const INITIAL_USERS: User[] = [
    {
        id: 'u-admin',
        name: 'Administrador Principal',
        email: 'admin@tfstock.com',
        username: 'Admin',
        password: 'Admin1234',
        role: UserRole.ADMIN
    },
    {
        id: 'u-op',
        name: 'Operador Padrão',
        email: 'op@tfstock.com',
        username: 'Operador',
        password: '123',
        role: UserRole.OPERATOR
    },
    {
        id: 'u-view',
        name: 'Visitante',
        email: 'view@tfstock.com',
        username: 'Leitor',
        password: '123',
        role: UserRole.VIEWER
    }
];

export const InventoryProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [categories, setCategories] = useState<string[]>(() => {
    const saved = localStorage.getItem('categories');
    return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
  });

  const [movements, setMovements] = useState<Movement[]>(() => {
    const saved = localStorage.getItem('movements');
    return saved ? JSON.parse(saved) : [];
  });

  // Users state to allow future registration features
  const [users, setUsers] = useState<User[]>(() => {
      const saved = localStorage.getItem('users');
      return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
     const saved = localStorage.getItem('currentUser');
     return saved ? JSON.parse(saved) : null;
  });

  const [systemAlert, setSystemAlert] = useState<SystemAlert | null>(null);

  useEffect(() => {
    localStorage.setItem('products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('movements', JSON.stringify(movements));
  }, [movements]);

  useEffect(() => {
    localStorage.setItem('categories', JSON.stringify(categories));
  }, [categories]);
  
  useEffect(() => {
    localStorage.setItem('users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUser) {
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
    } else {
        localStorage.removeItem('currentUser');
    }
  }, [currentUser]);

  const login = async (username: string, pass: string, role: UserRole): Promise<boolean> => {
    // Find user with matching username, password AND role
    const user = users.find(u => 
        u.username?.toLowerCase() === username.toLowerCase() && 
        u.password === pass &&
        u.role === role
    );

    if (user) {
        setCurrentUser(user);
        return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const addUser = (newUser: Omit<User, 'id'>) => {
    const userWithId = { ...newUser, id: generateId() };
    setUsers(prev => [...prev, userWithId]);
  };

  const deleteUser = (id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
  };

  const clearAlert = () => {
    setSystemAlert(null);
  };

  const addProduct = (product: Product) => {
    // Ensure ID exists
    const newProduct = { ...product, id: product.id || generateId() };
    setProducts(prev => [...prev, newProduct]);
    
    // Automatically register initial movement if quantity > 0
    if (newProduct.quantity > 0) {
        const initialMovement: Movement = {
            id: generateId(),
            productId: newProduct.id,
            productName: newProduct.name,
            type: MovementType.IN,
            quantity: newProduct.quantity,
            reason: 'Estoque Inicial (Cadastro)',
            date: new Date().toISOString(),
            userId: currentUser?.id || 'system',
            userName: currentUser?.name || 'Sistema'
        };
        setMovements(prev => [initialMovement, ...prev]);
    }
  };

  const updateProduct = (updatedProduct: Product) => {
    setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  const addCategory = (category: string) => {
    if (!categories.includes(category)) {
      setCategories(prev => [...prev, category]);
    }
  };

  const removeCategory = (category: string) => {
    setCategories(prev => prev.filter(c => c !== category));
  };

  const registerMovement = (movementData: Omit<Movement, 'id' | 'date' | 'productName'>) => {
    const product = products.find(p => p.id === movementData.productId);
    if (!product) return;

    // Create movement record
    const newMovement: Movement = {
      ...movementData,
      id: generateId(),
      date: new Date().toISOString(),
      productName: product.name,
      userName: currentUser?.name || 'Sistema'
    };

    setMovements(prev => [newMovement, ...prev]);

    // Update product stock
    let newQuantity = product.quantity;
    if (movementData.type === MovementType.IN) {
      newQuantity += movementData.quantity;
    } else if (movementData.type === MovementType.OUT) {
      newQuantity -= movementData.quantity;
    } else if (movementData.type === MovementType.ADJUSTMENT) {
        newQuantity += movementData.quantity;
    }

    // Check for Low Stock Alert (Only if reducing stock)
    if ((movementData.type === MovementType.OUT || movementData.type === MovementType.ADJUSTMENT) && newQuantity <= product.minStock) {
      setSystemAlert({
        type: 'warning',
        message: `ALERTA DE ESTOQUE: O produto "${product.name}" atingiu o nível mínimo (${newQuantity} un).`
      });
      
      // Auto-dismiss after 6 seconds
      setTimeout(() => {
        setSystemAlert(prev => (prev && prev.message.includes(product.name) ? null : prev));
      }, 6000);
    }

    updateProduct({
      ...product,
      quantity: newQuantity,
      lastUpdated: new Date().toISOString()
    });
  };

  const getStats = (): InventoryStats => {
    const totalProducts = products.length;
    const totalStockValue = products.reduce((acc, p) => acc + (p.quantity * p.costPrice), 0);
    const lowStockCount = products.filter(p => p.quantity <= p.minStock).length;
    
    return {
      totalProducts,
      totalStockValue,
      lowStockCount,
      recentMovements: movements.slice(0, 10)
    };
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
      clearAlert
    }}>
      {children}
    </InventoryContext.Provider>
  );
};

export const useInventory = () => {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }
  return context;
};