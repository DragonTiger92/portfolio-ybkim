import type { CollectionEntry } from "astro:content";

export type ProjectReviewLink = CollectionEntry<"projects">["data"]["links"][number];

export function getProjectReviewLinks(links: ProjectReviewLink[], showsProjectDemos: boolean) {
  const visibleLinks = showsProjectDemos ? links : links.filter((link) => !link.isDeploymentDemo);
  return { visibleLinks, showDemoNotice: visibleLinks.length < links.length };
}
