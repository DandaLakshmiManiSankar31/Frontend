import { createSlice } from "@reduxjs/toolkit";

const doctorListSlice = createSlice({
    name: "doctorList",
    initialState: {
        data: []
    },
    reducers: {
        updateDoctorList(state, action) {
            state.data = action.payload
        },
        addDoctorList(state, action) {
            state.data.push(action.payload);
        },
        deleteDoctorList(state, action){
            const doctorToDelete = action.payload;
            state.data = state.data.filter((item) => item.key !== doctorToDelete);
        },
        editDoctorList(state, action){
            const doctorToEdit = action.payload.doctor_uid;
            const indexToEdit = state.data.findIndex(doctor => doctor.key === doctorToEdit);

            state.data[indexToEdit] = {
                key: action.payload.doctor_uid,
                address: action.payload.address,
                area: action.payload.area,
                commision: action.payload.commision,
                degree: action.payload.degree,
                doctorName: action.payload.doctor_name,
                mobile: action.payload.mobile
            }
        }
    }
})

export const doctorListActions = doctorListSlice.actions;
export const doctorListReducer = doctorListSlice.reducer;