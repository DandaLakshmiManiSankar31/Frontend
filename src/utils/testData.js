import { getData } from "./local";
import {axiosInstance} from '@config/axiosconfig'
import { GET_PANEL_AND_LABS } from "../config";
import { labDetailActions } from "../store/getLabs";

const authToken = getData("token");

export const getTestsData = async() => {
    try {
        const { data } = await axiosInstance.get(GET_PANEL_AND_LABS, {
          headers: {
            Authorization: `Bearer ${authToken}`
          },
        })
  
        if (data.status) {
          return data.data
        }
  
      } catch (error) {
        console.log(error)
      }
}