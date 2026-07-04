import { motion } from "framer-motion";
import TextSpan from "../../components/TextSpan";
import useAnimationHook from "../../components/useAnimationHook";
import ResumeButton from "../../components/ResumeButton";
function Heroabout() {
  const controls = useAnimationHook();

  const header = "Hello, I'm".split("");
  const sentence = "Brian Azukaeme".split("");

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={controls}
      exit={{ opacity: 0, transition: { ease: "easeInOut" } }}
    >
      <span className="text-primary dark:text-gray font-[700] leading-[64px] text-[48px]">
        {header.map((letter, index) => {
          return (
            <TextSpan key={index}>
              {letter === " " ? "\u00A0" : letter}
            </TextSpan>
          );
        })}
      </span>

      <p className="name font-[700] leading-[64px] text-[48px] dark:text-white">
        {sentence.map((letter, index) => {
          return (
            <TextSpan key={index}>
              {letter === " " ? "\u00A0" : letter}
            </TextSpan>
          );
        })}
      </p>

      <p className="text-[16px] leading-[26px] text-para dark:text-gray word-break mt-[24px] w-[500px]">
        I am a{" "}
        <span className="text-secondary font-bold dark:text-white">
          Fullstack WordPress Developer and Support Engineer
        </span>{" "}
        with over 8 years of experience building, debugging, and securing
        complex web platforms. I specialize in{" "}
        <span className="text-secondary font-bold dark:text-white">
          headless CMS architectures
        </span>
        , pairing WordPress as a scalable content API with fast{" "}
        <span className="text-secondary font-bold dark:text-white">
          React and Next.js
        </span>{" "}
        frontends. My work spans edge infrastructure configuration,{" "}
        <span className="text-secondary font-bold dark:text-white">
          Cloudflare deployments
        </span>
        , technical SEO, and enterprise-level support engineering.
      </p>

      <div className="mt-[60px]">
        <ResumeButton />
      </div>
    </motion.div>
  );
}

export default Heroabout;
