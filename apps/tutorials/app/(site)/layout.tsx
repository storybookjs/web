import { Container } from '@repo/ui';
import { SiteHeader } from '../../components/site-header';

/** The sticky site header above the page column */
export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <SiteHeader />
      <Container>{children}</Container>
    </>
  );
}
