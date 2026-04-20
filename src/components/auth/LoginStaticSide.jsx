import React from "react";
import styled from "styled-components";
import Logo from "../../assets/img/logo-dark.png";
import Homepage from "../../assets/img/homepage.png";

const RoundedBackground = styled.div`
  display: flex;
  
  flex-direction: column;
  border-radius: 15px;
  background: #f6f6f6;
  padding-top: 2rem;
  padding-left: 4rem;
  overflow: hidden;
`;

const HomeImage = styled.div`
    margin-top: 2.5rem;
    border-top-left-radius: 15px;
    border-top: 9px solid #434343;
    border-left: 9px solid #434343;
`;

const LoginStaticSide = () => {
  return (
    <RoundedBackground>
      <div className="flex gap-4 items-center bg-transparent">
        <img src={Logo} alt="logo" width={190} />
      </div>

      <div className="mt-8 bg-transparent">
        <p className="text-2xl font-bold">Simplify Your Lab Operations with Theranize</p>
        <p className="text-xs mt-4">
          Unlock your lab's full potential—streamline operations, enhance efficiency, and connect seamlessly with healthcare professionals. Ready for a transformation? Log in or sign up now and lead the future of healthcare diagnostics.
        </p>
      </div>

      <HomeImage>
        <img src={Homepage} alt="homepage-img" />
      </HomeImage>

    </RoundedBackground>
  );
};

export default LoginStaticSide;
