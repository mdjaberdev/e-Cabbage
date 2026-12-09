import React, { useState, useEffect, useRef } from "react";
import Container from "../common/Container";
import Images from "../common/Images";
import logo from "/src/assets/logo.png";
import { IoSearchOutline } from "react-icons/io5";
import { HiMenuAlt3, HiX } from "react-icons/hi";
import { Link, useNavigate } from "react-router-dom";
import { useSearch } from "../../hooks/useSearch";
import { getProducts, initDashboardData } from "../../utils/dashboardStorage";

const Header = () => {
  const [openMenu, setOpenMenu] = useState(false);
  const { searchQuery, setSearchQuery } = useSearch();
  const [suggestions, setSuggestions] = useState([]);
  const searchRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const query = searchQuery ? searchQuery.trim() : "";
    if (!query) {
      return;
    }

    const timer = setTimeout(async () => {
      try {
        await initDashboardData();
        const lowerQuery = query.toLowerCase();
        const matches = getProducts().filter(
          (item) =>
            (item.title || "").toLowerCase().includes(lowerQuery) ||
            (item.category || "").toLowerCase().includes(lowerQuery),
        );
        setSuggestions(matches.slice(0, 5));
      } catch (error) {
        console.error("Error searching products:", error);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const activeSuggestions =
    searchQuery && searchQuery.trim() ? suggestions : [];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSuggestions([]);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (activeSuggestions.length > 0) {
      navigate(`/product/${activeSuggestions[0].id}`);
      setSearchQuery("");
      setSuggestions([]);
      setOpenMenu(false);
    }
  };

  const handleSelectProduct = (id) => {
    navigate(`/product/${id}`);
    setSearchQuery("");
    setSuggestions([]);
    setOpenMenu(false);
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-white shadow-sm">
        <Container>
          <div className="flex items-center justify-between py-4 my-0">
            <Link to="/">
              <Images srcImg={logo} />
            </Link>

            <div className="hidden lg:flex items-center gap-x-12">
              <ul className="flex items-center gap-x-8 text-[17px] text-[#0A2C3D] font-Nunito font-bold">
                <li className="hover:text-[#80B500] duration-300">
                  <Link to="/">Home</Link>
                </li>
                <li className="hover:text-[#80B500] duration-300">
                  <Link to="/about">About</Link>
                </li>
                <li className="hover:text-[#80B500] duration-300">
                  <Link to="/shop">Shop</Link>
                </li>
                <li className="hover:text-[#80B500] duration-300">
                  <Link to="/blog">Blog</Link>
                </li>
                <li className="hover:text-[#80B500] duration-300">
                  <Link to="/contact">Contact</Link>
                </li>
              </ul>
              <div className="relative" ref={searchRef}>
                <form
                  onSubmit={handleSearch}
                  className="w-75 flex justify-between items-center py-1 px-3 bg-[#F4F4F4] rounded-[50px]"
                >
                  <input
                    type="text"
                    placeholder="Find Products"
                    value={searchQuery || ""}
                    onChange={(e) => {
                      const value = e.target.value;
                      setSearchQuery(value);
                      if (!value.trim()) {
                        setSuggestions([]);
                      }
                    }}
                    className="outline-none text-sm text-[#797D95] font-Nunito w-full bg-transparent"
                  />
                  <button
                    type="submit"
                    className="cursor-pointer bg-transparent border-none flex items-center justify-center"
                  >
                    <IoSearchOutline className="text-5xl text-white bg-[#80B500] w-20 py-3 rounded-4xl" />
                  </button>
                </form>

                {activeSuggestions.length > 0 && (
                  <ul className="absolute left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden">
                    {activeSuggestions.map((product) => (
                      <li
                        key={product.id}
                        onClick={() => handleSelectProduct(product.id)}
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-100 cursor-pointer border-b last:border-none duration-200"
                      >
                        <img
                          src={product.thumbnail}
                          alt={product.title}
                          className="w-10 h-10 object-cover rounded-md"
                        />
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-[#0A2C3D] font-Nunito">
                            {product.title}
                          </span>
                          <span className="text-xs text-gray-500 font-Nunito">
                            ${product.price}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <button
              onClick={() => setOpenMenu(true)}
              className="lg:hidden text-4xl text-[#0A2C3D] cursor-pointer"
            >
              <HiMenuAlt3 />
            </button>
          </div>
        </Container>
      </header>

      {openMenu && (
        <div
          onClick={() => setOpenMenu(false)}
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
        ></div>
      )}

      {/* Mobile  */}
      <div
        className={`fixed top-0 left-0  w-full bg-white z-50 shadow-2xl duration-500 lg:hidden ${
          openMenu ? "translate-y-0" : "-translate-y-full"
        }`}
      >
        <div className="flex items-center justify-between p-5 border-b">
          <Images srcImg={logo} />
          <button
            onClick={() => setOpenMenu(false)}
            className="text-3xl text-[#0A2C3D] cursor-pointer"
          >
            <HiX />
          </button>
        </div>
        <ul className="flex flex-col gap-y-4 p-6 text-center text-[17px] text-[#0A2C3D] font-Nunito font-bold">
          <li>
            <Link onClick={() => setOpenMenu(false)} to="/">
              Home
            </Link>
          </li>
          <li>
            <Link onClick={() => setOpenMenu(false)} to="/about">
              About
            </Link>
          </li>
          <li>
            <Link onClick={() => setOpenMenu(false)} to="/shop">
              Shop
            </Link>
          </li>
          <li>
            <Link onClick={() => setOpenMenu(false)} to="/blog">
              Blog
            </Link>
          </li>
          <li>
            <Link onClick={() => setOpenMenu(false)} to="/contact">
              Contact
            </Link>
          </li>
        </ul>
      </div>
    </>
  );
};

export default Header;
