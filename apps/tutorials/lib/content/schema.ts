import { z } from 'zod';

const person = z
  .object({
    /** Avatar URL */
    src: z.string(),
    name: z.string(),
    /** Role or affiliation, shown under the name */
    detail: z.string(),
  })
  .strict();

export const guideFrontmatterSchema = z
  .object({
    title: z.string(),
    description: z.string(),
    heroDescription: z.string(),
    overview: z.string(),
    /** Position on the index page, ascending */
    order: z.number(),
    themeColor: z.string(),
    /** Chapter slugs in reading order */
    toc: z.array(z.string()),
    themeGradientName: z.string().optional(),
    isNew: z.boolean().optional(),
    heroAnimationName: z.string().nullable().optional(),
    coverImagePath: z.string().optional(),
    thumbImagePath: z.string().optional(),
    codeGithubUrl: z.string().optional(),
    contributorCount: z.string().optional(),
    authors: z.array(person).optional(),
    contributors: z.array(person).optional(),
    twitterShareText: z.string().optional(),
    /** Draft guides are left out of production builds */
    draft: z.boolean().optional(),
  })
  .strict();

export const chapterFrontmatterSchema = z
  .object({
    title: z.string(),
    description: z.string(),
    /** Shorter title for the table of contents */
    tocTitle: z.string().optional(),
    /**
     * Commit of the guide's code repository that matches the end of the
     * chapter. It must be quoted: YAML reads some hashes, such as `1234567`
     * or `1e57605`, as numbers, which are rejected rather than turned back
     * into a string that may not be the hash.
     */
    commit: z.string().optional(),
    /**
     * Branch of the guide's code repository that matches the end of the
     * chapter, in place of `commit`. Like `commit`, a value YAML reads as a
     * number is rejected.
     */
    branch: z.string().optional(),
  })
  .strict()
  .refine((frontmatter) => !(frontmatter.commit && frontmatter.branch), {
    message: 'Set either a commit or a branch, not both',
    path: ['branch'],
  });

export type GuideFrontmatter = z.output<typeof guideFrontmatterSchema>;
export type ChapterFrontmatter = z.output<typeof chapterFrontmatterSchema>;
