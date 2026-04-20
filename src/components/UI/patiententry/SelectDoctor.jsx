import React from 'react'
import ButtonWithIcon from '../../Universal/ButtonWithIcon';
import Title from './Title';
import HorizontalLine from '../../Universal/HorizontalLine';
import Label from '../../styled/Label';
import { Select as AntSelect } from 'antd';
import styled from 'styled-components';
import { PlusOutlined } from '@ant-design/icons';

const Select = styled(AntSelect)`
    width: 100%;
    height: 48px;
    border-radius: 4px;
    background: #fafafa;
`;

const SelectDoctor = ({ setValue, watch, doctors, setIsAddDoctorModalOpen, disabled }) => {
    return (
        <>
            <Title title={"Select Doctor"} />
            <HorizontalLine />

            <div className="flex gap-4 mb-4 items-center justify-between">
                <div className=" w-1/3">
                    <Label title="Referred By" />
                    <Select
                        value={watch("referred_by") || "SELF"}
                        onChange={(e) => {
                            setValue("referred_by", e);
                        }}
                        placeholder="Select Referred By"
                        showSearch
                        optionFilterProp="children"
                        filterOption={(input, option) => {

                            if (typeof option?.label === 'string') {
                                return option.label.toLowerCase().includes(input.toLowerCase());
                            } else if (option?.children && typeof option.children === 'string') {
                                return option.children.toLowerCase().includes(input.toLowerCase());
                            }
                            return false;
                        }}
                        disabled={disabled}
                    >
                        <Select.Option value="SELF">Self</Select.Option>
                        {Array.isArray(doctors) && doctors.length > 0 ? (
                            doctors.map((doctor) => (
                                <Select.Option
                                    key={doctor.doctor_uid}
                                    value={doctor.doctor_uid}
                                    label={`Dr. ${doctor.doctor_name}`}
                                >
                                    Dr. {doctor.doctor_name}
                                </Select.Option>
                            ))
                        ) : (
                            <Select.Option disabled>
                                No Doctors Available
                            </Select.Option>
                        )}
                    </Select>
                </div>
            </div>

            <ButtonWithIcon
                type={"button"}
                image={<PlusOutlined />}
                title={"Add Doctor"}
                onClick={() => setIsAddDoctorModalOpen(true)}
            />
        </>
    )
}

export default SelectDoctor