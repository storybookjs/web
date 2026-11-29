import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import rehypePrettyCode from 'rehype-pretty-code';
import rehypeStringify from 'rehype-stringify';
import { rehypePrettyCodeOptions } from '../mdx/options';

/**
 * Highlights `code` with the site's code themes and returns the HTML: the same markup a fenced
 * code block gets in MDX. A missing language, or one the highlighter does not know, renders as
 * plain text.
 */
export async function highlightCode(code: string, lang = 'text'): Promise<string> {
  const result = await unified()
    .use(remarkParse)
    .use(remarkRehype)
    .use(rehypePrettyCode, rehypePrettyCodeOptions as never)
    .use(rehypeStringify)
    .process(`\`\`\`${lang}\n${code}\n\`\`\``);
  return String(result.value);
}
