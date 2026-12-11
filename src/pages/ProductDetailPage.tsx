import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, Check, Minus, Plus, Banknote, Truck, RotateCcw, ArrowRight, Star } from 'lucide-react';
import Breadcrumb from '@/components/Breadcrumb';
import ProductCard from '@/components/ProductCard';
import { useProduct, useRelatedProducts } from '@/hooks/useCatalog';
import { useShop, formatPKR } from '@/context/ShopContext';
import { ageGroups } from '@/data/catalog';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

// Extra gallery photos that exist in public/products/, keyed by the
// product image filename prefix (image minus "-main.jpg").
const GALLERY_EXTRAS: Record<string, string[]> = {
  blast: ['blast-detail-bullets.jpg', 'blast-detail-grip.jpg', 'blast-all-stuff.jpg', 'blast-bullets-target.jpg', 'blast-parts-labelled.jpg'],
  combo: ['combo-detail-books.jpg', 'combo-detail-keychain.jpg', 'combo-all-stuff.jpg', 'combo-parts-labelled.jpg'],
  duck: ['duck-detail-track.jpg', 'duck-detail-piano.jpg', 'duck-parts-labelled.jpg'],
  hair: ['hair-detail-top.jpg', 'hair-detail-bottom.jpg', 'hair-all-stuff.jpg', 'hair-parts-labelled.jpg'],
  'hanging-tennis': ['hanging-tennis-detail-frame.jpg', 'hanging-tennis-detail-paddles.jpg', 'hanging-tennis-all-stuff.jpg', 'hanging-tennis-parts-labelled.jpg'],
  lamborghini: ['lamborghini-detail-doors.jpg', 'lamborghini-all-stuff.jpg', 'lamborghini-parts-labelled.jpg'],
  pucket: ['pucket-detail-board.jpg', 'pucket-detail-pucks.jpg', 'pucket-all-stuff.jpg', 'pucket-parts-labelled.jpg'],
  sup: ['sup-detail-console.jpg', 'sup-detail-cables.jpg', 'sup-all-stuff.jpg', 'sup-parts-labelled.jpg'],
  t3: ['t3-detail-console.jpg', 't3-detail-controller.jpg', 't3-all-stuff.jpg', 't3-parts-labelled.jpg'],
  walkie: ['walkie-detail.jpg', 'walkie-all-stuff.jpg', 'walkie-parts-labelled.jpg'],
  'cleaner-truck': ['cleaner-truck-detail-front.jpg', 'cleaner-truck-detail-box.jpg'],
  'fairy-wings': ['fairy-wings-detail-led.jpg', 'fairy-wings-detail-remote.jpg'],
  'giraffe-table': ['giraffe-table-detail-head.jpg', 'giraffe-table-detail-accessories.jpg'],
  'bubble-gun': ['bubble-gun-detail-bubbles.jpg', 'bubble-gun-detail-darts.jpg'],
  'deform-robot': ['deform-robot-detail-robot.jpg', 'deform-robot-detail-remote.jpg'],
  'tom-cat': ['tom-cat-detail-face.jpg', 'tom-cat-detail-paws.jpg'],
  'soccer-bubble-car': ['soccer-bubble-car-detail-bubbles.jpg', 'soccer-bubble-car-detail-remote.jpg'],
  'bbq-oven': ['bbq-oven-detail-grill.jpg', 'bbq-oven-detail-food.jpg'],
  'busy-car': ['busy-car-detail-wheel.jpg', 'busy-car-detail-doors.jpg'],
  'magnetic-blocks': ['magnetic-blocks-detail-castle.jpg', 'magnetic-blocks-detail-box.jpg'],
  'combat-drone': ['combat-drone-detail-drone.jpg', 'combat-drone-detail-remote.jpg'],
  'mini-bank': ['mini-bank-detail-keypad.jpg', 'mini-bank-detail-box.jpg'],
  'bazooka-bubble-gun': ['bazooka-bubble-gun-detail-gun.jpg'],
  'sports-desktop': ['sports-desktop-detail-basketball.jpg', 'sports-desktop-detail-football.jpg'],
  'baby-jhula': ['baby-jhula-detail-net.jpg', 'baby-jhula-detail-base.jpg'],
};

interface Review {
  id: string;
  product_slug: string;
  customer_name: string;
  rating: number;
  review_text: string;
  is_approved: boolean;
  created_at: string;
}

function StarRow({ rating, className = 'h-4 w-4' }: { rating: number; className?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`${className} ${i <= Math.round(rating) ? 'fill-sunshine-500 text-sunshine-500' : 'text-navy-400/40'}`}
        />
      ))}
    </span>
  );
}

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { product, loading, error } = useProduct(slug);
  const { related, loading: relatedLoading } = useRelatedProducts(product, 4);
  const { addToCart, toggleWishlist, isWishlisted, setCartOpen } = useShop();
  const navigate = useNavigate();

  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  // Customer reviews (approved reviews only — no fake ratings).
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewHover, setReviewHover] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  // Reset the gallery when navigating to a different product.
  useEffect(() => {
    setActiveImage(0);
  }, [slug]);

  // Load approved reviews for this product.
  useEffect(() => {
    if (!product?.slug) return;
    let cancelled = false;
    setReviewsLoading(true);
    setReviewSuccess(false);
    setReviewError(null);
    if (!isSupabaseConfigured) {
      setReviews([]);
      setReviewsLoading(false);
      return;
    }
    supabase
      .from('reviews')
      .select('*')
      .eq('product_slug', product.slug)
      .eq('is_approved', true)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (cancelled) return;
        // On failure show the honest empty state plus the form.
        setReviews(error || !data ? [] : (data as Review[]));
        setReviewsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [product?.slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="h-96 animate-pulse rounded-3xl bg-cream-100" />
          <div className="space-y-4">
            <div className="h-8 w-3/4 animate-pulse rounded-xl bg-cream-100" />
            <div className="h-6 w-1/2 animate-pulse rounded-xl bg-cream-100" />
            <div className="h-24 w-full animate-pulse rounded-xl bg-cream-100" />
            <div className="h-12 w-full animate-pulse rounded-xl bg-cream-100" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="font-heading text-2xl font-bold text-navy-600">Product not found</p>
        <p className="mt-2 text-navy-400">This product may have been removed or is no longer available.</p>
        <Link to="/shop" className="mt-6 rounded-full bg-sunshine-500 px-6 py-3 font-heading font-semibold text-navy-600 transition hover:bg-sunshine-400">
          Back to Shop
        </Link>
      </div>
    );
  }

  const discount = product.original_price
    ? Math.round((1 - product.price / product.original_price) * 100)
    : 0;
  const wished = isWishlisted(product.id);
  const ageLabel = product.age_group
    ? ageGroups.find((a) => a.value === product.age_group)?.label
    : null;

  // Gallery: this product's own photos only (main + any extras on file).
  const imagePrefix = (product.image.split('/').pop() ?? '').replace(/-main\.jpg$/, '');
  const gallery = [
    product.image,
    ...(GALLERY_EXTRAS[imagePrefix] ?? []).map(
      (file) => `${import.meta.env.BASE_URL}products/${file}`,
    ),
  ];
  const activeGalleryImage = gallery[Math.min(activeImage, gallery.length - 1)];

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBuyNow = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
    setCartOpen(false);
    navigate('/checkout');
  };

  const averageRating = reviews.length
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewSuccess(false);
    if (!reviewName.trim()) {
      setReviewError('Please enter your name.');
      return;
    }
    if (reviewRating < 1) {
      setReviewError('Please choose a star rating.');
      return;
    }
    if (!reviewText.trim()) {
      setReviewError('Please write your review.');
      return;
    }
    if (!isSupabaseConfigured) {
      setReviewError('Reviews are temporarily unavailable. Please try again later.');
      return;
    }
    setReviewSubmitting(true);
    setReviewError(null);
    const { error } = await supabase.from('reviews').insert({
      product_slug: product.slug,
      customer_name: reviewName.trim(),
      rating: reviewRating,
      review_text: reviewText.trim(),
      is_approved: false,
    });
    setReviewSubmitting(false);
    if (error) {
      setReviewError('Your review could not be sent. Please check your connection and try again.');
      return;
    }
    setReviewName('');
    setReviewRating(0);
    setReviewHover(0);
    setReviewText('');
    setReviewSuccess(true);
  };

  return (
    <div className="bg-cream-50 pb-16">
      <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8">
        <Breadcrumb items={[
          { label: 'Shop', to: '/shop' },
          { label: product.category_name, to: `/shop?category=${product.category_slug}` },
          { label: product.name },
        ]} />

        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          {/* Image gallery */}
          <div>
            <div className="relative overflow-hidden rounded-3xl bg-white shadow-soft">
              <img src={activeGalleryImage} alt={product.name} className="aspect-square w-full object-cover" />
              {discount > 0 && (
                <span className="absolute left-4 top-4 rounded-full bg-pink-500 px-3 py-1.5 text-sm font-bold text-white shadow-soft">
                  -{discount}% OFF
                </span>
              )}
              {product.is_new && (
                <span className="absolute right-4 top-4 rounded-full bg-grass-500 px-3 py-1.5 text-sm font-bold text-white shadow-soft">
                  New Arrival
                </span>
              )}
            </div>
            {/* Thumbnail gallery — this product's own photos */}
            {gallery.length > 1 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {gallery.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setActiveImage(i)}
                    aria-label={`View photo ${i + 1} of ${product.name}`}
                    aria-pressed={i === activeImage}
                    className={`h-16 w-16 overflow-hidden rounded-xl bg-white transition ${
                      i === activeImage
                        ? 'border-2 border-sky-500'
                        : 'border border-cream-200 hover:border-sky-400'
                    }`}
                  >
                    <img src={src} alt="" className="h-full w-full object-cover" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product info */}
          <div className="flex flex-col">
            <p className="text-sm font-semibold uppercase tracking-wide text-sky-500">{product.category_name}</p>
            <h1 className="mt-1 font-heading text-3xl font-bold text-navy-600 sm:text-4xl">{product.name}</h1>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="font-heading text-3xl font-bold text-navy-600">{formatPKR(product.price)}</span>
              {product.original_price && (
                <span className="text-lg text-navy-400 line-through">{formatPKR(product.original_price)}</span>
              )}
            </div>

            <div className={`mt-3 flex items-center gap-1.5 text-sm font-semibold ${product.stock > 0 ? 'text-grass-500' : 'text-pink-500'}`}>
              {product.stock > 0 ? (
                <><Check className="h-4 w-4" /> In Stock ({product.stock} available)</>
              ) : (
                'Order now — we get it for you'
              )}
            </div>

            {product.description && (
              <p className="mt-5 leading-relaxed text-navy-500">{product.description}</p>
            )}

            {/* Age recommendation */}
            {ageLabel && (
              <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-lavender-300/40 px-4 py-2 text-sm font-semibold text-navy-600">
                Recommended age: {ageLabel}
              </div>
            )}

            {/* Quantity selector */}
            <div className="mt-6 flex items-center gap-4">
              <span className="text-sm font-semibold text-navy-600">Quantity</span>
              <div className="flex items-center rounded-full border border-cream-200 bg-white">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="rounded-full p-2.5 transition hover:bg-cream-100"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center font-heading font-bold text-navy-600">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  className="rounded-full p-2.5 transition hover:bg-cream-100"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Action buttons */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={handleAddToCart}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-sunshine-500 py-3.5 font-heading font-semibold text-navy-600 transition hover:bg-sunshine-400 hover:shadow-soft disabled:opacity-50"
              >
                {added ? <><Check className="h-5 w-5" /> Added!</> : <><ShoppingCart className="h-5 w-5" /> Add to Cart</>}
              </button>
              <button
                onClick={handleBuyNow}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-navy-600 py-3.5 font-heading font-semibold text-white transition hover:bg-navy-500 disabled:opacity-50"
              >
                Buy Now <ArrowRight className="h-5 w-5" />
              </button>
              <button
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className="flex items-center justify-center gap-2 rounded-full border border-cream-200 bg-white px-5 py-3.5 font-heading font-semibold text-navy-600 transition hover:bg-cream-100"
              >
                <Heart className={`h-5 w-5 ${wished ? 'fill-pink-500 text-pink-500' : ''}`} />
              </button>
            </div>

            {/* Trust badges */}
            <div className="mt-8 grid grid-cols-3 gap-3 border-t border-cream-200 pt-6">
              <div className="flex flex-col items-center gap-2 text-center">
                <Truck className="h-6 w-6 text-sky-500" />
                <span className="text-xs font-semibold text-navy-500">Nationwide Delivery</span>
              </div>
              <div className="flex flex-col items-center gap-2 text-center">
                <Banknote className="h-6 w-6 text-grass-500" />
                <span className="text-xs font-semibold text-navy-500">Cash on Delivery</span>
              </div>
              <div className="flex flex-col items-center gap-2 text-center">
                <RotateCcw className="h-6 w-6 text-orange-500" />
                <span className="text-xs font-semibold text-navy-500">Easy Returns</span>
              </div>
            </div>
          </div>
        </div>

        {/* Customer reviews — real approved reviews only */}
        <div className="mt-16">
          <h2 className="font-heading text-2xl font-bold text-navy-600">Customer Reviews</h2>

          {reviewsLoading ? (
            <div className="mt-6 space-y-3">
              <div className="h-6 w-1/3 animate-pulse rounded-xl bg-cream-100" />
              <div className="h-20 w-full animate-pulse rounded-2xl bg-cream-100" />
            </div>
          ) : reviews.length > 0 ? (
            <>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <span className="font-heading text-3xl font-bold text-navy-600">{averageRating.toFixed(1)}</span>
                <StarRow rating={averageRating} className="h-5 w-5" />
                <span className="text-sm text-navy-400">
                  Based on {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
                </span>
              </div>
              <div className="mt-6 space-y-4">
                {reviews.map((review) => (
                  <div key={review.id} className="rounded-2xl border border-cream-200 bg-white p-5 shadow-soft">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-heading font-bold text-navy-600">{review.customer_name}</span>
                      <span className="text-xs text-navy-400">
                        {new Date(review.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </div>
                    <div className="mt-1.5">
                      <StarRow rating={review.rating} />
                    </div>
                    <p className="mt-2 leading-relaxed text-navy-500">{review.review_text}</p>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="mt-4 text-navy-500">No reviews yet — be the first to review this toy.</p>
          )}

          {/* Write a review */}
          <div className="mt-8 rounded-2xl border border-cream-200 bg-white p-6 shadow-soft">
            <h3 className="font-heading text-lg font-bold text-navy-600">Write a Review</h3>
            {reviewSuccess && (
              <p className="mt-4 rounded-xl border border-grass-500/40 bg-grass-500/10 px-4 py-3 text-sm font-semibold text-grass-600">
                Thanks for your review! It will appear here after approval.
              </p>
            )}
            <form onSubmit={handleReviewSubmit} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-semibold text-navy-600">Your Name *</label>
                <input
                  type="text"
                  value={reviewName}
                  onChange={(e) => setReviewName(e.target.value)}
                  className="w-full rounded-xl border border-cream-200 px-4 py-2.5 text-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                  placeholder="Your name"
                />
              </div>
              <div>
                <span className="mb-1 block text-sm font-semibold text-navy-600">Your Rating *</span>
                <div className="flex items-center gap-1" onMouseLeave={() => setReviewHover(0)}>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setReviewRating(i)}
                      onMouseEnter={() => setReviewHover(i)}
                      aria-label={`Rate ${i} out of 5`}
                      aria-pressed={reviewRating === i}
                      className="rounded-full p-1 transition hover:scale-110"
                    >
                      <Star
                        className={`h-7 w-7 ${
                          i <= (reviewHover || reviewRating)
                            ? 'fill-sunshine-500 text-sunshine-500'
                            : 'text-navy-400/40'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-navy-600">Your Review *</label>
                <textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  rows={4}
                  className="w-full rounded-xl border border-cream-200 px-4 py-2.5 text-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                  placeholder="What did your little one think of this toy?"
                />
              </div>
              {reviewError && <p className="text-sm font-semibold text-pink-500">{reviewError}</p>}
              <button
                type="submit"
                disabled={reviewSubmitting}
                className="inline-flex items-center gap-2 rounded-full bg-sunshine-500 px-6 py-3 font-heading font-semibold text-navy-600 transition hover:bg-sunshine-400 disabled:opacity-50"
              >
                {reviewSubmitting ? 'Sending…' : 'Submit Review'}
              </button>
            </form>
          </div>
        </div>

        {/* Related products */}
        {!relatedLoading && related.length > 0 && (
          <div className="mt-16">
            <h2 className="mb-6 font-heading text-2xl font-bold text-navy-600">You Might Also Like</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
