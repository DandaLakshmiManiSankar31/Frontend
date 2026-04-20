import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserAuthError } from "../styled/UserAuthError";
import LoginStaticSide from "../auth/LoginStaticSide";
import styled from "styled-components";
import Username from "../../assets/icons/username.svg";
import Password from "../../assets/icons/password.svg";
import Spinner from "../Universal/Spinner";
import { FRONT_DESK_AND_TECHNICIAN_LOGIN, LAB_LOGIN } from "../../config";
import { setData } from "../../utils/local";
import { axiosInstance } from '@config/axiosconfig'
import { useForm } from 'react-hook-form';
import Label from "../styled/Label";
import { EyeInvisibleOutlined, EyeOutlined, UserOutlined } from "@ant-design/icons";
import { postReqForFormData } from "../../Api/PostRequest";

const Form = styled.form`
  display: flex;
  flex-direction: column;
  justify-content: center;
`;

const InputContainer = styled.div`
  display: flex;
  padding: 10px 24px;
  align-items: center;
  gap: 13px;
  margin-top: 10px;
  border-radius: 6px;
  border: 1px solid #ececec;
  box-shadow: 0px 0px 4px 0px rgba(0, 0, 0, 0.13);
`;

const Button = styled.button`
  color: white;
  padding: 10px 24px;
  border-radius: 6px;
  margin-top: 2rem;
`;

const Login = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [user, setUser] = useState("admin")
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmitForm = async (values) => {
    setIsLoading(true);

    const authDetails = values;

    const postData = async () => {
      const API = user === "admin" ? LAB_LOGIN : FRONT_DESK_AND_TECHNICIAN_LOGIN;

      try {
        const data = await postReqForFormData(API, authDetails, setIsLoading, null);

        if (data.status) {
          setData("token", data.data.token);
          setData("refresh_token", data.data.refresh_token);
          navigate("/");
        }
        else {
          setError("Invalid username or password");
          setUser("admin");
        }

      } catch (error) {
        console.log(error)
      } finally {
        setIsLoading(false);
      }

    }

    postData();

  }

  return (
    <div className="grid grid-cols-2 gap-12 p-8 h-max-[100vh] items-center">
      <LoginStaticSide />

      {isLoading ? (
        // <Spinner />
        <img src="/Theranize.gif" alt="" />
      ) : (
        <div>
          <Form className="mx-28" onSubmit={handleSubmit(onSubmitForm)}>
            <p className="font-bold text-3xl text-center mb-8 mt-32">
              {user === "admin" ? "Authorize Access: Admin Credentials Needed" : "Front Desk & Technician Login for Service Excellence"}
            </p>

            <label htmlFor="">Username</label>

            <InputContainer>
              <UserOutlined className="text-[#ADACAC] font-bold" />
              <input
                type="text"
                className="w-full focus:outline-none"
                name="user_email"
                placeholder="Enter username"
                {...register("username")}
                required
              />
            </InputContainer>
            {errors.user_email && <UserAuthError>Please enter a valid email address</UserAuthError>}

            <label htmlFor="" className="mt-4">
              Password
            </label>

            <InputContainer>
              <img src={Password} alt="" />
              <input
                type={showPassword ? "text" : "password"}
                className="w-full focus:outline-none"
                name="password"
                placeholder="Enter password"
                autoComplete="off"
                {...register("password")}
                required
              />

              {showPassword ? <EyeOutlined className="text-tertiary text-xl" onClick={() => setShowPassword(!showPassword)} /> : <EyeInvisibleOutlined className="text-tertiary text-xl" onClick={() => setShowPassword(!showPassword)} />}
            </InputContainer>
            <div className="flex gap-4 justify-between mt-1">
              <div>
                {errors.password && <UserAuthError>Please enter password</UserAuthError>}
                {error && <UserAuthError>{error}</UserAuthError>}
              </div>
              {user === "admin" && <Link to="/forgotpassword" className="text-primary">Forgot Password ?</Link>}
            </div>

            <label htmlFor="" className="mt-4">
              Select A Role
            </label>

            <div className="flex gap-4 mt-4 flex-wrap">
              <div className="flex items-center">
                <input type="radio" name="user" id="" value={"admin"} defaultChecked onChange={() => setUser("admin")} style={{ width: "20px", height: "20px" }} />
                <Label title={"Admin"} />
              </div>
              <div className="flex items-center">
                <input type="radio" name="user" id="" value={"frontdesk"} onChange={() => setUser("frontdesk")} style={{ width: "20px", height: "20px" }} />
                <Label title={"Front Desk"} />
              </div>
              <div className="flex items-center">
                <input type="radio" name="user" id="" value={"labtech"} onChange={() => setUser("labtech")} style={{ width: "20px", height: "20px" }} />
                <Label title={"Lab Technician"} />
              </div>
              <div className="flex items-center">
                <input type="radio" name="user" id="" value={"phlebotomist"} onChange={() => setUser("phlebotomist")} style={{ width: "20px", height: "20px" }} />
                <Label title={"Phlebotomist"} />
              </div>
              <div className="flex items-center">
                <input type="radio" name="user" id="" value={"accession"} onChange={() => setUser("accession")} style={{ width: "20px", height: "20px" }} />
                <Label title={"Accession"} />
              </div>
            </div>
            <Button type="submit" className="bg-primary">Login</Button>
          </Form>
        </div>
      )}
    </div>
  );
};

export default Login;
