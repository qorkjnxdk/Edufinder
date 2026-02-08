// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import  { lazy } from 'react';
import { Navigate, createBrowserRouter } from "react-router";
import Loadable from 'src/layouts/full/shared/loadable/Loadable';
import SchoolDetails from 'src/pages/SchoolPage/SchoolDetails';
import Logout from 'src/pages/auth/logout/Logout.tsx';

/* ***Layouts**** */
const FullLayout = Loadable(lazy(() => import('../layouts/full/FullLayout')));
const BlankLayout = Loadable(lazy(() => import('../layouts/blank/BlankLayout')));

// Dashboard
const Dashboard = Loadable(lazy(() => import('../pages/MainDashboard/Dashboard')));
const SavedSchools = Loadable(lazy(() => import('../pages/SavedSchools/SavedSchools')));
const CompareSchools = Loadable(lazy(() => import('../pages/CompareSchools/CompareSchools')));

// authentication
const Login = Loadable(lazy(() => import('../pages/auth/login/Login')));
const Register = Loadable(lazy(() => import('../pages/auth/register/Register')));
const Error = Loadable(lazy(() => import('../pages/auth/error/Error')));

// user
const UserInfo = Loadable(lazy(() => import('../pages/userinfo/UserInfo')));

const Router = [
  {
    path: '/',
    element: <FullLayout />,
    children: [
      { path: '/', exact: true, element: <Dashboard/> },
      { path: '/savedschools', exact: true, element: <SavedSchools/> },
      { path: '/compareschools', exact: true, element: <CompareSchools/> },
      { path: '/school/:id', exact: true, element: <SchoolDetails/> },
      { path: '/userinfo', exact: true, element: <UserInfo/> },
      { path: '*', element: <Navigate to="/auth/404" /> },
    ],
  },
  {
    path: '/',
    element: <BlankLayout />,
    children: [
      { path: '/auth/login', element: <Login /> },
      { path: '/auth/register', element: <Register /> },
      { path: '/auth/logout', element: <Logout /> },
      { path: '404', element: <Error /> },
      { path: '/auth/404', element: <Error /> },
      { path: '*', element: <Navigate to="/auth/404" /> },
    ],
  }
  ,
];

const router = createBrowserRouter(Router)

export default router;
