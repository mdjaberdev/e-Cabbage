import React, { useState, useCallback } from "react";
import Container from "../common/Container";
import Images from "../common/Images";
import clientTst from "../../assets/clientTastm.png";

const testimonialSlides = [
  {
    name: "Jessica Taylor",
    role: "Home Chef & Nutritionist",
    rating: "5.0",
    desc: "An absolute pleasure shopping from this organic store. The vegetables arrive crisp, chemical-free, and full of natural flavor every single week.",
  },
  {
    name: "Daniel Brooks",
    role: "Healthy Meal Prepper",
    rating: "4.9",
    desc: "Consistent quality from cucumbers and bell peppers to farm-fresh greens. Packaging keeps everything fresh without feeling bruised or over-handled.",
  },
  {
    name: "Michael Smith",
    role: "Software Engineer",
    rating: "5.0",
    desc: "Incredible attention to detail and superb ordering experience. Everything runs smoothly and the fresh produce makes daily cooking effortless.",
  },
  {
    name: "Sarah Williams",
    role: "Marketing Lead",
    rating: "4.9",
    desc: "A reliable marketplace for natural and sustainable groceries. Clean interface, dependable delivery, and genuinely fresh vegetables for the whole family.",
  },
];

const AboutTestimonials = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  const handleSelect = useCallback((index) => {
    setActiveIndex(index);
  }, []);

  const activeReview = testimonialSlides[activeIndex];

  return (
    <section className="py-16 sm:py-20 lg:py-24 bg-white border-t border-gray-100">
      <Container>
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <span className="text-[#80B500] text-xs sm:text-sm font-Nunito font-bold uppercase tracking-widest bg-[#80B500]/10 px-4 py-1.5 rounded-full inline-block mb-3">
              Customer Stories
            </span>
            <h3 className="text-[#223645] text-3xl sm:text-4xl lg:text-[42px] font-bold font-Inter tracking-tight">
              Loved By Everyday Fresh Buyers
            </h3>
          </div>
          <p className="text-[#546375] text-sm sm:text-base font-Nunito max-w-md leading-relaxed">
            Real feedback from households and food lovers who rely on us for
            clean, farm-sourced vegetables and groceries.
          </p>
        </div>

        {/* Split Layout: Active Spotlight Card (Left) + Selector List (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Active Review Card */}
          <div className="lg:col-span-7 bg-[#FAFDF6] border border-[#80B500]/20 rounded-3xl p-7 sm:p-10 flex flex-col justify-between shadow-xs">
            <div>
              <div className="flex items-center justify-between gap-4 mb-6">
                <span className="inline-flex items-center gap-1.5 text-xs font-Nunito font-bold uppercase tracking-wider text-[#80B500] bg-white px-3.5 py-1.5 rounded-full border border-[#80B500]/15">
                  Verified Buyer
                </span>
                <span className="text-sm font-Inter font-bold text-[#223645] bg-white px-3 py-1 rounded-full border border-gray-100">
                  ★ {activeReview.rating}
                </span>
              </div>

              <blockquote className="text-[#223645] text-lg sm:text-xl lg:text-2xl font-Nunito leading-relaxed">
                “{activeReview.desc}”
              </blockquote>
            </div>

            <div className="mt-8 pt-6 border-t border-[#80B500]/15 flex items-center gap-4">
              <div className="w-14 h-14 rounded-full overflow-hidden bg-white border border-gray-200 flex-shrink-0">
                <Images
                  srcImg={clientTst}
                  alt={activeReview.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h4 className="text-[#223645] text-base sm:text-lg font-bold font-Inter">
                  {activeReview.name}
                </h4>
                <p className="text-[#546375] text-xs sm:text-sm font-Nunito">
                  {activeReview.role}
                </p>
              </div>
            </div>
          </div>

          {/* Clickable Reviewer Selector List */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-3.5">
            {testimonialSlides.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => handleSelect(idx)}
                  className={`w-full text-left p-4 sm:p-5 rounded-2xl border transition-all duration-200 cursor-pointer flex items-center justify-between gap-4 ${
                    isSelected
                      ? "bg-[#80B500] text-white border-[#80B500] shadow-md"
                      : "bg-white text-[#223645] border-gray-100 hover:border-[#80B500]/40 hover:bg-[#FAFDF6]"
                  }`}
                >
                  <div className="min-w-0">
                    <h5 className="font-Inter font-bold text-sm sm:text-base truncate">
                      {item.name}
                    </h5>
                    <p
                      className={`text-xs sm:text-sm font-Nunito truncate mt-0.5 ${
                        isSelected ? "text-white/90" : "text-[#546375]"
                      }`}
                    >
                      {item.role}
                    </p>
                  </div>

                  <span
                    className={`text-xs font-Inter font-bold px-2.5 py-1 rounded-full flex-shrink-0 ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-[#f7f5eb] text-[#223645]"
                    }`}
                  >
                    ★ {item.rating}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
};

export default React.memo(AboutTestimonials);