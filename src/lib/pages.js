import HomeView from "@/views/HomeView";
import ProjectsView from "@/views/ProjectsView";
import ProjectDetailView from "@/views/ProjectDetailView";
import ServicesView from "@/views/ServicesView";
import BlogView from "@/views/BlogView";
import BlogDetailView from "@/views/BlogDetailView";
import ContactView from "@/views/ContactView";
import { blogPosts } from "@/constants/blog";
import { projects } from "@/constants";

const projectPages = Object.fromEntries(
  projects.map((project) => [
    `/projects/${project.slug}`,
    {
      component: ProjectDetailView,
      title: project.title,
      project,
    },
  ])
);

const blogPages = Object.fromEntries(
  blogPosts.map((post) => [
    `/blog/${post.slug}`,
    { component: BlogDetailView, title: post.title, post },
  ])
);

/** `theme: "dark"` switches the whole site to the dark palette while that page is active. */
export const PAGE_REGISTRY = {
  "/": { component: HomeView, title: "Home" },
  "/projects": { component: ProjectsView, title: "Projects" },
  ...projectPages,
  "/services": { component: ServicesView, title: "Services" },
  "/blog": { component: BlogView, title: "Blog" },
  ...blogPages,
  "/contact": { component: ContactView, title: "Contact", theme: "dark" },
};

export const PAGE_SLUGS = Object.keys(PAGE_REGISTRY);
