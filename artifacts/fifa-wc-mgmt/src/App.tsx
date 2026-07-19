import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { ThemeProvider } from '@/components/theme-provider';
import { Shell } from '@/components/layout/Shell';
import { lazy, Suspense } from 'react';

const Dashboard = lazy(() => import('@/pages/Dashboard'));
const Matches = lazy(() => import('@/pages/Matches'));
const Teams = lazy(() => import('@/pages/Teams'));
const Stadiums = lazy(() => import('@/pages/Stadiums'));
const Gates = lazy(() => import('@/pages/Gates'));
const Crowd = lazy(() => import('@/pages/Crowd'));
const Incidents = lazy(() => import('@/pages/Incidents'));
const Settings = lazy(() => import('@/pages/Settings'));

const queryClient = new QueryClient();

function LoadingFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <div className="animate-pulse flex flex-col items-center gap-2">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        <p className="text-sm text-muted-foreground font-mono">LOADING_MODULE...</p>
      </div>
    </div>
  );
}

function Router() {
  return (
    <Shell>
      <Suspense fallback={<LoadingFallback />}>
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/matches" component={Matches} />
          <Route path="/teams" component={Teams} />
          <Route path="/stadiums" component={Stadiums} />
          <Route path="/gates" component={Gates} />
          <Route path="/crowd" component={Crowd} />
          <Route path="/incidents" component={Incidents} />
          <Route path="/settings" component={Settings} />
          <Route component={NotFound} />
        </Switch>
      </Suspense>
    </Shell>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="fifa-ops-theme">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;