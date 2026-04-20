import React, { useEffect, useState } from "react";
import { Layout, Menu, theme } from "antd";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { jwtDecode } from "jwt-decode";
import {
  ExperimentFilled,
  BarChartOutlined,
  BarcodeOutlined,
} from "@ant-design/icons";
import { sidebarActions } from "../../store/sidebarSlice";

// Import Icons
import Dashboard from "../../assets/icons/dashboard.svg";
import Department from "../../assets/icons/department.svg";
import Patient from "../../assets/icons/patient.svg";
import Accesion from "../../assets/icons/accesion.svg";
import Report from "../../assets/icons/report.svg";
import AssociatedLab from "../../assets/icons/associated-lab.svg";
import Heart from "../../assets/img/Favicon-color.png";
import Logo from "../../assets/img/logo-dark.png";

const { Content, Sider } = Layout;

const getItem = (label, key, icon, children) => ({
  key,
  icon,
  children,
  label,
});
const getLevelKeys = (menuItems) => {
  const keyMap = {};
  const traverse = (items, level = 1) => {
    items.forEach((item) => {
      if (item.key) keyMap[item.key] = level;
      if (item.children) traverse(item.children, level + 1);
    });
  };
  traverse(menuItems);
  return keyMap;
};

const filterInvalidChildren = (children) => {
  if (!children) return [];

  return children
    .filter((child) => {
      const hasValidLabel = !!child?.label;
      const hasValidChildren = child?.children && child.children.length > 0;
      return hasValidLabel || hasValidChildren;
    })
    .map((child) => {
      if (child.children) {
        child.children = filterInvalidChildren(child.children);
      }
      return child;
    });
};


const createParentItem = (label, key, icon, children) => {
  const validChildren = filterInvalidChildren(children);
  return validChildren?.length
    ? getItem(label, key, icon, validChildren)
    : null;
};

const Sidebar = ({ children }) => {
  const globalCollapsed = useSelector((state) => state.toggleSidebar);
  const dispatch = useDispatch();
  const [collapsed, setCollapsed] = useState(false);
  const [decodedToken, setDecodedToken] = useState(null);
  const {
    token: { colorBgContainer },
  } = theme.useToken();

  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");

  const onCollapse = (value) => {
    setCollapsed(value);
    dispatch(sidebarActions.toggleSidebar(value));
  };

  useEffect(() => {
    if (authToken) {
      const decoded = jwtDecode(authToken);
      setDecodedToken(decoded);
    }
  }, [authToken]);

  useEffect(() => {
    if (globalCollapsed !== null) {
      setCollapsed(globalCollapsed);
    }
  }, [globalCollapsed]);

  const generateMenuItems = () => {
    const isAdmin = decodedToken?.user_type === "ADMIN";
    const permissions = decodedToken?.permissions || [];

    if (permissions.length === 0 && !isAdmin) {
      return [
        getItem(
          <Link to="/">Dashboard</Link>,
          "1",
          <img src={Dashboard} alt="Dashboard" />
        ),
      ];
    }

    const hasPermission = (permission) => {
      return isAdmin || permissions.includes(permission);
    };

    const labManagementItems = [
      (isAdmin || permissions.includes("doctor_directory")) &&
      getItem(<Link to="/doctorlist">Doctor Directory</Link>, "9"),
      isAdmin &&
      getItem(
        <Link to="/labuserlist">Lab User Management</Link>,
        "lab-user-management"
      ),
      (isAdmin || permissions.includes("lab_signatories")) &&
      getItem(<Link to="/reportauthenticator">Lab Signatories</Link>, "10"),
      (isAdmin || permissions.includes("test-and-parameter-list")) &&
      getItem(<Link to="/tests">Test & Parameter list</Link>, "2"),
      (isAdmin || permissions.includes("test-and-parameter-list")) &&
      getItem(<Link to="/packages">Packages</Link>, "27"),
    ].filter(Boolean);

    const billingTransactionsItems = [
      (isAdmin || permissions.includes("transactions-history")) &&
      getItem(<Link to="/transactiondetails">Transaction History</Link>, "8"),
      (isAdmin || permissions.includes("transactions")) &&
      getItem(<Link to="/balancedetails">Outstanding Payments</Link>, "19"),
      (isAdmin || (decodedToken?.e_locker_is_active &&
        permissions.includes("e-locker-collection"))) &&
      getItem(
        <Link to="/elockercollection">E Locker Collection</Link>,
        "elockercollection1"
      ),
    ].filter(Boolean);

    const patientItems = [
      hasPermission("view-registered-patient-details") &&
      getItem(<Link to="/registeredpatient">Registered Patients</Link>, "4"),
      (hasPermission("edit-patient-details") || hasPermission("modify-tests") || hasPermission("cancel-booking")) &&
      getItem(<Link to="/editbooking">Edit Bookings</Link>, "18"),
      hasPermission("published-report") &&
      getItem(
        <Link to="/reportfrontdesk">Published Report</Link>,
        "published-report"
      ),
      billingTransactionsItems.length > 0 &&
      createParentItem(
        "Billing & Transactions",
        "sub2",
        null,
        billingTransactionsItems
      ),
    ].filter((item) => item?.label || item?.children?.length);

    const phlebotomistItems = [
      (() => {
        const shouldShow = isAdmin || permissions.includes("sample-tracker");
        return shouldShow && getItem(<Link to="/collector">Sample Tracker</Link>, "25");
      })(),
      // (isAdmin || permissions.includes("phlebotomist-directory")) &&
      // getItem(
      //   <Link to="/phlebolist">Phlebotomist Directory</Link>,
      //   "phlebolist"
      // ),
      (isAdmin || permissions.includes("phlebotomy-task-log")) &&
      getItem(
        <Link to="/phlebolisttasklog">Phlebotomy Task Log</Link>,
        "phlebolisttasklog"
      ),
    ].filter(Boolean);

    const businessReportItems = [
      (isAdmin || permissions.includes("b2c-business-report")) &&
      getItem(<Link to="/businessreportb2c">B2C Business Report</Link>, "B2C"),
      (isAdmin || permissions.includes("b2b-business-report")) &&
      getItem(<Link to="/businessreportB2B">B2B Business Report</Link>, "B2B"),
    ].filter(Boolean);

    const b2bLabsItems = [
      (isAdmin || permissions.includes("center-labs")) &&
      getItem(
        <Link to="/associatedlabs">
          Center Labs <span className="gray-text">(Incoming Sample)</span>
        </Link>,
        "incoming-sample"
      ),
      (isAdmin || permissions.includes("associated-labs")) &&
      getItem(
        <Link to="/outgoingassociatedlabs">
          Associated Labs <span className="gray-text">(Outgoing Sample)</span>
        </Link>,
        "outcoming-sample"
      ),
    ].filter(Boolean);

    const menuItems = [
      getItem(
        <Link to="/">Dashboard</Link>,
        "1",
        <img src={Dashboard} alt="Dashboard" />
      ),

      patientItems.length > 0 &&
      createParentItem(
        "Patients",
        "sub1",
        <img src={Patient} className="w-[14px] h-[17px]" />,
        patientItems
      ),

      labManagementItems.length > 0 &&
      createParentItem(
        "Lab Management",
        "sub3",
        <ExperimentFilled />,
        labManagementItems
      ),

      (isAdmin || businessReportItems.length > 0) &&
      getItem("Business Report", "BusinessReport", <BarChartOutlined className="w-[14px] h-[17px]" />, businessReportItems),

      (isAdmin || permissions.includes("accession-department")) &&
      getItem(<Link to="/accession">Accession Department</Link>, "accesion_department", <img src={Accesion} alt="Accession" />),

      // Modified this line to check if phlebotomistItems has any items
      (isAdmin || permissions.includes("phlebotomist") || phlebotomistItems.length > 0) &&
      getItem("Phlebotomists", "sub7", <ExperimentFilled />, phlebotomistItems),

      (isAdmin || permissions.includes("report-entry")) &&
      getItem(<Link to="/report-entry">Report Entry</Link>, "report-entry", <img src={Report} alt="Report Entry" />),

      (isAdmin || permissions.includes("report")) &&
      getItem(<Link to="/report">Report</Link>, "11", <img src={Report} alt="Report" />),

      (isAdmin || b2bLabsItems.length > 0) &&
      getItem("B2B Labs", "associated-lab", <img src={AssociatedLab} alt="Associated Lab" />, b2bLabsItems),

      (isAdmin || permissions.includes("generate-bar-code")) &&
      getItem(<Link to="/barcodes">Barcode Management</Link>, "barcodes", <BarcodeOutlined size={24} />),
    ].filter(Boolean);

    return menuItems;
  };

  const menuItems = generateMenuItems();

  const levelKeys = getLevelKeys(menuItems);
  const [stateOpenKeys, setStateOpenKeys] = useState(["1"]);

  const onOpenChange = (openKeys) => {
    const currentOpenKey = openKeys.find((key) => !stateOpenKeys.includes(key));
    if (currentOpenKey) {
      const repeatIndex = openKeys.findIndex(
        (key) =>
          key !== currentOpenKey && levelKeys[key] === levelKeys[currentOpenKey]
      );
      setStateOpenKeys(
        openKeys
          .filter((_, index) => index !== repeatIndex)
          .filter((key) => levelKeys[key] <= levelKeys[currentOpenKey])
      );
    } else {
      setStateOpenKeys(openKeys);
    }
  };

  return (
    <Layout>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={onCollapse}
        style={{ background: colorBgContainer }}
        className="pt-2"
        width={297}
      >
        <Link
          to="/"
          className="flex gap-4 items-center justify-center px-2 py-1"
        >
          {collapsed ? (
            <img src={Heart} alt="logo" width={48} height={48} />
          ) : (
            <img src={Logo} alt="logo" width={180} />
          )}
        </Link>
        <Menu
          defaultSelectedKeys={["1"]}
          mode="inline"
          items={menuItems}
          openKeys={stateOpenKeys}
          onOpenChange={onOpenChange}
          className="sticky top-0 left-0 pt-3"
        />
      </Sider>
      <Content style={{ background: colorBgContainer }}>{children}</Content>
    </Layout>
  );
};

export default Sidebar;
