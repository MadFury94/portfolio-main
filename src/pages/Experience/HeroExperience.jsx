import { motion } from "framer-motion";
import TextSpan from "../../components/TextSpan";
import useAnimationHook from "../../components/useAnimationHook";
import ResumeButton from "../../components/ResumeButton";

const HeroExperience = () => {
  const header = "Where I've".split("");
  const sentence = "Worked &".split("");
  const word = "Shipped.".split("");
  const controls = useAnimationHook();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={controls}
      exit={{ opacity: 0, transition: { ease: "easeInOut" } }}
      className="max-w-[500px]"
    >
      <p className="text-primary dark:text-gray text-[48px] leading-[64px] font-[700]">
        {header.map((letter, index) => (
          <TextSpan key={index}>
            {letter === " " ? "\u00A0" : letter}
          </TextSpan>
        ))}
      </p>
      <p className="text-secondary dark:text-white text-[48px] leading-[64px] font-[700]">
        {sentence.map((letter, index) => (
          <TextSpan key={index}>
            {letter === " " ? "\u00A0" : letter}
          </TextSpan>
        ))}
      </p>
      <p className="text-secondary dark:text-white text-[48px] leading-[64px] font-[700]">
        {word.map((letter, index) => (
          <TextSpan key={index}>
            {letter === " " ? "\u00A0" : letter}
          </TextSpan>
        ))}
      </p>

      <p className="text-[16px] leading-[24px] dark:text-gray text-primary mt-[24px]">
        A timeline of{" "}
        <span className="text-secondary font-bold dark:text-white">
          full-time roles, contracts,
        </span>{" "}
        and{" "}
        <span className="text-secondary font-bold dark:text-white">
          freelance engagements
        </span>{" "}
        across{" "}
        <span className="text-secondary font-bold dark:text-white">
          8+ years
        </span>{" "}
        of building headless CMS platforms, WordPress support, and edge
        infrastructure.
      </p>

      <div className="mt-[32px]">
        <ResumeButton />
      </div>
    </motion.div>
  );
};

export default HeroExperience;
