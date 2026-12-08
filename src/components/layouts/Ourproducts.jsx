import React, { useEffect, useState } from "react";
import { getProducts, initDashboardData } from "../../utils/dashboardStorage";

import Container from "../common/Container";
import Products from "../common/Products";
import Badge from "../common/Badge";

const CATEGORIES = [
  { key: "food", label: "Food & Drinks" },
  { key: "vegetables", label: "Vegetables" },
  { key: "dried", label: "Dried Foods" },
  { key: "brek", label: "Bread & Cake" },
  { key: "fish", label: "Fish & Meat" },
];

// Map DummyJSON grocery product IDs to each design tab
const CATEGORY_PRODUCT_IDS = {
  food: [27, 28, 29, 32, 34, 39, 42, 20],
  vegetables: [21, 25, 26, 35, 37, 31, 16, 30],
  dried: [38, 36, 33, 40],
  brek: [28, 27, 23, 32],
  fish: [17, 19, 24, 23],
};

// Animation styles 
const animationStyles = `
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(20px) scale(0.97); }
    to   { opacity: 1; transform: translateY(0) scale(1); }
  }

  .animate-fade-up {
    animation: fadeUp 0.5s ease-out both;
  }

  @media (prefers-reduced-motion: reduce) {
    .animate-fade-up { animation: none; }
  }
`;

const Ourproducts = () => {
  const [products, setProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState("food");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadProducts = async () => {
      try {
        setLoading(true);
        await initDashboardData();
        if (active) setProducts(getProducts());
      } catch (error) {
        console.log(error);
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

  const targetIds = CATEGORY_PRODUCT_IDS[activeCategory] || [];
  const filteredProducts = targetIds
    .map((id) => products.find((item) => item.id === id))
    .filter(Boolean);

  return (
    <div className="my-12 sm:my-16 lg:my-20 relative">
      <style>{animationStyles}</style>

      <Container>
        {/* Section Heading */}
        <div className="text-center max-w-2xl mx-auto px-4">
          <h3 className="text-Primary text-3xl sm:text-4xl lg:text-5xl font-bold font-Inter">
            Our Products
          </h3>
          <p className="text-[#546375] text-sm lg:text-base font-Rubik mt-3 sm:mt-4">
            A highly efficient slip-ring scanner for today's diagnostic
            requirements.
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap justify-center gap-2 sm:gap-4 lg:gap-x-10 mt-8 sm:mt-10 px-2">
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category.key;

            return (
              <button
                key={category.key}
                type="button"
                onClick={() => setActiveCategory(category.key)}
                aria-pressed={isActive}
                className={`rounded-4xl duration-150 cursor-pointer text-xs sm:text-sm px-5 py-2.5 font-Nunito font-semibold transition-colors ${
                  isActive
                    ? "bg-[#80B500] text-white border border-[#80B500] shadow-sm"
                    : "bg-white text-[#223645] border border-gray-200 hover:bg-[#80B500] hover:text-white hover:border-[#80B500]"
                }`}
              >
                {category.label}
              </button>
            );
          })}
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="text-center py-16 text-[#546375] font-Nunito">
            Loading products...
          </div>
        ) : (
          <div
            key={activeCategory}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-8 sm:mt-10"
          >
            {filteredProducts.map((item, index) => {
              const roundedDiscount = Math.round(item.discountPercentage);

              return (
                <div
                  key={`${activeCategory}-${item.id}`}
                  className="relative animate-fade-up"
                  style={{ animationDelay: `${index * 80}ms` }}
                >
                  <Products
                    id={item.id}
                    productImg={item.thumbnail}
                    productReview={`(${item.rating})`}
                    productTitle={item.title}
                    productPrice={`$${item.price}`}
                    stock={item.stock}
                    itemData={item}
                  />
                  {roundedDiscount > 0 && (
                    <Badge badgeTxt={`-${roundedDiscount}%`} />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Container>
    </div>
  );
};

export default Ourproducts;
