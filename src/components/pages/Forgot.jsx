import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import LoginStaticSide from "../auth/LoginStaticSide";
import styled from "styled-components";
import { LockOutlined } from "@ant-design/icons";
import { useFormik } from "formik";
import { useSelector } from "react-redux";
import {axiosInstance} from '@config/axiosconfig'
import { CHANGE_PASSWORD } from "../../config";
import { UserAuthError } from "../styled/UserAuthError";
import Spinner from "../Universal/Spinner";
import { useForm } from 'react-hook-form';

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
  background: var(--primary-color);
  color: white;
  padding: 10px 24px;
  border-radius: 6px;
  margin-top: 2rem;
`;

const Forgot = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmitForm = async(values) => {
    setIsLoading(true);

    const passwordDetails = {
      old_pwd: values.old_pwd,
      new_pwd: values.new_pwd,
    };

    const formData = new URLSearchParams();

    for (const key in passwordDetails) {
      formData.append(key, passwordDetails[key]);
    }

    const postData = async () => {
      try {
        const { data } = await axiosInstance.post(CHANGE_PASSWORD, formData, {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        });

        if (data.status) {
          setIsLoading(false);
          navigate("/login");
        } else {
          setIsLoading(false);
          setError("Something went wrong! Please try again.");
        }
      } catch (error) {
        console.log(error);
      }
    };

    postData();
  }

  return (
    <div className="grid grid-cols-2 gap-12 p-8">
      <LoginStaticSide />

      {isLoading ? (
        <Spinner/>
      ) : (
      <Form className="mx-28" onSubmit={handleSubmit(onSubmitForm)}>
        <p className="font-bold text-3xl text-center mb-8">
          Change Your Password
        </p>

        <label htmlFor="">Old Password</label>

        <InputContainer>
          <LockOutlined />
          <input
            type="password"
            name="old_pwd"
            className="w-full focus:outline-none"
            placeholder="Enter Old Password"
            {...register("old_pwd", {required: true})}
          />
        </InputContainer>

        {errors.old_pwd && (
          <UserAuthError>Please provide old password</UserAuthError>
        )}

        <label htmlFor="" className="mt-4">
          New Password
        </label>

        <InputContainer>
          <LockOutlined />
          <input
            type="password"
            name="new_pwd"
            className="w-full focus:outline-none"
            placeholder="Enter New Password"
            {...register("new_pwd", {required: true})}
          />
        </InputContainer>

        {errors.old_pwd && (
          <UserAuthError>Please provide new password</UserAuthError>
        )}

        {error && <UserAuthError>{error}</UserAuthError>}

        <Button type="submit">Confirm</Button>
      </Form>
      )}
    </div>
  );
};

export default Forgot;
