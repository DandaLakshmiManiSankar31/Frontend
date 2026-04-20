import { createSlice } from "@reduxjs/toolkit";

const labDetailsSlice = createSlice({
  name: "labDetails",
  initialState: {
    data: [],
  },
  reducers: {
    updateLabDetails(state, action) {
      state.data = action.payload;
    },
    updateTestConcession(state, action) {
      const { test_uid, status } = action.payload;
      const test = state.data.find((test) => test.test_uid === test_uid);
      if (test) {
        test.concession_applicable = status;
      }
    },
    updatePackageConcession(state, action) {
      const { package_uid, status } = action.payload;
      const packageItem = state.data.find(
        (pkg) => pkg.package_uid === package_uid
      );
      if (packageItem) {
        packageItem.concession_applicable = status;
      }
    },
  },
});

export const labDetailActions = labDetailsSlice.actions;
export const labDetailReducer = labDetailsSlice.reducer;
