import React, { Suspense, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "../Universal/Header";
import { Layout, Spin } from "antd";
import Sidebar from "../Universal/Sidebar";
import { sidebarActions } from "../../store/sidebarSlice";
import { useDispatch } from "react-redux";

const RootLayout = () => {
  const location = useLocation();
  const dispatch = useDispatch();
  const currentPath = location.pathname;

  useEffect(() => {
    if (currentPath === "/editbookingandpatientdetails") {
      dispatch(sidebarActions.toggleSidebar(true))
    } else {
      dispatch(sidebarActions.toggleSidebar(false))
    }
  }, [currentPath]);

  return (
    <>
      <Layout>
        <Sidebar>
          <Layout>
            <Header />
            <Suspense fallback={<Spin className='bg-white pt-32' tip="Loading" size="large">Loading...</Spin>}>
              <Outlet />
            </Suspense>
          </Layout>
        </Sidebar>
      </Layout>
    </>
  );
};

export default RootLayout;
