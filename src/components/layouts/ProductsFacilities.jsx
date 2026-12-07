import React, { useState, useEffect, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { FaStar } from "react-icons/fa6";
import { LuRefreshCw } from "react-icons/lu";

import Container from "../common/Container";
import Images from "../common/Images";

import Fac1 from "/src/assets/productsFacilitiesOne.png";
import Fac2 from "/src/assets/productsFacilitiesTwo.png";
import Fac3 from "/src/assets/productsFacilitiesThree.png";
import Fac4 from "/src/assets/productsFacilitieFour.png";
import Fac5 from "/src/assets/productsFacilitiesFive.png";
import Fac6 from "/src/assets/productsFacilitiesSix.png";

// ================= Config =================
const STORAGE_KEY = "facility_product";
const REFRESH_AFTER_MS = 10 * 60 * 1000; // 10 minute
const API_URL = "https://dummyjson.com/products/category/groceries";

const animationStyles = `
  @keyframes facFadeUp {
    from { opacity: 0; transform: translateY(20px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .animate-fac-up { animation: facFadeUp 0.6s ease-out both; }
  @media (prefers-reduced-motion: reduce) {
    .animate-fac-up { animation: none; }
  }
`;

// ================= LocalStorage Helpers (safe) =================
const readSaved = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.product?.id && typeof parsed?.savedAt === "number") {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
};

const saveProduct = (product) => {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ product, savedAt: Date.now() }),
    );
  } catch {
    // storage quota exceeded or blocked
  }
};

// ================= Small Components =================
const FeatureCard = ({ item, align = "left", index }) => {
  const isRight = align === "right";

  return (
    <div
      className={`
        animate-fac-up group h-full flex items-center gap-x-4 p-4 sm:p-5
        rounded-2xl bg-white border border-gray-100 shadow-sm
        hover:shadow-lg hover:border-[#80B500]/40 hover:-translate-y-0.5
        transition-all duration-300
        ${isRight ? "lg:flex-row-reverse lg:text-right" : ""}
      `}
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div className="shrink-0 w-14 h-14 bg-[#F4F9EB] rounded-xl flex items-center justify-center group-hover:bg-[#80B500] transition-colors duration-300">
        <Images
          srcImg={item.img}
          alt={item.alt || item.title}
          className="w-7 h-7 object-contain group-hover:brightness-0 group-hover:invert transition-all duration-300"
        />
      </div>

      <div className="min-w-0">
        <h4 className="text-[#1A202C] text-lg lg:text-xl font-bold font-Inter group-hover:text-[#80B500] transition-colors duration-300">
          {item.title}
        </h4>
        <p className="text-[#666E77] text-sm font-Nunito leading-relaxed mt-0.5 line-clamp-2">
          {item.desc}
        </p>
      </div>
    </div>
  );
};

const SkeletonFeature = () => (
  <div className="flex items-center gap-x-4 p-5 rounded-2xl bg-white border border-gray-100 animate-pulse">
    <div className="w-14 h-14 bg-gray-200 rounded-xl shrink-0" />
    <div className="flex-1 space-y-2">
      <div className="h-4 w-1/2 bg-gray-200 rounded" />
      <div className="h-3 w-full bg-gray-200 rounded" />
      <div className="h-3 w-2/3 bg-gray-200 rounded" />
    </div>
  </div>
);

const LoadingSkeleton = () => (
  <div className="flex flex-col lg:flex-row items-center gap-12 mt-16">
    <div className="flex flex-col gap-6 w-full lg:w-1/3 order-2 lg:order-1">
      {[...Array(3)].map((_, i) => (
        <SkeletonFeature key={i} />
      ))}
    </div>
    <div className="w-full lg:w-1/3 flex flex-col items-center order-1 lg:order-2 animate-pulse">
      <div className="w-[260px] h-[260px] sm:w-[320px] sm:h-[320px] rounded-full bg-gray-200" />
      <div className="h-4 w-24 bg-gray-200 rounded mt-8" />
      <div className="h-6 w-48 bg-gray-200 rounded mt-3" />
    </div>
    <div className="flex flex-col gap-6 w-full lg:w-1/3 order-3">
      {[...Array(3)].map((_, i) => (
        <SkeletonFeature key={i} />
      ))}
    </div>
  </div>
);

// ================= Main Component =================
const ProductsFacilities = () => {
  const [saved] = useState(() => readSaved());

  const [product, setProduct] = useState(saved?.product || null);
  const [isLoading, setIsLoading] = useState(!saved);
  const [error, setError] = useState(false);

  const controllerRef = useRef(null);

  const fetchCenterProduct = useCallback(async (showLoader) => {
    if (controllerRef.current) {
      controllerRef.current.abort();
    }
    const controller = new AbortController();
    controllerRef.current = controller;

    try {
      if (showLoader) setIsLoading(true);
      setError(false);

      const { data } = await axios.get(API_URL, {
        signal: controller.signal,
      });
      const products = Array.isArray(data?.products) ? data.products : [];
      if (products.length === 0) {
        throw new Error("No products returned from API");
      }

      const selected = products[Math.floor(Math.random() * products.length)];
      setProduct(selected);
      saveProduct(selected);
    } catch (err) {
      if (axios.isCancel(err) || err?.name === "CanceledError") return;
      console.error("Failed to fetch facility product:", err?.message || err);
      setError(true);
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const current = readSaved();
    const isExpired =
      !current || Date.now() - current.savedAt > REFRESH_AFTER_MS;

    if (isExpired) {
      fetchCenterProduct(!current);
    }

    return () => {
      controllerRef.current?.abort();
    };
  }, [fetchCenterProduct]);

  const discount = Math.round(Number(product?.discountPercentage) || 0);
  const ratingValue = Number(product?.rating) || 0;
  const priceValue = Number(product?.price) || 0;
  const stockValue =
    typeof product?.stock === "number" ? product.stock : "limited";
  const categoryLabel = (product?.category || "groceries").replace(/-/g, " ");
  const productImage = product?.thumbnail || product?.images?.[0] || "";

  const leftFeatures = product
    ? [
        {
          img: Fac1,
          alt: "Premium Quality icon",
          title: "Premium Quality",
          desc:
            product.description ||
            "Carefully selected quality product for everyday use.",
        },
        {
          img: Fac2,
          alt: "Highly Rated icon",
          title: "Highly Rated",
          desc: `Customers love this! Rated ${ratingValue.toFixed(1)} out of 5 by verified buyers.`,
        },
        {
          img: Fac3,
          alt: "Stock Status icon",
          title: "Stock Status",
          desc: `Currently ${(product.availabilityStatus || "in stock").toLowerCase()} with ${stockValue} units available.`,
        },
      ]
    : [];

  const rightFeatures = product
    ? [
        {
          img: Fac4,
          alt: "Fast Shipping icon",
          title: "Fast Shipping",
          desc: `${product.shippingInformation || "Ships within 1-2 business days"}, delivered right to your door.`,
        },
        {
          img: Fac5,
          alt: "Special Discount icon",
          title: "Special Discount",
          desc:
            discount > 0
              ? `Order now and save ${discount}% off the regular price.`
              : "Great everyday price with no hidden charges.",
        },
        {
          img: Fac6,
          alt: "Easy Returns icon",
          title: "Easy Returns",
          desc: `${product.returnPolicy || "30 days return policy"}. Shop with full confidence.`,
        },
      ]
    : [];

  return (
    <section className="py-20 lg:py-28 overflow-hidden bg-gradient-to-b from-white via-[#F9FCF5] to-white relative">
      <style>{animationStyles}</style>

      <Container>
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto px-4">
          <span className="text-[#80B500] font-semibold text-xs sm:text-sm tracking-widest uppercase bg-[#F4F9EB] px-4 py-1.5 rounded-full inline-block mb-3 border border-[#80B500]/20">
            Exclusive Selection
          </span>
          <h2 className="text-[#1A202C] text-3xl sm:text-4xl lg:text-5xl font-bold font-Inter tracking-tight">
            Product Facilities
          </h2>
          <p className="text-[#64748B] text-sm sm:text-base font-Rubik mt-3 leading-relaxed">
            Discover exceptional quality items handpicked for your daily
            lifestyle needs.
          </p>
        </div>

        {/* Non-blocking notice when cached item is shown but refresh failed */}
        {error && product && !isLoading && (
          <div className="mt-8 max-w-xl mx-auto flex items-center justify-between gap-3 bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm font-Nunito px-4 py-2.5 rounded-xl">
            <span>
              Showing saved product — couldn&apos;t refresh latest stock.
            </span>
            <button
              type="button"
              onClick={() => fetchCenterProduct(false)}
              className="inline-flex items-center gap-1 font-bold text-[#80B500] hover:underline shrink-0 cursor-pointer"
            >
              <LuRefreshCw size={14} />
              Retry
            </button>
          </div>
        )}

        {isLoading ? (
          <LoadingSkeleton />
        ) : error && !product ? (
          <div className="flex flex-col items-center justify-center text-center py-20">
            <p className="text-[#546375] font-Nunito text-base">
              Sorry, we couldn&apos;t load the product right now.
            </p>
            <button
              type="button"
              onClick={() => fetchCenterProduct(true)}
              className="mt-5 inline-flex items-center gap-2 bg-[#80B500] hover:bg-[#6c9a00] text-white font-Nunito font-bold py-3 px-6 rounded-full shadow-md transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#80B500] focus-visible:ring-offset-2"
            >
              <LuRefreshCw size={16} />
              Try Again
            </button>
          </div>
        ) : product ? (
          <div
            key={product.id}
            className="flex flex-col lg:flex-row items-center lg:items-stretch justify-between gap-10 lg:gap-12 mt-14 sm:mt-16"
          >
            {/* Left Features */}
            <div className="flex flex-col justify-center gap-5 sm:gap-6 order-2 lg:order-1 w-full lg:w-1/3">
              {leftFeatures.map((item, index) => (
                <FeatureCard key={item.title} item={item} index={index + 1} />
              ))}
            </div>

            {/* Center Spotlight */}
            <div className="animate-fac-up order-1 lg:order-2 w-full lg:w-1/3 flex flex-col items-center justify-center">
              <Link
                to={`/product/${product.id}`}
                aria-label={`View ${product.title}`}
                className="relative group rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-[#80B500]/50"
              >
                <div className="absolute -inset-4 bg-gradient-to-r from-[#80B500]/20 to-[#6c9a00]/20 rounded-full blur-2xl opacity-75 group-hover:opacity-100 transition duration-500" />

                <div className="relative bg-white rounded-full w-[260px] h-[260px] sm:w-[320px] sm:h-[320px] flex justify-center items-center p-8 border-4 border-[#F4F9EB] shadow-2xl">
                  <Images
                    srcImg={productImage}
                    alt={product.title || "Featured grocery product"}
                    className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500"
                  />

                  <div className="absolute top-5 right-5 bg-[#80B500] text-white font-bold font-Nunito px-4 py-2 rounded-full shadow-lg text-base border-2 border-white">
                    ${priceValue.toFixed(2)}
                  </div>

                  {discount > 0 && (
                    <div className="absolute bottom-6 left-5 bg-[#FF5A1F] text-white font-bold font-Nunito px-3 py-1 rounded-full shadow-md text-xs border-2 border-white">
                      -{discount}%
                    </div>
                  )}
                </div>
              </Link>

              <div className="text-center mt-8 px-4">
                <span className="text-[#80B500] font-bold text-xs tracking-widest uppercase bg-[#F4F9EB] px-3 py-1 rounded-md">
                  {categoryLabel}
                </span>

                <h3
                  className="text-[#1A202C] font-Inter font-bold text-xl sm:text-2xl mt-3 line-clamp-1"
                  title={product.title}
                >
                  {product.title}
                </h3>

                <div
                  className="flex items-center justify-center gap-1 mt-2"
                  aria-label={`Rated ${ratingValue} out of 5`}
                >
                  {[...Array(5)].map((_, i) => (
                    <FaStar
                      key={i}
                      size={14}
                      className={
                        i < Math.round(ratingValue)
                          ? "text-[#FFB800]"
                          : "text-gray-300"
                      }
                    />
                  ))}
                  <span className="text-xs text-gray-500 font-Nunito ml-1">
                    ({ratingValue.toFixed(1)})
                  </span>
                </div>

                <Link
                  to={`/product/${product.id}`}
                  className="inline-block mt-5 bg-[#80B500] text-white font-Nunito font-bold py-3 px-8 rounded-full shadow-lg shadow-[#80B500]/30 hover:bg-[#6c9a00] hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#80B500] focus-visible:ring-offset-2"
                >
                  View Details
                </Link>
              </div>
            </div>

            {/* Right Features */}
            <div className="flex flex-col justify-center gap-5 sm:gap-6 order-3 w-full lg:w-1/3">
              {rightFeatures.map((item, index) => (
                <FeatureCard
                  key={item.title}
                  item={item}
                  align="right"
                  index={index + 4}
                />
              ))}
            </div>
          </div>
        ) : null}
      </Container>
    </section>
  );
};

export default ProductsFacilities;
