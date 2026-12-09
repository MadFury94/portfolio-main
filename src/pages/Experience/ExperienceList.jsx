import { useContent } from "../../content/ContentProvider";
import { motion } from "framer-motion";
import useAnimationHook from "../../components/useAnimationHook";

const typeColors = {
  "full-time": "bg-secondary dark:bg-white text-white dark:text-darkgrey",
  contract: "bg-primary dark:bg-gray text-white dark:text-darkgrey",
  freelance: "bg-secondary dark:bg-white text-white dark:text-darkgrey",
  "part-time": "bg-secondary dark:bg-white text-white dark:text-darkgrey",
  remote: "bg-secondary dark:bg-white text-white dark:text-darkgrey",
};

const formatDate = (dateStr) => {
  if (!dateStr) return "Present";
  const [year, month] = dateStr.split("-");
  return new Date(year, month - 1).toLocaleDateString("en-GB", {
    month: "short",
    year: "numeric",
  });
};

export const ExperienceTimeline = () => {
  const { experience: experienceData } = useContent();
  return (
    <div className="relative pl-4">
      {/* vertical line */}
      <div className="absolute left-0 top-2 bottom-2 w-0.5 bg-darkgrey dark:bg-white opacity-20" />

      <ul className="space-y-8">
        {experienceData.map(
          ({
            id,
            jobTitle,
            company,
            employmentType,
            isContract,
            startDate,
            endDate,
            isCurrent,
            location,
            description,
            skills,
          }) => {
            const label = isContract ? "Contract" : employmentType;
            const colorClass =
              typeColors[employmentType] || typeColors["full-time"];

            return (
              <li key={id} className="relative pl-6">
                {/* dot */}
                <span className="absolute left-[-5px] top-1.5 w-2.5 h-2.5 rounded-full bg-darkgrey dark:bg-white" />

                <div className="bg-white dark:bg-darkgrey shadow-md p-5 hover:scale-[1.01] transition-transform duration-300">
                  {/* header row */}
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-[16px] font-[700] text-black2 dark:text-white leading-[22px]">
                        {jobTitle}
                      </h3>
                      <p className="text-[14px] text-primary dark:text-gray mt-0.5">
                        {company}
                        {location && (
                          <span className="text-[12px] opacity-70">
                            {" "}
                            · {location}
                          </span>
                        )}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-1.5">
                      <span
                        className={`text-[11px] font-[600] uppercase tracking-wide px-2 py-0.5 ${colorClass}`}
                      >
                        {label}
                      </span>
                      <span className="text-[12px] text-primary dark:text-gray opacity-80">
                        {formatDate(startDate)} –{" "}
                        {isCurrent ? "Present" : formatDate(endDate)}
                      </span>
                    </div>
                  </div>

                  {/* description */}
                  <p className="text-[14px] leading-[22px] text-para dark:text-gray mt-3">
                    {description}
                  </p>

                  {/* skills tags */}
                  {skills && skills.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {skills.map((skill) => (
                        <span
                          key={skill}
                          className="text-[11px] font-[500] border border-darkgrey dark:border-white text-secondary dark:text-white px-2 py-0.5"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </li>
            );
          }
        )}
      </ul>
    </div>
  );
};

const ExperienceList = () => {
  const controls = useAnimationHook();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={controls}
      exit={{ opacity: 0, transition: { ease: "easeInOut" } }}
      className="max-w-[560px] w-full overflow-y-auto max-h-[80vh] pr-2"
    >
      <ExperienceTimeline />
    </motion.div>
  );
};

export default ExperienceList;
