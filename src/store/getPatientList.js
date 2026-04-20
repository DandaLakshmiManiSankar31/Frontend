import { createSlice } from "@reduxjs/toolkit";

const patientListSlice = createSlice({
    name: "patientList",
    initialState: {
        data: []
    },
    reducers: {
        updatePatientList(state, action){
            state.data = action.payload
        },
        addPatientList(state, action){
            const itemToBeAdded = action.payload;
            const isItemAlreadyExit = state.data.find(item => item.patient_uid === itemToBeAdded.patient_uid);
            if(!isItemAlreadyExit){
                state.data.push(itemToBeAdded);
            }
        }
    }
})

export const patientListActions = patientListSlice.actions;
export const patientListReducer = patientListSlice.reducer;