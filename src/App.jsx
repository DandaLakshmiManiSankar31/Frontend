import React, { useEffect, useState } from "react";
import { Link, RouterProvider } from "react-router-dom";
import { router } from "./routing/router";
import { ErrorBoundary } from "react-error-boundary";
import "./App.css";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { ConfigProvider } from "antd";
import "ckeditor5/ckeditor5.css";
import { MaintenanceBreak } from "./components/Universal/MaintenanceBreak";

const ErrorFallback = () => {
  return (
    <div
      role="alert"
      className="text-red-500 flex flex-col justify-center items-center mt-32"
    >
      <p>
        Something Went Wrong!!.{" "}
        <Link className="text-bold text-primary text-lg" to={"/"}>
          Go to Home Screen
        </Link>
      </p>
    </div>
  );
};

const App = () => {
  const [showMessage, setShowMessage] = useState(false);
  const [inMaintenance, setInMaintenance] = useState(false);
  
  // useEffect(() => {

  //   const handleResize = () => {
  //     setShowMessage(window.innerWidth <= 768); // Adjust the width as needed
  //   };

  //   // Listen for resize events to toggle the message
  //   window.addEventListener('resize', handleResize);

  //   // Initial check on component mount
  //   handleResize();

  //   // Cleanup function
  //   return () => window.removeEventListener('resize', handleResize);
  // }, []);

  if(inMaintenance){
    return <MaintenanceBreak/>
  }

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#15C2D5",
        },
        components: {
          Table: {
            rowHoverBg: "#F5F5F5",
          },
        },
      }}
    >
      {showMessage ? (
        <div className="h-[100vh] px-4 flex justify-center items-center">
          <p className="text-center text-red-500">
            Please switch to desktop view for the best experience.
          </p>
        </div>
      ) : (
        <ErrorBoundary FallbackComponent={ErrorFallback}>
          <RouterProvider router={router} />
          <ToastContainer theme="dark" />
        </ErrorBoundary>
      )}
    </ConfigProvider>
  );
};

export default App;
