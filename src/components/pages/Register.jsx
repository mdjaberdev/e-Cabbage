import React, { useState } from "react";
import { FaAngleRight } from "react-icons/fa";
import Container from "../common/Container";
import Button from "../common/Button";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { getCurrentUser, registerUser } from "../../utils/userAuth";

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    firstName: "",
    lastName: "",
    phone: "",
    agreed: false,
  });
  const [error, setError] = useState("");

  if (getCurrentUser()) {
    return <Navigate to="/profile" replace />;
  }

  const handleChange = (e) => {
    const { name, type, value, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!formData.agreed) {
      setError("Please agree to Terms & Conditions and All Policy.");
      return;
    }

    const result = registerUser(formData);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    navigate("/profile", { replace: true });
  };
  return (
    <section className="overflow-hidden">
      {/* Banner Section */}
      <div className="bg-[url('/src/assets/commonBanner.png')] bg-no-repeat bg-cover bg-center py-24 lg:py-36">
        <Container>
          <div>
            <h3 className="text-Primary text-4xl sm:text-5xl font-bold font-Inter">
              Register Page
            </h3>
            <h5 className="text-[#133344] text-base sm:text-lg font-Nunito flex items-center gap-2 mt-2">
              <Link to="/" className="hover:text-[#80B500] transition-colors">
                Home
              </Link>
              <FaAngleRight /> Register
            </h5>
          </div>
        </Container>
      </div>

      {/* Main Container Section */}
      <div className="my-16 md:my-[120px]">
        <Container>
          <div className="flex justify-center">
            {/* Register Box */}
            <div className="py-8 px-6 sm:py-[40px] sm:px-[54px] shadow-[0px_4px_20px_0px_rgba(0,0,0,0.08)] bg-white w-full lg:w-[540px] rounded-xl">
              <div className="text-center mb-8 md:mb-[43px]">
                <h4 className="text-Primary text-[28px] md:text-[32px] font-bold font-Inter">
                  Register
                </h4>
                <p className="text-[#546375] text-sm md:text-base font-Nunito mt-1">
                  Don't have an account? Register below.
                </p>
              </div>

              <form onSubmit={handleSubmit}>
                {error && (
                  <p
                    role="alert"
                    className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600 font-Nunito"
                  >
                    {error}
                  </p>
                )}

                {/* Register Email */}
                <div className="py-[14px] px-3 border border-[#C2C5E1] rounded-md focus-within:border-[#80B500] transition-colors">
                  <input
                    className="text-Primary text-base font-Nunito outline-0 w-full bg-transparent"
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Email Address"
                  />
                </div>

                {/* Register Password */}
                <div className="py-[14px] px-3 border border-[#C2C5E1] rounded-md my-4 md:my-5 focus-within:border-[#80B500] transition-colors">
                  <input
                    className="text-Primary text-base font-Nunito outline-0 w-full bg-transparent"
                    type="password"
                    name="password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Create password"
                  />
                </div>
                <p className="text-[#546375] text-xs md:text-sm font-Nunito -mt-2 mb-4">
                  Password must contain (@, letter, number)
                </p>

                {/* First Name */}
                <div className="py-[14px] px-3 border border-[#C2C5E1] rounded-md focus-within:border-[#80B500] transition-colors">
                  <input
                    className="text-Primary text-base font-Nunito outline-0 w-full bg-transparent"
                    type="text"
                    name="firstName"
                    required
                    value={formData.firstName}
                    onChange={handleChange}
                    placeholder="First Name"
                  />
                </div>

                {/* Last Name */}
                <div className="py-[14px] px-3 border border-[#C2C5E1] rounded-md my-4 md:my-5 focus-within:border-[#80B500] transition-colors">
                  <input
                    className="text-Primary text-base font-Nunito outline-0 w-full bg-transparent"
                    type="text"
                    name="lastName"
                    required
                    value={formData.lastName}
                    onChange={handleChange}
                    placeholder="Last Name"
                  />
                </div>

                {/* Phone Number */}
                <div className="py-[14px] px-3 border border-[#C2C5E1] rounded-md focus-within:border-[#80B500] transition-colors">
                  <input
                    className="text-Primary text-base font-Nunito outline-0 w-full bg-transparent"
                    type="text"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Phone Number"
                  />
                </div>

                <div className="mt-4 md:mt-5">
                  <label className="text-[#546375] text-sm md:text-base font-Nunito flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      name="agreed"
                      checked={formData.agreed}
                      onChange={handleChange}
                      className="accent-[#80B500] w-4 h-4"
                    />
                    I agree to Terms & Conditions and All Policy
                  </label>
                </div>

                <div className="my-6 md:my-[28px]">
                  <Button
                    type="submit"
                    className="w-full"
                    btnTxt={"Create Account"}
                  />
                </div>
              </form>

              <p className="text-[#546375] text-sm md:text-base font-Nunito text-center">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="text-Primary font-bold hover:text-[#80B500] transition-colors"
                >
                  Login
                </Link>
              </p>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
};

export default Register;
