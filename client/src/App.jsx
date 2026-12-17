import { lazy, Suspense } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import Home from "./pages/Home";
import RouteError from "./pages/RouteError";

const Services = lazy(() => import("./pages/Services"));
const Work = lazy(() => import("./pages/Work"));
const About = lazy(() => import("./pages/About"));
const Careers = lazy(() => import("./pages/Careers"));
const Contact = lazy(() => import("./pages/Contact"));
const Legal = lazy(() => import("./pages/Legal"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Apply = lazy(() => import("./pages/Apply"));
const Ambassador = lazy(() => import("./pages/Ambassador"));
const Admin = lazy(() => import("./pages/Admin"));

const page = (el) => <Suspense fallback={<div className="min-h-screen" />}>{el}</Suspense>;

const router = createBrowserRouter([
  // Admin dashboard: standalone, outside the marketing layout.
  { path: "/admin", element: page(<Admin />), errorElement: <RouteError /> },
  {
    element: <MainLayout />,
    children: [
      {
        errorElement: <RouteError />,
        children: [
          { path: "/", element: <Home /> },
          { path: "/services", element: page(<Services />) },
          { path: "/work", element: page(<Work />) },
          { path: "/about", element: page(<About />) },
          { path: "/careers", element: page(<Careers />) },
          { path: "/careers/apply", element: page(<Apply />) },
          { path: "/careers/campus-ambassador", element: page(<Ambassador />) },
          { path: "/contact", element: page(<Contact />) },
          { path: "/privacy", element: page(<Legal kind="privacy" />) },
          { path: "/terms", element: page(<Legal kind="terms" />) },
          { path: "/cancellation-refund-policy", element: page(<Legal kind="cancellation-refund-policy" />) },
          { path: "/refund-policy", element: page(<Legal kind="refund-policy" />) },
          { path: "*", element: page(<NotFound />) },
        ],
      },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
