import styled from "styled-components";

export const Input = styled.input`
  border-radius: 4px;
  border: 1px solid #D9D9D9;
  width: 100%;
  outline: none;

  &:focus {
    border-color: #15C2D5;
    box-shadow: 0 0 1px #15C2D5;
  }
  &:hover{
    border-color: #15C2D5;
    box-shadow: 0 0 1px #15C2D5;
  }
  padding: 0px 10px;
  height: 48px;
`;

// export const Input = (props) => {
//     return <StyledInput
//         onChange={(e) => {
//             const newValue = e.target.value.charAt(0).toUpperCase() + e.target.value.slice(1);
//             e.target.value = newValue;
//         }} {...props} />
// }

export const Div = styled.div`
  border-radius: 4px;
  border: 1px solid #D9D9D9;
  padding: 0px 5px;
  height: 48px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  &:hover{
    border-color: #15C2D5;
    box-shadow: 0 0 1px #15C2D5;
  }
`;

export const TextArea = styled.textarea`
  border-radius: 4px;
  border: 1px solid #D9D9D9;
  width: 100%;
  outline: none;

  &:focus {
    border-color: #15C2D5;
    box-shadow: 0 0 1px #15C2D5;
  }
  &:hover{
    border-color: #15C2D5;
    box-shadow: 0 0 1px #15C2D5;
  }
  padding: 10px 10px;
  width: ${(props) => props.width || "100%"}; /* Default width: 300px */
  height: ${(props) => props.height || "150px"}; /* Default height: 150px */
  resize: ${(props) => props.onResize || "vertical"};
  &:focus {
    outline: none;
  }
`;

export const InputWithIcon = styled.div`
  border-radius: 4px;
  border: 1px solid #D9D9D9;
  width: 100%;
  outline: none;

  &:focus {
    border-color: #15C2D5;
    box-shadow: 0 0 1px #15C2D5;
  }
  &:hover{
    border-color: #15C2D5;
    box-shadow: 0 0 1px #15C2D5;
  }
  padding: 0px 10px;
  max-width: 340px;
  height: 48px;
`;

export const Select = ({
  children,
  onChange,
  value,
  required,
  reg,
  disabled,
  defaultValue,
  style,
}) => (
  <Div style={{ ...style }}>
    <select
      defaultValue={defaultValue}
      value={value}
      onChange={onChange}
      className="border-0 focus:outline-none w-full bg-transparent h-full"
      required={required}
      {...reg}
      disabled={disabled}
    >
      {children}
    </select>
  </Div>
);

export const Select2 = ({
  children,
  reg,
  required,
  disabled,
  defaultValue,
}) => (
  <Div>
    <select
      {...reg}
      defaultValue={defaultValue}
      className="border-0 focus:outline-none w-full bg-transparent h-full"
      required={required}
      disabled={disabled}
    >
      {children}
    </select>
  </Div>
);