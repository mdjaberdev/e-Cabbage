import React, { useState, useEffect, useRef, useCallback } from "react";
import { FaStar, FaQuoteLeft } from "react-icons/fa6";

import Container from "../common/Container";
import NextArrow from "../common/NextArrow";
import PreveArrow from "../common/PreveArrow";

// ================= Testimonial Data =================
const testimonials = [
  {
    id: 1,
    name: "Farhana Rahman",
    location: "Dhaka",
    rating: 5,
    quote:
      "The vegetables arrived so fresh, it felt like they were picked that morning. Delivery was on time and the packaging was neat. I order every week now!",
  },
  {
    id: 2,
    name: "Tanvir Ahmed",
    location: "Chattogram",
    rating: 5,
    quote:
      "Their honey is the real deal, pure and thick with no added sugar. My whole family noticed the difference. Highly recommended for anyone who cares about quality.",
  },
  {
    id: 3,
    name: "Nusrat Jahan",
    location: "Narayanganj",
    rating: 4,
    quote:
      "Great prices and the daily hot deals are amazing. Customer support helped me quickly when I needed to change my order. Will definitely keep shopping here.",
  },
  {
    id: 4,
    name: "Rakib Hasan",
    location: "Sylhet",
    rating: 5,
    quote:
      "The fish and meat are always clean and properly packed. I was worried about ordering fresh food online, but this shop completely changed my mind.",
  },
];

const AUTOPLAY_MS = 5000;
const SWIPE_THRESHOLD = 50;

const getInitials = (name) =>
  name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

// ================= Card =================
const TestimonialCard = ({ item, isFront }) => (
  <div className="w-full h-full bg-white p-6 sm:p-10 rounded-[24px] shadow-[0_20px_50px_rgba(0,0,0,0.08)] border border-gray-100 flex flex-col justify-between">
    <div className={`transition-opacity duration-500 ${isFront ? "opacity-100" : "opacity-30"}`}>
      <div className="flex items-center justify-between">
        <FaQuoteLeft className="text-[#80B500]/25 text-4xl sm:text-5xl" />
        <div className="flex gap-1" aria-label={`Rated ${item.rating} out of 5`}>
          {[...Array(5)].map((_, i) => (
            <FaStar
              key={i}
              size={16}
              className={i < item.rating ? "text-[#FFB800]" : "text-gray-300"}
            />
          ))}
        </div>
      </div>

      <p className="text-[#223645] text-base sm:text-lg lg:text-xl font-Nunito leading-relaxed mt-5 line-clamp-5">
        “{item.quote}”
      </p>
    </div>

    <div
      className={`flex items-center gap-4 mt-6 pt-6 border-t border-gray-100 transition-opacity duration-500 ${
        isFront ? "opacity-100" : "opacity-30"
      }`}
    >
      <div
        className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 rounded-full bg-[#80B500] text-white flex items-center justify-center font-Inter font-bold text-lg"
        aria-hidden="true"
      >
        {getInitials(item.name)}
      </div>
      <div className="min-w-0">
        <h4 className="text-Primary font-Inter font-bold text-base sm:text-lg truncate">
          {item.name}
        </h4>
        <p className="text-[#647589] text-sm font-Rubik">
          Verified Buyer · {item.location}
        </p>
      </div>
    </div>
  </div>
);

// ================= Main =================
const Testmonial = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState("next");
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef(null);

  const totalSlides = testimonials.length;

  const handleNext = useCallback(() => {
    setSlideDirection("next");
    setCurrentIndex((prev) => (prev === totalSlides - 1 ? 0 : prev + 1));
  }, [totalSlides]);

  const handlePrev = useCallback(() => {
    setSlideDirection("prev");
    setCurrentIndex((prev) => (prev === 0 ? totalSlides - 1 : prev - 1));
  }, [totalSlides]);

  const handleDotClick = (index) => {
    if (index === currentIndex) return;
    setSlideDirection(index > currentIndex ? "next" : "prev");
    setCurrentIndex(index);
  };

  // Autoplay (hover/focus e pause, index bodlale timer reset)
  useEffect(() => {
    if (isPaused) return;
    const reduceMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduceMotion) return;

    const timer = setTimeout(handleNext, AUTOPLAY_MS);
    return () => clearTimeout(timer);
  }, [currentIndex, isPaused, handleNext]);

  // Keyboard
  const handleKeyDown = (e) => {
    if (e.key === "ArrowRight") handleNext();
    if (e.key === "ArrowLeft") handlePrev();
  };

  // Swipe
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    setIsPaused(true);
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    if (diff > SWIPE_THRESHOLD) handlePrev();
    if (diff < -SWIPE_THRESHOLD) handleNext();
    touchStartX.current = null;
    setIsPaused(false);
  };

  const nextClasses = [
    "translate-x-0 translate-y-0 rotate-0 scale-100",
    "translate-x-4 sm:translate-x-6 -translate-y-3 rotate-3 scale-95",
    "translate-x-8 sm:translate-x-12 -translate-y-6 rotate-6 scale-90",
  ];
  const prevClasses = [
    "translate-x-0 translate-y-0 rotate-0 scale-100",
    "-translate-x-4 sm:-translate-x-6 -translate-y-3 -rotate-3 scale-95",
    "-translate-x-8 sm:-translate-x-12 -translate-y-6 -rotate-6 scale-90",
  ];
  const zIndexClasses = ["z-30", "z-20", "z-10", "z-0"];

  const arrowBtnClass =
    "cursor-pointer transition-transform hover:scale-110 active:scale-95 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#80B500] focus-visible:ring-offset-2";

  return (
    <section className="py-12 sm:py-16 lg:py-24 bg-gradient-to-b from-white to-[#FBF7F2] overflow-hidden">
      <Container>
        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto mb-6 px-4">
          <span className="inline-block bg-[#80B500]/10 text-[#80B500] text-xs sm:text-sm font-Nunito font-bold tracking-wider uppercase py-1.5 px-4 rounded-full mb-3 border border-[#80B500]/20">
            Happy Customers
          </span>
          <h3 className="text-Primary text-3xl sm:text-4xl lg:text-5xl font-bold font-Inter tracking-tight">
            Client Testimonial
          </h3>
          <p className="text-[#546375] text-sm sm:text-base font-Rubik mt-3 leading-relaxed">
            Real words from families who trust us for fresh, organic food
            every day.
          </p>
        </div>

        {/* Slider */}
        <div
          className="relative mt-12 sm:mt-14 w-full max-w-xl sm:max-w-2xl lg:max-w-3xl mx-auto px-2 sm:px-0"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
        >
          {/* Desktop Prev Arrow */}
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous testimonial"
            className={`hidden sm:block absolute sm:-left-16 lg:-left-28 top-[45%] -translate-y-1/2 z-50 ${arrowBtnClass}`}
          >
            <PreveArrow />
          </button>

          {/* Slides */}
          <div
            className="relative w-full h-[360px] sm:h-[380px] lg:h-[400px] focus:outline-none"
            role="region"
            aria-roledescription="carousel"
            aria-label="Customer testimonials"
            tabIndex={0}
            onKeyDown={handleKeyDown}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {testimonials.map((item, index) => {
              let position = index - currentIndex;
              if (position < 0) position += totalSlides;

              const isVisible = position < 3;
              const directionClass =
                (slideDirection === "next" ? nextClasses : prevClasses)[
                  position
                ] || "translate-x-0";

              return (
                <div
                  key={item.id}
                  className={`absolute inset-0 transition-all duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] transform-gpu ${
                    isVisible ? "opacity-100" : "opacity-0"
                  } ${position === 0 ? "pointer-events-auto" : "pointer-events-none"} ${directionClass} ${
                    zIndexClasses[position] || "z-0"
                  }`}
                  aria-hidden={position !== 0}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${index + 1} of ${totalSlides}`}
                >
                  <TestimonialCard item={item} isFront={position === 0} />
                </div>
              );
            })}
          </div>

          {/* Desktop Next Arrow */}
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next testimonial"
            className={`hidden sm:block absolute sm:-right-16 lg:-right-28 top-[45%] -translate-y-1/2 z-50 ${arrowBtnClass}`}
          >
            <NextArrow />
          </button>

      
          <div className="flex justify-center items-center gap-4 mt-10 sm:mt-12">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous testimonial"
              className={`sm:hidden ${arrowBtnClass}`}
            >
              <PreveArrow />
            </button>

            <div className="flex items-center gap-3">
              {testimonials.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleDotClick(index)}
                  aria-label={`Go to testimonial ${index + 1}`}
                  aria-current={index === currentIndex}
                  className={`rounded-full h-3.5 transition-all duration-500 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#80B500] focus-visible:ring-offset-2 ${
                    index === currentIndex
                      ? "bg-[#80B500] w-8"
                      : "bg-[#c6dd8c]/60 hover:bg-[#c6dd8c] w-3.5"
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next testimonial"
              className={`sm:hidden ${arrowBtnClass}`}
            >
              <NextArrow />
            </button>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default Testmonial;