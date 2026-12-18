import { Link, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { applyRouteSeo } from '@/lib/seo';

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    return applyRouteSeo({
      title: 'Page Not Found — Rohan Datusalia',
      description: 'Requested portfolio path was not found.',
      path: location.pathname,
      noindex: true,
    });
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground px-4">
      <div className="surface-panel p-8 max-w-md w-full text-center space-y-4">
        <p className="font-mono text-xs text-primary">ERROR 404</p>
        <h1 className="heading-lg text-foreground">Page not found</h1>
        <p className="text-sm text-muted-foreground">
          The path <code className="font-mono">{location.pathname}</code> does not exist on this portfolio.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Portfolio
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
