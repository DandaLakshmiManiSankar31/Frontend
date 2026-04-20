import React, { useEffect, useState } from 'react'
import { axiosInstance } from '@config/axiosconfig';
import { GET_INCOMMING_SAMPLE_ASSOCIATED_LAB } from '../../../config';
import Label from '../../styled/Label';
import { Select as AntSelect } from 'antd';
import styled from 'styled-components';


const Select = styled(AntSelect).attrs(props => ({

  style: {
    width: '100%',
    height: '48px',
    borderRadius: '4px',
    background: '#fafafa',
  },
  ...props,
}))``;

const { Option } = AntSelect;

const SelectLabCenter = ({ reg, decodedToken, authToken, setValue, watch }) => {
    const [labCenters, setLabCenters] = useState([]);

    const incomingLabCenters = async () => {
        try {
            const { data } = await axiosInstance.get(
                GET_INCOMMING_SAMPLE_ASSOCIATED_LAB,
                {
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                    },
                }
            );

            if (data.status) {
                setLabCenters(data.data.without_id.map((item) => { 
                    return { 
                        lab_name: item.lab_details.lab_name, 
                        center_uid: item.lab_details.uid 
                    } 
                }));
            }
        } catch (error) {
            console.log(error)
        }
    };

    useEffect(() => {
        if (authToken) {
            incomingLabCenters();
        }
    }, [authToken]);

    useEffect(() => {
        setValue("lab_center_uid", decodedToken?.uid)
    }, [decodedToken])

    return (
        <div className="flex-grow">

       
            <Select 
                {...reg} 
                value={watch("lab_center_uid")}
                onChange={(val) => {
                    setValue("lab_center_uid", val)
                }}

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
                placeholder="Select lab center"
            >

                <Option value={decodedToken?.uid} key={decodedToken?.uid}>
                    {decodedToken?.lab_name} (Own Lab)
                </Option>
                {labCenters.map((item) => (
                    <Option key={item.center_uid} value={item.center_uid}>
                        {item.lab_name}
                    </Option>
                ))}

            </Select>
        </div>
    )
}

export default SelectLabCenter