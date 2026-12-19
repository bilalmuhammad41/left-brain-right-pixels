"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  FacebookIcon,
  LinkIcon,
  LinkedinIcon,
  TwitterIcon,
} from "lucide-animated";
import Chip from "@/components/Chip/Chip";
import Footer from "@/components/Footer/Footer";
import TransitionLink from "@/components/PageTransition/TransitionLink";
import Typography from "@/components/Typography/Typography";
import { blogPosts } from "@/constants/blog";
import { absoluteUrl } from "@/constants/profile";
import { withBasePath } from "@/lib/basePath";
import { getScrollSmoother } from "@/lib/gsap";
import "./BlogDetailView.css";
import "./views.css";

const shareTargets = [
  {
    label: "Share on Facebook",
    Icon: FacebookIcon,
    href: (url) => `https://www.facebook.com/sharer/sharer.php?u=${url}`,
  },
  {
    label: "Share on LinkedIn",
    Icon: LinkedinIcon,
    href: (url) => `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
  },
  {
    label: "Share on X",
    Icon: TwitterIcon,
    href: (url, title) =>
      `https://twitter.com/intent/tweet?url=${url}&text=${title}`,
  },
];

function scrollToSection(event, id) {
  event.preventDefault();
  const el = document.getElementById(id);
  if (!el) return;
  const smoother = getScrollSmoother();
  if (smoother) smoother.scrollTo(el, true, "top 100px");
  else el.scrollIntoView({ behavior: "smooth", block: "start" });
}

export default function BlogDetailView({ post }) {
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef(null);

  useEffect(() => () => clearTimeout(copyTimer.current), []);

  if (!post) return null;

  const related = blogPosts.filter((item) => item.slug !== post.slug);
  const url = encodeURIComponent(absoluteUrl(`/blog/${post.slug}`));
  const title = encodeURIComponent(post.title);
  const sectionId = (index) => `${post.slug}-section-${index}`;

  const copyLink = async () => {
    const link = absoluteUrl(`/blog/${post.slug}`);
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      const input = document.createElement("textarea");
      input.value = link;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      input.remove();
    }
    setCopied(true);
    clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="view-page">
      <header className="blog-detail-hero section-container">
        <div className="blog-detail-meta">
          <Chip>{post.tag}</Chip>
          <Typography variant="label-medium" className="blog-detail-date">
            {post.date}
          </Typography>
        </div>
        <Typography variant="display-large" as="h1" className="blog-detail-title">
          {post.title}
        </Typography>
        <div className="blog-detail-cover page-enter-fade">
          <Image
            src={withBasePath(post.image)}
            alt=""
            width={1600}
            height={900}
            draggable={false}
            priority
          />
        </div>
      </header>

      <div className="blog-detail-body section-container">
        <nav className="blog-detail-toc" aria-label="Table of contents">
          {post.sections.map((section, index) => (
            <a
              key={section.heading}
              href={`#${sectionId(index)}`}
              onClick={(event) => scrollToSection(event, sectionId(index))}
            >
              <Typography variant="title-large" as="span">
                {section.heading}
              </Typography>
            </a>
          ))}
        </nav>

        <article className="blog-detail-article">
          <Typography variant="body-large" className="blog-detail-lead">
            {post.excerpt}
          </Typography>
          {post.sections.map((section, index) => (
            <section key={section.heading} id={sectionId(index)}>
              <Typography variant="headline-large" as="h2">
                {section.heading}
              </Typography>
              {section.paragraphs.map((paragraph) => (
                <Typography key={paragraph} variant="body-large">
                  {paragraph}
                </Typography>
              ))}
            </section>
          ))}
        </article>

        <aside className="blog-detail-aside">
          <Typography variant="title-large" as="h2">
            Related Posts
          </Typography>
          <div className="blog-detail-related">
            {related.map((item) => (
              <TransitionLink
                key={item.slug}
                href={`/blog/${item.slug}`}
                className="blog-detail-related-item"
              >
                <span className="blog-detail-related-media">
                  <Image
                    src={withBasePath(item.image)}
                    alt=""
                    width={160}
                    height={160}
                    draggable={false}
                  />
                </span>
                <Typography variant="body-large" as="span">
                  {item.title}
                </Typography>
              </TransitionLink>
            ))}
          </div>

          <Typography variant="title-large" as="h2">
            Share
          </Typography>
          <div className="blog-detail-share">
            <button
              type="button"
              aria-label={copied ? "Link copied" : "Copy link"}
              title={copied ? "Link copied" : "Copy link"}
              onClick={copyLink}
            >
              <LinkIcon size={18} animateOnHover />
            </button>
            {shareTargets.map((target) => (
              <a
                key={target.label}
                href={target.href(url, title)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={target.label}
              >
                <target.Icon size={18} animateOnHover />
              </a>
            ))}
          </div>
        </aside>
      </div>

      <Footer />
    </div>
  );
}
