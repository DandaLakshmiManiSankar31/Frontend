import styled from 'styled-components';
import LoginStaticSide from '../auth/LoginStaticSide'
import { EyeInvisibleOutlined, EyeOutlined, LockOutlined, MobileOutlined } from "@ant-design/icons";
import { useState } from 'react';
import Label from '../styled/Label';
import { axiosInstance } from '@config/axiosconfig';
import { LAB_ADMIN_FORGOT_PASSWORD, SEND_OTP, UPDATE_ADMIN_PASSWORD } from '../../config';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { postReqForJson } from '../../Api/PostRequest';

const InputContainer = styled.div`
  display: flex;
  padding: 10px 24px;
  align-items: center;
  gap: 13px;
  margin-top: 4px;
  border-radius: 6px;
  border: 1px solid #ececec;
  box-shadow: 0px 0px 4px 0px rgba(0, 0, 0, 0.13);
`;

const Button = styled.button`
  color: white;
  padding: 10px 24px;
  border-radius: 6px;
  margin-top: 2rem;
  width: 100%;
`;

const NotRegisterToast = () => toast.warn("Mobile not registered!");
const errorNotify = () => toast.error("Something went wrong!");
const invalidOtpToast = () => toast.error("Invalid OTP!");
const passwordErrorToast = () => toast.error("Passwords do not match!");
const passwordSuccessToast = () => toast.success("Password updated successfully!");

const ForgotPassword = () => {
    const navigate = useNavigate();

    const [isLoading, setIsLoading] = useState(false);
    const [mobile, setMobile] = useState();
    const [otp, setOtp] = useState();
    const [userOtp, setUserOtp] = useState();
    const [step, setStep] = useState(1);
    const [confirmPass, setConfirmPass] = useState();
    const [newPass, setNewPass] = useState();

    const onMobileChange = (e) => {
        if (e.target.value.length > 10) return;
        setMobile(e.target.value);
    }

    const sendOtp = async () => {
         setIsLoading(true)
        const formData = new FormData();
        formData.append("mobile", mobile);
        try {
            const { data } = await axiosInstance.post(SEND_OTP, formData);
            if (data.status) {
                setOtp(data.data);
                setStep(2);
            } else {
                errorNotify();
            }
        } catch (error) {
            errorNotify();
            console.log(error)
        } finally{
            setIsLoading(false)
        }
    }

    const onSubmit = async () => {
        setIsLoading(true);
        try {
            const { data } = await axiosInstance.get(`${LAB_ADMIN_FORGOT_PASSWORD}?mobile=${mobile}`);

            if (data.status) {
                sendOtp();
            } else {
                NotRegisterToast();
            }
        } catch (error) {
            errorNotify();
            console.log(error)
        }
    }

    const onOtpChange = (e) => {
        if (e.target.value.length > 4) return;
        setUserOtp(e.target.value);
    }

    const onOtpSubmit = () => {
        console.log(otp, userOtp)
        if (otp === Number(userOtp)) {
            setStep(3);
        } else {
            invalidOtpToast();
        }
    }

    const onPasswordSubmit = async () => {
        if (newPass !== confirmPass) {
            passwordErrorToast();
            return;
        }

        try {
            const { data } = await axiosInstance.get(`${UPDATE_ADMIN_PASSWORD}?mobile=${mobile}&password=${newPass}`);
            if (data.status) {
                passwordSuccessToast();
                navigate('/login');
            } else {
                errorNotify();
            }
        } catch (error) {
            console.log(error)
            errorNotify();
        }

    }

    return (
        <section className="grid grid-cols-2 gap-12 p-8 h-max-[100vh] items-center">
            <LoginStaticSide />
            <div className='mx-28'>
                <p className="font-bold text-2xl text-center mb-8">
                    Forgot Password
                </p>

                {step === 1 && (
                    <>
                        <Label title={"Mobile"} />
                        <InputContainer>
                            <MobileOutlined />
                            <input
                                type="number"
                                className="w-full focus:outline-none"
                                name="mobile"
                                placeholder="Enter registered mobile"
                                value={mobile}
                                onChange={onMobileChange}
                                required
                            />
                        </InputContainer>
                        <Button onClick={onSubmit} className="bg-primary">{isLoading ? "Sending OTP..." : "Get OTP"}</Button>
                    </>
                )}
                {step === 2 && (
                    <>
                        <Label title={"OTP"} />
                        <InputContainer>
                            <input
                                type="number"
                                className="w-full focus:outline-none"
                                name="otp"
                                placeholder="Enter OTP"
                                value={userOtp}
                                onChange={onOtpChange}
                                required
                            />
                        </InputContainer>
                        <Button onClick={onOtpSubmit} className="bg-primary">Verify OTP</Button>
                    </>
                )}
                {step === 3 && (
                    <>

                        <Label title={"New Password"} />
                        <InputContainer className='mb-4'>
                            <LockOutlined />
                            <input
                                type="password"
                                name="new_pwd"
                                className="w-full focus:outline-none"
                                placeholder="Enter New Password"
                                value={newPass}
                                onChange={(e) => setNewPass(e.target.value)}
                            />
                        </InputContainer>

                        <Label title={"Confirm Password"} />
                        <InputContainer>
                            <LockOutlined />
                            <input
                                type="password"
                                name="confirm_pwd"
                                className="w-full focus:outline-none"
                                placeholder="Enter Confirm Password"
                                value={confirmPass}
                                onChange={(e) => setConfirmPass(e.target.value)}
                            />
                        </InputContainer>

                        <Button className='bg-primary' onClick={onPasswordSubmit}>{isLoading ? "Updating..." : "Change Password"}</Button>
                    </>
                )}
            </div>
        </section>
    )
}

export default ForgotPassword