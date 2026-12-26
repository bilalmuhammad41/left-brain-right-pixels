import { services } from "@/constants";
import Chip from "@/components/Chip/Chip";
import Footer from "@/components/Footer/Footer";
import JsonLd from "@/components/JsonLd/JsonLd";
import PageTitle from "@/components/PageTransition/PageTitle";
import Image from "next/image";
import { typographyClass } from "@/components/Typography/Typography";
import { withBasePath } from "@/lib/basePath";
import TransitionLink from "@/components/PageTransition/TransitionLink";
import { servicesJsonLd } from "@/lib/seo";
import "@/sections/Skills/Skills.css";
import "./views.css";

export default function ServicesView() {
  return (
    <div className="view-page">
      <JsonLd data={servicesJsonLd()} />
      <section className="skills section-container">
        <div className="page-header hero">
          <PageTitle title="SERIOUS" />
          <PageTitle title="SKILLS ONLY" />
        </div>

        <div className="skills-grid">
          {services.map((service) => (
            <article key={service.title} className="skill-card">
              <div className="skill-card-media">
                <Image
                  src={withBasePath(service.media)}
                  alt=""
                  width={800}
                  height={800}
                  draggable={false}
                />
              </div>
              <div className="skill-card-copy">
                <Chip className="page-enter-chip">{service.tags[0]}</Chip>
                <PageTitle
                  as="h3"
                  title={service.title}
                  variant="headline-large"
                  className="skill-card-title"
                />
                <p className={`skill-card-desc page-enter-lines ${typographyClass("body-large")}`}>
                  {service.description}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div className="skills-footer">
          <TransitionLink href="/projects" className="link-arrow">
            View all projects
          </TransitionLink>
        </div>
      </section>

      <Footer />
    </div>
  );
}
