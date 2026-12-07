import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

import { FaCircleChevronRight, FaRegHeart, FaHeart } from "react-icons/fa6";
import { LuShoppingCart } from "react-icons/lu";
import { AiOutlineZoomIn, AiOutlineClose } from "react-icons/ai";

import trendingImg from "/src/assets/trendingBgImg.png";
import star from "/src/assets/productsStat.png";
import stardark from "/src/assets/productStardrak.png";

import Container from "../common/Container";
import Images from "../common/Images";
import Badge from "../common/Badge";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";

// ================= Animation Styles =================
const animationStyles = `
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(20px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes modalIn {
    from { opacity: 0; transform: scale(0.95); }
    to   { opacity: 1; transform: scale(1); }
  }
  @keyframes overlayIn {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
  .animate-fade-up { animation: fadeUp 0.5s ease-out both; }
  .animate-modal-in { animation: modalIn 0.25s ease-out both; }
  .animate-overlay-in { animation: overlayIn 0.2s ease-out both; }

  @media (prefers-reduced-motion: reduce) {
    .animate-fade-up, .animate-modal-in, .animate-overlay-in { animation: none; }
  }
`;

// ================= Helpers =================
const formatPrice = (value) => `$${Number(value).toFixed(2)}`;

const getOriginalPrice = (price, discount) =>
  discount > 0 ? price / (1 - discount / 100) : null;

const buildCartItem = (item) => ({
  id: item.id,
  productTitle: item.title,
  productPrice: formatPrice(item.price),
  productImg: item.thumbnail,
  thumbnail: item.thumbnail,
  quantity: 1,
});

// ================= Rating Stars =================
const RatingStars = ({ rating = 0, sizeClass = "w-[13px] h-[13px]" }) => {
  const filled = Math.round(rating);

  return (
    <div
      className="flex items-center gap-x-1"
      aria-label={`Rated ${rating} out of 5`}
    >
      {[...Array(5)].map((_, i) => (
        <Images
          key={i}
          srcImg={i < filled ? star : stardark}
          className={sizeClass}
        />
      ))}
    </div>
  );
};

// ================= Action Button =================
const ActionButton = ({ onClick, label, active, delay = "", children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    title={label}
    className={`
      p-3 rounded-full shadow-md cursor-pointer duration-200
      lg:translate-y-4 lg:group-hover:translate-y-0 ${delay}
      focus:outline-none focus-visible:ring-2 focus-visible:ring-[#80B500] focus-visible:ring-offset-2
      ${
        active
          ? "bg-[#80B500] text-white hover:bg-[#6e9c00]"
          : "bg-white text-[#80B500] hover:bg-[#80B500] hover:text-white"
      }
    `}
  >
    {children}
  </button>
);

// ================= Skeleton Card =================
const SkeletonCard = () => (
  <div className="bg-white border border-gray-200 rounded-xl p-4 animate-pulse">
    <div className="w-full h-48 bg-gray-200 rounded-lg" />
    <div className="h-3 w-16 bg-gray-200 rounded mt-4" />
    <div className="h-4 w-3/4 bg-gray-200 rounded mt-2" />
    <div className="h-4 w-1/3 bg-gray-200 rounded mt-3" />
  </div>
);

// ================= Product Card =================
const ProductCard = ({ item, onZoom, index = 0 }) => {
  const { cartItems, addToCart } = useCart();
  const { wishlistItems, toggleWishlist } = useWishlist();

  const isLoved = wishlistItems.some((wItem) => wItem.id === item.id);
  const isInCart = cartItems.some((cItem) => cItem.id === item.id);
  const originalPrice = getOriginalPrice(item.price, item.discountPercentage);

  const stop = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleAddToCart = (e) => {
    stop(e);
    if (addToCart) addToCart(buildCartItem(item));
  };

  const handleToggleWishlist = (e) => {
    stop(e);
    toggleWishlist({
      id: item.id,
      productTitle: item.title,
      productPrice: formatPrice(item.price),
      productImg: item.thumbnail,
      stock: item.stock || "In Stock",
    });
  };

  const handleZoomClick = (e) => {
    stop(e);
    onZoom(item);
  };

  return (
    <Link
      to={`/product/${item.id}`}
      className="
        animate-fade-up
        bg-white border border-[#E3E3EE] rounded-xl
        relative group p-4 w-full
        flex flex-col justify-between
        transition-all duration-300
        hover:border-[#80B500]/60 hover:shadow-xl hover:-translate-y-1
        focus:outline-none focus-visible:ring-2 focus-visible:ring-[#80B500]
      "
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div>
        <div className="relative w-full h-48 bg-gray-50 rounded-lg overflow-hidden flex items-center justify-center">
          <Images
            srcImg={item.thumbnail}
            className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
          />

          {item.discountPercentage > 0 && (
            <Badge
              className="absolute top-2 right-2 z-10 rounded-tl-[10px] rounded-br-[10px]"
              badgeTxt={`-${Math.round(item.discountPercentage)}%`}
            />
          )}

          {/* Action Buttons: always visible on mobile, hover on desktop */}
          <div
            className="
              absolute inset-x-0 bottom-3
              lg:inset-0 lg:bottom-auto
              flex items-center justify-center gap-x-3
              opacity-100 lg:opacity-0 lg:group-hover:opacity-100
              lg:bg-black/10 duration-300
            "
          >
            <ActionButton
              onClick={handleAddToCart}
              label={isInCart ? "Added to cart" : "Add to cart"}
              active={isInCart}
            >
              <LuShoppingCart size={18} />
            </ActionButton>

            <ActionButton
              onClick={handleToggleWishlist}
              label={isLoved ? "Remove from wishlist" : "Add to wishlist"}
              active={isLoved}
              delay="delay-75"
            >
              {isLoved ? <FaHeart size={18} /> : <FaRegHeart size={18} />}
            </ActionButton>

            <ActionButton
              onClick={handleZoomClick}
              label="Quick view"
              delay="delay-150"
            >
              <AiOutlineZoomIn size={18} />
            </ActionButton>
          </div>
        </div>

        <div className="mt-3">
          <h4 className="text-[#647589] text-[11px] font-Rubik capitalize">
            {item.category}
          </h4>

          <h3
            className="text-Primary text-base font-Inter py-1 truncate group-hover:text-[#80B500] transition-colors"
            title={item.title}
          >
            {item.title}
          </h3>

          <div className="flex items-center justify-between gap-x-3 mt-1">
            <div className="flex items-baseline gap-x-2">
              <span className="text-[#283C54] text-sm font-bold font-Nunito">
                {formatPrice(item.price)}
              </span>
              {originalPrice && (
                <span className="text-gray-400 text-xs line-through font-Nunito">
                  {formatPrice(originalPrice)}
                </span>
              )}
            </div>

            <RatingStars rating={item.rating} />
          </div>
        </div>
      </div>
    </Link>
  );
};

// ================= Promo Card Button =================
const BuyNowButton = () => (
  <button
    type="button"
    className="
      flex items-center gap-x-1 w-fit
      text-[#80B500] text-[13px] font-bold font-Nunito mt-3
      cursor-pointer group/btn
    "
  >
    Buy Now
    <FaCircleChevronRight className="transition-transform duration-200 group-hover/btn:translate-x-1" />
  </button>
);

// ================= Trending Products =================
const TrendingProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [zoomedProduct, setZoomedProduct] = useState(null);
  const { addToCart } = useCart();

  useEffect(() => {
    const getProducts = async () => {
      try {
        setLoading(true);
        const { data } = await axios.get(
          "https://dummyjson.com/products?limit=90",
        );
        setProducts(data.products || []);
      } catch (error) {
        console.log("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    };

    getProducts();
  }, []);

  // Modal open thakle: Esc diye close + background scroll lock
  useEffect(() => {
    if (!zoomedProduct) return;

    const handleKey = (e) => {
      if (e.key === "Escape") setZoomedProduct(null);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [zoomedProduct]);

  const handleModalAddToCart = (item) => {
    if (addToCart) addToCart(buildCartItem(item));
  };

  const renderRow = (start, end) =>
    loading
      ? [...Array(3)].map((_, i) => <SkeletonCard key={i} />)
      : products
          .slice(start, end)
          .map((item, i) => (
            <ProductCard
              key={item.id}
              item={item}
              index={i + 1}
              onZoom={setZoomedProduct}
            />
          ));

  const modalOriginalPrice = zoomedProduct
    ? getOriginalPrice(zoomedProduct.price, zoomedProduct.discountPercentage)
    : null;

  return (
    <>
      <style>{animationStyles}</style>

      <div className="my-16 sm:my-20 lg:my-30">
        <Container>
          {/* Heading */}
          <div className="text-center max-w-2xl mx-auto px-4">
            <h3 className="text-Primary text-3xl sm:text-4xl lg:text-5xl font-bold font-Inter">
              Trending Products
            </h3>
            <p className="text-[#546375] text-sm lg:text-base font-Rubik mt-3 sm:mt-4">
              A highly efficient slip-ring scanner for today's diagnostic
              requirements.
            </p>
          </div>

          {/* First Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-8 sm:mt-10">
            {/* Offer Card */}
            <div className="animate-fade-up bg-[#F5F5F5] rounded-xl p-6 flex flex-col justify-center min-h-[233px] transition-shadow duration-300 hover:shadow-lg">
              <h4 className="text-[#80B500] text-[10px] font-bold font-Nunito tracking-wider">
                FRUITS & ORGANIC
              </h4>
              <h3 className="text-Primary text-[18px] font-bold font-Inter max-w-[160px] leading-6 py-2">
                50% off in Fresh Mango Drinks
              </h3>
              <BuyNowButton />
            </div>

            {renderRow(16, 19)}
          </div>

          {/* Second Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-5">
            {/* Banner Card */}
            <div className="animate-fade-up relative rounded-xl overflow-hidden min-h-[233px] group/banner">
              <Images
                srcImg={trendingImg}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover/banner:scale-105"
              />
              <div className="relative p-6 pl-8">
                <h4 className="text-[#80B500] text-[10px] font-bold font-Nunito tracking-wider">
                  - 29% OFF
                </h4>
                <h3 className="text-Primary text-[18px] font-bold font-Inter max-w-[160px] leading-6 py-2">
                  Green lemon & Orange Juice
                </h3>
                <BuyNowButton />
              </div>
            </div>

            {renderRow(25, 28)}
          </div>
        </Container>
      </div>

      {/* Quick View Modal */}
      {zoomedProduct && (
        <div
          className="animate-overlay-in fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setZoomedProduct(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-view-title"
        >
          <div
            className="animate-modal-in relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl p-6 md:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setZoomedProduct(null)}
              aria-label="Close"
              autoFocus
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-gray-100 text-gray-700 flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors duration-200 cursor-pointer z-10"
            >
              <AiOutlineClose size={20} />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              {/* Image */}
              <div className="relative bg-gray-50 p-6 rounded-xl flex justify-center items-center h-[260px] md:h-[320px]">
                <Images
                  srcImg={zoomedProduct.thumbnail}
                  className="max-h-full object-contain drop-shadow-md"
                />
                {zoomedProduct.discountPercentage > 0 && (
                  <span className="absolute top-3 left-3 bg-[#80B500] text-white text-xs font-bold px-2.5 py-1 rounded-full font-Nunito">
                    -{Math.round(zoomedProduct.discountPercentage)}%
                  </span>
                )}
              </div>

              {/* Info */}
              <div className="flex flex-col justify-between text-left">
                <div>
                  <span className="text-[#80B500] text-xs font-bold uppercase tracking-wider bg-green-50 px-2.5 py-1 rounded-full font-Nunito">
                    {zoomedProduct.category}
                  </span>

                  <h3
                    id="quick-view-title"
                    className="text-2xl font-bold text-Primary mt-3 font-Inter pr-10"
                  >
                    {zoomedProduct.title}
                  </h3>

                  <div className="flex items-center gap-x-2 my-2.5">
                    <RatingStars
                      rating={zoomedProduct.rating}
                      sizeClass="w-[14px] h-[14px]"
                    />
                    <span className="text-xs text-gray-400 font-Nunito">
                      ({Number(zoomedProduct.rating || 0).toFixed(1)})
                    </span>
                  </div>

                  <div className="flex items-baseline gap-x-3 my-2">
                    <p className="text-2xl font-extrabold text-[#80B500] font-Nunito">
                      {formatPrice(zoomedProduct.price)}
                    </p>
                    {modalOriginalPrice && (
                      <p className="text-base text-gray-400 line-through font-Nunito">
                        {formatPrice(modalOriginalPrice)}
                      </p>
                    )}
                  </div>

                  {zoomedProduct.stock !== undefined && (
                    <p
                      className={`text-xs font-semibold font-Nunito ${
                        zoomedProduct.stock > 0
                          ? "text-green-600"
                          : "text-red-500"
                      }`}
                    >
                      {zoomedProduct.stock > 0
                        ? `In stock (${zoomedProduct.stock} available)`
                        : "Out of stock"}
                    </p>
                  )}

                  <p className="text-sm text-[#647589] line-clamp-3 mt-3 leading-relaxed font-Inter">
                    {zoomedProduct.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100 flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      handleModalAddToCart(zoomedProduct);
                      setZoomedProduct(null);
                    }}
                    disabled={zoomedProduct.stock === 0}
                    className="flex-1 flex items-center justify-center gap-2 bg-[#80B500] hover:bg-[#6e9c00] disabled:bg-gray-300 disabled:cursor-not-allowed text-white py-3 rounded-xl font-bold transition-colors duration-200 cursor-pointer shadow-md"
                  >
                    <LuShoppingCart size={18} />
                    Add to Cart
                  </button>

                  <Link
                    to={`/product/${zoomedProduct.id}`}
                    onClick={() => setZoomedProduct(null)}
                    className="px-5 flex items-center justify-center border border-gray-300 hover:border-[#80B500] text-gray-700 hover:text-[#80B500] py-3 rounded-xl font-bold transition-colors duration-200"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TrendingProducts;
