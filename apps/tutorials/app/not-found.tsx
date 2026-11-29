import { NotFound } from '@repo/ui';

export default function NotFoundPage() {
  return <NotFound algoliaApiKey={process.env.NEXT_PUBLIC_ALGOLIA_API_KEY!} />;
}
