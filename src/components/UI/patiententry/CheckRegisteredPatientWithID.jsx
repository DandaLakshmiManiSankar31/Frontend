import React, { useEffect, useRef, useState } from 'react'
import HorizontalLine from '../../Universal/HorizontalLine'
import styled from 'styled-components';
import Button from '../../Universal/Button';
import { CHECK_PATIENT_REGISTERED_WITH_ID } from '../../../config';
import { axiosInstance } from '@config/axiosconfig';
import { useSelector } from 'react-redux';
import { Spin } from 'antd';
import { toast } from 'react-toastify';

const Input = styled.input`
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
  padding: 14px 14px;
`;

const CheckRegisteredPatientWithID = ({ setDob, setPreFillData, isRelative, prefillData, setIsRelative, setECharges, setAge, ECharges, setOTPStatus }) => {

    const [patientID, setPatientID] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");

    const [selectedPatient, setSelectedPatient] = useState(null);

    const foundNotify = () => toast.success("Patient Details found!");
    const notFoundNotify = () => toast.error("Patient not registered!");

    const getData = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        const formData = new URLSearchParams();

        formData.append("patient_uid", patientID);

        try {
            const { data } = await axiosInstance.post(CHECK_PATIENT_REGISTERED_WITH_ID, formData, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                },
            });

            console.log(data)

            if (data.status) {
                foundNotify();
                const patient_name = data.data.patient_name;
                const nameParts = patient_name.split(' ');
                const salutation = nameParts[0];
                const remainingName = nameParts.slice(1).join(' ');

                setPreFillData({
                    status: true,
                    is_registered: true,
                    in_relation: false,
                    is_relation_registered: data.data.relation_uid === null ? false : true,
                    patient_uid: data.data.patient_uid,
                    relation_uid: data.data.relation_uid,
                    salutation: salutation,
                    first_name: data.data.first_name,
                    middle_name: data.data.middle_name,
                    last_name: data.data.last_name,
                    gender: data.data.gender,
                    dob: data.data.dob,
                    age: data.data.age,
                    state: data.data.state,
                    district: data.data.district,
                    city: data.data.city,
                    pincode: data.data.pincode,
                    mobile: data.data.mobile,
                    address: data.data.street_address,
                    email: data.data.email
                });
                setDob(data.data.dob);
                setAge(data.data.age);
            } else {
                notFoundNotify();
            }

        } catch (error) {
            console.log(error)
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <>
            <p className="font-bold text-lg">Or Scan the Barcode</p>
            <HorizontalLine />
            <form
                className="py-3 flex gap-8 items-center w-1/2"
                onSubmit={getData}
            >
                <div className="flex-grow">
                    <Input
                        type="text"
                        placeholder="Scan the Barcode"
                        className="focus:outline-none w-full"
                        value={patientID}
                        onChange={(e) => {
                            setPatientID(e.target.value);
                            setSelectedPatient(e.target.value);
                            setOTPStatus(true);
                        }}
                    />
                </div>
                {/* <div>
                    <Button
                        onClick={getData}
                        title={isLoading ? "Loading..." : "Search"}
                        disable={isLoading}
                    />
                </div> */}
            </form>
        </>
    )
}

export default CheckRegisteredPatientWithID