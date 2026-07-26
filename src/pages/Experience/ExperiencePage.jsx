import HeroExperience from "./HeroExperience";
import ExperienceList from "./ExperienceList";

const ExperiencePage = () => {
  return (
    <div className="flex items-center justify-center h-full gap-5 px-12">
      <HeroExperience />
      <ExperienceList />
    </div>
  );
};

export default ExperiencePage;
