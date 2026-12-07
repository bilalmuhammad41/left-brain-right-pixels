"use client";

import Button from "@/components/Button/Button";
import FluidText from "@/components/FluidText/FluidText";
import TransitionLink from "@/components/PageTransition/TransitionLink";
import Typography from "@/components/Typography/Typography";
import { NavItems } from "@/constants";
import { SITE_URL, profile, socials } from "@/constants/profile";
import { scrollToTop } from "@/lib/gsap";
import "./Footer.css";

const siteLabel = SITE_URL.replace(/^https?:\/\//, "");

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="section-container site-footer-inner">
        <Typography variant="label-medium" as="p" className="site-footer-kicker">
          <span className="site-footer-dot" aria-hidden="true" />
          Not sure what your product needs?
        </Typography>

        <Typography variant="display-large" as="h2" className="site-footer-title">
          Let&apos;s figure it out <span className="site-footer-title-accent">together.</span>
        </Typography>

        <Button href="/contact" color="var(--primary)">
          Book a free discovery call
        </Button>

        <div className="site-footer-lower">
          <div>
            <Typography variant="label-medium" as="p" className="site-footer-label">Sitemap</Typography>
            <ul className="site-footer-list">
              {NavItems.map((item) => (
                <li key={item.link}>
                  <TransitionLink href={item.link}>{item.title}</TransitionLink>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <Typography variant="label-medium" as="p" className="site-footer-label">Elsewhere</Typography>
            <ul className="site-footer-list">
              {socials.map((item) => (
                <li key={item.link}>
                  <a
                    href={item.link}
                    target="_blank"
                    rel="me noopener noreferrer"
                    data-cursor="-exclusion"
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <Button
            icon
            color="var(--bg-elevated)"
            hoverColor="var(--dark-color)"
            className="site-footer-top"
            aria-label="Back to top"
            data-cursor="-exclusion"
            onClick={() => scrollToTop(false)}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path
                d="M8 12.5V3.5M8 3.5L3.5 8M8 3.5L12.5 8"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Button>
        </div>

        <div className="site-footer-fluid-scale">
          <FluidText text="MBILAL" className="site-footer-fluid" />
        </div>

        <div className="site-footer-bar">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <span>{siteLabel}</span>
          <span>With taste</span>
        </div>
      </div>
    </footer>
  );
}
