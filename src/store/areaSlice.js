import { createSlice } from "@reduxjs/toolkit";

const areaListSlice = createSlice({
    name: "areaList",
    initialState: {
        data: []
    },
    reducers: {
        updateAreaList(state, action) {
            state.data = action.payload
        },
        addAreaList(state, action) {
            state.data.push(action.payload);
        },
        deleteAreaList(state, action){
            const areaUidToDelete = action.payload;
            state.data = state.data.filter((item) => item.area_uid !== areaUidToDelete);
        }
    }
})

export const areaListActions = areaListSlice.actions;
export const areaListReducer = areaListSlice.reducer;