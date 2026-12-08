import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getProducts, initDashboardData } from "../../utils/dashboardStorage";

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

// ================= Dynamic Star Rating Helper =================
const StarRating = ({ rating = 4, size = "w-[13px] h-[13px]" }) => {
  const fullStars = Math.round(rating);
  return (
    <div className="flex items-center gap-x-1">
      {[...Array(5)].map((_, index) => (
        <Images
          key={index}
          srcImg={index < fullStars ? star : stardark}
          className={size}
        />
      ))}
    </div>
  );
};

// ================= Skeleton Card for Loading State =================
const ProductSkeleton = () => (
  <div className="bg-white border border-gray-200 rounded-xl p-4 animate-pulse flex flex-col justify-between h-[330px]">
    <div className="w-full h-48 bg-gray-200 rounded-lg"></div>
    <div className="mt-4 space-y-2.5">
      <div className="h-3 bg-gray-200 rounded w-1/3"></div>
      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
      <div className="flex justify-between items-center pt-1">
        <div className="h-4 bg-gray-200 rounded w-1/4"></div>
        <div className="h-3 bg-gray-200 rounded w-1/3"></div>
      </div>
    </div>
  </div>
);

// ================= Product Card =================
const ProductCard = ({ item, onZoom }) => {
  const { cartItems, addToCart } = useCart();
  const { wishlistItems, toggleWishlist } = useWishlist();

  const isLoved = wishlistItems.some((wItem) => wItem.id === item.id);
  const isInCart = cartItems.some((cItem) => cItem.id === item.id);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const productToAdd = {
      id: item.id,
      productTitle: item.title,
      productPrice: `$${item.price.toFixed(2)}`,
      productImg: item.thumbnail,
      thumbnail: item.thumbnail,
      quantity: 1,
    };

    if (addToCart) {
      addToCart(productToAdd);
    }
  };

  const handleToggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const productToWishlist = {
      id: item.id,
      productTitle: item.title,
      productPrice: `$${item.price.toFixed(2)}`,
      productImg: item.thumbnail,
      stock: item.stock || "In Stock",
    };

    toggleWishlist(productToWishlist);
  };

  const handleZoomClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onZoom(item);
  };

  return (
    <Link
      to={`/product/${item.id}`}
      className="
        bg-white
        border
        border-gray-200/90
        rounded-xl
        relative
        group
        p-4
        w-full
        flex
        flex-col
        justify-between
        cursor-pointer
        transition-all
        duration-300
        hover:border-[#80B500]
        hover:shadow-[0_12px_30px_rgba(0,0,0,0.07)]
        hover:-translate-y-1
      "
    >
      <div>
        {/* Image Wrapper */}
        <div className="relative w-full h-48 bg-[#F9FAFB] rounded-lg overflow-hidden flex items-center justify-center p-3">
          <Images
            srcImg={item.thumbnail}
            className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-110"
          />

          {item.discountPercentage > 0 && (
            <Badge
              className="
                absolute
                top-2.5
                right-2.5
                z-10
                rounded-tl-[10px]
                rounded-br-[10px]
                shadow-sm
              "
              badgeTxt={`-${Math.round(item.discountPercentage)}%`}
            />
          )}

          {/* Action Buttons (Visible on hover in Desktop, subtle bottom bar on Mobile) */}
          <div
            className="
              opacity-100 lg:opacity-0
              lg:group-hover:opacity-100
              transition-all
              duration-300
              absolute
              inset-x-0 bottom-2 lg:inset-0
              lg:bg-black/15
              flex
              items-center
              justify-center
              gap-x-2.5
            "
          >
            {/* Cart Button */}
            <button
              type="button"
              title={isInCart ? "Added to Cart" : "Add to Cart"}
              onClick={handleAddToCart}
              className={`
                lg:translate-y-4
                lg:group-hover:translate-y-0
                p-2.5 lg:p-3
                rounded-full
                shadow-md
                cursor-pointer
                transition-all
                duration-200
                ${
                  isInCart
                    ? "bg-[#80B500] text-white hover:bg-[#6e9c00]"
                    : "bg-white text-[#80B500] hover:bg-[#80B500] hover:text-white"
                }
              `}
            >
              <LuShoppingCart size={17} />
            </button>

            {/* Wishlist Button */}
            <button
              type="button"
              title={isLoved ? "Remove from Wishlist" : "Add to Wishlist"}
              onClick={handleToggleWishlist}
              className={`
                lg:translate-y-4
                lg:group-hover:translate-y-0
                delay-75
                p-2.5 lg:p-3
                rounded-full
                shadow-md
                cursor-pointer
                transition-all
                duration-200
                ${
                  isLoved
                    ? "bg-[#80B500] text-white hover:bg-[#6e9c00]"
                    : "bg-white text-[#80B500] hover:bg-[#80B500] hover:text-white"
                }
              `}
            >
              {isLoved ? <FaHeart size={17} /> : <FaRegHeart size={17} />}
            </button>

            {/* Zoom Button */}
            <button
              type="button"
              title="Quick View"
              onClick={handleZoomClick}
              className="
                lg:translate-y-4
                lg:group-hover:translate-y-0
                delay-150
                p-2.5 lg:p-3
                bg-white
                text-[#80B500]
                hover:bg-[#80B500]
                hover:text-white
                transition-all
                duration-200
                rounded-full
                shadow-md
                cursor-pointer
              "
            >
              <AiOutlineZoomIn size={17} />
            </button>
          </div>
        </div>

        {/* Product Info */}
        <div className="mt-4">
          <h4 className="text-[#647589] text-[11px] font-medium font-Rubik uppercase tracking-wider">
            {item.category}
          </h4>

          <h3
            title={item.title}
            className="
              text-Primary
              text-[15px]
              font-semibold
              font-Inter
              py-1.5
              truncate
              group-hover:text-[#80B500]
              transition-colors
            "
          >
            {item.title}
          </h3>

          <div className="flex items-center justify-between mt-1.5 pt-2 border-t border-gray-100">
            <div className="flex items-baseline gap-x-2">
              <span className="text-[#283C54] text-base font-extrabold font-Nunito">
                ${item.price.toFixed(2)}
              </span>
              {item.discountPercentage > 0 && (
                <span className="text-xs text-gray-400 line-through font-Nunito">
                  $
                  {(item.price / (1 - item.discountPercentage / 100)).toFixed(
                    2,
                  )}
                </span>
              )}
            </div>

            <div className="flex items-center gap-x-1">
              <StarRating rating={item.rating} />
              <span className="text-[11px] text-gray-400 font-Nunito">
                ({item.rating?.toFixed(1) || "4.0"})
              </span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

// ================= Main Trending Products Component =================
const TrendingProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [zoomedProduct, setZoomedProduct] = useState(null);
  const { addToCart } = useCart();

  useEffect(() => {
    let active = true;
    const loadProducts = async () => {
      try {
        setLoading(true);
        await initDashboardData();
        if (active) setProducts(getProducts());
      } catch (error) {
        console.log("Error loading products:", error);
      } finally {
        if (active) setLoading(false);
      }
    };

    const syncProducts = () => {
      if (active) setProducts(getProducts());
    };

    loadProducts();
    window.addEventListener("cabbage:storage-updated", syncProducts);
    return () => {
      active = false;
      window.removeEventListener("cabbage:storage-updated", syncProducts);
    };
  }, []);

  const handleModalAddToCart = (item) => {
    const productToAdd = {
      id: item.id,
      productTitle: item.title,
      productPrice: `$${item.price.toFixed(2)}`,
      productImg: item.thumbnail,
      thumbnail: item.thumbnail,
      quantity: 1,
    };

    if (addToCart) {
      addToCart(productToAdd);
    }
  };

  return (
    <>
      <section className="my-16 sm:my-20 lg:my-28">
        <Container>
          {/* Section Heading */}
          <div className="text-center max-w-2xl mx-auto px-4">
            <span className="text-[#80B500] text-xs font-bold uppercase tracking-widest font-Nunito bg-[#80B500]/10 px-3 py-1 rounded-full">
              Top Picks
            </span>
            <h3 className="text-Primary text-3xl sm:text-4xl lg:text-5xl font-bold font-Inter mt-3">
              Trending Products
            </h3>
            <p className="text-[#546375] text-sm lg:text-base font-Rubik mt-3 sm:mt-4 leading-relaxed">
              A highly efficient slip-ring scanner for today's diagnostic
              requirements.
            </p>
          </div>

          {/* First Row Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-10 sm:mt-12">
            {/* Offer Card 1 */}
            <div className="bg-gradient-to-br from-[#F5F7F2] to-[#EBF1E3] border border-[#80B500]/20 rounded-xl p-7 flex flex-col justify-center relative overflow-hidden group min-h-[260px]">
              <div className="relative z-10">
                <span className="inline-block text-[#80B500] text-[11px] font-extrabold font-Nunito tracking-wider uppercase bg-white px-2.5 py-1 rounded-md shadow-xs">
                  FRUITS & ORGANIC
                </span>

                <h3 className="text-Primary text-xl font-bold font-Inter max-w-[180px] leading-snug py-3">
                  50% off in Fresh Mango Drinks
                </h3>

                <Link
                  to="/shop"
                  className="inline-flex items-center gap-x-2 text-white bg-[#80B500] hover:bg-[#6e9c00] px-4 py-2 rounded-lg text-[13px] font-bold font-Nunito mt-2 transition-all duration-300 shadow-sm group-hover:gap-x-3"
                >
                  Buy Now
                  <FaCircleChevronRight />
                </Link>
              </div>
              {/* Decorative Circle */}
              <div className="w-32 h-32 bg-[#80B500]/10 rounded-full absolute -bottom-8 -right-8 group-hover:scale-125 transition-transform duration-500"></div>
            </div>

            {loading
              ? [...Array(3)].map((_, idx) => <ProductSkeleton key={idx} />)
              : products
                  .slice(0, 3)
                  .map((item) => (
                    <ProductCard
                      key={item.id}
                      item={item}
                      onZoom={setZoomedProduct}
                    />
                  ))}
          </div>

          {/* Second Row Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
            {/* Banner Card 2 */}
            <div className="relative rounded-xl overflow-hidden min-h-[260px] group border border-gray-200/80">
              <Images
                srcImg={trendingImg}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              {/* Subtle overlay for better text readability */}
              <div className="absolute inset-0 bg-gradient-to-r from-white/90 via-white/60 to-transparent"></div>

              <div className="absolute inset-0 p-7 flex flex-col justify-center">
                <span className="inline-block w-fit text-[#80B500] text-[11px] font-extrabold font-Nunito tracking-wider bg-white/90 px-2.5 py-1 rounded-md shadow-xs">
                  - 29% OFF
                </span>

                <h3 className="text-Primary text-xl font-bold font-Inter max-w-[175px] leading-snug py-3">
                  Green lemon & Orange Juice
                </h3>

                <Link
                  to="/shop"
                  className="inline-flex w-fit items-center gap-x-2 text-[#80B500] hover:text-white bg-white hover:bg-[#80B500] border border-[#80B500] px-4 py-2 rounded-lg text-[13px] font-bold font-Nunito mt-2 transition-all duration-300 shadow-xs"
                >
                  Buy Now
                  <FaCircleChevronRight />
                </Link>
              </div>
            </div>

            {loading
              ? [...Array(3)].map((_, idx) => <ProductSkeleton key={idx} />)
              : products
                  .slice(3, 6)
                  .map((item) => (
                    <ProductCard
                      key={item.id}
                      item={item}
                      onZoom={setZoomedProduct}
                    />
                  ))}
          </div>
        </Container>
      </section>

      {/* Unified Quick-View Zoom Modal */}
      {zoomedProduct && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/65 backdrop-blur-xs p-4 animate-fadeIn"
          onClick={() => setZoomedProduct(null)}
        >
          <div
            className="relative w-full max-w-3xl bg-white rounded-2xl p-6 md:p-8 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setZoomedProduct(null)}
              aria-label="Close modal"
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors duration-200 cursor-pointer z-10"
            >
              <AiOutlineClose size={20} />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              {/* Image Section */}
              <div className="bg-[#F9FAFB] border border-gray-100 p-6 rounded-xl flex justify-center items-center h-[280px] md:h-[320px] relative">
                {zoomedProduct.discountPercentage > 0 && (
                  <span className="absolute top-3 left-3 bg-[#80B500] text-white text-xs font-bold px-2.5 py-1 rounded-md font-Nunito">
                    -{Math.round(zoomedProduct.discountPercentage)}% OFF
                  </span>
                )}
                <Images
                  srcImg={zoomedProduct.thumbnail}
                  className="max-h-full object-contain drop-shadow-md transition-transform duration-300 hover:scale-105"
                />
              </div>

              {/* Product Info Section */}
              <div className="flex flex-col justify-between text-left">
                <div>
                  <span className="text-[#80B500] text-xs font-bold uppercase tracking-wider bg-[#80B500]/10 px-3 py-1 rounded-full font-Nunito">
                    {zoomedProduct.category}
                  </span>

                  <h3 className="text-2xl font-bold text-Primary mt-3 font-Inter leading-snug">
                    {zoomedProduct.title}
                  </h3>

                  <div className="flex items-center gap-x-2 my-2.5">
                    <StarRating
                      rating={zoomedProduct.rating}
                      size="w-[15px] h-[15px]"
                    />
                    <span className="text-xs text-gray-500 font-Nunito">
                      ({zoomedProduct.rating?.toFixed(1) || "4.0"} Customer
                      Rating)
                    </span>
                  </div>

                  <div className="flex items-baseline gap-x-3 my-2">
                    <p className="text-2xl font-extrabold text-[#80B500] font-Nunito">
                      ${zoomedProduct.price.toFixed(2)}
                    </p>
                    {zoomedProduct.stock && (
                      <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                        In Stock ({zoomedProduct.stock})
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-[#647589] line-clamp-3 mt-3 leading-relaxed font-Inter">
                    {zoomedProduct.description}
                  </p>
                </div>

                {/* Modal Action Buttons */}
                <div className="mt-6 pt-4 border-t border-gray-100 flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => {
                      handleModalAddToCart(zoomedProduct);
                      setZoomedProduct(null);
                    }}
                    className="flex-1 flex items-center justify-center gap-2 bg-[#80B500] hover:bg-[#6e9c00] text-white py-3 px-5 rounded-xl font-bold transition-all duration-200 cursor-pointer shadow-md hover:shadow-lg"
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
