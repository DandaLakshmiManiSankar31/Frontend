import React from 'react'
import styled from 'styled-components'

const CustomButton = styled.button`
        display: flex;
        height: 39px;
        padding: 14px 32px;
        justify-content: center;
        align-items: center;
        gap: 14px;
        color: white;
        border-radius: 4px;
`;

const ButtonFullWidth = ({title, svg, onClick, type, disable , style}) => {
  return (
    <CustomButton onClick={onClick} className={`w-full whitespace-nowrap ${title === "Decline" ? 'bg-[#AF0000]' : 'bg-primary'} px-2`} type={type} disabled = {disable ? disable : false} style={{...style}}>
        {svg ? <img src={svg} alt="img" /> : ''}
        {title}
    </CustomButton>
  )
}

export default ButtonFullWidth