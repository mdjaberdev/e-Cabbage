import React from "react";
import blogOne from "/src/assets/blogSectionImgOne.png";
import blogTwo from "/src/assets/blogSectionImgTwo.png";
import blogThree from "/src/assets/blogSectionImgThree.png";
import { IoIosEye } from "react-icons/io";
import { FaCalendarAlt } from "react-icons/fa";
import { FaCircleChevronRight } from "react-icons/fa6";
import Container from "../common/Container";
import Images from "../common/Images";

const blogData = [
  {
    id: 1,
    image: blogOne,
    views: "238 Views",
    date: "July 27, 2020",
    title: "Pure is the most healthy and most nourishing food",
    description:
      "Owt to do with me cracking goal arse over tit cup of tea brolly in my flat victoria sponge cup of.",
  },
  {
    id: 2,
    image: blogTwo,
    views: "312 Views",
    date: "August 14, 2020",
    title: "Organic vegetables keep your immune system strong",
    description:
      "Owt to do with me cracking goal arse over tit cup of tea brolly in my flat victoria sponge cup of.",
  },
  {
    id: 3,
    image: blogThree,
    views: "415 Views",
    date: "September 02, 2020",
    title: "Fresh fruits and daily habits for a better lifestyle",
    description:
      "Owt to do with me cracking goal arse over tit cup of tea brolly in my flat victoria sponge cup of.",
  },
];

const LastBlog = () => {
  return (
    <section className="py-16 sm:py-20 bg-gray-50/50">
      <Container>
        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto px-4">
          <span className="text-[#80B500] font-Nunito font-bold text-sm uppercase tracking-wider">
            News & Updates
          </span>
          <h2 className="text-Primary text-3xl sm:text-4xl lg:text-5xl font-bold font-Inter mt-2">
            Latest Blog
          </h2>
          <p className="text-[#546375] text-sm sm:text-base font-Rubik mt-3 sm:mt-4 leading-relaxed">
            A highly efficient slip-ring scanner for today&apos;s diagnostic
            requirements.
          </p>
        </div>

        {/* Blog Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-12 px-4 sm:px-0">
          {blogData.map((blog) => (
            <article
              key={blog.id}
              className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1.5 flex flex-col overflow-hidden"
            >
              {/* Image Wrapper with Zoom Effect */}
              <div className="overflow-hidden h-[210px] sm:h-[230px] w-full">
                <Images
                  srcImg={blog.image}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              {/* Card Content */}
              <div className="p-5 sm:p-6 flex flex-col flex-grow">
                {/* Meta Info */}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#647589] font-Nunito">
                  <div className="flex gap-x-1.5 items-center">
                    <IoIosEye className="text-[#80B500] text-lg" />
                    <span>{blog.views}</span>
                  </div>

                  <div className="flex gap-x-1.5 items-center">
                    <FaCalendarAlt className="text-[#80B500]" />
                    <span>{blog.date}</span>
                  </div>
                </div>

                {/* Title */}
                <h3 className="text-Primary text-xl sm:text-[22px] font-Inter font-bold mt-4 mb-3 leading-snug group-hover:text-[#80B500] transition-colors duration-200 cursor-pointer line-clamp-2">
                  {blog.title}
                </h3>

                {/* Description */}
                <p className="text-[#647589] text-sm font-Nunito leading-relaxed mb-6 line-clamp-3">
                  {blog.description}
                </p>

                {/* Read More Button (Always aligned at bottom) */}
                <div className="mt-auto pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    className="text-Primary text-sm sm:text-base font-bold font-Nunito inline-flex items-center gap-x-2 hover:text-[#80B500] transition-colors duration-200 cursor-pointer group/btn"
                  >
                    <span>Read More</span>
                    <FaCircleChevronRight className="transition-transform duration-200 group-hover/btn:translate-x-1 text-[#80B500]" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
};

export default LastBlog;
