import { Suspense, lazy } from 'react';
import { ThemeProvider } from 'next-themes';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Index from './pages/Index';
import NotFound from './pages/NotFound';

const CaseStudy = lazy(() => import('./pages/CaseStudy'));
const ProjectArchive = lazy(() => import('./pages/ProjectArchive'));

const RouteFallback = () => (
  <div className="min-h-screen bg-background text-foreground flex items-center justify-center text-sm font-mono text-muted-foreground">
    Loading...
  </div>
);

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
    <BrowserRouter>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/work/:slug" element={<CaseStudy />} />
          <Route path="/projects" element={<ProjectArchive />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  </ThemeProvider>
);

export default App;
