import React from "react";
import { IoLogoHtml5 } from "react-icons/io";
import { ImGit } from "react-icons/im";
import { TbBrandNextjs } from "react-icons/tb";
import { SiTypescript, SiTailwindcss, SiPhp, SiWordpress, SiCloudflare } from "react-icons/si";
import { IoLogoSass } from "react-icons/io";
import { FaReact } from "react-icons/fa";
import { DiCss3Full, DiJavascript1 } from "react-icons/di";
import { motion } from "framer-motion";
import useAnimationHook from "../../components/useAnimationHook";
import { data } from "./Skills";
import ResumeButton from "../../components/ResumeButton";
function MobileSkills() {
  const controls = useAnimationHook();

  const data = [
    {
      id: 1,
      icons: <FaReact />,
      text: "React",
      color: "#60DAFB",
    },
    {
      id: 2,
      icons: <TbBrandNextjs />,
      text: "Next.js",
      color: "#111",
    },
    {
      id: 3,
      icons: <SiWordpress />,
      text: "WordPress",
      color: "#2995BE",
    },
    {
      id: 4,
      icons: <SiPhp />,
      text: "PHP",
      color: "#8892BE",
    },
    {
      id: 5,
      icons: <SiTypescript />,
      text: "TypeScript",
      color: "#3074C0",
    },
    {
      id: 6,
      icons: <DiJavascript1 />,
      text: "JavaScript",
      color: "#F7DF1E",
    },
    {
      id: 7,
      icons: <SiTailwindcss />,
      text: "Tailwind",
      color: "#07B7D4",
    },
    {
      id: 8,
      icons: <SiCloudflare />,
      text: "Cloudflare",
      color: "#F48120",
    },
    {
      id: 9,
      icons: <IoLogoHtml5 />,
      text: "HTML5",
      color: "#F16529",
    },
    {
      id: 10,
      icons: <DiCss3Full />,
      text: "CSS3",
      color: "#2965F1",
    },
    {
      id: 11,
      icons: <IoLogoSass />,
      text: "Sass",
      color: "#C76494",
    },
    {
      id: 12,
      icons: <ImGit />,
      text: "Git",
      color: "#F05032",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={controls}
      exit={{ opacity: 0, transition: { ease: "easeInOut" } }}
      className="mt-[32px] overflow-auto"
    >
      <div className="grid justify-center items-center place-items-center text-center">
        <span className="text-primary dark:text-gray text-[24px] md:text-[35px] leading-[30px] md:leading-[50px] font-[700]">
          I build with{" "}
          <p className="text-secondary dark:text-white">
            Headless CMS, React and Edge Tech.
          </p>
        </span>

        <p className="text-[14px] md:text-[20px] leading-[24px] md:leading-[35px] text-para dark:text-gray word-break mt-[24px] md:w-[550px] w-[350px] whitespace-no-wrap">
          Here are the{" "}
          <span className="text-secondary font-bold dark:text-white">
            tools and technologies
          </span>{" "}
          I have used across{" "}
          <span className="text-secondary font-bold dark:text-white">
            professional,
          </span>{" "}
          personal, and{" "}
          <span className="text-secondary font-bold dark:text-white">
            open source
          </span>{" "}
          work. From headless WordPress APIs to{" "}
          <span className="text-secondary font-bold dark:text-white">
            Cloudflare edge deployments
          </span>{" "}
          and modern React frontends.
        </p>

        <div className="mt-[28px] flex items-center justify-center">
          <ResumeButton />
        </div>
      </div>

      <SkillsData />
    </motion.div>
  );
}

export default MobileSkills;

export const SkillsData = () => {
  return (
    <div className="flex justify-center items-center mt-[40px] lg:mt-[0] pb-5">
      <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-2 gap-x-[24px] space-y-3">
        {data.map(({ id, icons, text, color }) => (
          <li
            id={id}
            key={id}
            className="w-[163px] h-[77px] mt-3 bg-white dark:bg-darkgrey flex justify-center items-center  hover:scale-95 shadow-md transition-all duration-300"
          >
            <div className="flex gap-[16px] justify-between items-center">
              <span className="w-[35px] h-[35px] flex items-center">
                {React.cloneElement(icons, { color: color, size: 24 })}
              </span>
              <p className="flex justify-center items-center text-[14px] text-black2 dark:text-white leading-[19px]">
                {text}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};
