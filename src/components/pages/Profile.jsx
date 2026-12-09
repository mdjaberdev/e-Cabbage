import React, { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { FaAngleRight, FaRegUser } from "react-icons/fa";
import Container from "../common/Container";
import Button from "../common/Button";
import {
  getCurrentUser,
  logoutUser,
  updateUserProfile,
} from "../../utils/userAuth";

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => getCurrentUser());
  const [formData, setFormData] = useState(() => ({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    email: user?.email || "",
    phone: user?.phone || "",
    address: user?.address || "",
  }));
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const result = updateUserProfile(formData);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    setUser(result.user);
    setSuccess("Profile updated successfully.");
  };

  const handleLogout = () => {
    logoutUser();
    navigate("/login", { replace: true });
  };

  const initials = `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase();

  return (
    <section className="overflow-hidden">
      <div className="bg-[url('/src/assets/commonBanner.png')] bg-no-repeat bg-cover bg-center py-24 lg:py-36">
        <Container>
          <div>
            <h3 className="text-Primary text-4xl sm:text-5xl font-bold font-Inter">
              My Profile
            </h3>
            <h5 className="text-[#133344] text-base sm:text-lg font-Nunito flex items-center gap-2 mt-2">
              <Link to="/" className="hover:text-[#80B500] transition-colors">
                Home
              </Link>
              <FaAngleRight /> Profile
            </h5>
          </div>
        </Container>
      </div>

      <div className="my-16 md:my-[100px]">
        <Container>
          <div className="mx-auto max-w-2xl rounded-xl bg-white p-6 sm:p-10 shadow-[0px_4px_20px_0px_rgba(0,0,0,0.08)]">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-200 pb-6 mb-6">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#80B500] text-lg font-bold text-white font-Inter">
                  {initials || <FaRegUser />}
                </div>
                <div>
                  <h4 className="text-Primary text-xl sm:text-2xl font-bold font-Inter">
                    {user.firstName} {user.lastName}
                  </h4>
                  <p className="text-sm text-[#546375] font-Nunito">
                    {user.email}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="cursor-pointer rounded-md border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 font-Nunito transition-colors hover:bg-red-50"
              >
                Log Out
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <p
                  role="alert"
                  className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600 font-Nunito"
                >
                  {error}
                </p>
              )}

              {success && (
                <p
                  role="status"
                  className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700 font-Nunito"
                >
                  {success}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-[#546375] font-Nunito mb-1.5">
                    First Name
                  </label>
                  <input
                    name="firstName"
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={handleChange}
                    className="w-full rounded-md border border-[#C2C5E1] px-3 py-3 text-Primary text-base font-Nunito outline-0 focus:border-[#80B500] transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#546375] font-Nunito mb-1.5">
                    Last Name
                  </label>
                  <input
                    name="lastName"
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={handleChange}
                    className="w-full rounded-md border border-[#C2C5E1] px-3 py-3 text-Primary text-base font-Nunito outline-0 focus:border-[#80B500] transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-[#546375] font-Nunito mb-1.5">
                    Email Address
                  </label>
                  <input
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full rounded-md border border-[#C2C5E1] px-3 py-3 text-Primary text-base font-Nunito outline-0 focus:border-[#80B500] transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#546375] font-Nunito mb-1.5">
                    Phone Number
                  </label>
                  <input
                    name="phone"
                    type="text"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full rounded-md border border-[#C2C5E1] px-3 py-3 text-Primary text-base font-Nunito outline-0 focus:border-[#80B500] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#546375] font-Nunito mb-1.5">
                  Address
                </label>
                <input
                  name="address"
                  type="text"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter your delivery address"
                  className="w-full rounded-md border border-[#C2C5E1] px-3 py-3 text-Primary text-base font-Nunito outline-0 focus:border-[#80B500] transition-colors"
                />
              </div>

              <div className="pt-2">
                <Button type="submit" className="w-full sm:w-auto" btnTxt="Update Profile" />
              </div>
            </form>
          </div>
        </Container>
      </div>
    </section>
  );
};

export default Profile;
