import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Dropdown, Modal } from "antd";
import {
  LeftCircleOutlined,
  PlusOutlined,
  BellOutlined,
  DownOutlined,
} from "@ant-design/icons";

import styled from "styled-components";
import { clearData } from "../../utils/local";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { jwtDecode } from "jwt-decode";
import { toast } from "react-toastify";
import { GET_LAB_DOCTORS, GET_PANEL_AND_LABS, imageURL } from "../../config";
import { axiosInstance } from "@config/axiosconfig";
import { doctorListActions } from "../../store/getDoctorsSlice";
import { labDetailActions } from "../../store/getLabs";
import WhatsNew from "./WhatsNew";

import ButtonWithIcon from "./ButtonWithIcon";
import ConfirmationModal from "./ConfirmationModal";
import LogoutSvg from "../../assets/confirmationicons/logout.svg";
import moment from "moment";
// import RoleSelectorDropdown from "../UI/header/RoleSelector";

const Header = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isIndexPage = location.pathname === "/";

  const isGenInfoPage = location.pathname.includes("/geninfo");

  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  const [decodedToken, setDecodedToken] = useState(null);
  const [open, setOpen] = useState(false);
  const [initial, setInitials] = useState("");
  const [isConfirmationModelOPen, setIsConfirmationModelOPen] = useState(false);

  const accessNotify = () =>
    toast.error("You don't have access to update this!");

  const dispatch = useDispatch();

  const getInitials = (name) => {

    const nameParts = name.split(" ");

  

  
    const initials = nameParts
      .map((part) => part.charAt(0))
      .join(""); 

    setInitials(initials);
  };

  const handleLogOut = () => {
    setIsConfirmationModelOPen(true);
  };

  const getGreeting = () => {
    const hour = moment().hour();
    const greeting =
      hour < 12
        ? "Good Morning"
        : hour < 18
          ? "Good Afternoon"
          : "Good Evening";
    return (
      <h1 className="text-[1.4rem] font-bold">
        {`${greeting}, `}
        <span className="font-thin text-gray-600">
          {userName || userType || ""}
        </span>
      </h1>
    );
  };

  const items = [
    {
      key: 0,
      label: (
        <Link to="/labprofile">
          <h1 className="flex gap-1 items-center">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M17.887 20.0844C17.5691 17.674 16.3881 16 12 16C7.61186 16 6.43082 17.674 6.11295 20.0843M17.887 20.0844C20.38 18.2659 22 15.3221 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 15.3221 3.61992 18.2658 6.11295 20.0843M17.887 20.0844C16.2354 21.2891 14.2007 22 12 22C9.79923 22 7.7645 21.2891 6.11295 20.0843M15 10C15 11.6569 13.6569 13 12 13C10.3431 13 9 11.6569 9 10C9 8.34315 10.3431 7 12 7C13.6569 7 15 8.34315 15 10Z"
                stroke="#2E4450"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            Lab Profile
          </h1>
        </Link>
      ),
    },
    {
      key: 1,
      label: (
        <Link to="/changepassword">
          <h1 className="flex gap-1 items-center">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M2 16C2 13.1716 2 11.7574 2.87868 10.8787C3.75736 10 5.17157 10 8 10H16C18.8284 10 20.2426 10 21.1213 10.8787C22 11.7574 22 13.1716 22 16C22 18.8284 22 20.2426 21.1213 21.1213C20.2426 22 18.8284 22 16 22H8C5.17157 22 3.75736 22 2.87868 21.1213C2 20.2426 2 18.8284 2 16Z"
                stroke="#2E4450"
                strokeWidth="1.5"
              />
              <path
                d="M6 10V8C6 4.68629 8.68629 2 12 2C15.3137 2 18 4.68629 18 8V10"
                stroke="#2E4450"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path
                d="M8 16H8.009M11.991 16H12M15.991 16H16"
                stroke="#2E4450"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Change Password
          </h1>
        </Link>
      ),
    },
    {
      key: 2,
      label: (
        <p
          onClick={() => {
            handleLogOut();
          }}
        >
          <h1 className="flex items-center gap-1">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M9.00195 7C9.01406 4.82497 9.11051 3.64706 9.87889 2.87868C10.7576 2 12.1718 2 15.0002 2H16.0002C18.8286 2 20.2429 2 21.1215 2.87868C22.0002 3.75736 22.0002 5.17157 22.0002 8V16C22.0002 18.8284 22.0002 20.2426 21.1215 21.1213C20.2429 22 18.8286 22 16.0002 22H15.0002C12.1718 22 10.7576 22 9.87889 21.1213C9.11051 20.3529 9.01406 19.175 9.00195 17"
                stroke="#E40C10"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path
                d="M15 12H2M2 12L5.5 9M2 12L5.5 15"
                stroke="#E40C10"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Log Out
          </h1>
        </p>
      ),
    },
  ];

  const getLabs = async (params) => {
    try {
      const { data } = await axiosInstance.get(GET_PANEL_AND_LABS, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        dispatch(labDetailActions.updateLabDetails(data.data));
      }
    } catch (error) {
      console.log(error);
    }
  };

  const getDoctors = async () => {
    try {
      const { data } = await axiosInstance.get(GET_LAB_DOCTORS, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        dispatch(
          doctorListActions.updateDoctorList(
            data.data.map((doctor) => {
              return {
                key: doctor.doctor_uid,
                doctorName: doctor.doctor_name,
                degree: doctor.degree,
                mobile: doctor.mobile,
                address: doctor.address,
                area: doctor.area,
                commision: doctor.commision,
                area_name: doctor.areaname,
                email: doctor.email,
              };
            })
          )
        );
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (authToken) {
      const decoded = jwtDecode(authToken);
      setDecodedToken(decoded);

      if (decoded.user_name) {
        getInitials(decoded.user_name);
      }

      getDoctors();

      const func = async () => {
        const params = {
          partneruid: decoded.partner_id,
          labuid: decoded.uid,
        };
        await getLabs(params);
      };
      func();
    }
  }, [authToken]);

  const userType = decodedToken?.user_type
    ? decodedToken.user_type.charAt(0).toUpperCase() +
    decodedToken.user_type.slice(1).toLowerCase()
    : "";

  const userName = decodedToken?.user_name ? decodedToken.user_name : "";

  return (
    <header className="sticky top-0 bg-white z-50">
      <div className="flex gap-8 justify-between items-center py-6 mx-8 border-b-[1px] border-b-slate-200">
        {!isIndexPage && (
          <LeftCircleOutlined
            className="text-3xl text-slate-500"
            onClick={() => history.back()}
          />
        )}
        <div className="flex flex-col">
          {getGreeting()}{" "}
          <span className="text-xs">
            {moment().format("dddd, D MMMM YYYY")},{" "}
            {moment().format("hh:mm A")}
          </span>
        </div>
        {((decodedToken?.user_type !== "ADMIN" &&
          decodedToken?.permissions?.includes("add-patient")) || decodedToken?.user_type === "ADMIN") && (
            !isGenInfoPage&&<ButtonWithIcon
              image={<PlusOutlined />}
              title={"Add Patient"}
              onClick={() => {
                navigate("/geninfo");
              }}
            //  disable={isGenInfoPage==true}
            />
          )}
        <div className="flex gap-4 flex-grow">
          
        </div>
        <div className="flex items-center gap-6">
  

          <Link
            to={"/notifications"}
            className=" h-8  rounded-md border border-[#DEE5E5] font-thin flex p-2 gap-1 justify-center items-center"
          >
            <BellOutlined className="text-xl cursor-pointer" />
          </Link>
        

          <Dropdown
            menu={{
              items: decodedToken?.user_type !== "ADMIN" ? items.slice(1) : items,
            }}
            trigger={["click"]}
            placement="bottom"
          >
            <div className="flex cursor-pointer items-center">
              <img
                src={`${imageURL}/${decodedToken?.lab_profile}`}
                alt="profile"
                className="object-contain h-[50px] bg-black"
              />
              <div className="w-fit text-sm px-2">
                <div className="text-[.8rem]">
                  {decodedToken?.user_type?.split("_")?.join(" ")}
                </div>
              </div>
              <DownOutlined />
            </div>
          </Dropdown>
        </div>

        <ConfirmationModal
          confirmTitle={"Yes, Logout"}
          desc={
            "You will need to sign in again to access the lab dashboard. Do you wish to continue ?"
          }
          onCancel={() => setIsConfirmationModelOPen(!isConfirmationModelOPen)}
          onOk={() => {
            clearData();
            navigate("/login");
            setIsConfirmationModelOPen(!isConfirmationModelOPen);
          }}
          open={isConfirmationModelOPen}
          title={"Are You Sure You Want to Log Out ?"}
          svg={LogoutSvg}
          cancelTitle={"Cancel"}
        />

        <Modal
          title="What's New ✨✨!!"
          centered
          open={open}
          cancelButtonProps={{ style: { display: "none" } }}
          width={"70%"}
          okButtonProps={{ style: { display: "none" } }}
          onCancel={() => setOpen(false)}
        >
          <WhatsNew setOpen={setOpen} />
        </Modal>
      </div>
    </header>
  );
};

export default Header;