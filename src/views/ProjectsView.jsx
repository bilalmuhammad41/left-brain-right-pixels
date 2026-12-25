import { projects } from "@/constants";
import Footer from "@/components/Footer/Footer";
import JsonLd from "@/components/JsonLd/JsonLd";
import PageTitle from "@/components/PageTransition/PageTitle";
import TransitionLink from "@/components/PageTransition/TransitionLink";
import Typography from "@/components/Typography/Typography";
import { withBasePath } from "@/lib/basePath";
import { getProjectDetailSlug } from "@/lib/projects";
import { projectsJsonLd } from "@/lib/seo";
import "@/sections/Projects/Projects.css";
import "./views.css";

const projectCursorArrow =
  '<svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M9 7h8v8"/></svg>';

export default function ProjectsView() {
  return (
    <div className="view-page">
      <JsonLd data={projectsJsonLd()} />
      <section className="projects section-container">
        <div className="page-header hero">
          <PageTitle title="MY" />
          <PageTitle title="GAME" />
        </div>

        <div className="page-enter-fade">
          <div className="projects-list">
            {projects.map((project, index) => (
              <TransitionLink
                key={project.slug}
                href={getProjectDetailSlug(project)}
                className="project-card"
                data-cursor="-view"
                data-cursor-text={projectCursorArrow}
              >
                <div className="project-card-visual">
                  <div className="project-card-placeholder">
                    {project.thumbnail ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        className="project-card-image"
                        src={withBasePath(project.thumbnail.src)}
                        alt={project.thumbnail.alt ?? ""}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                      />
                    ) : (
                      <span className="project-card-index">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    )}
                  </div>
                </div>
                <div className="project-card-info">
                  <Typography
                    variant="headline-small"
                    as="h3"
                    className="project-card-title"
                  >
                    <strong>{project.title}</strong>
                    <span className="project-card-dash"> - </span>
                    <span className="project-card-headline">
                      {project.description}
                    </span>
                  </Typography>
                </div>
              </TransitionLink>
            ))}
          </div>

          <div className="projects-footer">
            <TransitionLink href="/contact" className="link-arrow">
              Get in touch
            </TransitionLink>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
