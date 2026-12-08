import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaStar, FaFire } from "react-icons/fa6";
import { LuShoppingCart, LuCheck } from "react-icons/lu";

import Container from "../common/Container";
import { useCart } from "../../context/CartContext";
import { getProducts, initDashboardData } from "../../utils/dashboardStorage";

const animationStyles = `
  @keyframes dealFadeIn {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .animate-deal-in { animation: dealFadeIn 0.6s ease-out both; }
  @media (prefers-reduced-motion: reduce) {
    .animate-deal-in { animation: none; }
  }
`;

// ================= Helpers =================
const DAY_MS = 24 * 60 * 60 * 1000;

const getTimeLeft = () => {
  const now = new Date();
  const end = new Date(now);
  end.setHours(24, 0, 0, 0); // local midnight
  const ms = end - now;

  return {
    hours: Math.floor(ms / (60 * 60 * 1000)),
    minutes: Math.floor((ms % (60 * 60 * 1000)) / (60 * 1000)),
    seconds: Math.floor((ms % (60 * 1000)) / 1000),
    progress: ((DAY_MS - ms) / DAY_MS) * 100,
  };
};

// Local date onujayi daily index (midnight e change hobe)
const getDayIndex = (dateString, length) => {
  if (!length) return 0;
  const d = new Date(dateString);
  const localDayNumber = Math.floor(
    (d.getTime() - d.getTimezoneOffset() * 60000) / DAY_MS,
  );
  return localDayNumber % length;
};

const pad = (n) => String(n).padStart(2, "0");
const formatPrice = (value) => `$${Number(value).toFixed(2)}`;

// ================= Small Components =================
const RatingStars = ({ rating = 0 }) => {
  const filled = Math.round(rating);
  return (
    <div
      className="flex items-center gap-x-1"
      aria-label={`Rated ${rating} out of 5`}
    >
      {[...Array(5)].map((_, i) => (
        <FaStar
          key={i}
          size={14}
          className={i < filled ? "text-[#FFB800]" : "text-gray-300"}
        />
      ))}
      <span className="text-xs text-gray-500 font-Nunito ml-1">
        ({Number(rating).toFixed(1)})
      </span>
    </div>
  );
};

const TimeBox = ({ value, label }) => (
  <div className="text-center">
    <div className="bg-white w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center rounded-2xl text-2xl sm:text-3xl font-Inter font-bold text-[#0A2C3D] shadow-md border border-gray-100 tabular-nums">
      {pad(value)}
    </div>
    <p className="text-[#546375] text-xs sm:text-sm font-Nunito font-semibold mt-2 uppercase tracking-wide">
      {label}
    </p>
  </div>
);

const Separator = () => (
  <span
    className="text-2xl sm:text-3xl font-bold text-[#80B500] pb-7"
    aria-hidden="true"
  >
    :
  </span>
);

const SkeletonCard = () => (
  <div className="w-full max-w-md bg-white p-6 sm:p-8 rounded-3xl shadow-lg animate-pulse">
    <div className="h-60 sm:h-72 bg-gray-200 rounded-2xl" />
    <div className="h-3 w-24 bg-gray-200 rounded mt-6" />
    <div className="h-5 w-3/4 bg-gray-200 rounded mt-3" />
    <div className="h-6 w-1/3 bg-gray-200 rounded mt-4" />
  </div>
);

const SkeletonText = () => (
  <div className="animate-pulse space-y-4">
    <div className="h-4 w-32 bg-gray-200 rounded mx-auto lg:mx-0" />
    <div className="h-10 w-full max-w-lg bg-gray-200 rounded mx-auto lg:mx-0" />
    <div className="h-4 w-full max-w-md bg-gray-200 rounded mx-auto lg:mx-0" />
    <div className="h-4 w-2/3 max-w-md bg-gray-200 rounded mx-auto lg:mx-0" />
  </div>
);

// ================= Main Component =================
const TodaysHotDeals = () => {
  const [time, setTime] = useState(getTimeLeft);
  const [today, setToday] = useState(() => new Date().toDateString());
  const [hotProducts, setHotProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const { cartItems, addToCart } = useCart();

  // Products load
  useEffect(() => {
    let cancelled = false;

    const mapDeals = (list) =>
      list.slice(0, 7).map((item) => ({
        id: item.id,
        title: item.title,
        description: item.description,
        price: item.price,
        rating: item.rating,
        category: item.category,
        stock: item.stock,
        discountPercentage: item.discountPercentage,
        thumbnail: item.thumbnail || item.images?.[0],
      }));

    initDashboardData()
      .then(() => {
        if (cancelled) return;
        const stored = getProducts();
        if (stored.length > 0) {
          setHotProducts(mapDeals(stored));
        }
      })
      .catch((err) => {
        console.error("Storage Load Error:", err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    const syncDeals = () => {
      if (!cancelled) setHotProducts(mapDeals(getProducts()));
    };

    window.addEventListener("cabbage:storage-updated", syncDeals);
    return () => {
      cancelled = true;
      window.removeEventListener("cabbage:storage-updated", syncDeals);
    };
  }, []);

  // Countdown + midnight e notun deal
  useEffect(() => {
    const interval = setInterval(() => {
      setTime(getTimeLeft());
      const nowDate = new Date().toDateString();
      setToday((prev) => (prev === nowDate ? prev : nowDate));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const activeProduct = hotProducts[getDayIndex(today, hotProducts.length)];

  if (!loading && !activeProduct) {
    return null;
  }

  const isInCart = activeProduct
    ? cartItems.some((c) => c.id === activeProduct.id)
    : false;
  const hasDiscount = activeProduct?.discountPercentage > 0;
  const originalPrice = hasDiscount
    ? activeProduct.price / (1 - activeProduct.discountPercentage / 100)
    : null;
  const lowStock =
    typeof activeProduct?.stock === "number" &&
    activeProduct.stock > 0 &&
    activeProduct.stock <= 50;

  const handleAddToCart = () => {
    if (!addToCart || !activeProduct) return;
    addToCart({
      id: activeProduct.id,
      productTitle: activeProduct.title,
      productPrice: formatPrice(activeProduct.price),
      productImg: activeProduct.thumbnail,
      thumbnail: activeProduct.thumbnail,
      quantity: 1,
    });
  };

  return (
    <section className="bg-[#F8F9FA] py-12 sm:py-16 lg:py-28 overflow-hidden">
      <style>{animationStyles}</style>

      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Product Card */}
          <div className="lg:col-span-5 flex justify-center w-full">
            {loading ? (
              <SkeletonCard />
            ) : (
              <Link
                key={activeProduct.id}
                to={`/product/${activeProduct.id}`}
                className="
                  animate-deal-in
                  bg-white p-6 sm:p-8 rounded-3xl shadow-lg border border-gray-100
                  w-full max-w-md relative group block
                  transition-all duration-300
                  hover:border-[#80B500]/50 hover:shadow-2xl hover:-translate-y-1
                  focus:outline-none focus-visible:ring-2 focus-visible:ring-[#80B500]
                "
              >
                <span className="absolute top-4 left-4 z-10 flex items-center gap-1.5 bg-[#FF5A1F] text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md">
                  <FaFire size={12} />
                  Hot Deal
                </span>

                {hasDiscount && (
                  <span className="absolute top-4 right-4 z-10 bg-[#80B500] text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md">
                    -{Math.round(activeProduct.discountPercentage)}%
                  </span>
                )}

                <div className="h-60 sm:h-72 w-full overflow-hidden rounded-2xl bg-gray-50 flex items-center justify-center p-4">
                  <img
                    src={activeProduct.thumbnail}
                    alt={activeProduct.title}
                    loading="lazy"
                    className="w-full h-full object-contain group-hover:scale-105 duration-500"
                  />
                </div>

                <div className="mt-6 text-left">
                  <span className="text-xs uppercase font-bold text-[#80B500] tracking-wider">
                    {activeProduct.category}
                  </span>

                  <h4
                    className="text-Primary font-Inter font-bold text-base sm:text-lg mt-1 truncate group-hover:text-[#80B500] transition-colors"
                    title={activeProduct.title}
                  >
                    {activeProduct.title}
                  </h4>

                  <div className="flex items-center justify-between mt-3 gap-3">
                    <div className="flex items-baseline gap-2">
                      <span className="text-[#80B500] font-bold text-xl sm:text-2xl font-Inter">
                        {formatPrice(activeProduct.price)}
                      </span>
                      {originalPrice && (
                        <span className="text-sm text-gray-400 line-through font-Nunito">
                          {formatPrice(originalPrice)}
                        </span>
                      )}
                    </div>
                    <RatingStars rating={activeProduct.rating} />
                  </div>

                  {lowStock && (
                    <p className="mt-3 text-xs font-bold text-[#FF5A1F] font-Nunito">
                      Hurry! Only {activeProduct.stock} left in stock
                    </p>
                  )}
                </div>
              </Link>
            )}
          </div>

          {/* Right: Text + Countdown */}
          <div className="lg:col-span-7 lg:pl-6 text-center lg:text-left">
            {loading ? (
              <SkeletonText />
            ) : (
              <div key={activeProduct.id} className="animate-deal-in">
                <span className="inline-flex items-center gap-2 bg-[#80B500]/10 text-[#80B500] text-xs sm:text-sm font-Nunito font-bold uppercase tracking-wider py-1.5 px-4 rounded-full border border-[#80B500]/20">
                  <FaFire size={12} />
                  Today's Hot Deal
                </span>

                <Link
                  to={`/product/${activeProduct.id}`}
                  className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-[#80B500] rounded-lg"
                >
                  <h3 className="text-Primary text-2xl sm:text-3xl lg:text-[46px] font-Inter font-bold leading-snug lg:leading-[56px] mt-4 hover:text-[#80B500] transition-colors duration-200">
                    {activeProduct.title}
                  </h3>
                </Link>

                <p className="text-[#546375] text-sm sm:text-base font-Nunito max-w-[480px] leading-relaxed mt-4 mx-auto lg:mx-0 line-clamp-3">
                  {activeProduct.description}
                </p>
              </div>
            )}

            {/* Countdown */}
            <div className="mt-8 sm:mt-10">
              <p className="text-[#223645] text-sm font-Nunito font-bold mb-4">
                Deal ends in:
              </p>

              <div
                className="flex items-center justify-center lg:justify-start gap-2 sm:gap-4"
                role="timer"
                aria-label={`Deal ends in ${time.hours} hours ${time.minutes} minutes`}
              >
                <TimeBox value={time.hours} label="Hours" />
                <Separator />
                <TimeBox value={time.minutes} label="Minutes" />
                <Separator />
                <TimeBox value={time.seconds} label="Seconds" />
              </div>

              {/* Day progress bar */}
              <div className="mt-6 max-w-sm mx-auto lg:mx-0">
                <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#80B500] to-[#FF5A1F] rounded-full transition-[width] duration-1000 ease-linear"
                    style={{ width: `${time.progress}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500 font-Nunito mt-2">
                  New deal every day at midnight
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row justify-center lg:justify-start gap-4">
              <Link
                to={activeProduct ? `/product/${activeProduct.id}` : "#"}
                className="
                  inline-flex items-center justify-center
                  bg-[#80B500] text-white border-2 border-[#80B500]
                  font-Nunito font-bold text-sm sm:text-base
                  px-8 py-3.5 rounded-full shadow-lg shadow-[#80B500]/30
                  hover:bg-transparent hover:text-[#80B500]
                  transition-all duration-200
                  focus:outline-none focus-visible:ring-2 focus-visible:ring-[#80B500] focus-visible:ring-offset-2
                "
              >
                Shop Now
              </Link>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={loading || !activeProduct}
                className={`
                  inline-flex items-center justify-center gap-2
                  border-2 font-Nunito font-bold text-sm sm:text-base
                  px-8 py-3.5 rounded-full cursor-pointer
                  transition-all duration-200
                  disabled:opacity-50 disabled:cursor-not-allowed
                  focus:outline-none focus-visible:ring-2 focus-visible:ring-[#80B500] focus-visible:ring-offset-2
                  ${
                    isInCart
                      ? "bg-[#80B500]/10 border-[#80B500] text-[#80B500]"
                      : "bg-white border-[#80B500] text-[#80B500] hover:bg-[#80B500] hover:text-white"
                  }
                `}
              >
                {isInCart ? (
                  <LuCheck size={18} />
                ) : (
                  <LuShoppingCart size={18} />
                )}
                {isInCart ? "Added to Cart" : "Add to Cart"}
              </button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default TodaysHotDeals;
