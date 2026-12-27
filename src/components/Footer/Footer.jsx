"use client";

import Button from "@/components/Button/Button";
import FluidText from "@/components/FluidText/FluidText";
import TransitionLink from "@/components/PageTransition/TransitionLink";
import { NavItems } from "@/constants";
import { CONTACT_EMAIL, SITE_URL, profile, socials } from "@/constants/profile";
import { scrollToTop } from "@/lib/gsap";
import "./Footer.css";

const siteLabel = SITE_URL.replace(/^https?:\/\//, "");
// The "Say Hello" button already leads to the contact page.
const sitemapItems = NavItems.filter((item) => item.link !== "/contact");

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="section-container site-footer-inner">
        <div className="site-footer-lower">
          <div className="site-footer-groups">
            <nav aria-label="Sitemap">
              <ul className="site-footer-list">
                {sitemapItems.map((item) => (
                  <li key={item.link}>
                    <TransitionLink href={item.link}>{item.title}</TransitionLink>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Elsewhere">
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
            </nav>
          </div>

          <div className="site-footer-about">
            <p>
              I am a creative software developer based in Karachi, Pakistan and remotely
              accessible from virtually anywhere.
              <br />
             
            </p>
            <p>A project? Crazy thought? or just feel like chatting?</p>

            <Button href="/contact" color="var(--primary)">
              Say Hello
            </Button>

            <a
              className="site-footer-email"
              href={`mailto:${CONTACT_EMAIL}`}
              data-cursor="-exclusion"
            >
              {CONTACT_EMAIL}
            </a>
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
