import { Link } from 'react-router';

export default function NotFound() {
  return (
    <section className="container-content py-24">
      <h1 className="text-2xl">Page not found</h1>
      <p className="mt-4 text-ink-soft">This address does not match any page in ANVIKSHA.</p>
      <p className="mt-6">
        <Link to="/" className="font-medium text-ink underline">
          Return to the home page
        </Link>
      </p>
    </section>
  );
}
