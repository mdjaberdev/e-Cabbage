import React, { useState, useEffect } from "react";
import Container from "../common/Container";
import { IoPlay } from "react-icons/io5";
import { HiX } from "react-icons/hi";
import ReactModal from "react-modal";

const customStyles = {
  content: {
    top: "50%",
    left: "50%",
    right: "auto",
    bottom: "auto",
    marginRight: "-50%",
    transform: "translate(-50%, -50%)",
    border: "none",
    background: "transparent",
    padding: "0",
    width: "92%",
    maxWidth: "950px",
    overflow: "hidden",
    borderRadius: "20px",
  },
  overlay: {
    backgroundColor: "rgba(0, 0, 0, 0.9)",
    zIndex: "1000",
    backdropFilter: "blur(8px)",
  },
};

const PROCESS_STEPS = [
  { step: "01", title: "Dawn Harvest", note: "Picked fresh at sunrise" },
  { step: "02", title: "Purity Check", note: "Zero synthetic chemicals" },
  { step: "03", title: "Cool Dispatch", note: "Packed for crisp delivery" },
];

const VIDEO_ID = "SdIfXWAKioI";

const AboutVideoModal = () => {
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [thumbSrc, setThumbSrc] = useState(
    `https://img.youtube.com/vi/${VIDEO_ID}/maxresdefault.jpg`,
  );

  const videoEmbedLink = `https://www.youtube.com/embed/${VIDEO_ID}?autoplay=1`;

  useEffect(() => {
    const rootEl = document.getElementById("root") || document.body;
    ReactModal.setAppElement(rootEl);
  }, []);

  return (
    <section className="relative bg-[#FAFDF6] py-16 sm:py-24 lg:py-28 border-t border-gray-100 overflow-hidden">
      <Container className="relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-14">
          {/* Left Content */}
          <div className="lg:col-span-6 text-center lg:text-left">
            <span className="inline-block bg-[#80B500]/10 text-[#80B500] text-xs sm:text-sm font-Nunito font-bold tracking-wider uppercase py-1.5 px-4 rounded-full mb-4 border border-[#80B500]/20">
              Discover Our Process
            </span>

            <h2 className="text-[#223645] font-Inter font-bold text-3xl sm:text-4xl lg:text-[42px] tracking-tight leading-tight">
              A Glimpse Into Our Organic Farm & Quality
            </h2>

            <p className="text-[#546375] font-Nunito text-base sm:text-lg mt-4 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              See how we harvest crisp vegetables and organic produce directly
              from trusted growers and deliver them with care and purity.
            </p>

            {/* 3 Quick Process Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-7 text-left">
              {PROCESS_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="bg-white p-4 rounded-2xl border border-gray-100 shadow-2xs"
                >
                  <span className="text-xs font-Inter font-bold text-[#80B500]">
                    STEP {item.step}
                  </span>
                  <h4 className="font-Inter font-bold text-sm text-[#223645] mt-1">
                    {item.title}
                  </h4>
                  <p className="text-xs font-Nunito text-[#546375] mt-0.5">
                    {item.note}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Interactive Video Card with Video Thumbnail */}
          <div className="lg:col-span-6 flex justify-center lg:justify-end w-full">
            <div className="group w-full max-w-lg bg-[#13222d] rounded-3xl p-8 sm:p-10 text-white shadow-xl relative overflow-hidden flex flex-col items-center text-center justify-center min-h-[300px] sm:min-h-[350px] border border-gray-200/60">
              {/* Video Thumbnail Background */}
              <img
                src={thumbSrc}
                alt="Organic farm video thumbnail"
                onError={() =>
                  setThumbSrc(
                    `https://img.youtube.com/vi/${VIDEO_ID}/hqdefault.jpg`,
                  )
                }
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />

              {/* Dark Overlay so text & play button stand out clearly */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/45 to-black/30" />

              {/* Foreground Content */}
              <div className="relative z-10 flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => setModalIsOpen(true)}
                  aria-label="Play organic farm video"
                  className="relative w-20 h-20 sm:w-24 sm:h-24 bg-[#80B500] hover:bg-[#6d9b00] text-white rounded-full flex items-center justify-center cursor-pointer shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95 mb-5"
                >
                  <IoPlay className="text-white text-3xl sm:text-4xl ml-1 transition-transform duration-300 group-hover:scale-110" />
                  <span className="absolute inset-0 rounded-full border-2 border-[#80B500] animate-ping opacity-60 pointer-events-none" />
                </button>

                <h3 className="font-Inter font-bold text-lg sm:text-xl drop-shadow-xs">
                  Watch Farm-to-Basket Walkthrough
                </h3>
                <p className="font-Nunito text-xs sm:text-sm text-gray-200 mt-1.5 max-w-xs drop-shadow-xs">
                  Click to watch how our fresh vegetables are selected, sorted,
                  and packed.
                </p>
              </div>
            </div>
          </div>
        </div>
      </Container>

      {/* Video Popup Modal */}
      <ReactModal
        isOpen={modalIsOpen}
        onRequestClose={() => setModalIsOpen(false)}
        style={customStyles}
        contentLabel="Organic Farm Promo Video Modal"
      >
        <div className="relative pt-[56.25%] w-full h-0 shadow-2xl rounded-2xl overflow-hidden bg-black border border-white/10">
          <button
            type="button"
            onClick={() => setModalIsOpen(false)}
            aria-label="Close modal"
            className="absolute top-3 right-3 z-50 bg-black/60 hover:bg-[#80B500] text-white p-2.5 rounded-full transition-colors duration-200 cursor-pointer"
          >
            <HiX size={20} />
          </button>

          <iframe
            className="absolute top-0 left-0 w-full h-full border-0"
            src={modalIsOpen ? videoEmbedLink : ""}
            title="Organic farm video player"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      </ReactModal>
    </section>
  );
};

export default React.memo(AboutVideoModal);
