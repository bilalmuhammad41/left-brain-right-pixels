import { blogPosts } from "@/constants/blog";
import { blogPostMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = blogPosts.find((item) => item.slug === slug);
  if (!post) return {};
  return blogPostMetadata(post);
}

export default function BlogPostPage() {
  return null;
}
