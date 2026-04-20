import React from 'react'
import styled from 'styled-components'

const StyledButton = styled.button`
    background: #94b8c2;
    padding: 14px 32px;
    color: white;
    border-radius: 12px;
    font-size: 14px;
    font-style: normal;
    font-weight: 600;
`;

const Button = ({title, onClick, width, disabled}) => {
  return (
    <>
    <StyledButton onClick={onClick} style={{width: `${width}`}} disabled= {disabled}>
      {title}
    </StyledButton>
    {title === "With ABHA" && <p className='gray-text'>(Service coming soon)</p> }
    </>
    
  )
}

export default Button
