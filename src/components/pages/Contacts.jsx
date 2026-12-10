import React, { useState } from "react";
import Container from "../common/Container";
import { FaAngleRight, FaRegClock, FaCheckCircle } from "react-icons/fa";
import { FaRegUser, FaMessage } from "react-icons/fa6";
import bnrLogo from "../../assets/bannerLogo.png";
import Button from "../common/Button";
import {
  MdMailOutline,
  MdOutlineWifiCalling3,
  MdLocationOn,
  MdSupportAgent,
} from "react-icons/md";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { toast } from "react-toastify";

const INQUIRY_TOPICS = [
  "Fresh Organic Produce & Vegetables",
  "Order Status & Delivery Schedule",
  "Bulk / Wholesale Grocery Inquiry",
  "Product Quality or Return Support",
  "General Question",
];

const Contacts = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    topic: INQUIRY_TOPICS[0],
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (
      !formData.firstName.trim() ||
      !formData.email.trim() ||
      !formData.message.trim()
    ) {
      toast.error("Please fill in your name, email, and message.");
      return;
    }

    setSubmitted(true);
    toast.success(
      "Message sent! Our e-Cabbage support team will reply within 2 hours.",
    );
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      topic: INQUIRY_TOPICS[0],
      message: "",
    });
  };

  return (
    <>
      <Helmet>
        <title>Contact Us - e-Cabbage Organic Grocery</title>
        <meta
          name="description"
          content="Get in touch with the e-Cabbage team for fresh organic produce inquiries, delivery support, and wholesale orders."
        />
      </Helmet>

      <section className="overflow-hidden bg-white">
        {/* Hero Banner Section */}
        <div className="relative bg-[#F6F9F0] pt-10 pb-14 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24 overflow-hidden select-none border-b border-[#80B500]/15">
          <div className="absolute top-[-20%] right-[-10%] w-[300px] sm:w-[500px] h-[300px] sm:h-[500px] bg-[#80B500]/15 rounded-full blur-[100px] sm:blur-[130px] pointer-events-none" />
          <div className="absolute bottom-[-20%] left-[-10%] w-[250px] sm:w-[400px] h-[250px] sm:h-[400px] bg-[#E2ECD5]/70 rounded-full blur-[90px] sm:blur-[110px] pointer-events-none" />

          <Container>
            <div className="flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-10">
              {/* Left Content */}
              <div className="w-full lg:w-[58%] text-center lg:text-left z-10">
                <div className="inline-flex items-center gap-x-2 bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full shadow-sm border border-[#80B500]/30 mb-4 sm:mb-5">
                  <img
                    src={bnrLogo}
                    alt="e-Cabbage Logo"
                    className="w-4 h-4 object-contain"
                  />
                  <span className="text-[#80B500] text-[11px] sm:text-xs font-bold font-Nunito uppercase tracking-wider">
                    Farm-to-Door Customer Care
                  </span>
                </div>

                <h1 className="text-3xl sm:text-5xl lg:text-[56px] text-gray-900 font-Inter font-black tracking-tight leading-[1.12] mb-4">
                  Get in Touch With Our{" "}
                  <span className="text-[#80B500]">Organic</span> Team
                </h1>

                <p className="text-gray-600 text-sm sm:text-base font-Nunito max-w-[540px] mb-6 sm:mb-8 mx-auto lg:mx-0 leading-relaxed">
                  Have questions about today&apos;s fresh harvest, delivery
                  slots, or bulk grocery orders? Reach out anytime—our support
                  specialists are ready to help.
                </p>

                {/* Breadcrumb Navigation */}
                <div className="inline-flex items-center gap-2 text-gray-600 text-xs sm:text-sm font-Nunito font-medium bg-white/90 backdrop-blur-sm px-4 sm:px-5 py-2 rounded-full border border-gray-200/80 shadow-sm">
                  <Link
                    to="/"
                    className="hover:text-[#80B500] transition-colors"
                  >
                    Home
                  </Link>
                  <FaAngleRight className="text-xs text-[#80B500]" />
                  <span className="text-gray-900 font-bold">Contact Us</span>
                </div>
              </div>

              {/* Right Quick Support Card */}
              <div className="w-full lg:w-[38%] z-10">
                <div className="bg-white/95 backdrop-blur-xl p-6 sm:p-8 rounded-3xl shadow-xl shadow-[#80B500]/5 border border-[#80B500]/15 flex flex-col gap-5">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-3.5">
                    <h3 className="text-gray-900 font-Inter font-bold text-base sm:text-lg">
                      Customer Support Hub
                    </h3>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold font-Nunito text-[#80B500] bg-[#F6F9F0] px-2.5 py-1 rounded-full">
                      <span className="w-2 h-2 rounded-full bg-[#80B500] animate-pulse" />
                      Online Now
                    </span>
                  </div>

                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 shrink-0 rounded-2xl bg-[#F6F9F0] text-[#80B500] flex items-center justify-center text-xl">
                      <MdOutlineWifiCalling3 />
                    </div>
                    <div>
                      <h4 className="text-gray-900 font-bold text-xs sm:text-sm font-Inter">
                        24/7 Order Helpline
                      </h4>
                      <p className="text-gray-500 text-xs font-Nunito">
                        (210) 123 451 (Head Office)
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 shrink-0 rounded-2xl bg-[#F6F9F0] text-[#80B500] flex items-center justify-center text-xl">
                      <MdMailOutline />
                    </div>
                    <div>
                      <h4 className="text-gray-900 font-bold text-xs sm:text-sm font-Inter">
                        Quick Response Email
                      </h4>
                      <p className="text-gray-500 text-xs font-Nunito break-all">
                        support@ecabbage.com
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 shrink-0 rounded-2xl bg-[#F6F9F0] text-[#80B500] flex items-center justify-center text-xl">
                      <MdSupportAgent />
                    </div>
                    <div>
                      <h4 className="text-gray-900 font-bold text-xs sm:text-sm font-Inter">
                        Fast Resolution
                      </h4>
                      <p className="text-gray-500 text-xs font-Nunito">
                        Average response time under 2 hours
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Container>
        </div>

        {/* Main Contact Card Section */}
        <div className="my-14 md:my-24">
          <Container>
            <div className="shadow-[0px_10px_40px_0px_rgba(0,0,0,0.06)] bg-white border border-gray-100 py-10 px-6 sm:px-10 md:py-16 md:px-14 flex flex-col lg:flex-row justify-between gap-12 lg:gap-16 rounded-3xl">
              {/* Left Contact Details Column */}
              <div className="w-full lg:w-[380px] flex flex-col justify-between">
                <div>
                  <span className="inline-block text-xs font-bold font-Nunito uppercase tracking-wider text-[#80B500] bg-[#F6F9F0] px-3 py-1 rounded-full mb-3">
                    Direct Channels
                  </span>
                  <h2 className="text-gray-900 text-3xl md:text-[40px] font-bold font-Inter leading-[1.2]">
                    Feel free to contact us for any query.
                  </h2>
                  <p className="text-gray-500 text-sm font-Nunito mt-3 leading-relaxed">
                    Whether it&apos;s about organic certification or same-day
                    delivery, we&apos;re just a message away.
                  </p>

                  <div className="space-y-6 mt-8">
                    {/* Phone */}
                    <div className="flex items-center gap-4 group">
                      <div className="w-13 h-13 rounded-2xl bg-[#80B500] text-white flex items-center justify-center text-2xl shrink-0 shadow-md shadow-[#80B500]/20 group-hover:scale-105 transition-transform">
                        <MdOutlineWifiCalling3 />
                      </div>
                      <div>
                        <h3 className="text-gray-900 text-sm font-Inter font-bold">
                          Phone Number
                        </h3>
                        <p className="text-gray-600 text-sm font-Nunito">
                          Head office: (210) 123 451
                        </p>
                      </div>
                    </div>

                    {/* Email */}
                    <div className="flex items-center gap-4 group">
                      <div className="w-13 h-13 rounded-2xl bg-[#80B500] text-white flex items-center justify-center text-2xl shrink-0 shadow-md shadow-[#80B500]/20 group-hover:scale-105 transition-transform">
                        <MdMailOutline />
                      </div>
                      <div>
                        <h3 className="text-gray-900 text-sm font-Inter font-bold">
                          Mail Address
                        </h3>
                        <p className="text-gray-600 text-sm font-Nunito break-all">
                          webecyenvato12@gmail.com
                        </p>
                      </div>
                    </div>

                    {/* Office Address */}
                    <div className="flex items-center gap-4 group">
                      <div className="w-13 h-13 rounded-2xl bg-[#80B500] text-white flex items-center justify-center text-2xl shrink-0 shadow-md shadow-[#80B500]/20 group-hover:scale-105 transition-transform">
                        <MdLocationOn />
                      </div>
                      <div>
                        <h3 className="text-gray-900 text-sm font-Inter font-bold">
                          Office &amp; Farm Hub
                        </h3>
                        <p className="text-gray-600 text-sm font-Nunito">
                          254 Lillian Blvd, Holbrook
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Delivery Hours Box */}
                <div className="mt-10 p-4 rounded-2xl bg-[#F6F9F0] border border-[#80B500]/20 flex items-start gap-3">
                  <FaRegClock className="text-[#80B500] text-lg mt-0.5 shrink-0" />
                  <div>
                    <h4 className="text-xs font-bold font-Inter text-gray-900 uppercase tracking-wide">
                      Store &amp; Dispatch Hours
                    </h4>
                    <p className="text-xs font-Nunito text-gray-600 mt-1">
                      Sat – Thu: 8:00 AM – 10:00 PM
                      <br />
                      Friday: 9:00 AM – 8:00 PM
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Form Column */}
              <form onSubmit={handleSubmit} className="w-full lg:flex-1">
                {submitted && (
                  <div className="mb-6 p-4 rounded-2xl bg-[#F6F9F0] border border-[#80B500]/30 flex items-center gap-3 text-sm font-Nunito text-gray-800">
                    <FaCheckCircle className="text-[#80B500] text-lg shrink-0" />
                    <span>
                      Thank you for contacting <strong>e-Cabbage</strong>! We
                      have received your inquiry.
                    </span>
                  </div>
                )}

                {/* First Name & Last Name */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <label className="block text-xs font-bold font-Inter text-gray-700 mb-1.5">
                      First Name <span className="text-[#80B500]">*</span>
                    </label>
                    <div className="py-3.5 px-4 bg-[#F7F8FA] border-2 border-transparent focus-within:bg-white focus-within:border-[#80B500] flex items-center justify-between group rounded-xl transition-all">
                      <input
                        type="text"
                        name="firstName"
                        required
                        value={formData.firstName}
                        onChange={handleChange}
                        className="w-full text-gray-900 text-sm sm:text-base font-Nunito outline-0 bg-transparent placeholder:text-gray-400"
                        placeholder="e.g. Jaber"
                      />
                      <FaRegUser className="text-gray-400 group-focus-within:text-[#80B500] shrink-0" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold font-Inter text-gray-700 mb-1.5">
                      Last Name
                    </label>
                    <div className="py-3.5 px-4 bg-[#F7F8FA] border-2 border-transparent focus-within:bg-white focus-within:border-[#80B500] flex items-center justify-between group rounded-xl transition-all">
                      <input
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleChange}
                        className="w-full text-gray-900 text-sm sm:text-base font-Nunito outline-0 bg-transparent placeholder:text-gray-400"
                        placeholder="e.g. Ahmed"
                      />
                      <FaRegUser className="text-gray-400 group-focus-within:text-[#80B500] shrink-0" />
                    </div>
                  </div>
                </div>

                {/* Email & Phone Number */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 mt-5">
                  <div>
                    <label className="block text-xs font-bold font-Inter text-gray-700 mb-1.5">
                      Mail Address <span className="text-[#80B500]">*</span>
                    </label>
                    <div className="py-3.5 px-4 bg-[#F7F8FA] border-2 border-transparent focus-within:bg-white focus-within:border-[#80B500] flex items-center justify-between group rounded-xl transition-all">
                      <input
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full text-gray-900 text-sm sm:text-base font-Nunito outline-0 bg-transparent placeholder:text-gray-400"
                        placeholder="you@example.com"
                      />
                      <MdMailOutline className="text-gray-400 group-focus-within:text-[#80B500] text-lg shrink-0" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold font-Inter text-gray-700 mb-1.5">
                      Phone Number
                    </label>
                    <div className="py-3.5 px-4 bg-[#F7F8FA] border-2 border-transparent focus-within:bg-white focus-within:border-[#80B500] flex items-center justify-between group rounded-xl transition-all">
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full text-gray-900 text-sm sm:text-base font-Nunito outline-0 bg-transparent placeholder:text-gray-400"
                        placeholder="+1 (210) 000-0000"
                      />
                      <MdOutlineWifiCalling3 className="text-gray-400 group-focus-within:text-[#80B500] text-lg shrink-0" />
                    </div>
                  </div>
                </div>

                {/* Inquiry Topic Dropdown */}
                <div className="mt-5">
                  <label className="block text-xs font-bold font-Inter text-gray-700 mb-1.5">
                    Inquiry Topic
                  </label>
                  <div className="py-3.5 px-4 bg-[#F7F8FA] border-2 border-transparent focus-within:bg-white focus-within:border-[#80B500] rounded-xl transition-all">
                    <select
                      name="topic"
                      value={formData.topic}
                      onChange={handleChange}
                      className="w-full outline-0 bg-transparent text-gray-900 text-sm sm:text-base font-Nunito cursor-pointer"
                    >
                      {INQUIRY_TOPICS.map((topic) => (
                        <option key={topic} value={topic}>
                          {topic}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Message Textarea */}
                <div className="mt-5">
                  <label className="block text-xs font-bold font-Inter text-gray-700 mb-1.5">
                    Your Message <span className="text-[#80B500]">*</span>
                  </label>
                  <div className="py-3.5 px-4 bg-[#F7F8FA] border-2 border-transparent focus-within:bg-white focus-within:border-[#80B500] flex justify-between items-start h-[155px] md:h-[180px] rounded-xl transition-all group">
                    <textarea
                      name="message"
                      required
                      value={formData.message}
                      onChange={handleChange}
                      className="w-full h-full outline-0 text-gray-900 text-sm sm:text-base font-Nunito resize-none bg-transparent placeholder:text-gray-400"
                      placeholder="Write your question, order ID, or product request here..."
                    />
                    <FaMessage className="text-gray-400 group-focus-within:text-[#80B500] mt-1 shrink-0" />
                  </div>
                </div>

                {/* Submit Button */}
                <div className="mt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <Button type="submit" btnTxt={"Submit Request"} />
                  <p className="text-xs font-Nunito text-gray-500">
                    Need instant order updates?{" "}
                    <Link
                      to="/track-order"
                      className="text-[#80B500] font-bold hover:underline"
                    >
                      Track your order &rarr;
                    </Link>
                  </p>
                </div>
              </form>
            </div>
          </Container>
        </div>
      </section>
    </>
  );
};

export default Contacts;
