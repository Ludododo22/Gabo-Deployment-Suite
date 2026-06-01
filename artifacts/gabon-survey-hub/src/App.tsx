import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import NotFound from "@/pages/not-found";
import LandingPage from "@/pages/LandingPage";
import Pricing from "@/pages/Pricing";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import AcceptInvite from "@/pages/AcceptInvite";
import Dashboard from "@/pages/Dashboard";
import Surveys from "@/pages/Surveys";
import SurveyDetail from "@/pages/SurveyDetail";
import SurveyBuilder from "@/pages/SurveyBuilder";
import SurveyResponses from "@/pages/SurveyResponses";
import SurveyFill from "@/pages/SurveyFill";
import Team from "@/pages/Team";
import SyncCenter from "@/pages/SyncCenter";
import MyMissions from "@/pages/MyMissions";
import MySyncCenter from "@/pages/MySyncCenter";
import Settings from "@/pages/Settings";
import AdminPanel from "@/pages/AdminPanel";
import SurveyTemplates from "@/pages/SurveyTemplates";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000 },
  },
});

function ProtectedRoute({ component: Component, roles }: { component: React.ComponentType; roles?: string[] }) {
  const { user, isLoading, token } = useAuth();
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground font-medium">Chargement...</p>
        </div>
      </div>
    );
  }
  if (!token || !user) return <Redirect to="/login" />;
  if (roles && !roles.includes(user.role)) return <Redirect to="/dashboard" />;
  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/pricing" component={Pricing} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/invite/:token" component={AcceptInvite} />
      <Route path="/admin">
        {() => <ProtectedRoute component={AdminPanel} roles={["SUPER_ADMIN"]} />}
      </Route>
      <Route path="/dashboard">
        {() => <ProtectedRoute component={Dashboard} />}
      </Route>
      <Route path="/surveys">
        {() => <ProtectedRoute component={Surveys} />}
      </Route>
      <Route path="/surveys/new">
        {() => <ProtectedRoute component={Surveys} />}
      </Route>
      <Route path="/surveys/:id/builder">
        {() => <ProtectedRoute component={SurveyBuilder} />}
      </Route>
      <Route path="/surveys/:id/responses">
        {() => <ProtectedRoute component={SurveyResponses} />}
      </Route>
      <Route path="/surveys/:id">
        {() => <ProtectedRoute component={SurveyDetail} />}
      </Route>
      <Route path="/survey/:id/fill" component={SurveyFill} />
      <Route path="/templates">
        {() => <ProtectedRoute component={SurveyTemplates} />}
      </Route>
      <Route path="/team">
        {() => <ProtectedRoute component={Team} />}
      </Route>
      <Route path="/sync">
        {() => <ProtectedRoute component={SyncCenter} />}
      </Route>
      <Route path="/my-missions">
        {() => <ProtectedRoute component={MyMissions} />}
      </Route>
      <Route path="/my-sync">
        {() => <ProtectedRoute component={MySyncCenter} />}
      </Route>
      <Route path="/settings">
        {() => <ProtectedRoute component={Settings} />}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster position="top-right" richColors closeButton />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
