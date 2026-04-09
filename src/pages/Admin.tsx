import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { db, collection, onSnapshot, updateDoc, doc, addDoc, deleteDoc, setDoc, getDoc, handleFirestoreError, OperationType } from '../firebase';
import { useCart } from '../context/CartContext';
import { Navigate } from 'react-router-dom';
import { ShoppingBag, Package, TrendingUp, Check, X, Plus, Trash2, DollarSign, Settings, Globe } from 'lucide-react';
import { cn } from '../lib/utils';
import { CATEGORIES, GENRES } from '../constants';
import { Product, Order, ClothingCategory, PrintGenre } from '../types';

const Admin = () => {
  const { user, isAdmin, storeSettings: contextSettings, formatPrice } = useCart();
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [newsletter, setNewsletter] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'orders' | 'products' | 'stats' | 'settings' | 'newsletter'>(() => {
    return (localStorage.getItem('admin_active_tab') as any) || 'orders';
  });
  const [storeSettings, setStoreSettings] = useState(contextSettings);
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  
  // New Product Form
  const [newProduct, setNewProduct] = useState(() => {
    const saved = localStorage.getItem('admin_new_product');
    return saved ? JSON.parse(saved) : {
      name: '',
      brand: '',
      category: 'Hoodies' as ClothingCategory,
      genre: 'Abstract' as PrintGenre,
      genres: [] as string[],
      price: 0,
      stock: 0,
      description: '',
      images: [''],
      sizes: ['S', 'M', 'L', 'XL'],
      isNew: true,
      isTrending: false
    };
  });

  const [imageInputs, setImageInputs] = useState<string[]>(() => {
    const saved = localStorage.getItem('admin_image_inputs');
    return saved ? JSON.parse(saved) : [''];
  });

  useEffect(() => {
    localStorage.setItem('admin_active_tab', activeTab);
  }, [activeTab]);

  useEffect(() => {
    localStorage.setItem('admin_new_product', JSON.stringify(newProduct));
  }, [newProduct]);

  useEffect(() => {
    localStorage.setItem('admin_image_inputs', JSON.stringify(imageInputs));
  }, [imageInputs]);

  useEffect(() => {
    if (!isAdmin) return;

    const unsubOrders = onSnapshot(collection(db, 'orders'), (snapshot) => {
      setOrders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'orders', false);
    });

    const unsubProducts = onSnapshot(collection(db, 'products'), (snapshot) => {
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'products', false);
    });

    const unsubSettings = onSnapshot(doc(db, 'settings', 'store'), (docSnap) => {
      if (docSnap.exists()) {
        setStoreSettings(docSnap.data() as any);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'settings/store', false);
    });

    const unsubNewsletter = onSnapshot(collection(db, 'newsletter'), (snapshot) => {
      setNewsletter(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'newsletter', false);
    });

    return () => {
      unsubOrders();
      unsubProducts();
      unsubSettings();
      unsubNewsletter();
    };
  }, [isAdmin]);

  if (!user || !isAdmin) return <Navigate to="/account" />;

  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    const path = `orders/${orderId}`;
    try {
      await updateDoc(doc(db, 'orders', orderId), { status });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const path = editingId ? `products/${editingId}` : 'products';
    try {
      const productData = {
        ...newProduct,
        images: imageInputs.filter(img => img.trim() !== ''),
        createdAt: new Date().toISOString()
      };

      if (editingId) {
        await updateDoc(doc(db, 'products', editingId), productData);
        setEditingId(null);
      } else {
        await addDoc(collection(db, 'products'), productData);
      }

      setNewProduct({
        name: '',
        brand: '',
        category: 'Hoodies',
        genre: 'Abstract',
        genres: [],
        price: 0,
        stock: 0,
        description: '',
        images: [''],
        sizes: ['S', 'M', 'L', 'XL'],
        isNew: true,
        isTrending: false
      });
      setImageInputs(['']);
      localStorage.removeItem('admin_new_product');
      localStorage.removeItem('admin_image_inputs');
    } catch (error) {
      console.error("Error saving product:", error);
    }
  };

  const handleEditProduct = (product: any) => {
    setEditingId(product.id);
    setNewProduct({
      name: product.name,
      brand: product.brand || '',
      category: product.category,
      genre: product.genre,
      genres: product.genres || [],
      price: product.price,
      stock: product.stock || 0,
      description: product.description,
      images: product.images,
      sizes: product.sizes,
      isNew: product.isNew,
      isTrending: product.isTrending
    });
    setImageInputs(product.images);
    setActiveTab('products');
    // Scroll to top of form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const [showConfirmDelete, setShowConfirmDelete] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ message: string, type: 'success' | 'error' } | null>(null);
  
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const path = 'settings/store';
    try {
      await setDoc(doc(db, 'settings', 'store'), storeSettings);
      setNotification({ message: 'SETTINGS UPDATED SUCCESSFULLY!', type: 'success' });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
      setNotification({ message: 'FAILED TO UPDATE SETTINGS.', type: 'error' });
    }
  };

  const handleDeleteProduct = async (id: string) => {
    const path = `products/${id}`;
    try {
      await deleteDoc(doc(db, 'products', id));
      setNotification({ message: 'PRODUCT DELETED.', type: 'success' });
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
      setNotification({ message: 'FAILED TO DELETE PRODUCT.', type: 'error' });
    }
    setShowConfirmDelete(null);
  };

  const totalSales = orders
    .filter(o => o.status === 'accepted' || o.status === 'shipped')
    .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

  return (
    <div className="pt-32 pb-20 px-6 md:px-12 min-h-screen bg-gray-50 dark:bg-black/95">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div>
            <p className="text-neon-blue font-bold tracking-[0.5em] text-[10px] mb-2 uppercase">COMMAND CENTER</p>
            <h1 className="font-orbitron text-5xl font-black tracking-tighter uppercase">ADMIN <span className="text-neon-blue">PANEL</span></h1>
          </div>
          
          <div className="flex bg-white dark:bg-white/5 border border-black/5 p-1 overflow-x-auto custom-scrollbar">
            {['orders', 'products', 'stats', 'newsletter', 'settings'].map((tab) => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={cn(
                  "px-6 py-2 text-[10px] font-bold tracking-widest transition-all uppercase whitespace-nowrap",
                  activeTab === tab ? "bg-black dark:bg-neon-blue text-white dark:text-black" : "hover:bg-black/5 dark:hover:bg-white/5"
                )}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="bg-white dark:bg-white/5 p-6 border border-black/5">
            <div className="flex justify-between items-start mb-4">
              <DollarSign className="text-neon-blue" size={20} />
              <span className="text-[10px] font-bold text-black/40 dark:text-white/40">TOTAL SALES</span>
            </div>
            <p className="font-orbitron text-3xl font-black">{formatPrice(totalSales)}</p>
          </div>
          <div className="bg-white dark:bg-white/5 p-6 border border-black/5">
            <div className="flex justify-between items-start mb-4">
              <ShoppingBag className="text-neon-blue" size={20} />
              <span className="text-[10px] font-bold text-black/40 dark:text-white/40">TOTAL ORDERS</span>
            </div>
            <p className="font-orbitron text-3xl font-black">{orders.length}</p>
          </div>
          <div className="bg-white dark:bg-white/5 p-6 border border-black/5">
            <div className="flex justify-between items-start mb-4">
              <Package className="text-neon-blue" size={20} />
              <span className="text-[10px] font-bold text-black/40 dark:text-white/40">ACTIVE PRODUCTS</span>
            </div>
            <p className="font-orbitron text-3xl font-black">{products.length}</p>
          </div>
          <div className="bg-white dark:bg-white/5 p-6 border border-black/5">
            <div className="flex justify-between items-start mb-4">
              <TrendingUp className="text-neon-blue" size={20} />
              <span className="text-[10px] font-bold text-black/40 dark:text-white/40">PENDING ORDERS</span>
            </div>
            <p className="font-orbitron text-3xl font-black">{orders.filter(o => o.status === 'pending').length}</p>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white dark:bg-white/5 border border-black/5 min-h-[600px]">
          {activeTab === 'orders' && (
            <div className="p-8">
              <h2 className="font-orbitron text-xl font-black mb-8 uppercase">ORDER MANAGEMENT</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-black/5 dark:border-white/5 text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40">
                      <th className="pb-4">ORDER ID</th>
                      <th className="pb-4">CUSTOMER</th>
                      <th className="pb-4">TOTAL</th>
                      <th className="pb-4">STATUS</th>
                      <th className="pb-4">ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((order) => (
                      <tr key={order.id} className="border-b border-black/5 dark:border-white/5 last:border-0">
                        <td className="py-6 font-mono text-xs">
                          <button 
                            onClick={() => setSelectedOrder(order)}
                            className="hover:text-neon-blue transition-colors"
                          >
                            {order.id}
                          </button>
                        </td>
                        <td className="py-6">
                          <p className="font-bold">{order.customerEmail}</p>
                          <p className="text-[10px] text-black/40 dark:text-white/40">{new Date(order.createdAt).toLocaleString()}</p>
                        </td>
                        <td className="py-6 font-bold">{formatPrice(order.total)}</td>
                        <td className="py-6">
                          <span className={cn(
                            "px-3 py-1 text-[10px] font-bold tracking-widest uppercase",
                            order.status === 'pending' && "bg-yellow-100 text-yellow-800",
                            order.status === 'accepted' && "bg-green-100 text-green-800",
                            order.status === 'declined' && "bg-red-100 text-red-800",
                            order.status === 'shipped' && "bg-neon-blue text-black"
                          )}>
                            {order.status}
                          </span>
                        </td>
                        <td className="py-6">
                          <div className="flex gap-2">
                            {order.status === 'pending' && (
                              <>
                                <button 
                                  onClick={() => handleUpdateOrderStatus(order.id, 'accepted')}
                                  className="p-2 bg-green-500 text-white hover:bg-green-600 transition-colors"
                                  title="Accept"
                                >
                                  <Check size={14} />
                                </button>
                                <button 
                                  onClick={() => handleUpdateOrderStatus(order.id, 'declined')}
                                  className="p-2 bg-red-500 text-white hover:bg-red-600 transition-colors"
                                  title="Decline"
                                >
                                  <X size={14} />
                                </button>
                              </>
                            )}
                            {order.status === 'accepted' && (
                              <button 
                                onClick={() => handleUpdateOrderStatus(order.id, 'shipped')}
                                className="px-4 py-2 bg-neon-blue text-black text-[10px] font-bold tracking-widest hover:scale-105 transition-all"
                              >
                                SHIP ORDER
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div className="p-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
              {/* Add Product Form */}
              <div className="lg:col-span-5 border-r border-black/5 dark:border-white/5 pr-12">
                <div className="flex justify-between items-center mb-8">
                  <h2 className="font-orbitron text-xl font-black uppercase">{editingId ? 'EDIT PRODUCT' : 'ADD PRODUCT'}</h2>
                  {editingId && (
                    <button 
                      onClick={() => {
                        setEditingId(null);
                        setNewProduct({
                          name: '',
                          brand: '',
                          category: 'Hoodies',
                          genre: 'Abstract',
                          genres: [],
                          price: 0,
                          stock: 0,
                          description: '',
                          images: [''],
                          sizes: ['S', 'M', 'L', 'XL'],
                          isNew: true,
                          isTrending: false
                        });
                        setImageInputs(['']);
                      }}
                      className="text-[10px] font-bold tracking-widest text-red-500 hover:underline"
                    >
                      CANCEL EDIT
                    </button>
                  )}
                </div>
                <form onSubmit={handleAddProduct} className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40">PRODUCT NAME</label>
                      <input 
                        required
                        value={newProduct.name || ''}
                        onChange={e => setNewProduct({...newProduct, name: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-white/5 border-b-2 border-black/5 dark:border-white/10 py-2 px-4 focus:outline-none focus:border-neon-blue dark:text-white" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40">BRAND NAME</label>
                      <input 
                        value={newProduct.brand || ''}
                        onChange={e => setNewProduct({...newProduct, brand: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-white/5 border-b-2 border-black/5 dark:border-white/10 py-2 px-4 focus:outline-none focus:border-neon-blue dark:text-white" 
                        placeholder="e.g. STYLELOOM"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40">CATEGORY</label>
                      <select 
                        value={newProduct.category}
                        onChange={e => setNewProduct({...newProduct, category: e.target.value as any})}
                        className="w-full bg-gray-50 dark:bg-white/5 border-b-2 border-black/5 dark:border-white/10 py-2 px-4 focus:outline-none focus:border-neon-blue dark:text-white"
                      >
                        {CATEGORIES.map(c => <option key={c} value={c} className="dark:bg-black">{c}</option>)}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40">PRICE</label>
                      <input 
                        type="number"
                        required
                        value={isNaN(newProduct.price) ? '' : newProduct.price}
                        onChange={e => {
                          const val = parseFloat(e.target.value);
                          setNewProduct({...newProduct, price: isNaN(val) ? 0 : val});
                        }}
                        className="w-full bg-gray-50 dark:bg-white/5 border-b-2 border-black/5 dark:border-white/10 py-2 px-4 focus:outline-none focus:border-neon-blue dark:text-white" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40">STOCK</label>
                      <input 
                        type="number"
                        required
                        value={isNaN(newProduct.stock) ? '' : newProduct.stock}
                        onChange={e => {
                          const val = parseInt(e.target.value);
                          setNewProduct({...newProduct, stock: isNaN(val) ? 0 : val});
                        }}
                        className="w-full bg-gray-50 dark:bg-white/5 border-b-2 border-black/5 dark:border-white/10 py-2 px-4 focus:outline-none focus:border-neon-blue dark:text-white" 
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">GENRES (SELECT MULTIPLE)</label>
                    <div className="grid grid-cols-2 gap-2 p-4 bg-gray-50 dark:bg-white/5 border-2 border-black/5 dark:border-white/10 max-h-40 overflow-y-auto">
                      {GENRES.map(g => (
                        <label key={g} className="flex items-center gap-2 cursor-pointer group">
                          <input 
                            type="checkbox"
                            checked={newProduct.genres?.includes(g) || newProduct.genre === g}
                            onChange={e => {
                              const currentGenres = newProduct.genres || (newProduct.genre ? [newProduct.genre] : []);
                              let nextGenres;
                              if (e.target.checked) {
                                nextGenres = [...currentGenres, g];
                              } else {
                                nextGenres = currentGenres.filter((genre: string) => genre !== g);
                              }
                              setNewProduct({
                                ...newProduct, 
                                genres: nextGenres,
                                // Keep the first genre as the primary one for backward compatibility
                                genre: nextGenres[0] || 'Abstract'
                              });
                            }}
                            className="accent-neon-blue"
                          />
                          <span className="text-[10px] font-bold tracking-widest dark:text-white group-hover:text-neon-blue transition-colors">{g}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40">IMAGE URLS</label>
                    <div className="space-y-2">
                      {imageInputs.map((url, index) => (
                        <div key={index} className="flex gap-2">
                          <input 
                            required={index === 0}
                            value={url || ''}
                            onChange={e => {
                              const newInputs = [...imageInputs];
                              newInputs[index] = e.target.value;
                              setImageInputs(newInputs);
                            }}
                            className="flex-1 bg-gray-50 dark:bg-white/5 border-b-2 border-black/5 dark:border-white/10 py-2 px-4 focus:outline-none focus:border-neon-blue dark:text-white" 
                            placeholder={`Image ${index + 1} URL`}
                          />
                          {index > 0 && (
                            <button 
                              type="button"
                              onClick={() => setImageInputs(imageInputs.filter((_, i) => i !== index))}
                              className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                            >
                              <X size={16} />
                            </button>
                          )}
                        </div>
                      ))}
                      <button 
                        type="button"
                        onClick={() => setImageInputs([...imageInputs, ''])}
                        className="text-[10px] font-bold tracking-widest text-neon-blue hover:underline"
                      >
                        + ADD ANOTHER IMAGE
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40">DESCRIPTION</label>
                    <textarea 
                      required
                      value={newProduct.description || ''}
                      onChange={e => setNewProduct({...newProduct, description: e.target.value})}
                      className="w-full bg-gray-50 dark:bg-white/5 border-b-2 border-black/5 dark:border-white/10 py-2 px-4 focus:outline-none focus:border-neon-blue resize-none dark:text-white" 
                      rows={3}
                    />
                  </div>

                  <div className="flex gap-6">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox"
                        checked={newProduct.isNew}
                        onChange={e => setNewProduct({...newProduct, isNew: e.target.checked})}
                        className="accent-neon-blue"
                      />
                      <span className="text-[10px] font-bold tracking-widest dark:text-white">NEW ARRIVAL</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox"
                        checked={newProduct.isTrending}
                        onChange={e => setNewProduct({...newProduct, isTrending: e.target.checked})}
                        className="accent-neon-blue"
                      />
                      <span className="text-[10px] font-bold tracking-widest dark:text-white">TRENDING</span>
                    </label>
                  </div>

                  <button type="submit" className="w-full neon-button flex items-center justify-center gap-2">
                    {editingId ? <Check size={18} /> : <Plus size={18} />} 
                    {editingId ? 'UPDATE PRODUCT' : 'ADD PRODUCT'}
                  </button>
                </form>
              </div>

              {/* Product List */}
              <div className="lg:col-span-7">
                <h2 className="font-orbitron text-xl font-black mb-8 uppercase">INVENTORY</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {products.map((product) => (
                    <div key={product.id} className="flex gap-4 p-4 border border-black/5 dark:border-white/5 bg-white dark:bg-white/5 group">
                      <div className="w-20 h-20 bg-gray-100 dark:bg-white/5 shrink-0 overflow-hidden">
                        <img src={product.images[0]} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                      </div>
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <h4 className="font-bold text-sm uppercase dark:text-white">{product.name}</h4>
                          <p className="text-[9px] text-neon-blue font-bold tracking-widest uppercase mb-1">{product.brand || 'NO BRAND'}</p>
                          <p className="text-[10px] text-black/40 dark:text-white/40 uppercase mb-1">{product.category} / {formatPrice(product.price)}</p>
                          <div className="flex flex-wrap gap-1">
                            {product.genres?.map((g: string) => (
                              <span key={g} className="text-[7px] font-bold tracking-[0.1em] bg-black/5 dark:bg-white/10 px-1.5 py-0.5 rounded uppercase dark:text-white/60">
                                {g}
                              </span>
                            )) || (
                              <span className="text-[7px] font-bold tracking-[0.1em] bg-black/5 dark:bg-white/10 px-1.5 py-0.5 rounded uppercase dark:text-white/60">
                                {product.genre}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-4">
                          <button 
                            onClick={() => handleEditProduct(product)}
                            className="text-neon-blue hover:text-white transition-colors text-[10px] font-bold tracking-widest flex items-center gap-1"
                          >
                            EDIT
                          </button>
                          <button 
                            onClick={() => setShowConfirmDelete(product.id)}
                            className="text-red-500 hover:text-red-600 transition-colors text-[10px] font-bold tracking-widest flex items-center gap-1"
                          >
                            <Trash2 size={12} /> DELETE
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'stats' && (
            <div className="p-8 space-y-12">
              <h2 className="font-orbitron text-xl font-black mb-8 uppercase">BUSINESS ANALYTICS</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                {/* Revenue Chart Mockup/Representation */}
                <div className="space-y-6">
                  <h3 className="text-[10px] font-bold tracking-[0.2em] text-black/40 dark:text-white/40 uppercase">REVENUE BY CATEGORY</h3>
                  <div className="space-y-4">
                    {CATEGORIES.map(cat => {
                      const catTotal = orders
                        .filter(o => o.status === 'accepted' || o.status === 'shipped')
                        .reduce((sum, o) => {
                          const catItems = o.items.filter((i: any) => i.category === cat);
                          return sum + catItems.reduce((s: number, i: any) => s + ((Number(i.price) || 0) * (Number(i.quantity) || 0)), 0);
                        }, 0);
                      const percentage = totalSales > 0 ? (catTotal / totalSales) * 100 : 0;
                      
                      return (
                        <div key={cat} className="space-y-1">
                          <div className="flex justify-between text-[10px] font-bold uppercase dark:text-white">
                            <span>{cat}</span>
                            <span>{formatPrice(catTotal)} ({percentage.toFixed(1)}%)</span>
                          </div>
                          <div className="h-1 bg-black/5 dark:bg-white/5 w-full">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${percentage}%` }}
                              className="h-full bg-neon-blue shadow-[0_0_10px_rgba(0,243,255,0.5)]"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Order Status Distribution */}
                <div className="space-y-6">
                  <h3 className="text-[10px] font-bold tracking-[0.2em] text-black/40 dark:text-white/40 uppercase">ORDER STATUS DISTRIBUTION</h3>
                  <div className="grid grid-cols-2 gap-4">
                    {['pending', 'accepted', 'shipped', 'declined'].map(status => {
                      const count = orders.filter(o => o.status === status).length;
                      const percentage = orders.length > 0 ? (count / orders.length) * 100 : 0;
                      
                      return (
                        <div key={status} className="p-4 border border-black/5 dark:border-white/5 bg-gray-50 dark:bg-white/5">
                          <p className="text-[10px] font-bold text-black/40 dark:text-white/40 uppercase mb-1">{status}</p>
                          <p className="font-orbitron text-2xl font-black dark:text-white">{count}</p>
                          <p className="text-[10px] text-neon-blue font-bold tracking-widest">{percentage.toFixed(1)}%</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="pt-12 border-t border-black/5 dark:border-white/5">
                <div className="flex items-center gap-4 text-black/40 dark:text-white/40">
                  <TrendingUp size={20} className="text-neon-blue" />
                  <p className="text-[10px] font-bold tracking-widest uppercase">REAL-TIME DATA SYNC ACTIVE // SYSTEM STABLE</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'newsletter' && (
            <div className="p-8">
              <div className="flex justify-between items-center mb-8">
                <h2 className="font-orbitron text-xl font-black uppercase">REBELLION LIST</h2>
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => {
                      const emails = newsletter.map(s => s.email).join(', ');
                      navigator.clipboard.writeText(emails);
                      setNotification({ message: 'EMAILS COPIED TO CLIPBOARD.', type: 'success' });
                    }}
                    className="text-[10px] font-bold tracking-widest text-neon-blue hover:underline uppercase"
                  >
                    COPY ALL EMAILS
                  </button>
                  <p className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">
                    {newsletter.length} SUBSCRIBERS
                  </p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-black/5 dark:border-white/5 text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40">
                      <th className="pb-4">EMAIL ADDRESS</th>
                      <th className="pb-4">JOINED DATE</th>
                      <th className="pb-4">ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {newsletter.sort((a, b) => {
                      const dateA = a.createdAt?.seconds ? a.createdAt.seconds * 1000 : new Date(a.createdAt).getTime();
                      const dateB = b.createdAt?.seconds ? b.createdAt.seconds * 1000 : new Date(b.createdAt).getTime();
                      return dateB - dateA;
                    }).map((sub) => (
                      <tr key={sub.id} className="border-b border-black/5 dark:border-white/5 last:border-0">
                        <td className="py-6 font-bold dark:text-white">{sub.email}</td>
                        <td className="py-6 text-black/40 dark:text-white/40">
                          {sub.createdAt?.seconds 
                            ? new Date(sub.createdAt.seconds * 1000).toLocaleString() 
                            : new Date(sub.createdAt).toLocaleString()}
                        </td>
                        <td className="py-6">
                          <button 
                            onClick={async () => {
                              if (confirm('REMOVE FROM LIST?')) {
                                try {
                                  await deleteDoc(doc(db, 'newsletter', sub.id));
                                  setNotification({ message: 'SUBSCRIBER REMOVED.', type: 'success' });
                                } catch (error) {
                                  handleFirestoreError(error, OperationType.DELETE, `newsletter/${sub.id}`);
                                }
                              }
                            }}
                            className="text-red-500 hover:text-red-600 transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="p-8 max-w-4xl">
              <h2 className="font-orbitron text-xl font-black mb-8 uppercase">STORE CUSTOMIZATION</h2>
              <form onSubmit={handleUpdateSettings} className="space-y-12">
                
                {/* General Settings */}
                <div className="space-y-6">
                  <div className="flex items-center gap-4 mb-4">
                    <Settings className="text-neon-blue" size={24} />
                    <h3 className="font-bold tracking-widest uppercase text-sm">General Configuration</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">STORE DISPLAY NAME</label>
                      <input 
                        required
                        value={storeSettings.storeName || ''}
                        onChange={e => setStoreSettings({...storeSettings, storeName: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-white/5 border-b-2 border-black/5 dark:border-white/10 py-2 px-4 focus:outline-none focus:border-neon-blue dark:text-white" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">UPI ID FOR PAYMENTS</label>
                      <input 
                        required
                        value={storeSettings.upiId || ''}
                        onChange={e => setStoreSettings({...storeSettings, upiId: e.target.value})}
                        placeholder="e.g. yourname@upi"
                        className="w-full bg-gray-50 dark:bg-white/5 border-b-2 border-black/5 dark:border-white/10 py-2 px-4 focus:outline-none focus:border-neon-blue dark:text-white" 
                      />
                    </div>
                  </div>
                </div>

                {/* Announcement Bar */}
                <div className="space-y-6 pt-8 border-t border-black/5 dark:border-white/5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <TrendingUp className="text-neon-blue" size={24} />
                      <h3 className="font-bold tracking-widest uppercase text-sm">Announcement Bar</h3>
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox"
                        checked={storeSettings.showAnnouncement}
                        onChange={e => setStoreSettings({...storeSettings, showAnnouncement: e.target.checked})}
                        className="accent-neon-blue"
                      />
                      <span className="text-[10px] font-bold tracking-widest dark:text-white">SHOW BAR</span>
                    </label>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">ANNOUNCEMENT TEXT</label>
                    <input 
                      value={storeSettings.announcementText || ''}
                      onChange={e => setStoreSettings({...storeSettings, announcementText: e.target.value})}
                      className="w-full bg-gray-50 dark:bg-white/5 border-b-2 border-black/5 dark:border-white/10 py-2 px-4 focus:outline-none focus:border-neon-blue dark:text-white" 
                    />
                  </div>
                </div>

                {/* Hero Section */}
                <div className="space-y-6 pt-8 border-t border-black/5 dark:border-white/5">
                  <div className="flex items-center gap-4 mb-4">
                    <Plus className="text-neon-blue" size={24} />
                    <h3 className="font-bold tracking-widest uppercase text-sm">Hero Section</h3>
                  </div>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">HERO TITLE (HTML ALLOWED)</label>
                      <input 
                        value={storeSettings.heroTitle || ''}
                        onChange={e => setStoreSettings({...storeSettings, heroTitle: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-white/5 border-b-2 border-black/5 dark:border-white/10 py-2 px-4 focus:outline-none focus:border-neon-blue dark:text-white" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">HERO SUBTITLE</label>
                      <input 
                        value={storeSettings.heroSubtitle || ''}
                        onChange={e => setStoreSettings({...storeSettings, heroSubtitle: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-white/5 border-b-2 border-black/5 dark:border-white/10 py-2 px-4 focus:outline-none focus:border-neon-blue dark:text-white" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">HERO VIDEO URL</label>
                      <input 
                        value={storeSettings.heroVideoUrl || ''}
                        onChange={e => setStoreSettings({...storeSettings, heroVideoUrl: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-white/5 border-b-2 border-black/5 dark:border-white/10 py-2 px-4 focus:outline-none focus:border-neon-blue dark:text-white" 
                      />
                    </div>
                  </div>
                </div>

                {/* Contact Information */}
                <div className="space-y-6 pt-8 border-t border-black/5 dark:border-white/5">
                  <div className="flex items-center gap-4 mb-4">
                    <Package className="text-neon-blue" size={24} />
                    <h3 className="font-bold tracking-widest uppercase text-sm">Contact Information</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">SUPPORT EMAIL</label>
                      <input 
                        value={storeSettings.contactEmail || ''}
                        onChange={e => setStoreSettings({...storeSettings, contactEmail: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-white/5 border-b-2 border-black/5 dark:border-white/10 py-2 px-4 focus:outline-none focus:border-neon-blue dark:text-white" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">PHONE NUMBER</label>
                      <input 
                        value={storeSettings.contactPhone || ''}
                        onChange={e => setStoreSettings({...storeSettings, contactPhone: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-white/5 border-b-2 border-black/5 dark:border-white/10 py-2 px-4 focus:outline-none focus:border-neon-blue dark:text-white" 
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">STORE ADDRESS</label>
                    <input 
                      value={storeSettings.contactAddress || ''}
                      onChange={e => setStoreSettings({...storeSettings, contactAddress: e.target.value})}
                      className="w-full bg-gray-50 dark:bg-white/5 border-b-2 border-black/5 dark:border-white/10 py-2 px-4 focus:outline-none focus:border-neon-blue dark:text-white" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">GOOGLE MAPS URL</label>
                    <input 
                      value={storeSettings.googleMapsUrl || ''}
                      onChange={e => setStoreSettings({...storeSettings, googleMapsUrl: e.target.value})}
                      className="w-full bg-gray-50 dark:bg-white/5 border-b-2 border-black/5 dark:border-white/10 py-2 px-4 focus:outline-none focus:border-neon-blue dark:text-white" 
                    />
                  </div>
                </div>

                {/* Social Media */}
                <div className="space-y-6 pt-8 border-t border-black/5 dark:border-white/5">
                  <div className="flex items-center gap-4 mb-4">
                    <Globe className="text-neon-blue" size={24} />
                    <h3 className="font-bold tracking-widest uppercase text-sm">Social Media Links</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">INSTAGRAM URL</label>
                      <input 
                        value={storeSettings.instagramUrl || ''}
                        onChange={e => setStoreSettings({...storeSettings, instagramUrl: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-white/5 border-b-2 border-black/5 dark:border-white/10 py-2 px-4 focus:outline-none focus:border-neon-blue dark:text-white" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">TWITTER URL</label>
                      <input 
                        value={storeSettings.twitterUrl || ''}
                        onChange={e => setStoreSettings({...storeSettings, twitterUrl: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-white/5 border-b-2 border-black/5 dark:border-white/10 py-2 px-4 focus:outline-none focus:border-neon-blue dark:text-white" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">YOUTUBE URL</label>
                      <input 
                        value={storeSettings.youtubeUrl || ''}
                        onChange={e => setStoreSettings({...storeSettings, youtubeUrl: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-white/5 border-b-2 border-black/5 dark:border-white/10 py-2 px-4 focus:outline-none focus:border-neon-blue dark:text-white" 
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-8">
                  <button type="submit" className="neon-button px-12 w-full md:w-auto">
                    SAVE ALL CHANGES
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Notification Toast */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className={cn(
              "fixed bottom-10 right-10 z-[110] px-8 py-4 border font-bold tracking-widest text-[10px] uppercase shadow-2xl",
              notification.type === 'success' ? "bg-black text-neon-blue border-neon-blue" : "bg-red-500 text-white border-red-600"
            )}
          >
            {notification.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showConfirmDelete && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowConfirmDelete(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-sm bg-white dark:bg-black border border-white/10 p-8 shadow-2xl text-center"
            >
              <h3 className="font-orbitron text-xl font-black mb-4 uppercase dark:text-white">DELETE PRODUCT?</h3>
              <p className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 mb-8 uppercase">THIS ACTION CANNOT BE UNDONE.</p>
              <div className="flex gap-4">
                <button 
                  onClick={() => handleDeleteProduct(showConfirmDelete)}
                  className="flex-1 py-3 bg-red-500 text-white text-[10px] font-bold tracking-widest hover:bg-red-600 transition-all"
                >
                  DELETE
                </button>
                <button 
                  onClick={() => setShowConfirmDelete(null)}
                  className="flex-1 py-3 bg-white/10 text-white text-[10px] font-bold tracking-widest hover:bg-white/20 transition-all border border-white/10"
                >
                  CANCEL
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Order Details Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedOrder(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-2xl bg-white dark:bg-black border border-white/10 p-8 shadow-2xl"
            >
              <button 
                onClick={() => setSelectedOrder(null)}
                className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>

              <div className="mb-8">
                <p className="text-neon-blue font-bold tracking-[0.5em] text-[10px] mb-2 uppercase">ORDER DETAILS</p>
                <h2 className="font-orbitron text-3xl font-black uppercase">{selectedOrder.id}</h2>
                <p className="text-sm text-white/40">{new Date(selectedOrder.createdAt).toLocaleString()}</p>
              </div>

              <div className="space-y-6 mb-8">
                <div className="grid grid-cols-2 gap-8">
                  <div>
                    <p className="text-[10px] font-bold tracking-widest text-white/40 uppercase mb-2">CUSTOMER</p>
                    <p className="font-bold">{selectedOrder.customerEmail}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold tracking-widest text-white/40 uppercase mb-2">STATUS</p>
                    <span className={cn(
                      "px-3 py-1 text-[10px] font-bold tracking-widest uppercase",
                      selectedOrder.status === 'pending' && "bg-yellow-100 text-yellow-800",
                      selectedOrder.status === 'accepted' && "bg-green-100 text-green-800",
                      selectedOrder.status === 'declined' && "bg-red-100 text-red-800",
                      selectedOrder.status === 'shipped' && "bg-neon-blue text-black"
                    )}>
                      {selectedOrder.status}
                    </span>
                  </div>
                </div>

                {storeSettings.upiId && (
                  <div className="p-4 bg-neon-blue/5 border border-neon-blue/20">
                    <p className="text-[10px] font-bold tracking-widest text-neon-blue uppercase mb-1">PAYMENT INFO (UPI)</p>
                    <p className="font-mono text-sm">{storeSettings.upiId}</p>
                  </div>
                )}

                <div>
                  <p className="text-[10px] font-bold tracking-widest text-white/40 uppercase mb-4">ITEMS</p>
                  <div className="space-y-4 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
                    {selectedOrder.items.map((item: any, idx: number) => (
                      <div key={idx} className="flex gap-6 items-start py-6 border-b border-white/5 last:border-0 group">
                        {/* Item Image with Design Overlay */}
                        <div className="w-24 h-32 bg-white/5 border border-white/10 shrink-0 relative overflow-hidden rounded-sm">
                          {item.image && (
                            <img src={item.image} alt="" className="w-full h-full object-cover opacity-80" />
                          )}
                          {item.designImage && (
                            <div className="absolute inset-0 flex items-center justify-center p-2">
                              <div className="w-full h-full relative">
                                <img 
                                  src={item.designImage} 
                                  alt="" 
                                  className="w-full h-full object-contain drop-shadow-[0_0_8px_rgba(0,240,255,0.5)]" 
                                />
                              </div>
                            </div>
                          )}
                          <div className="absolute bottom-0 left-0 right-0 bg-black/60 backdrop-blur-sm py-1 text-center">
                            <p className="text-[8px] font-bold text-white tracking-widest">{item.size}</p>
                          </div>
                        </div>

                        <div className="flex-1 space-y-3">
                          <div className="flex justify-between items-start">
                            <div className="space-y-1">
                              <h4 className="font-orbitron text-sm font-black uppercase tracking-tight dark:text-white">
                                {item.name}
                              </h4>
                              <p className="text-[10px] text-neon-blue font-bold tracking-[0.2em] uppercase">
                                {item.category} // {item.genre}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-orbitron text-sm font-black dark:text-white">{formatPrice(item.price * item.quantity)}</p>
                              <p className="text-[10px] text-white/40 font-bold">{formatPrice(item.price)} x {item.quantity}</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4 pt-2">
                            <div className="p-2 bg-white/5 border border-white/5 rounded-sm">
                              <p className="text-[8px] font-bold text-white/40 tracking-widest uppercase mb-1">SPECIFICATIONS</p>
                              <div className="flex flex-col gap-1">
                                <p className="text-[10px] font-bold dark:text-white">SIZE: <span className="text-neon-blue">{item.size}</span></p>
                                <p className="text-[10px] font-bold dark:text-white">QTY: <span className="text-neon-blue">{item.quantity}</span></p>
                              </div>
                            </div>
                            <div className="p-2 bg-white/5 border border-white/5 rounded-sm">
                              <p className="text-[8px] font-bold text-white/40 tracking-widest uppercase mb-1">PRINT DESIGN</p>
                              <div className="flex flex-col gap-1">
                                <p className="text-[10px] font-bold dark:text-white uppercase truncate">
                                  {item.design || 'STANDARD'}
                                </p>
                                {item.designImage && (
                                  <p className="text-[8px] font-bold text-neon-blue tracking-widest uppercase">CUSTOM PRINTED</p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8 pt-6 border-t border-white/10">
                <div className="space-y-1">
                  <p className="text-[9px] text-white/40 font-bold uppercase tracking-widest">SHIPPING ADDRESS</p>
                  <p className="text-[10px] font-bold text-white uppercase leading-relaxed">
                    {selectedOrder.address || 'NOT PROVIDED'}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-[9px] text-white/40 font-bold uppercase tracking-widest">PHONE NUMBER</p>
                  <p className="text-[10px] font-bold text-white uppercase tracking-widest">
                    {selectedOrder.phone || 'NOT PROVIDED'}
                  </p>
                </div>
              </div>

              <div className="flex justify-between items-center pt-6 border-t border-white/10">
                <p className="text-xl font-orbitron font-black">TOTAL: {formatPrice(selectedOrder.total)}</p>
                <div className="flex gap-4">
                  {selectedOrder.status === 'pending' && (
                    <>
                      <button 
                        onClick={() => {
                          handleUpdateOrderStatus(selectedOrder.id, 'accepted');
                          setSelectedOrder(null);
                        }}
                        className="px-6 py-2 bg-green-500 text-white text-[10px] font-bold tracking-widest hover:bg-green-600 transition-all"
                      >
                        ACCEPT
                      </button>
                      <button 
                        onClick={() => {
                          handleUpdateOrderStatus(selectedOrder.id, 'declined');
                          setSelectedOrder(null);
                        }}
                        className="px-6 py-2 bg-red-500 text-white text-[10px] font-bold tracking-widest hover:bg-red-600 transition-all"
                      >
                        DECLINE
                      </button>
                    </>
                  )}
                  {selectedOrder.status === 'accepted' && (
                    <button 
                      onClick={() => {
                        handleUpdateOrderStatus(selectedOrder.id, 'shipped');
                        setSelectedOrder(null);
                      }}
                      className="px-6 py-2 bg-neon-blue text-black text-[10px] font-bold tracking-widest hover:scale-105 transition-all"
                    >
                      SHIP ORDER
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Admin;
