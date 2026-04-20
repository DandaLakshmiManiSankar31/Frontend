import React, { useEffect, useState } from 'react'
import Title from '../UI/patiententry/Title';
import HorizontalLine from '../Universal/HorizontalLine';
import { useSelector } from 'react-redux';
import { jwtDecode } from 'jwt-decode';
import BarcodeGeneratorPhlebo from './BarcodeGeneratorPhlebo';

const Barcodes = () => {

    const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
    const [decodedToken, setDecodedToken] = useState({});

    useEffect(() => {
        if (authToken) {
            const decoded = jwtDecode(authToken);
            setDecodedToken(decoded);
        }
    }, [authToken]);

    return (
        <div className='bg-white px-8'>
            <Title title={"Generate Bar Code"} />
            <HorizontalLine />

            <BarcodeGeneratorPhlebo
                labDetail={decodedToken}
                lab_uid={decodedToken?.uid}
            />

        </div>
    )
}

export default Barcodes;