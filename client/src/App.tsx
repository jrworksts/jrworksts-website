import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import { useEffect } from "react";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import About from "./pages/About";
import Insights from "./pages/Insights";
import Contact from "./pages/Contact";
import ArticleDetail from "./pages/ArticleDetail";
import BottleneckCheck from "./pages/BottleneckCheck";
import BottleneckCheckForm from "./pages/BottleneckCheckForm";
import AdminDashboard from "./pages/AdminDashboard";
import AdminLogin from "./pages/AdminLogin";
import Capabilities from "./pages/Capabilities";
import WhoWeServe from "./pages/WhoWeServe";
import PastPerformance from "./pages/PastPerformance";
import Contracting from "./pages/Contracting";
import AccessibilityServices from "./pages/AccessibilityServices";
import DestinationPlaceMarketing from "./pages/DestinationPlaceMarketing";
import Commodities from "./pages/Commodities";
import { GovernmentTeaming, HigherEducation, PublicAgencies } from "./pages/BuyerLandingPages";
import { CapabilityStatementDetail, CapabilityStatementsHub } from "./pages/CapabilityStatements";

function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [location]);
  return null;
}

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <>
      <ScrollToTop />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/solutions" component={Capabilities} />
        <Route path="/industries" component={WhoWeServe} />
        <Route path="/case-studies" component={PastPerformance} />
        <Route path="/capabilities" component={Capabilities} />
        <Route path="/capability-statements/:statementId" component={CapabilityStatementDetail} />
        <Route path="/capability-statements" component={CapabilityStatementsHub} />
        <Route path="/who-we-serve" component={WhoWeServe} />
        <Route path="/past-performance" component={PastPerformance} />
        <Route path="/contracting" component={Contracting} />
        <Route path="/accessibility" component={AccessibilityServices} />
        <Route path="/public-agencies" component={PublicAgencies} />
        <Route path="/higher-education" component={HigherEducation} />
        <Route path="/higher-education-programs" component={HigherEducation} />
        <Route path="/government-teaming" component={GovernmentTeaming} />
        <Route path="/destination-place-marketing" component={DestinationPlaceMarketing} />
        <Route path="/commodities" component={Commodities} />
        <Route path="/about" component={About} />
        <Route path="/insights" component={Insights} />
        <Route path="/insights/:slug" component={ArticleDetail} />
        <Route path="/case-studies/:slug" component={PastPerformance} />
        <Route path="/contact" component={Contact} />
        <Route path="/bottleneck-check" component={BottleneckCheck} />
        <Route path="/commercial-services" component={BottleneckCheck} />
        <Route path="/bottleneck-check/assessment" component={BottleneckCheckForm} />
        <Route path="/admin/login" component={AdminLogin} />
        <Route path="/admin" component={AdminDashboard} />
        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
