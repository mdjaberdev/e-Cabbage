import React, { useEffect } from "react";
import Products from "../common/Products";
import Badge from "../common/Badge";
import { getProducts, initDashboardData } from "../../utils/dashboardStorage";

const ProductGrid = ({
  setAllProducts,
  filteredProducts,
  setFilteredProducts,
  loading,
  setLoading,
  viewMode,
  currentPage,
  perPage,
}) => {
  useEffect(() => {
    let active = true;
    const loadProducts = async () => {
      try {
        setLoading(true);
        await initDashboardData();
        if (!active) return;
        const productsData = getProducts();
        setAllProducts(productsData);
        setFilteredProducts(productsData);
      } catch (error) {
        console.error("Error loading shop products:", error);
      } finally {
        if (active) setLoading(false);
      }
    };

    const syncFromStorage = () => {
      if (!active) return;
      const productsData = getProducts();
      setAllProducts(productsData);
      setFilteredProducts(productsData);
    };

    loadProducts();
    window.addEventListener("cabbage:storage-updated", syncFromStorage);
    return () => {
      active = false;
      window.removeEventListener("cabbage:storage-updated", syncFromStorage);
    };
  }, [setAllProducts, setFilteredProducts, setLoading]);

  const indexOfLastItem = currentPage * perPage;
  const indexOfFirstItem = indexOfLastItem - perPage;
  const currentProducts = filteredProducts.slice(
    indexOfFirstItem,
    indexOfLastItem,
  );

  if (loading) {
    return (
      <div className="text-center py-20 text-gray-500 font-Nunito">
        Loading fresh products...
      </div>
    );
  }

  if (currentProducts.length === 0) {
    return (
      <div className="col-span-full text-center py-20 text-gray-500 text-base sm:text-lg font-Nunito">
        No products found matching your search.
      </div>
    );
  }

  return (
    <div
      className={
        viewMode === "grid"
          ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-8 sm:gap-y-10 mt-8 sm:mt-10 mb-16 sm:mb-20"
          : "flex flex-col gap-y-5 mt-8 sm:mt-10 mb-16 sm:mb-20"
      }
    >
      {currentProducts.map((item) => {
        const rating = item.rating || 4.5;

        return (
          <div key={item.id} className="relative">
            <Products
              id={item.id}
              productImg={item.thumbnail}
              productTitle={item.title}
              productReview={`(${rating})`}
              productPrice={`$${item.price.toFixed(2)}`}
              stock={item.stock || 10}
              className={
                viewMode === "list" ? "sm:flex-row !flex-row items-center" : ""
              }
            />
            {item.discountPercentage > 0 && (
              <Badge
                className={"absolute top-2 left-2 z-10"}
                badgeTxt={`-${Math.round(item.discountPercentage)}%`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};

export default React.memo(ProductGrid);
