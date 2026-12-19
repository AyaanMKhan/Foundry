import { createBrowserRouter } from "react-router-dom";
import LoginPage from "./src/login/Login";
import HomePage from "./src/HomePage";
import ProjectsPage from "./src/projects/Projects";
import BluePrintPage from "./src/blueprints/BluePrint";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <HomePage />,
  },
  {
    path: "/login",
    element: <LoginPage />
  },
  {
    path: "/projects",
    element: <ProjectsPage />
  },
  {
    path: "/projects/:projectId/blueprints",
    element: <BluePrintPage />
  }
]);
