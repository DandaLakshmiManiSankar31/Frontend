import React, { useState } from "react";
import styled from "styled-components";

const InputContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-itmes: center;
  border-radius: 4px;
  border: 1px solid #f1f1f1;
  padding: 8px 8px;
`;

const INRInput = ({suffix, disabled, value, placeholder}) => {
  const [statevalue, setStateValue] = useState(value);

  const handleValue = (val)=>{
    setStateValue(val);
  }

  return <InputContainer style={{background: disabled ? '#e9e9e9' : ''}}>
    <input type="number" className="w-full focus:outline-none border-0" name="" id="" disabled = {disabled} value={statevalue} placeholder={placeholder} onChange={(e)=> handleValue(e.target.value)}/>
    <p>{suffix}</p>
  </InputContainer>
};

export default INRInput;
