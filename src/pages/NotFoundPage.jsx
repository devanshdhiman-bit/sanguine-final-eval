import PageHero from '../components/PageHero';
import Button from '../components/Button';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function NotFoundPage() {
  useDocumentTitle('Page not found');
  return (
    <>
      <PageHero center eyebrow="Error 404" title="We couldn’t find that page" lead="The link may be broken or the page may have moved.">
        <div className="hero-cta" style={{ justifyContent: 'center' }}>
          <Button to="/">Back to home</Button>
          <Button to="/donors" variant="ghost">Find a donor</Button>
        </div>
      </PageHero>
    </>
  );
}
