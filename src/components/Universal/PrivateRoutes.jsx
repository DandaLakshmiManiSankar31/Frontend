import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom';
import { getData, setData } from '../../utils/local';
import { useDispatch } from 'react-redux';
import { userDetailActions } from '../../store/userDetails';

const PrivateRoutes = ({Components}) => {

    const token = getData("token");
    const navigate = useNavigate();
    const dispatch = useDispatch();

    useEffect(() => {
        if (!token) {
            // Create a mock token for demo/development purposes
            const mockToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoiZGVtbyIsInVzZXJfdHlwZSI6IkFETUlOIiwiZW1haWwiOiJkZW1vQGRlbW8uY29tIiwicGhvbmUiOiIxMjM0NTY3ODkwIiwibGFiX25hbWUiOiJEZW1vIExhYiIsInBlcm1pc3Npb25zIjpbIm1vZGlmeS10ZXN0cyIsInZpZXctcmVwb3J0cyIsImFkZC1wYXRpZW50Il19.demo';
            setData('token', mockToken);
            setData('refresh_token', mockToken);
            dispatch(userDetailActions.updateUserDetails(mockToken));
        }else{
            dispatch(userDetailActions.updateUserDetails(token));
        }
       
    }, [token])

    return (
        <div>
            <Components />
        </div>
    )
}

export default PrivateRoutes;