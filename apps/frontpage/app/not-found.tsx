import { Footer, Header, NotFound as NotFoundScreen } from '@repo/ui';
import { fetchGithubCount } from '@repo/utils';

export default async function NotFound() {
  const { number: githubCount } = await fetchGithubCount();

  return (
    <div>
      <Header
        algoliaApiKey={process.env.NEXT_PUBLIC_ALGOLIA_API_KEY!}
        githubCount={githubCount}
      />
      <NotFoundScreen
        algoliaApiKey={process.env.NEXT_PUBLIC_ALGOLIA_API_KEY!}
      />
      <Footer />
    </div>
  );
}
