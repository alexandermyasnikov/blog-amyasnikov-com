import type { CollectionEntry } from "astro:content";
import { postFilter } from "./postFilter";
import { slugifyAll, slugifyStr } from "./slugify";

type Tag = {
  tag: string;
  tagName: string;
  count: number;
};

/**
 * Builds a de-duplicated, sorted tag list from posts.
 *
 * - Drafts and scheduled posts are excluded via `postFilter()`
 * - `tag` is the slug used in URLs; `tagName` is the original label for display
 * - Uniqueness is based on the slug (so differently-cased labels collapse)
 * - `count` is the number of visible posts with that tag, descending
 */
export function getUniqueTags(posts: CollectionEntry<"posts">[]) {
  const visiblePosts = posts.filter(postFilter);
  const tags: Tag[] = visiblePosts
    .flatMap(post => post.data.tags)
    .map(tag => ({ tag: slugifyStr(tag), tagName: tag }))
    .filter(
      (value, index, self) =>
        self.findIndex(tag => tag.tag === value.tag) === index
    )
    .map(({ tag, tagName }) => ({
      tag,
      tagName,
      count: visiblePosts.filter(({ data }) =>
        slugifyAll(data.tags).includes(tag)
      ).length,
    }))
    .sort(
      (tagA, tagB) =>
        tagB.count - tagA.count || tagA.tag.localeCompare(tagB.tag)
    );
  return tags;
}
