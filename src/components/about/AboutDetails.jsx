import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Container from "../common/Container";
import Images from "../common/Images";
import { getProducts, initDashboardData } from "../../utils/dashboardStorage";

const PRODUCE_KEYWORDS = [
  "apple",
  "cucumber",
  "pepper",
  "kiwi",
  "lemon",
  "mulberry",
  "onion",
  "potato",
  "strawberry",
];

const AboutDetails = () => {
  const [featuredItems, setFeaturedItems] = useState([]);

  useEffect(() => {
    let isMounted = true;
    const applyFeatured = () => {
      if (!isMounted) return;
      const groceries = getProducts();
      const produce = groceries.filter((item) =>
        PRODUCE_KEYWORDS.some((kw) =>
          (item.title || "").toLowerCase().includes(kw),
        ),
      );
      const list = produce.length >= 3 ? produce : groceries;
      setFeaturedItems(list.slice(0, 3));
    };

    const loadProducts = async () => {
      try {
        await initDashboardData();
        applyFeatured();
      } catch (error) {
        console.error("Error loading about page products:", error);
      }
    };

    loadProducts();
    window.addEventListener("cabbage:storage-updated", applyFeatured);
    return () => {
      isMounted = false;
      window.removeEventListener("cabbage:storage-updated", applyFeatured);
    };
  }, []);

  return (
    <section className="bg-[#FAFDF6] py-14 md:py-20 lg:py-24 overflow-hidden">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-12 lg:gap-16">
          {/* Left Side: Bento Collage + Trust Stats (Different from Home Slider) */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-4 sm:gap-6 relative">
            <div className="absolute -inset-6 bg-[#80B500]/10 rounded-full blur-3xl -z-10"></div>

            {/* Main Tall Card */}
            {featuredItems[0] && (
              <Link
                to={`/product/${featuredItems[0].id}`}
                className="col-span-2 sm:col-span-1 sm:row-span-2 bg-white p-5 rounded-3xl shadow-sm border border-[#80B500]/15 flex flex-col justify-between group hover:shadow-xl transition-all duration-300"
              >
                <div className="flex justify-between items-center">
                  <span className="text-xs font-Nunito font-bold uppercase tracking-wider text-[#80B500] bg-[#80B500]/10 px-3 py-1 rounded-full">
                    Farm Pick
                  </span>
                  <span className="text-sm font-bold text-[#223645]">
                    ${featuredItems[0].price}
                  </span>
                </div>

                <Images
                  className="w-full h-52 sm:h-64 object-contain my-4 transition-transform duration-500 group-hover:scale-105"
                  srcImg={featuredItems[0].thumbnail}
                  alt={featuredItems[0].title}
                />

                <div>
                  <h4 className="font-Inter font-bold text-[#223645] text-lg group-hover:text-[#80B500] transition-colors">
                    {featuredItems[0].title}
                  </h4>
                  <p className="text-xs text-[#546375] font-Nunito mt-1">
                    100% Chemical-Free Harvest
                  </p>
                </div>
              </Link>
            )}

            {/* Top Right Mini Card */}
            {featuredItems[1] && (
              <Link
                to={`/product/${featuredItems[1].id}`}
                className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 flex flex-col items-center text-center group hover:shadow-lg transition-all duration-300"
              >
                <Images
                  className="w-24 h-24 sm:w-28 sm:h-28 object-contain transition-transform duration-500 group-hover:scale-105"
                  srcImg={featuredItems[1].thumbnail}
                  alt={featuredItems[1].title}
                />
                <h5 className="font-Inter font-semibold text-sm text-[#223645] mt-2 line-clamp-1">
                  {featuredItems[1].title}
                </h5>
              </Link>
            )}

            {/* Bottom Right Highlight Stat Card */}
            <div className="bg-[#80B500] text-white p-5 rounded-3xl shadow-md flex flex-col justify-center items-center text-center">
              <span className="text-3xl sm:text-4xl font-Inter font-extrabold">
                100%
              </span>
              <p className="text-xs sm:text-sm font-Nunito font-semibold mt-1 opacity-95">
                Fresh Organic & Locally Sourced
              </p>
            </div>
          </div>

          {/* Right Side: Story, Pillars & CTA */}
          <div className="lg:col-span-6 text-center lg:text-left">
            <span className="inline-block bg-[#80B500]/15 text-[#80B500] text-xs sm:text-sm font-Nunito font-bold px-4 py-1.5 rounded-full mb-4">
              Our Story & Mission
            </span>

            <h2 className="text-[#223645] text-2xl sm:text-3xl lg:text-[42px] font-Inter font-bold leading-tight">
              Bringing Farm-Fresh Organic Produce Straight To Your Table
            </h2>

            <p className="text-[#546375] text-sm sm:text-base lg:text-[17px] font-Nunito leading-relaxed mt-5">
              We partner directly with trusted local growers who cultivate
              vegetables and fruits without synthetic pesticides or harmful
              preservatives—ensuring every basket arrives crisp, nutritious, and
              full of natural flavor.
            </p>

            {/* 3 Key Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-7 text-left">
              <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs">
                <h4 className="font-Inter font-bold text-[#223645] text-sm">
                  Zero Chemicals
                </h4>
                <p className="text-xs text-[#546375] font-Nunito mt-1">
                  Naturally grown without artificial fertilizers.
                </p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs">
                <h4 className="font-Inter font-bold text-[#223645] text-sm">
                  Direct From Farms
                </h4>
                <p className="text-xs text-[#546375] font-Nunito mt-1">
                  Harvested daily from verified local farmers.
                </p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs">
                <h4 className="font-Inter font-bold text-[#223645] text-sm">
                  Same-Day Fresh
                </h4>
                <p className="text-xs text-[#546375] font-Nunito mt-1">
                  Packed carefully to lock in freshness.
                </p>
              </div>
            </div>

            {/* CTA & Founder */}
            <div className="mt-8 pt-6 border-t border-gray-200/70 flex flex-col sm:flex-row items-center justify-between gap-4">
              <Link
                to="/shop"
                className="bg-[#80B500] hover:bg-[#6d9b00] text-white font-Nunito font-bold text-sm sm:text-base px-7 py-3.5 rounded-xl transition-colors shadow-sm"
              >
                Explore Fresh Market
              </Link>

              <div className="text-center sm:text-right">
                <h4 className="text-[#223645] text-base font-bold font-Playfair">
                  Jerry Henson
                </h4>
                <p className="text-[#808B94] text-xs font-Nunito tracking-wider uppercase">
                  Founder & Shop Director
                </p>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default React.memo(AboutDetails);