
import { axiosInstance } from "@config/axiosconfig";
import {
  ADD_REMOVE_LAB_TEST_PARAMETER,
  CENTER_TO_LAB_CASH_PAYMENT,
} from "../config";

export const Center_To_Lab_Cash_Payment = async (data, authToken) => {
  try {
    const response = await axiosInstance.post(CENTER_TO_LAB_CASH_PAYMENT, data, {
      // headers: {
      //   Authorization: `Bearer ${authToken}`,
      //   "Content-Type": "application/json",
      // },
    });
    return response.data;
  } catch (error) {
    console.error("API error:", error);
    throw error;
  }
};

// export const Add_Remove_Lab_Test_Parameter_Post_Request = async (postData,setPostLoading) => {
//   try {
//     setPostLoading(true);
//     const response = await axiosInstance.post(ADD_REMOVE_LAB_TEST_PARAMETER ,   postData,
//       {
//         headers: {
//           Authorization: `Bearer ${authToken}`,
//         },
//       };
//     return response.data;
//   }
//   catch (error) {
//     console.error("API error:", error);
//     throw error;
//   }
//   finally {
//     setPostLoading(false);}
// }

export const Add_Remove_Lab_Test_Parameter_Post_Request = async (
  postData,
  setPostLoading,
  authToken
) => {
  try {
    setPostLoading(true);

    const response = await axiosInstance.post(ADD_REMOVE_LAB_TEST_PARAMETER, postData, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    return response.data;
  } catch (error) {
    console.error("API error:", error);
    throw error;
  } finally {
    setPostLoading(false);
  }
};

export const postReqForJson = async (url, postData, setPostLoading, authToken) => {
  try {
    setPostLoading(true);
    const { data } = await axiosInstance.post(url, postData, {
      headers: {
        Authorization: `Bearer ${authToken}`,
        "Content-Type": "application/json",
      },
    });
    return data;
  } catch (error) {
    console.error("API error:", error);
    throw error;
  } finally {
    setPostLoading(false);
  }
}

export const postReqForFormData = async (url, postData, setPostLoading, authToken) => {
  const formData = new FormData();
  Object.keys(postData).forEach((key) => {
    formData.append(key, postData[key]);
  });

  try {
    setPostLoading(true);
    const { data } = await axiosInstance.post(url, formData, {
      headers: {
        Authorization: `Bearer ${authToken}`,
        "Content-Type": "multipart/form-data",
      },
    });
    return data;
  } catch (error) {
    console.error("API error:", error);
    throw error;
  } finally {
    setPostLoading(false);
  }
}

 export const postRequest = async (url, data, headers = {}, authToken) => {
   // eslint-disable-next-line react-hooks/rules-of-hooks

   try {
     const response = await axiosInstance.post(url, data, {
       headers: {
         "Content-Type": "application/json",
         Authorization: `Bearer ${authToken}`,
         ...headers,
       },
     });
     return response.data;
   } catch (error) {
     console.error("POST request error:", error?.response || error);
     throw error?.response?.data || { message: "Something went wrong!" };
   }
 };
