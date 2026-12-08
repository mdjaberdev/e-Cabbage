import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Container from "../common/Container";
import Images from "../common/Images";
import { getProducts, initDashboardData } from "../../utils/dashboardStorage";

const AboutUs = () => {
  const [products, setProducts] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    let active = true;
    const applyProduceFilter = (allProducts) => {
      const produceKeywords = [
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

      const veggieProducts = allProducts.filter((item) =>
        produceKeywords.some((keyword) =>
          (item.title || "").toLowerCase().includes(keyword),
        ),
      );

      setProducts(veggieProducts.length > 0 ? veggieProducts : allProducts);
    };

    const loadProducts = async () => {
      try {
        await initDashboardData();
        if (active) applyProduceFilter(getProducts());
      } catch (error) {
        console.error("Error loading products for about section:", error);
      }
    };

    const syncProducts = () => {
      if (active) applyProduceFilter(getProducts());
    };

    loadProducts();
    window.addEventListener("cabbage:storage-updated", syncProducts);
    return () => {
      active = false;
      window.removeEventListener("cabbage:storage-updated", syncProducts);
    };
  }, []);

  useEffect(() => {
    if (products.length < 2) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 2 >= products.length ? 0 : prev + 2));
    }, 6000);

    return () => clearInterval(interval);
  }, [products]);

  const product1 = products[currentIndex];
  const product2 = products[currentIndex + 1] || products[0];

  return (
    <section className="bg-white py-12 md:py-16 lg:py-20 overflow-hidden">
      <Container>
        <div className="flex flex-col lg:flex-row justify-between items-center gap-10 lg:gap-16">
          <div className="flex justify-center items-center gap-x-4 sm:gap-x-6 lg:gap-x-8 relative w-full lg:w-auto">
            <div className="absolute -inset-4 bg-[#80B500]/5 rounded-3xl blur-xl -z-10"></div>

            {product1 && (
              <Link
                to={`/product/${product1.id}`}
                className="bg-white p-2 sm:p-3 rounded-2xl shadow-md border border-gray-100 transition-all duration-500 hover:shadow-xl hover:border-[#80B500]/50 block cursor-pointer group"
              >
                <Images
                  className="w-[140px] xs:w-[160px] sm:w-[200px] lg:w-[240px] h-[260px] sm:h-[380px] lg:h-[460px] object-contain p-2 rounded-xl bg-gray-50 transition-transform duration-500 group-hover:scale-105"
                  srcImg={product1.thumbnail}
                  alt={product1.title}
                />
              </Link>
            )}

            {product2 && (
              <Link
                to={`/product/${product2.id}`}
                className="mt-8 sm:mt-12 lg:mt-16 bg-white p-2 sm:p-3 rounded-2xl shadow-md border border-gray-100 transition-all duration-500 hover:shadow-xl hover:border-[#80B500]/50 block cursor-pointer group"
              >
                <Images
                  className="w-[140px] xs:w-[160px] sm:w-[200px] lg:w-[240px] h-[260px] sm:h-[380px] lg:h-[460px] object-contain p-2 rounded-xl bg-gray-50 transition-transform duration-500 group-hover:scale-105"
                  srcImg={product2.thumbnail}
                  alt={product2.title}
                />
              </Link>
            )}
          </div>

          {/* Content */}
          <div className="text-center lg:text-left lg:max-w-xl w-full">
            <span className="inline-block bg-[#80B500]/10 text-[#80B500] text-xs sm:text-sm lg:text-[16px] font-Nunito font-bold px-4 py-1.5 rounded-full mb-3 lg:mb-4">
              Know More About Shop
            </span>

            <h3 className="text-Primary text-2xl sm:text-3xl lg:text-[45px] font-Inter font-bold leading-snug sm:leading-tight lg:leading-[55px]">
              Trusted Organic Food Store For People
            </h3>

            <div className="text-[#546375] text-sm sm:text-base lg:text-[18px] font-Nunito leading-relaxed mt-4 sm:mt-5 space-y-3 sm:space-y-4">
              <p>
                Buy natural, sustainable and chemical-free products locally from
                trusted sources. We are a strong community committed to bringing
                health and pure organic goodness to your doorstep.
              </p>
              <p>
                We are a democratic, self-sustaining marketplace built on trust,
                transparency, and uncompromised organic quality.
              </p>
            </div>

            <div className="mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-gray-100 flex flex-col lg:flex-row items-center lg:items-start gap-4">
              <div>
                <h4 className="text-[#223645] text-base sm:text-lg font-bold font-Playfair">
                  Jerry Henson
                </h4>
                <p className="text-[#808B94] text-xs font-Nunito tracking-wider uppercase mt-0.5">
                  / Shop Director
                </p>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default AboutUs;
