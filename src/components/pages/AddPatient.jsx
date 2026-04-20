import React from 'react'
import HorizontalLine from '../Universal/HorizontalLine'
import Button from '../styled/Button'
import styled from 'styled-components'
import { useNavigate } from 'react-router-dom'
import Footer from '../Universal/Footer'

const CustomButton = styled.button`
  margin-top: 1rem;
  padding: 14px 32px;
  border: 2px solid var(--primary-color);
  color: var(--primary-color);
  border-radius: 12px;
  font-size: 14px;
  font-style: normal;
  font-weight: 600;
  width: 30%;
  display: block;
`

const AddPatient = () => {

  const navigate = useNavigate();

  return (
    <div className='text-center pt-24 bg-white'>
      <p className='font-bold text-xl'>Add Patient</p>
      <p className='gray-text mt-2'>Fill the basic details to succesfully add patient to <br /> the dashboard</p>
      <HorizontalLine margin="mx-64" />
      <div className="flex flex-col items-center">
        <CustomButton onClick={() => navigate('/geninfo')}>
          Without ABHA
        </CustomButton>
        {/* <CustomButton onClick={() => navigate('/geninfowithid')}>
          With Scanner
        </CustomButton> */}
      </div>
      <p className='gray-text mt-16 mb-4'>Its necessary for the patient to have ABHA ID.</p>

      <Button title="With ABHA" disabled={true} width="30%" onClick={() => navigate("/abha")} />
      <Footer />
    </div>
  )
}

export default AddPatient
