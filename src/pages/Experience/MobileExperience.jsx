import { motion } from "framer-motion";
import useAnimationHook from "../../components/useAnimationHook";
import ResumeButton from "../../components/ResumeButton";
import { ExperienceTimeline } from "./ExperienceList";

function MobileExperience() {
  const controls = useAnimationHook();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={controls}
      exit={{ opacity: 0, transition: { ease: "easeInOut" } }}
      className="mt-[32px] overflow-auto px-4"
    >
      <div className="grid justify-center items-center place-items-center text-center">
        <span className="text-primary dark:text-gray text-[24px] md:text-[35px] leading-[30px] md:leading-[50px] font-[700]">
          Where I've Worked &{" "}
          <p className="text-secondary dark:text-white">Shipped.</p>
        </span>

        <p className="text-[14px] md:text-[18px] leading-[24px] md:leading-[32px] text-para dark:text-gray word-break mt-[24px] md:w-[550px] w-[350px]">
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

        <div className="mt-[28px] flex items-center justify-center">
          <ResumeButton />
        </div>
      </div>

      <div className="mt-[40px] pb-10 w-full max-w-[600px] mx-auto">
        <ExperienceTimeline />
      </div>
    </motion.div>
  );
}

export default MobileExperience;
