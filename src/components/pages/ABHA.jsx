import React from "react";
import styled from "styled-components";
import HorizontalLine from "../Universal/HorizontalLine";
import Button from "../styled/Button";
import Footer from "../Universal/Footer";
import { useNavigate } from "react-router-dom";

const CustomButton = styled.button`
  margin-top: 1rem;
  padding: 14px 32px;
  background-color: #adadad;
  color: white;
  border-radius: 12px;
  font-size: 14px;
  font-style: normal;
  font-weight: 600;
  width: 10%;
  margin-right: 10px;
`;

const Input = styled.input`
  display: block;
  border-radius: 12px;
  border: 1px solid #adadad;
  background: #fafafa;
  padding: 14px 32px;
`;

const ABHA = () => {

  const navigate = useNavigate();

  return (
    <div className="text-center pt-24 bg-white">
      <p className="font-bold text-xl">Add Patient</p>
      <p className="gray-text mt-2">
        Fill the basic details to succesfully add patient to <br /> the
        dashboard
      </p>
      <HorizontalLine margin="mx-64" />

        <p className="gray-text mt-16 mb-4">Enter ABHA ID Here</p>
        <Input placeholder="Enter ABHA ID" className="mx-auto w-[30%] focus:outline-none" />

      <CustomButton onClick={()=> navigate('/addpatient')}>Back</CustomButton>
      <Button title="Next" width="10%"/>

      <Footer/>
    </div>
  );
};

export default ABHA;
