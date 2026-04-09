import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, ShoppingBag, ChevronRight, Share2, Ruler, ShieldCheck, Truck, RefreshCw, Loader2, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import { cn } from '../lib/utils';
import { db, auth, collection, query, where, limit, getDocs, getDoc, doc, onSnapshot, orderBy, addDoc, serverTimestamp, OperationType, handleFirestoreError } from '../firebase';
import { Product, Review } from '../types';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, wishlist, formatPrice } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('M');
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      setLoading(true);
      const path = `products/${id}`;
      try {
        const docRef = doc(db, 'products', id);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const productData = { id: docSnap.id, ...docSnap.data() } as Product;
          setProduct(productData);
          if (productData.sizes && productData.sizes.length > 0) {
            setSelectedSize(productData.sizes[0]);
          }

          // Fetch related
          const q = query(
            collection(db, 'products'), 
            where('category', '==', productData.category),
            limit(4)
          );
          const relatedSnap = await getDocs(q);
          const related = relatedSnap.docs
            .map(d => ({ id: d.id, ...d.data() } as Product))
            .filter(p => p.id !== id);
          setRelatedProducts(related);

          // Handle Recently Viewed
          const recentlyViewedIds = JSON.parse(localStorage.getItem('recentlyViewed') || '[]') as string[];
          
          // Fetch products for recently viewed (excluding current)
          const idsToFetch = recentlyViewedIds.filter(pid => pid !== id).slice(0, 3);
          if (idsToFetch.length > 0) {
            const recentProducts: Product[] = [];
            for (const rid of idsToFetch) {
              const rDoc = await getDoc(doc(db, 'products', rid));
              if (rDoc.exists()) {
                recentProducts.push({ id: rDoc.id, ...rDoc.data() } as Product);
              }
            }
            setRecentlyViewed(recentProducts);
          } else {
            setRecentlyViewed([]);
          }

          // Update localStorage with current product
          const updatedIds = [id, ...recentlyViewedIds.filter(pid => pid !== id)].slice(0, 10);
          localStorage.setItem('recentlyViewed', JSON.stringify(updatedIds));
        } else {
          navigate('/shop');
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, path);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
    window.scrollTo(0, 0);
  }, [id, navigate]);

  useEffect(() => {
    if (!id) return;

    const q = query(
      collection(db, 'reviews'),
      where('productId', '==', id),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const reviewsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Review[];
      setReviews(reviewsData);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'reviews', false);
    });

    return () => unsubscribe();
  }, [id]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !id) return;

    setIsSubmitting(true);
    try {
      const reviewData = {
        productId: id,
        userId: auth.currentUser.uid,
        userName: auth.currentUser.displayName || 'Anonymous User',
        rating: newRating,
        comment: newComment,
        createdAt: serverTimestamp(),
      };

      await addDoc(collection(db, 'reviews'), reviewData);
      setNewComment('');
      setNewRating(5);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'reviews');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="pt-40 pb-20 flex flex-col items-center justify-center min-h-screen gap-4 dark:bg-black/95">
        <Loader2 size={40} className="text-neon-blue animate-spin" />
        <p className="text-[10px] font-bold tracking-[0.3em] text-black/40 dark:text-white/40 uppercase">SCANNING PRODUCT DATA...</p>
      </div>
    );
  }

  if (!product) return null;

  const isWishlisted = wishlist.includes(product.id);

  return (
    <div className="pt-32 pb-20 px-6 md:px-12 dark:bg-black/95">
      <div className="max-w-7xl mx-auto">
        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 mb-12 uppercase">
          <Link to="/" className="hover:text-black dark:hover:text-white">HOME</Link>
          <ChevronRight size={10} />
          <Link to="/shop" className="hover:text-black dark:hover:text-white">SHOP</Link>
          <ChevronRight size={10} />
          <Link to={`/shop?cat=${product.category}`} className="hover:text-black dark:hover:text-white">{product.category}</Link>
          <ChevronRight size={10} />
          <span className="text-black dark:text-white">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 mb-32">
          {/* Image Gallery */}
          <div className="lg:col-span-7 grid grid-cols-12 gap-4">
            <div className="col-span-2 space-y-4">
              {product.images.map((img, i) => (
                <button 
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={cn(
                    "aspect-[3/4] w-full border-2 transition-all overflow-hidden",
                    activeImage === i ? "border-neon-blue" : "border-transparent opacity-50 hover:opacity-100"
                  )}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
            <div className="col-span-10 aspect-[3/4] bg-gray-100 overflow-hidden relative group">
              <motion.img 
                key={activeImage}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                src={product.images[activeImage]} 
                alt={product.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 border border-black/5 pointer-events-none" />
            </div>
          </div>

          {/* Product Info */}
          <div className="lg:col-span-5 space-y-10">
            <div>
              <div className="flex justify-between items-start mb-4">
                <div className="space-y-1">
                  <p className="text-neon-blue font-bold tracking-[0.3em] text-[10px] uppercase">{product.category} / {product.genre}</p>
                  {product.brand && (
                    <p className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">BRAND: {product.brand}</p>
                  )}
                </div>
                <div className="flex gap-4">
                  <button className="hover:text-neon-blue transition-colors"><Share2 size={18} /></button>
                  <button 
                    onClick={() => toggleWishlist(product.id)}
                    className={cn("transition-colors", isWishlisted ? "text-neon-blue" : "hover:text-neon-blue")}
                  >
                    <Heart size={18} fill={isWishlisted ? "currentColor" : "none"} />
                  </button>
                </div>
              </div>
              <h1 className="font-orbitron text-4xl md:text-5xl font-black tracking-tighter uppercase mb-4 dark:text-white">{product.name}</h1>
              <p className="font-orbitron text-3xl font-black text-black dark:text-neon-blue">{formatPrice(product.price)}</p>
            </div>

            <p className="text-sm text-black/60 dark:text-white/60 leading-relaxed">{product.description}</p>

            {/* Size Selector */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="font-orbitron text-xs font-black tracking-widest dark:text-white">SELECT SIZE</h4>
                <button className="flex items-center gap-2 text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 hover:text-black dark:hover:text-white transition-colors">
                  <Ruler size={14} /> SIZE GUIDE
                </button>
              </div>
              <div className="flex gap-3">
                {product.sizes.map(size => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={cn(
                      "w-12 h-12 flex items-center justify-center text-xs font-bold border-2 transition-all",
                      selectedSize === size ? "bg-black dark:bg-neon-blue text-white dark:text-black border-black dark:border-neon-blue" : "bg-white dark:bg-white/5 text-black dark:text-white border-black/10 dark:border-white/10 hover:border-black dark:hover:border-white"
                    )}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity & Add to Cart */}
            <div className="flex gap-4">
              <div className="flex items-center border-2 border-black/10 dark:border-white/10">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-12 h-12 flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/5 transition-colors dark:text-white"
                >
                  -
                </button>
                <span className="w-12 text-center font-bold text-sm dark:text-white">{quantity}</span>
                <button 
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-12 h-12 flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/5 transition-colors dark:text-white"
                >
                  +
                </button>
              </div>
              <button 
                onClick={() => addToCart(product, quantity, selectedSize)}
                className="flex-1 neon-button flex items-center justify-center gap-3 group"
              >
                ADD TO CART
                <ShoppingBag size={20} className="group-hover:translate-y-[-2px] transition-transform" />
              </button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-10 border-t border-black/5 dark:border-white/5">
              <div className="flex flex-col items-center text-center gap-2">
                <Truck size={20} className="text-neon-blue" />
                <p className="text-[10px] font-bold tracking-widest dark:text-white">FAST SHIPPING</p>
              </div>
              <div className="flex flex-col items-center text-center gap-2">
                <ShieldCheck size={20} className="text-neon-blue" />
                <p className="text-[10px] font-bold tracking-widest dark:text-white">SECURE PAYMENT</p>
              </div>
              <div className="flex flex-col items-center text-center gap-2">
                <RefreshCw size={20} className="text-neon-blue" />
                <p className="text-[10px] font-bold tracking-widest dark:text-white">30-DAY RETURNS</p>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        <section className="pt-20 border-t border-black/5 dark:border-white/5">
          <h2 className="font-orbitron text-3xl font-black tracking-tighter mb-12 uppercase dark:text-white">YOU MAY ALSO <span className="text-neon-blue">LIKE</span></h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {relatedProducts.map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>

        {/* Recently Viewed */}
        <section className="pt-32 border-t border-black/5 dark:border-white/5">
          <h2 className="font-orbitron text-3xl font-black tracking-tighter mb-12 uppercase dark:text-white">RECENTLY <span className="text-neon-blue">VIEWED</span></h2>
          {recentlyViewed.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              {recentlyViewed.map(p => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="py-12 border border-dashed border-black/10 dark:border-white/10 flex flex-col items-center justify-center gap-4">
              <p className="text-[10px] font-bold tracking-[0.3em] text-black/40 dark:text-white/40 uppercase">NO RECENT HISTORY DETECTED</p>
              <Link to="/shop" className="text-neon-blue text-[10px] font-bold tracking-widest hover:underline uppercase">EXPLORE THE ARSENAL</Link>
            </div>
          )}
        </section>

        {/* Reviews Section */}
        <section className="pt-32 border-t border-black/5 dark:border-white/5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
            {/* Review Form */}
            <div className="lg:col-span-4 space-y-8">
              <div>
                <h2 className="font-orbitron text-3xl font-black tracking-tighter mb-2 uppercase dark:text-white">CUSTOMER <span className="text-neon-blue">REVIEWS</span></h2>
                <div className="flex items-center gap-4">
                  <div className="flex text-neon-blue">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star 
                        key={star} 
                        size={16} 
                        fill={reviews.length > 0 && (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length) >= star ? "currentColor" : "none"} 
                      />
                    ))}
                  </div>
                  <p className="text-xs font-bold tracking-widest dark:text-white/60">
                    {reviews.length} {reviews.length === 1 ? 'REVIEW' : 'REVIEWS'}
                  </p>
                </div>
              </div>

              {auth.currentUser ? (
                <form onSubmit={handleSubmitReview} className="space-y-6 bg-black/5 dark:bg-white/5 p-8 border border-black/10 dark:border-white/10">
                  <h4 className="font-orbitron text-xs font-black tracking-widest dark:text-white uppercase">WRITE A REVIEW</h4>
                  
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">RATING</p>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNewRating(star)}
                          className={cn(
                            "transition-colors",
                            newRating >= star ? "text-neon-blue" : "text-black/20 dark:text-white/20"
                          )}
                        >
                          <Star size={24} fill={newRating >= star ? "currentColor" : "none"} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40 uppercase">COMMENT</p>
                    <textarea
                      required
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Share your experience..."
                      className="w-full bg-white dark:bg-black border-2 border-black/10 dark:border-white/10 p-4 text-sm focus:border-neon-blue outline-none transition-all min-h-[120px] dark:text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full neon-button flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : 'SUBMIT REVIEW'}
                  </button>
                </form>
              ) : (
                <div className="bg-black/5 dark:bg-white/5 p-8 border border-black/10 dark:border-white/10 text-center space-y-4">
                  <p className="text-xs font-bold tracking-widest text-black/60 dark:text-white/60 uppercase">LOG IN TO SHARE YOUR THOUGHTS</p>
                  <Link to="/auth" className="inline-block text-neon-blue text-[10px] font-bold tracking-widest hover:underline uppercase">GO TO LOGIN</Link>
                </div>
              )}
            </div>

            {/* Review List */}
            <div className="lg:col-span-8 space-y-10">
              {reviews.length > 0 ? (
                <div className="space-y-8">
                  {reviews.map((review) => (
                    <div key={review.id} className="border-b border-black/5 dark:border-white/5 pb-8 last:border-0">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <div className="flex text-neon-blue mb-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star 
                                key={star} 
                                size={12} 
                                fill={review.rating >= star ? "currentColor" : "none"} 
                              />
                            ))}
                          </div>
                          <h5 className="font-orbitron text-sm font-black tracking-tight dark:text-white uppercase">{review.userName}</h5>
                        </div>
                        <p className="text-[10px] font-bold tracking-widest text-black/40 dark:text-white/40">
                          {review.createdAt?.toDate().toLocaleDateString()}
                        </p>
                      </div>
                      <p className="text-sm text-black/60 dark:text-white/60 leading-relaxed italic">"{review.comment}"</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-12 border border-dashed border-black/10 dark:border-white/10">
                  <p className="text-[10px] font-bold tracking-[0.3em] text-black/40 dark:text-white/40 uppercase">NO REVIEWS YET</p>
                  <p className="text-xs text-black/60 dark:text-white/60 mt-2">Be the first to review this product.</p>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ProductDetail;
