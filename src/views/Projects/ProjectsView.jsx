import { FiFilm, FiCpu, FiActivity, FiPackage, FiWind, FiMap, FiUsers, FiBookOpen } from 'react-icons/fi';
import React, { useState, useEffect, useRef } from 'react';
import { projectsData } from '../../data/index.js';
import { SkillBadge } from '../../components/skills/SkillBadge.jsx';
import './ProjectsView.css';

const projectLinkLabels = {
  github: {
    card: 'GitHub →',
    modal: 'View on GitHub →'
  },
  gitlab: {
    card: 'GitLab →',
    modal: 'View on GitLab →'
  },
  website: {
    card: 'Live Site →',
    modal: 'Visit Live Site →'
  },
  interactive: {
    card: 'Live Demo →',
    modal: 'Open Live Demo →'
  },
  demo: {
    card: 'YouTube Demo →',
    modal: 'Watch Demo →'
  }
};

const getProjectLinkLabel = (type, context) => (
  projectLinkLabels[type]?.[context] ?? 'Open Link →'
);

// ==========================================
// 1. PROJECT CARD COMPONENT
// ==========================================
const symbols = { 1: FiFilm, 2: FiCpu, 3: FiActivity, 9: FiPackage, 6: FiWind, 5: FiMap, 4: FiUsers, 8: FiBookOpen };

const ProjectCard = ({ project, onClick }) => (
  <article
    className={`project-card ${project.featured ? 'featured' : ''}`}
    onClick={event => {
      event.currentTarget.querySelector('.project-title button').focus({preventScroll:true});
      onClick(project);
    }}
  >
    <div className="project-header">

      {React.createElement(symbols[project.id] ?? FiCpu, { className: "project-symbol", "aria-hidden": true })}
      <div className="project-categories">
        {project.categories.map((cat, idx) => (
          <span key={cat}>
            <span className="category-name">{cat}</span>
            {idx < project.categories.length - 1 && <span className="category-dot">•</span>}
          </span>
        ))}
      </div>
    </div>

    <h3 className="project-title">
      <button aria-haspopup="dialog">
        {project.title}<span aria-hidden="true"> &#8599;</span>
      </button>
    </h3>
    <p className="project-description">{project.description}</p>

    <div className="project-tech">
      {project.tech.map((tech) => (
        <SkillBadge key={tech} className="tech-tag" name={tech} />
      ))}
    </div>
    <div className="project-meta-row">
      <div className="project-links" onClick={(e) => e.stopPropagation()}>
        {project.sourceNote && <span className="project-source-note">{project.sourceNote}</span>}
        {project.links.map((link) => (
          <a
            key={link.type}
            href={link.url}
            className={`project-link ${link.type}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {getProjectLinkLabel(link.type, 'card')}
          </a>
        ))}
      </div>

      {project.featured && (
        <div className="project-status featured-project">
          Featured Project
        </div>
      )}
    </div>
  </article>
);

// ==========================================
// 2. PROJECT MODAL COMPONENT
// ==========================================
const ProjectModal = ({ project, onClose }) => {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const dismiss = () => {
    ref.current.close();
    onClose();
  };
  const interactive = project.links.find(link => link.type === 'interactive' && link.embed !== false);

  return (
    <dialog ref={ref} className="project-dialog" onCancel={dismiss}
      aria-labelledby="project-modal-title" onClick={e => { if (e.target === e.currentTarget) dismiss() }}>
      <div className="modal-content">

        <div className="modal-close-position">
          <button className="modal-close" onClick={dismiss} aria-label="Close project details">×</button>
        </div>

        <div className="modal-header">
          <div className="modal-categories">
            {project.categories.map((cat, idx) => (
              <span key={cat}>
                <span className="modal-category">{cat}</span>
                {idx < project.categories.length - 1 && <span className="category-dot">•</span>}
              </span>
            ))}
          </div>
        </div>

        <h2 className="modal-title" id="project-modal-title">{project.title}</h2>

        <div className="modal-body">
          <div className="modal-section">
            <h3 className="modal-section-title">Challenge</h3>
            <p className="modal-text">{project.details.challenge}</p>
          </div>

          <div className="modal-section">
            <h3 className="modal-section-title">Solution</h3>
            <p className="modal-text">{project.details.solution}</p>
          </div>

          <div className="modal-section">
            <h3 className="modal-section-title">Key Features</h3>
            <ul className="modal-list">
              {project.details.features.map((feature, idx) => (
                <li key={idx} className="modal-list-item">
                  <span className="list-bullet">→</span> {feature}
                </li>
              ))}
            </ul>
          </div>

          <div className="modal-section">
            <h3 className="modal-section-title">Outcome</h3>
            <p className="modal-text outcome">{project.details.outcome}</p>
          </div>
          {interactive && (
            <section className="modal-section">
              <h3 className="modal-section-title">Interactive Demo</h3>
              <iframe
                className="project-demo-frame"
                src={interactive.url}
                title="HeartCare interactive iPhone demo"
                loading="lazy"
              />
            </section>
          )}
        </div>

        <div className="modal-footer">
          <div className="modal-tech">
            {project.tech.map((tech) => (
              <SkillBadge key={tech} className="modal-tech-tag" name={tech} />
            ))}
          </div>

          <div className="modal-links">
            {project.sourceNote && <span className="project-source-note">{project.sourceNote}</span>}
            {project.links.map((link) => (
              <a
                key={link.type}
                href={link.url}
                className={`modal-link ${link.type}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {getProjectLinkLabel(link.type, 'modal')}
              </a>
            ))}
          </div>
        </div>

      </div>
    </dialog>
  );
};

// ==========================================
// 3. MAIN VIEW COMPONENT
// ==========================================
export const ProjectsView = () => {
  const [selectedProject, setSelectedProject] = useState(null);
  const projectSections = [
    {
      id: 'quality',
      title: 'Quality Engineering / Testing',
      description: 'Focused projects demonstrating browser automation, unit testing, test design and repeatable CI workflows.'
    },
    {
      id: 'development',
      title: 'Software Development',
      description: 'Mobile, backend and full-stack systems built through university, hackathon and client project work.'
    }
  ];



  return (
    <div className="projects-container animate-view">

      <div className="projects-header-comment">
        // projects.js
      </div>
      <h1 className="projects-title">Projects</h1>
      {projectSections.map((section) => (
        <section className="project-section" key={section.id} aria-labelledby={`${section.id}-projects-title`}>
          <div className="project-section-header">
            <h2 id={`${section.id}-projects-title`} className="project-section-title">{section.title}</h2>
            <p className="project-section-description">{section.description}</p>
          </div>
          <div className="projects-grid">
            {projectsData
              .filter((project) => project.projectArea === section.id)
              .map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onClick={setSelectedProject}
                />
              ))}
          </div>
        </section>
      ))}

      {/* Render the extracted Modal component */}
      {selectedProject && <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />}

    </div>
  );
};
