import React, { useState } from "react";
import { IoPlay } from "react-icons/io5";
import { HiX } from "react-icons/hi";
import ReactModal from "react-modal";
import Container from "../common/Container";

ReactModal.setAppElement("#root");

const VIDEO_ID = "SdIfXWAKioI";
const videoEmbedLink = `https://www.youtube.com/embed/${VIDEO_ID}?autoplay=1&rel=0`;
const videoThumbnail = `https://img.youtube.com/vi/${VIDEO_ID}/hqdefault.jpg`;

// Modal open/close animation + body scroll lock
const modalStyles = `
  .ReactModal__Overlay {
    opacity: 0;
    transition: opacity 250ms ease-out;
  }
  .ReactModal__Overlay--after-open { opacity: 1; }
  .ReactModal__Overlay--before-close { opacity: 0; }

  .ReactModal__Content {
    transform: translate(-50%, -50%) scale(0.92) !important;
    transition: transform 250ms ease-out;
  }
  .ReactModal__Content--after-open {
    transform: translate(-50%, -50%) scale(1) !important;
  }
  .ReactModal__Content--before-close {
    transform: translate(-50%, -50%) scale(0.92) !important;
  }

  .ReactModal__Body--open { overflow: hidden; }

  @media (prefers-reduced-motion: reduce) {
    .ReactModal__Overlay, .ReactModal__Content { transition: none; }
  }
`;

const customStyles = {
  content: {
    top: "50%",
    left: "50%",
    right: "auto",
    bottom: "auto",
    transform: "translate(-50%, -50%)",
    border: "none",
    background: "transparent",
    padding: "0",
    width: "92%",
    maxWidth: "950px",
    overflow: "visible",
  },
  overlay: {
    backgroundColor: "rgba(0, 0, 0, 0.85)",
    zIndex: "1000",
    backdropFilter: "blur(8px)",
  },
};

const Video = () => {
  const [modalIsOpen, setModalIsOpen] = useState(false);

  const openModal = () => setModalIsOpen(true);
  const closeModal = () => setModalIsOpen(false);

  return (
    <>
      <style>{modalStyles}</style>

      <section className="relative bg-[#F9F4EE] py-16 sm:py-24 lg:py-32 overflow-hidden">
        {/* Soft decorative blobs */}
        <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#80B500]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-[#80B500]/10 blur-3xl" />

        <Container className="relative z-10 w-full">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-16">
            {/* Left: Text */}
            <div className="w-full lg:w-1/2 text-center lg:text-left">
              <span className="inline-block bg-[#80B500]/10 text-[#80B500] text-xs sm:text-sm font-Nunito font-bold tracking-wider uppercase py-1.5 px-4 rounded-full mb-4 border border-[#80B500]/20">
                Discover Our Process
              </span>

              <h2 className="text-[#0A2C3D] font-Inter font-bold text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-tight">
                A Glimpse Into Our Organic Farm & Quality
              </h2>

              <p className="text-[#647589] font-Nunito text-base sm:text-lg mt-4 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Experience how we handpick the freshest organic items straight
                from nature to your doorstep with absolute care and purity.
              </p>

              <button
                type="button"
                onClick={openModal}
                className="
                  mt-8 inline-flex items-center gap-3
                  bg-[#80B500] hover:bg-[#6c9b00] text-white
                  font-Nunito font-bold text-sm sm:text-base
                  py-3 pl-3 pr-6 rounded-full shadow-lg shadow-[#80B500]/30
                  transition-all duration-300 hover:-translate-y-0.5
                  cursor-pointer
                  focus:outline-none focus-visible:ring-2 focus-visible:ring-[#80B500] focus-visible:ring-offset-2
                "
              >
                <span className="w-9 h-9 rounded-full bg-white text-[#80B500] flex items-center justify-center">
                  <IoPlay className="ml-0.5" size={16} />
                </span>
                Watch Video
              </button>
            </div>

            {/* Right: Video Preview Card */}
            <div className="w-full lg:w-1/2">
              <button
                type="button"
                onClick={openModal}
                aria-label="Play video: A Glimpse Into Our Organic Farm"
                className="
                  relative group block w-full aspect-video
                  rounded-2xl overflow-hidden shadow-2xl
                  cursor-pointer
                  focus:outline-none focus-visible:ring-4 focus-visible:ring-[#80B500]/60
                "
              >
                <img
                  src={videoThumbnail}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors duration-300" />

                {/* Play Button */}
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="relative flex items-center justify-center">
                    <span className="pointer-events-none absolute inset-0 rounded-full bg-[#80B500] animate-ping opacity-40" />
                    <span
                      className="
                        relative w-16 h-16 sm:w-24 sm:h-24
                        bg-[#80B500] group-hover:bg-[#6c9b00]
                        rounded-full flex items-center justify-center
                        shadow-xl transition-transform duration-300
                        group-hover:scale-110
                      "
                    >
                      <IoPlay className="text-white text-2xl sm:text-4xl ml-1" />
                    </span>
                  </span>
                </span>

                <span className="absolute bottom-4 left-4 bg-white/90 text-[#0A2C3D] text-xs sm:text-sm font-Nunito font-bold py-1.5 px-3 rounded-full">
                  Watch our story
                </span>
              </button>
            </div>
          </div>
        </Container>
      </section>

      {/* Video Modal */}
      <ReactModal
        isOpen={modalIsOpen}
        onRequestClose={closeModal}
        style={customStyles}
        contentLabel="Organic farm video"
        closeTimeoutMS={250}
      >
        <div className="flex justify-end mb-3">
          <button
            type="button"
            onClick={closeModal}
            aria-label="Close video"
            className="
              flex items-center gap-2
              bg-white/15 hover:bg-[#80B500]
              backdrop-blur-md text-white
              text-sm font-Nunito font-semibold
              py-2 pl-4 pr-3 rounded-full
              transition-colors duration-300 cursor-pointer
              focus:outline-none focus-visible:ring-2 focus-visible:ring-white
            "
          >
            Close
            <HiX size={18} />
          </button>
        </div>

        <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black shadow-2xl border border-white/10">
          <iframe
            className="absolute inset-0 w-full h-full border-0"
            src={videoEmbedLink}
            title="A Glimpse Into Our Organic Farm & Quality"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      </ReactModal>
    </>
  );
};

export default Video;
