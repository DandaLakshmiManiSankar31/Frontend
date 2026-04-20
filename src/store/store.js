import { configureStore } from "@reduxjs/toolkit";
import { userDetailReducer } from "./userDetails";
import {labDetailReducer} from "./getLabs";
import { patientListReducer } from "./getPatientList";
import { doctorListReducer } from "./getDoctorsSlice";
import { areaListReducer } from "./areaSlice";
import { sidebarReducer } from "./sidebarSlice";

export const store = configureStore({
  reducer: { 
    userInfo: userDetailReducer,
    labInfo: labDetailReducer,
    patientList: patientListReducer,
    doctorList: doctorListReducer,
    areaList: areaListReducer,
    toggleSidebar: sidebarReducer
  },
});