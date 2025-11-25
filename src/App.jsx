import { BrowserRouter, Routes, Route, RouterProvider } from 'react-router-dom';
import { Button, notification } from 'antd';
import { createBrowserRouter } from "react-router-dom";
import { AppRouter } from "@/routes/AppRouter";
import { ToastContainer, toast, Bounce } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import React from "react";
export const NotificationContext = React.createContext();


function App() {
  const router = createBrowserRouter(
    [...AppRouter],
  );


  const showNotification = (content, type, duration = 4000) => {
    toast[type](content, {
      position: "top-right",
      autoClose: duration,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      progress: undefined,
      theme: "light",
      transition: Bounce,
    });
  };

  notification.config({
    placement: 'topRight',
    duration: 3, // giây
    top: 50,
    rtl: false,
  });


  return (
    <>
      <NotificationContext.Provider
        value={{
          showNotification: showNotification,
        }}
      >
        <ToastContainer />
        <RouterProvider router={router} />
      </NotificationContext.Provider>
    </>
  );
}

export default App;
