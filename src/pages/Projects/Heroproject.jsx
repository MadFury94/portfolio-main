import React from "react";
import { motion } from "framer-motion";
import TextSpan from "../../components/TextSpan";
import useAnimationHook from "../../components/useAnimationHook";

const Heroproject = () => {
  const header = "Things I've".split("");
  const sentence = "shipped &".split("");
  const word = "built.".split("");
  const controls = useAnimationHook();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={controls}
      exit={{ opacity: 0, transition: { ease: "easeInOut" } }}
      className="max-w-[500px]"
    >
      <p className="text-primary dark:text-gray text-[48px] leading-[64px] font-[700]">
        {header.map((letter, index) => {
          return (
            <TextSpan key={index}>
              {letter === " " ? "\u00A0" : letter}
            </TextSpan>
          );
        })}
      </p>
      <p className="name font-[700] leading-[64px] text-[48px] dark:text-white">
        {sentence.map((letter, index) => {
          return (
            <TextSpan key={index}>
              {letter === " " ? "\u00A0" : letter}
            </TextSpan>
          );
        })}
      </p>
      <p className="name font-[700] leading-[64px] text-[48px] dark:text-white">
        {word.map((letter, index) => {
          return (
            <TextSpan key={index}>
              {letter === " " ? "\u00A0" : letter}
            </TextSpan>
          );
        })}
      </p>
      <p className="text-[16px] leading-[24px] text-primary dark:text-white lg:mt-[24px]">
        A selection of{" "}
        <span className="text-secondary dark:text-gray font-bold">
          headless WordPress builds,
        </span>{" "}
        edge infrastructure projects, and{" "}
        <span className="text-secondary dark:text-gray font-bold">
          React frontends
        </span>{" "}
        I have shipped. More work, experiments, and{" "}
        <span className="text-secondary dark:text-gray font-bold">
          open source contributions
        </span>{" "}
        live on my{" "}
        <span className="text-secondary dark:text-gray font-bold">
          GitHub page.
        </span>
      </p>

      <div className="lg:mt-[32px]">
        <a
          href="https://github.com/madfury94"
          target="_blank"
          className="relative w-[160px] h-[48px] group text-center px-6 py-3 font-bold"
        >
          <span className="absolute inset-0 w-[160px] h-[48px] border-2 border-darkgrey dark:border-white translate-y-2 translate-x-2 transition duration-300 ease-out transform group-hover:translate-y-0 group-hover:translate-x-0"></span>
          <span className="absolute inset-0 w-[160px] h-[48px] bg-darkgrey dark:bg-white text-resume"></span>
          <span className="text-resume dark:text-darkgrey text-[16px] text-center font-normal leading-[24px] relative group-hover:opacity-85">
            View Github
          </span>
        </a>
      </div>
    </motion.div>
  );
};

export default Heroproject;
