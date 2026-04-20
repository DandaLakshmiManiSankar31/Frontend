import React from "react";
import styled from "styled-components";

const CustomButton = styled.button`
  display: flex;
  width: 152px;
  height: 48px;
  justify-content: center;
  align-items: center;
  gap: 14px;
  color: white;
  border-radius: 8px;
  transition: opacity 0.3s ease;

  /* Apply faded appearance when disabled */
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const ButtonWithIcon = ({ title, image, onClick, type, disable }) => {
  return (
    <CustomButton
      onClick={onClick}
      className={`flex gap-2 items-center whitespace-nowrap bg-primary px-2`}
      type={type}
      disabled={disable ? disable : false}
    >
      {image}
      {title}
    </CustomButton>
  );
};

export default ButtonWithIcon;
