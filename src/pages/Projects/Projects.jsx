import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { TbBrandGithub } from "react-icons/tb";
import { AiFillEye } from "react-icons/ai";
import { LazyLoadImage } from "react-lazy-load-image-component";
import "react-lazy-load-image-component/src/effects/blur.css";
import { motion } from "framer-motion";
import useAnimationHook from "../../components/useAnimationHook";

const Projects = () => {
  const controls = useAnimationHook();
  const [projectData, setProjectData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/projects", { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw new Error("Projects request failed");
        return r.json();
      })
      .then((data) => {
        if (!Array.isArray(data)) throw new Error("Invalid response");
        setProjectData(data);
        setLoading(false);
      })
      .catch((e) => {
        if (e.name !== "AbortError") {
          setError("Failed to load projects. Please check your connection and try again.");
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, []);

  if (loading) {
    return (
      <motion.div
        className="py-12 px-5 overflow-y-auto lg:h-[450px] flex items-center justify-center"
        initial={{ opacity: 0 }}
        animate={controls}
        exit={{ opacity: 0, transition: { ease: "easeInOut" } }}
      >
        <div className="progress"></div>
      </motion.div>
    );
  }

  if (error) {
    return (
      <motion.div
        className="py-12 px-5 overflow-y-auto lg:h-[450px] flex items-center justify-center"
        initial={{ opacity: 0 }}
        animate={controls}
        exit={{ opacity: 0, transition: { ease: "easeInOut" } }}
      >
        <div className="text-center">
          <p className="text-para dark:text-gray mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 border border-secondary dark:border-white text-secondary dark:text-white text-sm hover:opacity-75 transition-opacity"
          >
            Retry
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="py-12 px-5 overflow-y-auto lg:h-[450px] md:grid-cols-2 lg:grid-cols-1 grid"
      initial={{ opacity: 0 }}
      animate={controls}
      exit={{ opacity: 0, transition: { ease: "easeInOut" } }}
    >
      {projectData.length === 0 ? (
        <div className="col-span-full text-center py-8">
          <p className="text-para dark:text-gray">No projects added yet.</p>
        </div>
      ) : (
        projectData.map((project) => (
          <div className="mb-[24px]" key={project.id}>
            <motion.div className="rounded lg:overflow-hidden shadow-lg w-80 h-full mx-auto bg-white dark:bg-secondary">
              {project.mainImage?.asset?.url && (
                <LazyLoadImage
                  src={project.mainImage.asset.url}
                  alt={project.mainImage.alt}
                  placeholderSrc={project.mainImage.asset.url}
                  effect="blur"
                  width="100%"
                />
              )}
              <div className="p-5">
                <div className="font-[500] text-[18px] leading-[22.97px] mt-[12px] text-black2 dark:text-white">
                  {project.title}
                </div>
                <p className="text-gray text-[14px] mt-2 leading-[20.42px]">
                  {project.subtitle}
                </p>
                <p className="mt-[12px] text-[#222222] dark:text-white2 text-[13px]">
                  {project.language}
                </p>
                <div className="mt-[12px] flex gap-[30px]">
                  <span className="flex justify-center items-center cursor-pointer gap-[8px] text-black2 text-[14px] hover:opacity-75 hover:scale-110 transition-all duration-500">
                    <TbBrandGithub className="dark:fill-white fill-black2" />
                    <a
                      href={project.codeLink || undefined}
                      aria-disabled={!project.codeLink}
                      target="_blank"
                      className="dark:text-gray"
                      rel="noopener noreferrer"
                    >
                      Code
                    </a>
                  </span>
                  <span className="flex justify-center items-center cursor-pointer gap-[8px] text-black2 text-[14px] hover:opacity-75 hover:scale-110 transition-all duration-500">
                    <AiFillEye className="dark:text-white" />
                    <a
                      href={project.viewLink || undefined}
                      aria-disabled={!project.viewLink}
                      target="_blank"
                      className="dark:text-gray"
                      rel="noopener noreferrer"
                    >
                      View
                    </a>
                  </span>
                </div>
                <div className="mt-[12px]">
                  <Link
                    to={`/projects/${project.id}`}
                    className="text-[11px] font-semibold dark:text-gray text-secondary hover:opacity-75 transition-opacity"
                  >
                    Case study →
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        ))
      )}
    </motion.div>
  );
};

export default Projects;
