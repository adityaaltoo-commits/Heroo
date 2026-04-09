import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Eye } from 'lucide-react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { toast } from 'sonner';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { toggleWishlist, wishlist, addToCart, formatPrice } = useCart();
  const isWishlisted = wishlist.includes(product.id);
  const defaultSize = product.sizes.includes('M') ? 'M' : (product.sizes[0] || 'M');

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (product.stock === 0) return;
    
    addToCart(product, 1, defaultSize);
    toast.success(`${product.name} added to cart`, {
      description: `Size: ${defaultSize}`,
      action: {
        label: 'View Cart',
        onClick: () => window.location.href = '/cart'
      }
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="group relative"
    >
      {/* Image Container */}
      <div className="relative aspect-[3/4] overflow-hidden bg-gray-100">
        {/* Primary Image */}
        <img 
          src={product.images[0]} 
          alt={product.name}
          className={cn(
            "w-full h-full object-cover transition-all duration-700 group-hover:scale-110",
            product.images.length > 1 && "group-hover:opacity-0"
          )}
          referrerPolicy="no-referrer"
        />
        
        {/* Secondary Image (Hover) */}
        {product.images.length > 1 && (
          <img 
            src={product.images[1]} 
            alt={`${product.name} alternate`}
            className="absolute inset-0 w-full h-full object-cover transition-all duration-700 scale-105 opacity-0 group-hover:opacity-100 group-hover:scale-110"
            referrerPolicy="no-referrer"
          />
        )}
        
        {/* Badges */}
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          {product.isNew && (
            <span className="bg-black text-white text-[10px] font-bold px-3 py-1 tracking-widest">NEW</span>
          )}
          {product.isTrending && (
            <span className="bg-neon-blue text-black text-[10px] font-bold px-3 py-1 tracking-widest">TRENDING</span>
          )}
          {product.stock === 0 && (
            <span className="bg-red-600 text-white text-[10px] font-bold px-3 py-1 tracking-widest">OUT OF STOCK</span>
          )}
        </div>

        {/* Overlay Actions */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-4">
          <button 
            onClick={() => toggleWishlist(product.id)}
            className={cn(
              "w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 transform translate-y-4 group-hover:translate-y-0",
              isWishlisted ? "bg-neon-blue text-black" : "bg-white text-black hover:bg-neon-blue hover:text-black"
            )}
          >
            <Heart size={20} fill={isWishlisted ? "currentColor" : "none"} />
          </button>
          <Link 
            to={`/product/${product.id}`}
            className="w-12 h-12 bg-white text-black rounded-full flex items-center justify-center hover:bg-neon-blue transition-all duration-300 transform translate-y-4 group-hover:translate-y-0 delay-75"
          >
            <Eye size={20} />
          </Link>
          <button 
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className={cn(
              "w-12 h-12 bg-white text-black rounded-full flex items-center justify-center hover:bg-neon-blue transition-all duration-300 transform translate-y-4 group-hover:translate-y-0 delay-150",
              product.stock === 0 && "opacity-50 cursor-not-allowed hover:bg-white"
            )}
          >
            <ShoppingBag size={20} />
          </button>
        </div>

        {/* Neon Glow on Hover */}
        <div className="absolute inset-0 border-0 group-hover:border-2 border-neon-blue transition-all duration-300 pointer-events-none opacity-0 group-hover:opacity-100 shadow-[inset_0_0_20px_rgba(0,240,255,0.3)]" />
      </div>

      {/* Info */}
      <div className="mt-4 space-y-1">
        <div className="flex justify-between items-start">
          <div className="space-y-0.5">
            <p className="text-[10px] text-black/40 dark:text-white/40 font-bold tracking-widest uppercase">
              {product.category} / {product.genres?.join(', ') || product.genre}
            </p>
            {product.brand && (
              <p className="text-[9px] text-neon-blue font-bold tracking-[0.2em] uppercase">{product.brand}</p>
            )}
          </div>
          <p className="font-montserrat font-bold text-sm dark:text-white">{formatPrice(product.price)}</p>
        </div>
        <Link to={`/product/${product.id}`}>
          <h3 className="font-orbitron text-sm font-black tracking-tight group-hover:text-neon-blue transition-colors uppercase dark:text-white">
            {product.name}
          </h3>
        </Link>
      </div>
    </motion.div>
  );
};

export default ProductCard;
