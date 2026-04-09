import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, Product, Design } from '../types';
import { auth, db, loginWithGoogle, logout, onSnapshot, collection, doc, setDoc, getDoc, updateDoc, serverTimestamp, handleFirestoreError, OperationType } from '../firebase';
import { onAuthStateChanged, User } from 'firebase/auth';

export type Currency = 'INR' | 'USD';

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product, quantity: number, size: string, design?: Design) => void;
  removeFromCart: (id: string, size: string) => void;
  updateQuantity: (id: string, size: string, quantity: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;
  wishlist: string[];
  toggleWishlist: (id: string) => void;
  user: User | null;
  isAdmin: boolean;
  storeSettings: { 
    upiId: string; 
    storeName: string;
    heroTitle: string;
    heroSubtitle: string;
    heroVideoUrl: string;
    contactEmail: string;
    contactPhone: string;
    contactAddress: string;
    googleMapsUrl: string;
    announcementText: string;
    showAnnouncement: boolean;
    instagramUrl: string;
    twitterUrl: string;
    youtubeUrl: string;
  };
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  formatPrice: (price: number) => string;
  login: () => Promise<void>;
  signOut: () => Promise<void>;
  placeOrder: (address: string, phone: string) => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('styleloom_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [wishlist, setWishlist] = useState<string[]>(() => {
    const saved = localStorage.getItem('styleloom_wishlist');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('styleloom_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('styleloom_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [storeSettings, setStoreSettings] = useState({ 
    upiId: '', 
    storeName: 'STYLELOOM666',
    heroTitle: 'REDEFINE YOUR <br /><span className="text-neon-blue neon-glow">STREETWEAR</span>',
    heroSubtitle: 'LIMITED EDITION DROPS. BOLD DESIGNS. THE FUTURE OF FASHION IS HERE.',
    heroVideoUrl: 'https://cdn.pixabay.com/video/2023/10/20/185834-876615570_large.mp4',
    contactEmail: 'SUPPORT@STYLELOOM666.STORE',
    contactPhone: '+1 (888) 666-STYLE',
    contactAddress: 'NEO-TOKYO DISTRICT, SECTOR 7',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=NEO-TOKYO+DISTRICT+SECTOR+7',
    announcementText: 'FREE SHIPPING ON ORDERS OVER ₹2000 // LIMITED TIME ONLY',
    showAnnouncement: true,
    instagramUrl: '#',
    twitterUrl: '#',
    youtubeUrl: '#'
  });
  const [currency, setCurrency] = useState<Currency>(() => {
    const saved = localStorage.getItem('styleloom_currency');
    return (saved as Currency) || 'INR';
  });

  const exchangeRate = 83; // 1 USD = 83 INR (approx)

  useEffect(() => {
    localStorage.setItem('styleloom_currency', currency);
  }, [currency]);

  const formatPrice = (price: number) => {
    if (currency === 'USD') {
      const usdPrice = price / exchangeRate;
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
      }).format(usdPrice);
    }
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price);
  };

  useEffect(() => {
    const unsubSettings = onSnapshot(doc(db, 'settings', 'store'), (docSnap) => {
      if (docSnap.exists()) {
        setStoreSettings(prev => ({ ...prev, ...docSnap.data() }));
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'settings/store', false);
    });

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const adminEmails = ['adityaaltoo@gmail.com', 'styleloom05@gmail.com'];
        const isAllowedAdmin = adminEmails.includes(currentUser.email || '');
        setIsAdmin(isAllowedAdmin);

        // Sync user profile
        const userDocRef = doc(db, 'users', currentUser.uid);
        const path = `users/${currentUser.uid}`;
        try {
          const userDoc = await getDoc(userDocRef);
          if (!userDoc.exists()) {
            await setDoc(userDocRef, {
              uid: currentUser.uid,
              email: currentUser.email,
              displayName: currentUser.displayName,
              role: isAllowedAdmin ? 'admin' : 'client',
              createdAt: new Date().toISOString()
            });
          } else if (userDoc.data().role === 'admin' && !isAllowedAdmin) {
            // Demote if they were admin but are not in the allowed list
            await updateDoc(userDocRef, { role: 'client' });
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, path);
        }
      } else {
        setIsAdmin(false);
      }
    });
    return () => {
      unsubscribe();
      unsubSettings();
    };
  }, []);

  const login = async () => {
    try {
      await loginWithGoogle();
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  const signOut = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const placeOrder = async (address: string, phone: string) => {
    if (!user) throw new Error("Must be logged in to place order");
    const orderId = `ORD-${Date.now()}`;
    const orderData = {
      id: orderId,
      userId: user.uid,
      customerEmail: user.email,
      address,
      phone,
      items: cart.map(item => ({
        id: item.id,
        name: item.name,
        category: item.category,
        genre: item.genre,
        quantity: item.quantity,
        price: item.price,
        size: item.selectedSize,
        image: item.images[0],
        design: item.selectedDesign?.name || 'Standard',
        designImage: item.selectedDesign?.imageUrl || null
      })),
      total: cartTotal,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, 'orders', orderId), orderData);
      clearCart();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `orders/${orderId}`);
    }
  };

  const addToCart = (product: Product, quantity: number, size: string, design?: Design) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id && item.selectedSize === size && item.selectedDesign?.id === design?.id);
      if (existing) {
        return prev.map(item => 
          (item.id === product.id && item.selectedSize === size && item.selectedDesign?.id === design?.id) 
            ? { ...item, quantity: item.quantity + quantity } 
            : item
        );
      }
      return [...prev, { ...product, quantity, selectedSize: size, selectedDesign: design }];
    });
  };

  const removeFromCart = (id: string, size: string) => {
    setCart(prev => prev.filter(item => !(item.id === id && item.selectedSize === size)));
  };

  const updateQuantity = (id: string, size: string, quantity: number) => {
    setCart(prev => prev.map(item => 
      (item.id === id && item.selectedSize === size) ? { ...item, quantity } : item
    ));
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (id: string) => {
    setWishlist(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const cartTotal = cart.reduce((sum, item) => {
    const price = Number(item.price) || 0;
    const quantity = Number(item.quantity) || 0;
    return sum + price * quantity;
  }, 0);
  const cartCount = cart.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);

  return (
    <CartContext.Provider value={{ 
      cart, addToCart, removeFromCart, updateQuantity, clearCart, 
      cartTotal, cartCount, wishlist, toggleWishlist,
      user, isAdmin, storeSettings, currency, setCurrency, formatPrice,
      login, signOut, placeOrder
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
};
