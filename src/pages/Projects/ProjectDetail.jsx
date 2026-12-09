import React from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useContent } from "../../content/ContentProvider";
import useAnimationHook from "../../components/useAnimationHook";

const Section = ({ label, children }) => (
  <div className="project-detail-section">
    <p className="project-detail-label">{label}</p>
    <div className="project-detail-body">{children}</div>
  </div>
);

const ProjectDetail = () => {
  const { id } = useParams();
  const { projects = [], posts = [] } = useContent();
  const controls = useAnimationHook();

  const project = projects.find((p) => p.id === id);
  const relatedPosts = posts.filter(
    (p) => p.projectId === id && p.published !== false
  );

  if (!project) {
    return (
      <motion.div
        className="project-detail-page dark:text-white"
        initial={{ opacity: 0 }}
        animate={controls}
        exit={{ opacity: 0, transition: { ease: "easeInOut" } }}
      >
        <Link
          to="/projects"
          className="project-detail-back dark:text-gray"
        >
          ← Back to projects
        </Link>
        <h1 className="dark:text-white mt-8">Project not found.</h1>
      </motion.div>
    );
  }

  const stack = project.technologies
    ? project.technologies.split(",").map((s) => s.trim())
    : [];

  return (
    <motion.div
      className="project-detail-page dark:text-white"
      initial={{ opacity: 0 }}
      animate={controls}
      exit={{ opacity: 0, transition: { ease: "easeInOut" } }}
    >
      {/* Back */}
      <Link to="/projects" className="project-detail-back dark:text-gray">
        ← Projects
      </Link>

      {/* Header */}
      <div className="project-detail-header">
        <p className="project-detail-category dark:text-gray">
          {project.category}
        </p>
        <h1 className="project-detail-title dark:text-white">
          {project.title}
        </h1>
        <p className="project-detail-description dark:text-gray">
          {project.description}
        </p>

        {/* Meta row */}
        <div className="project-detail-meta">
          {project.role && (
            <div>
              <span className="project-detail-meta-label dark:text-gray">Role</span>
              <span className="dark:text-white">{project.role}</span>
            </div>
          )}
          {stack.length > 0 && (
            <div>
              <span className="project-detail-meta-label dark:text-gray">Stack</span>
              <div className="project-detail-tags">
                {stack.map((t) => (
                  <span key={t} className="project-detail-tag dark:border-darkgrey dark:text-gray">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}
          <div className="project-detail-links">
            {project.viewLink && (
              <a
                href={project.viewLink}
                target="_blank"
                rel="noopener noreferrer"
                className="relative group text-center px-5 py-2 font-bold text-[13px]"
              >
                <span className="absolute inset-0 border-2 border-darkgrey dark:border-white translate-y-1 translate-x-1 transition duration-300 ease-out group-hover:translate-y-0 group-hover:translate-x-0"></span>
                <span className="absolute inset-0 bg-darkgrey dark:bg-white"></span>
                <span className="text-resume dark:text-darkgrey relative">
                  View live ↗
                </span>
              </a>
            )}
            {project.codeLink && (
              <a
                href={project.codeLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[13px] font-semibold dark:text-gray border border-darkgrey dark:border-gray px-5 py-2 hover:opacity-75 transition-opacity"
              >
                Source code
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Cover image */}
      {project.imageUrl && (
        <div className="project-detail-cover">
          <img
            src={project.imageUrl}
            alt={project.title}
            loading="lazy"
          />
          {project.imageCaption && (
            <p className="project-detail-caption dark:text-gray">
              {project.imageCaption}
            </p>
          )}
        </div>
      )}

      {/* Case study sections */}
      <div className="project-detail-content">
        {project.problem && (
          <Section label="The problem">
            <p className="dark:text-gray">{project.problem}</p>
          </Section>
        )}
        {project.approach && (
          <Section label="The approach">
            <p className="dark:text-gray">{project.approach}</p>
          </Section>
        )}
        {project.implementation && (
          <Section label="Implementation">
            <p className="dark:text-gray whitespace-pre-line">
              {project.implementation}
            </p>
          </Section>
        )}
        {project.architecture && (
          <Section label="Architecture">
            <p className="dark:text-gray whitespace-pre-line font-mono text-[13px] leading-relaxed">
              {project.architecture}
            </p>
          </Section>
        )}
        {project.decisions && (
          <Section label="Key decisions">
            <p className="dark:text-gray">{project.decisions}</p>
          </Section>
        )}
        {project.contribution && (
          <Section label="My contribution">
            <p className="dark:text-gray">{project.contribution}</p>
          </Section>
        )}
        {project.evidence && (
          <Section label="Evidence">
            <p className="dark:text-gray">{project.evidence}</p>
          </Section>
        )}
      </div>

      {/* Related journal posts */}
      {relatedPosts.length > 0 && (
        <div className="project-detail-journal">
          <p className="project-detail-label">From the journal</p>
          <div className="notes-grid mt-4">
            {relatedPosts.map((post) => (
              <article key={post.id} className="note-card">
                <div className="note-meta">
                  <span className={"note-status " + post.status}>
                    {post.status === "note"
                      ? "Engineering note"
                      : post.status === "in-progress"
                      ? "Work in progress"
                      : "Completed"}
                  </span>
                  <time dateTime={post.date}>
                    {new Date(post.date + "T12:00:00Z").toLocaleDateString(
                      "en-GB",
                      { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }
                    )}
                  </time>
                </div>
                <h2 className="dark:text-white">
                  <Link to={"/journal/" + post.id}>{post.title}</Link>
                </h2>
                <p>{post.summary}</p>
                <Link className="dark:text-gray" to={"/journal/" + post.id}>
                  Read the article →
                </Link>
              </article>
            ))}
          </div>
          <Link
            to={"/journal?project=" + id}
            className="project-detail-journal-link dark:text-gray"
          >
            All journal entries for this project →
          </Link>
        </div>
      )}

      {/* Footer nav */}
      <div className="project-detail-footer">
        <Link to="/projects" className="dark:text-gray">
          ← Back to all projects
        </Link>
        <Link to="/journal" className="dark:text-gray">
          Visit the journal →
        </Link>
      </div>
    </motion.div>
  );
};

export default ProjectDetail;
