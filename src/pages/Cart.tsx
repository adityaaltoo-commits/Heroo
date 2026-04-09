import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Trash2, ShoppingBag, ArrowRight, ChevronLeft, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

const Cart = () => {
  const { cart, removeFromCart, updateQuantity, cartTotal, placeOrder, user, storeSettings, formatPrice } = useCart();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const navigate = useNavigate();

  const handleCheckout = async () => {
    if (!user) {
      navigate('/account');
      return;
    }

    if (!address.trim() || !phone.trim()) {
      alert("PLEASE PROVIDE ADDRESS AND PHONE NUMBER");
      return;
    }
    
    setIsCheckingOut(true);
    try {
      await placeOrder(address, phone);
      setOrderSuccess(true);
    } catch (error) {
      console.error("Checkout failed:", error);
    } finally {
      setIsCheckingOut(false);
    }
  };

  if (orderSuccess) {
    return (
      <div className="pt-40 pb-20 px-6 min-h-screen flex items-center justify-center bg-gray-50 dark:bg-black/95">
        <div className="max-w-md w-full text-center space-y-8">
          <div className="w-24 h-24 bg-neon-blue/10 rounded-full flex items-center justify-center mx-auto">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', damping: 12 }}
            >
              <ShoppingBag size={48} className="text-neon-blue" />
            </motion.div>
          </div>
          <h1 className="font-orbitron text-4xl font-black tracking-tighter uppercase">ORDER PLACED</h1>
          
          {storeSettings.upiId && (
            <div className="bg-white dark:bg-white/5 border border-neon-blue/20 p-6 space-y-4">
              <p className="text-[10px] font-bold tracking-widest text-neon-blue uppercase">COMPLETE YOUR PAYMENT</p>
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase">PAY VIA UPI TO:</p>
                <p className="font-orbitron text-xl font-black text-neon-blue">{storeSettings.upiId}</p>
              </div>
              <p className="text-[9px] text-black/40 dark:text-white/40 uppercase leading-relaxed">
                PLEASE PAY THE TOTAL AMOUNT TO THE UPI ID ABOVE. YOUR ORDER WILL BE PROCESSED ONCE PAYMENT IS VERIFIED.
              </p>
            </div>
          )}

          <p className="text-sm font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">
            YOUR REBELLION HAS BEGUN. CHECK YOUR EMAIL FOR CONFIRMATION.
          </p>
          <Link to="/shop" className="inline-block neon-button">
            CONTINUE SHOPPING
          </Link>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="pt-40 pb-20 px-6 text-center min-h-screen dark:bg-black/95">
        <div className="max-w-md mx-auto space-y-8">
          <div className="w-24 h-24 bg-gray-50 dark:bg-white/5 rounded-full flex items-center justify-center mx-auto">
            <ShoppingBag size={40} className="text-black/20 dark:text-white/20" />
          </div>
          <h1 className="font-orbitron text-4xl font-black tracking-tighter uppercase dark:text-white">YOUR CART IS EMPTY</h1>
          <p className="text-black/40 dark:text-white/40 text-sm tracking-widest leading-relaxed">JOIN THE REBELLION. START YOUR COLLECTION TODAY.</p>
          <Link to="/shop" className="neon-button inline-flex items-center gap-3">
            GO TO SHOP <ArrowRight size={20} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-20 px-6 md:px-12 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <h1 className="font-orbitron text-5xl md:text-7xl font-black tracking-tighter uppercase mb-16">
          YOUR <span className="text-neon-blue">CART</span>
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* Items List */}
          <div className="lg:col-span-8 space-y-8">
            {cart.map((item) => (
              <motion.div 
                key={`${item.id}-${item.selectedSize}-${item.selectedDesign?.id}`}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col sm:flex-row gap-6 p-6 border border-black/5 bg-white relative group"
              >
                <div className="w-full sm:w-32 aspect-[3/4] bg-gray-100 overflow-hidden shrink-0">
                  <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover" />
                </div>
                
                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-orbitron text-lg font-black tracking-tight uppercase hover:text-neon-blue transition-colors">
                        <Link to={`/product/${item.id}`}>{item.name}</Link>
                      </h3>
                      <p className="text-[10px] font-bold tracking-widest text-black/40 uppercase mt-1">
                        {item.category} / SIZE: {item.selectedSize}
                        {item.selectedDesign && ` / DESIGN: ${item.selectedDesign.name}`}
                      </p>
                    </div>
                    <p className="font-orbitron font-bold text-lg">{formatPrice(item.price)}</p>
                  </div>

                  <div className="flex justify-between items-center mt-6">
                    <div className="flex items-center border border-black/10">
                      <button 
                        onClick={() => updateQuantity(item.id, item.selectedSize, Math.max(1, item.quantity - 1))}
                        className="w-8 h-8 flex items-center justify-center hover:bg-black/5 transition-colors"
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-bold text-xs">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, item.selectedSize, item.quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-black/5 transition-colors"
                      >
                        +
                      </button>
                    </div>
                    <button 
                      onClick={() => removeFromCart(item.id, item.selectedSize)}
                      className="text-black/40 hover:text-red-500 transition-colors flex items-center gap-2 text-[10px] font-bold tracking-widest"
                    >
                      <Trash2 size={14} /> REMOVE
                    </button>
                  </div>
                </div>
                
                <div className="absolute top-0 left-0 w-1 h-0 group-hover:h-full bg-neon-blue transition-all duration-300" />
              </motion.div>
            ))}
            
            <Link to="/shop" className="inline-flex items-center gap-2 text-[10px] font-bold tracking-widest hover:text-neon-blue transition-colors">
              <ChevronLeft size={16} /> CONTINUE SHOPPING
            </Link>
          </div>

          {/* Summary */}
          <div className="lg:col-span-4">
            <div className="bg-black text-white p-8 space-y-8 sticky top-32">
              <h3 className="font-orbitron text-xl font-black tracking-tight uppercase border-b border-white/10 pb-4">SUMMARY</h3>
              
              <div className="space-y-4">
                <div className="flex justify-between text-xs font-bold tracking-widest text-white/60">
                  <span>SUBTOTAL</span>
                  <span>{formatPrice(cartTotal)}</span>
                </div>
                <div className="flex justify-between text-xs font-bold tracking-widest text-white/60">
                  <span>SHIPPING</span>
                  <span className="text-neon-blue">FREE</span>
                </div>
                <div className="flex justify-between text-xs font-bold tracking-widest text-white/60">
                  <span>TAX</span>
                  <span>{formatPrice(0)}</span>
                </div>
                <div className="pt-4 border-t border-white/10 flex justify-between items-end">
                  <span className="font-orbitron text-sm font-black">TOTAL</span>
                  <span className="font-orbitron text-3xl font-black text-neon-blue neon-glow">{formatPrice(cartTotal)}</span>
                </div>
              </div>

              <div className="space-y-4 pt-4">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase">SHIPPING ADDRESS</label>
                    <textarea 
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="ENTER FULL ADDRESS" 
                      className="w-full bg-white/5 border border-white/10 py-3 px-4 text-[10px] font-bold tracking-widest focus:outline-none focus:border-neon-blue transition-colors resize-none"
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase">PHONE NUMBER</label>
                    <input 
                      required
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="ENTER PHONE NUMBER" 
                      className="w-full bg-white/5 border border-white/10 py-3 px-4 text-[10px] font-bold tracking-widest focus:outline-none focus:border-neon-blue transition-colors"
                    />
                  </div>
                </div>
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="COUPON CODE" 
                    className="w-full bg-white/5 border border-white/10 py-3 px-4 text-[10px] font-bold tracking-widest focus:outline-none focus:border-neon-blue transition-colors"
                  />
                  <button className="absolute right-4 top-1/2 -translate-y-1/2 text-neon-blue text-[10px] font-bold tracking-widest hover:text-white transition-colors">APPLY</button>
                </div>
                <button 
                  onClick={handleCheckout}
                  disabled={isCheckingOut}
                  className="w-full neon-button flex items-center justify-center gap-3 group disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isCheckingOut ? (
                    <Loader2 size={20} className="animate-spin" />
                  ) : (
                    <>
                      CHECKOUT NOW <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>

              <div className="pt-8 flex flex-col gap-4">
                <div className="flex items-center gap-4 text-white/40">
                  <div className="w-10 h-10 border border-white/10 flex items-center justify-center grayscale opacity-50"><img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" className="h-2" alt="" /></div>
                  <div className="w-10 h-10 border border-white/10 flex items-center justify-center grayscale opacity-50"><img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" className="h-2" alt="" /></div>
                  <div className="w-10 h-10 border border-white/10 flex items-center justify-center grayscale opacity-50"><img src="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg" className="h-2" alt="" /></div>
                </div>
                <p className="text-[8px] text-white/20 tracking-widest uppercase leading-relaxed">SECURE CHECKOUT POWERED BY STYLELOOM666 INFRASTRUCTURE.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
