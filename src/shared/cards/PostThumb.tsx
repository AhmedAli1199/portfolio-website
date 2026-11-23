import type { Post } from "@/content/blog";
import { PostCover } from "@/shared/graphics/Graphics";

/** Post cover: uses the `cover:` image from frontmatter if set, otherwise generated art. */
export default function PostThumb({ post, tall = false }: { post: Post; tall?: boolean }) {
  return (
    <div className="aa-cover-wrap anim-zoomin" style={tall ? { aspectRatio: "4 / 5" } : undefined}>
      {post.cover ? (
        <img src={post.cover} alt={post.title} className="w-100 h-100" style={{ objectFit: "cover" }} loading="lazy" />
      ) : (
        <PostCover title={post.title} category={post.category} />
      )}
    </div>
  );
}
