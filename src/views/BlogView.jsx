import Image from "next/image";
import { blogPosts } from "@/constants/blog";
import Chip from "@/components/Chip/Chip";
import Typography from "@/components/Typography/Typography";
import { withBasePath } from "@/lib/basePath";
import Footer from "@/components/Footer/Footer";
import JsonLd from "@/components/JsonLd/JsonLd";
import PageTitle from "@/components/PageTransition/PageTitle";
import TransitionLink from "@/components/PageTransition/TransitionLink";
import { blogJsonLd } from "@/lib/seo";
import "./views.css";

export default function BlogView() {
  return (
    <div className="view-page">
      <JsonLd data={blogJsonLd()} />
      <section className="blog section-container">
        <div className="page-header hero">
          <PageTitle noEndSpace title="99 WAYS" />
          <PageTitle noEndSpace title="TO BE" />
          <PageTitle title="INSPIRED" />
        </div>

        <div className="page-enter-fade">
        <div className="blog-list">
          {blogPosts.map((post) => (
            <TransitionLink
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="blog-card"
            >
              <div className="blog-card-media">
                <Image
                  src={withBasePath(post.image)}
                  alt=""
                  width={800}
                  height={600}
                  draggable={false}
                />
              </div>
              <Chip>{post.tag}</Chip>
              <Typography variant="headline-medium" className="blog-card-title">
                {post.title}
              </Typography>
              <Typography variant="body-medium" className="blog-card-date">
                {post.date}
              </Typography>
            </TransitionLink>
          ))}
        </div>

        <TransitionLink href="/contact" className="link-arrow blog-footer-link">
          Get in touch
        </TransitionLink>
        </div>
      </section>

      <Footer />
    </div>
  );
}
