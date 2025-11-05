
import AdminTemplate from "@/templates/AdminTemplate";
import Login from "@/pages/Login/Login";
import { path } from "../common/path";
import Signup from "@/pages/Signup/Signup";
import User from "@/pages/User/User";
import Review from "@/pages/Review/Review";
import Order from "@/pages/Order/Order";
import Feedback from "@/pages/Feedback/Feedback";
import Dashboard from "@/pages/Dashboard/Dashboard";
import Product from "../pages/Product/Product";
import Category from "../pages/Category/Category";

export const AppRouter = [
    {
        path: "/",
        element: <Login />,
    },
    {
        path: path.signupPage,
        element: <Signup />,
    },
    {
        path: path.adminTemplate,
        element: <AdminTemplate />,
        children: [
            {
                path: path.dashboard,
                element: <Dashboard />,
                index: true,
            },
            {
                path: path.user,
                element: <User />,
                index: true,
            },
            {
                path: path.order,
                element: <Order />,
            },
            {
                path: path.review,
                element: <Review />
            },
            {
                path: path.feedback,
                element: <Feedback />
            },
            {
                path: path.product,
                element: <Product />,
            },
            {
                path: path.category,
                element: <Category />,
            },

        ],
    }];