import { createBrowserRouter, RouterProvider } from "react-router-dom";

import { ApprovalList } from "./components/approval/ApprovalList";
import { ApprovalForm } from "./components/approval/ApprovalForm_Regi";
import { ApprovalFormProc } from "./components/approval/ApprovalForm_Proc";
import { Home } from "./components/main/home";
import { Signup } from "./components/login/Signup";
import NotFound from "./components/NotFound";
import Layout from "./components/main/Layout";

// 결제내역에 관여한 목록만 출력
// 과장: 본인이 관여한 내역만
// 부장: 본이 관여 안한 내역도 모두

const BASE = "http://localhost:8080";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: "signup", element: <Signup /> },
      { path: "approvalList", element: <ApprovalList /> },
      { path: "approvalForm", element: <ApprovalForm /> },
      { path: "approvalList/:num", element: <ApprovalFormProc /> },
      { path: "*", element: <NotFound /> },
    ],
  },
]);

function App() {
  return (
    <div>
      <RouterProvider router={router} />
    </div>
  );
}

export default App;
