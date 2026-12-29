import { Container, NotFound } from '@repo/ui';
import { SiteHeader } from '../components/site-header';

export default function NotFoundPage() {
  return (
    <>
      <SiteHeader />
      <Container>
        <NotFound algoliaApiKey={process.env.NEXT_PUBLIC_ALGOLIA_API_KEY!} />
      </Container>
    </>
  );
}
