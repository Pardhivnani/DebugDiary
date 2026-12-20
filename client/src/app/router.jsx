import { createBrowserRouter } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";
import DashboardPage from "../pages/DashboardPage";
import BugDetailsPage from "../pages/BugDetailsPage";
import BugFormPage from "../pages/BugFormPage";
import BugListPage from "../pages/BugListPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <DashboardPage />,
      },
      {
        path: "bugs",
        element: <BugListPage />,
      },
      {
        path: "bugs/new",
        element: <BugFormPage />,
      },
      {
        path: "bugs/:id",
        element: <BugDetailsPage />,
      },
      {
        path: "bugs/:id/edit",
        element: <BugFormPage />,
      },
    ],
  },
]);
