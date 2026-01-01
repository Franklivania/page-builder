import { createBrowserRouter, RouterProvider } from "react-router-dom";
import AppPage from "../page";
import EditorPage from "../editor/page";
import PreviewPage from "../preview/page";
import BuildPage from "../build/page";

const basePath = '/';

const routes = createBrowserRouter([
  {
    path: basePath,
    element: <AppPage />,
  },
  {
    path: `${basePath}editor/:projectId`,
    element: <EditorPage />,
  },
  {
    path: `${basePath}preview/:projectId`,
    element: <PreviewPage />,
  },
  {
    path: `${basePath}build/:projectId`,
    element: <BuildPage />,
  },
]);

export default function AppRouter() {
  return <RouterProvider router={routes} />
}