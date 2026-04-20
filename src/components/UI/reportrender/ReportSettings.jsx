import React, { useEffect, useState } from 'react'
import { GET_REPORT_HEADERS } from '../../../config';
import {axiosInstance} from '@config/axiosconfig';
import HorizontalLine from '../../Universal/HorizontalLine';
import Label from '../../styled/Label';
import { Input } from '../../styled/StyledComponents';
import Button from '../../Universal/Button';

const ReportSettings = ({ authToken }) => {
    const [letterOptions, setLetterOptions] = useState([]);

    const getLabReportHeaders = async () => {
        try {
            const { data } = await axiosInstance.get(GET_REPORT_HEADERS, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });
            console.log(data)
            setLetterOptions(data.data);
        } catch (error) {
            console.log(error)
        }
    }

    useEffect(()=> {
        getLabReportHeaders();
    }, [authToken]);

    return (
        <div>
            
        </div>
    )
}

export default ReportSettings