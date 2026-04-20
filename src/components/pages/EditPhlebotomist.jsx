import React, { useEffect, useState } from 'react'
import styled from 'styled-components';
import Title from '../UI/patiententry/Title';
import Label from '../styled/Label';
import HorizontalLine from '../Universal/HorizontalLine';
import { addressLookup } from "../../utils/address";
import Button from '../Universal/Button';
import { Select } from '../styled/StyledComponents';
import { useForm } from 'react-hook-form';
import {axiosInstance} from '@config/axiosconfig';
import { ADD_PHLEBOTOMIST, CHECK_PHLEBOTOMIST_NUMBER, EDIT_LAB_PHLEBOTOMIST, GET_PHLEBOTOMIST_LIST } from '../../config';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { Spin, Table } from 'antd';
import { BarcodeOutlined } from "@ant-design/icons";
import { calculateAge } from '../../utils/calculateAge';
import { useLocation, useNavigate } from 'react-router-dom';

const Input = styled.input`
  border-radius: 4px;
  border: 1px solid #adadad;
  background: #fafafa;
  padding: 12px 12px;
  width: 100%;
  &:focus {
    outline: none;
  }
`;

const notify = () => toast.success("Phlebotomist updated successfully!");
const errorNotify = () => toast.error("Something went wrong, Try again later!");

const EditPhlebotomist = () => {

    const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
    const location = useLocation();
    const record = location.state;

    const [selectedState, setSelectedState] = useState('');
    const [phleboType, setPhleboType] = useState("");
    // const [otp, setOTP] = useState("");
    // const [mobile, setMobile] = useState('');
    // const [error, setError] = useState(false);
    // const [disable, setDisable] = useState(false);
    // const [isAlreadyRegistered, setIsAlreadyRegistered] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const {
        register,
        handleSubmit,
        setValue,
        reset,
        watch
    } = useForm();

    const navigate = useNavigate();

    const dob = watch("dob")

    const onSubmit = async (values) => {

        setIsLoading(true);

        const postData = { ...values, user_type: phleboType, state: selectedState, user_uid: record.user_uid };

        const formData = new FormData();
        
        for (const key in postData) {
            formData.append(key, postData[key]);
        }

        try {
            const {data} = await axiosInstance.post(EDIT_LAB_PHLEBOTOMIST, formData, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            })

            if (data.status) {
                notify();
                navigate("/phlebolist");
            } else {
                errorNotify()
            }
        } catch (error) {
            console.log(error);
            errorNotify();
        }
    };

    useEffect(() => {
        if (dob) {
            const age = calculateAge(dob);
            setValue("age", age);
        }
    }, [dob]);

    useEffect(() => {
        setValue("salutation", record.salutation);
        setValue("first_name", record.first_name);
        setValue("middle_name", record.middle_name);
        setValue("last_name", record.last_name);
        setValue("gender", record.gender);
        setValue("dob", record.dob);
        setValue("age", record.age);
        setValue("district", record.district);
        setValue("address", record.address);
        setValue("pincode", record.pincode);
        setValue("qualification", record.qualification);
        setValue("work_exp", record.work_exp);
        setValue("user_email", record.user_email);
        setValue("password", record.password);
        setValue("user_mobile", record.user_mobile);

        setPhleboType(record.user_type);
        setSelectedState(record.state);
    }, []);

    return (
        <div className='bg-white px-8'>
            <div className="flex justify-between items-center">
                <Title title={"Edit Phlebotomist Details"} />

            </div>
            <HorizontalLine />


            <div className="mt-4 flex gap-4 items-center">
                <p className='text-base'>Phlebotomist Type : {phleboType === "INHOUSE_PHLEBOTOMIST" ? "In Lab" : "Mobile"}</p>
                {/* <div className="flex gap-1">
                    <input type='radio' name="phlebotype" value={"INHOUSE_PHLEBOTOMIST"} onChange={e => setPhleboType(e.target.value)} checked={phleboType === "INHOUSE_PHLEBOTOMIST"} />
                    <p>In Lab</p>
                </div>
                <div className="flex gap-1">
                    <input type='radio' name="phlebotype" value={"MOBILE_PHLEBOTOMIST"} onChange={e => setPhleboType(e.target.value)} checked={phleboType === "MOBILE_PHLEBOTOMIST"} />
                    <p>Mobile</p>
                </div> */}
            </div>

            <form onSubmit={handleSubmit(onSubmit)}>
                <input type="text" {...register("user_uid")} className='hidden' />
                <div className="flex gap-4 mt-4">
                    <div className='flex-grow'>
                        <Label title={"Salutation"} />
                        <Select className="focus:outline-none" required={true} reg={{ ...register("salutation") }} >
                            <option value="" className="hidden text-tertiary">
                                Select Salutation
                            </option>
                            <option value="Mr.">Mr.</option>
                            <option value="Mrs.">Mrs.</option>
                            <option value="Ms.">Ms.</option>
                        </Select>
                    </div>

                    <div className='flex-grow'>
                        <Label title={"First Name"} />
                        <Input placeholder='Enter phlebotomist First Name' {...register("first_name")} required  />
                    </div>

                    <div className='flex-grow'>
                        <Label title={"Middle Name"} />
                        <Input placeholder='Enter phlebotomist middle Name' {...register("middle_name")}  />
                    </div>

                    <div className='flex-grow'>
                        <Label title={"Last Name"} />
                        <Input placeholder='Enter phlebotomist last Name' {...register("last_name")} required  />
                    </div>


                </div>
                <div className="flex gap-4 mt-4">
                    <div className='flex-grow'>
                        <Label title={"Gender"} />
                        <Select className="focus:outline-none" required reg={{ ...register("gender") }} >
                            <option value="" className="hidden">
                                Select Gender
                            </option>
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                        </Select>
                    </div>

                    <div className='flex-grow'>
                        <Label title={"D.O.B"} />
                        <Input type='date' {...register("dob")} required  />
                    </div>

                    <div className='flex-grow'>
                        <Label title={"Age (In years)"} />
                        <Input placeholder='Enter Age' {...register("age")} required  />
                    </div>
                </div>

                <div className="flex gap-4 mt-4">
                    <div className='flex-grow'>
                        <Label title={`State : ${selectedState}`} />
                        <Select className="focus:outline-none w-full" onChange={(e) => setSelectedState(e.target.value)} >
                            <option value="" className="hidden">
                                Select State
                            </option>
                            {Object.keys(addressLookup).map((state) => (
                                <option key={state} value={state} >
                                    {state}
                                </option>
                            ))}
                        </Select>
                    </div>

                    <div className='flex-grow'>
                        <Label title={`District : ${watch("district")}`} />
                        <Select className="focus:outline-none w-full" reg={{ ...register("district") }} >
                            <option value="" className="hidden">
                                Select District
                            </option>
                            {selectedState && Object.keys(addressLookup[selectedState]).map((district) => (
                                <option key={district} value={district}>
                                    {district}
                                </option>
                            ))}
                        </Select>
                    </div>
                </div>

                <div className="flex gap-4 mt-4">
                    <div className="w-[70%]">
                        <Label title={"Address"} />
                        <Input placeholder='Enter Address' {...register("address")} required  />
                    </div>
                    <div className="flex-grow">
                        <Label title={"Pincode"} />
                        <Input placeholder='Enter Pincode' {...register("pincode")} required  />
                    </div>
                </div>

                <div className="flex gap-4 mt-4">
                    <div className="w-[70%]">
                        <Label title={"Qualification"} />
                        <Input placeholder='Enter the highest Qualification' {...register("qualification")} required  />
                    </div>
                    <div className='flex-grow'>
                        <Label title={"Work Experience"} />
                        <Input placeholder='Enter no. of work ex.' {...register("work_exp")} required  />
                    </div>
                </div>

                {/* <div className="flex gap-4 mt-4 items-center">
                    <div className="flex-grow">
                        <Label title={"Email"} />
                        <Input type='email' placeholder='Enter Email' {...register("user_email")} required  />
                    </div>

                    {
                        phleboType === "INHOUSE_PHLEBOTOMIST" &&
                        <div className="flex-grow">
                            <Label title={"Password"} />
                            <Input placeholder='Set Password' {...register("password")}  />
                        </div>
                    }

                    {otp === "" ? (
                        <>
                            <div className="flex-grow">
                                <Label title={"Mobile Number"} />
                                <Input type='number' placeholder='Enter Phone Number' {...register("user_mobile")} required  />
                            </div>

                            <button className='px-6 h-12 py-2 mt-4 border-black border-[1px] rounded-lg' onClick={() => setOTP("s")}>
                                Send OTP
                            </button>
                        </>
                    ) : (
                        <>
                            <div className='flex-grow'>
                                <div className="flex justify-between">
                                    <Label title={"OTP"} />
                                    <p className='text-primary text-sm hover:cursor-pointer' onClick={() => setOTP("")}>Change number</p>
                                </div>
                                <Input
                                    type="number"
                                    placeholder="Enter OTP"
                                    className="focus:outline-none w-full h-max"
                                    {...register("otp")} required
                                />
                            </div>

                            <div className="flex flex-col gap-2 mt-4">
                                <Button title="Verify" type={"button"} />
                            </div>
                        </>
                    )}

                </div> */}

                <div className='flex justify-end my-4'>
                    <Button type={"submit"} title={isLoading ? "Loading..." : "Update"} disable={isLoading} />
                </div>
            </form>

        </div>
    )
}

export default EditPhlebotomist