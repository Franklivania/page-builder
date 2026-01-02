import { createBrowserRouter, RouterProvider } from "react-router-dom";
import AppPage from "../page";
import EditorPage from "../editor/page";
import PreviewPage from "../preview/page";
import BuildPage from "../build/page";
import EditorDisplayPage from "../editor/[id]";

const basePath = '/';

const routes = createBrowserRouter([
  {
    path: basePath,
    element: <AppPage />,
  },
  {
    path: `${basePath}editor`,
    element: <EditorPage />,
    children: [
      {
        path: ':id',
        element: <EditorDisplayPage />,
      },
    ],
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