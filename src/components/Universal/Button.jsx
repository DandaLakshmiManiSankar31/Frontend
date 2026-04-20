import React from 'react'
import styled from 'styled-components'

const CustomButton = styled.button`
        display: flex;
        min-width: 152px;
        height: 48px;
        justify-content: center;
        align-items: center;
        gap: 14px;
        color: white;
        border-radius: 8px;
        
        &:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
`;

const Button = ({title, svg, onClick, type, disable, style}) => {
  const buttonColor = title === "Decline" || title === "Cancel" ? 'bg-[#AF0000]' : 'bg-primary';

  return (
    <CustomButton 
      onClick={onClick} 
      className={`whitespace-nowrap ${buttonColor} px-2`} 
      type={type || "button"} 
      disabled={disable || false} 
      style={{...style}} 
    >
        {svg && <img src={svg} alt="icon" />}
        <p>{title}</p>
    </CustomButton>
  )
}

export default Button