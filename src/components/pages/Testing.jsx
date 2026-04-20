import {axiosInstance} from '@config/axiosconfig'
import React from 'react'

const Testing = () => {
    const addPointApi = async () => {
       
        const token ="eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJ1c2VyX3R5cGUiOiJDYXJwZW50ZXIiLCJyZWZlcmVuY2VfYnkiOiJBZG1pbiIsInJlZmVyZW5jZV9pZCI6IjAiLCJuYW1lIjoia2hlbGVuZHJhIExpbGhhcmUiLCJlbWFpbCI6ImtoZWxlbmRyYTMyMUBnbWFpbC5jb20iLCJwaG9uZSI6Ijg4MzkzOTU3NDAiLCJ1cGlfaWQiOiI4ODM5Mzk1NzQwQHBheXRtIiwicGFzc3dvcmQiOiJRV0VSVFkiLCJzdGF0ZSI6IjciLCJkaXN0cmljdCI6IjEyMCIsImFkZHJlc3MiOiJTdHJlZXQtNywgSG91c2Ugbm8uLTY1MywgTmVhciBTYWludCBYYXZpZXIncyBTY2hvb2wsIFNoYW50aW5hZ2FyIiwiYWdlIjoiMzEiLCJtYXJyaWVkIjoiWWVzIiwiZG9iIjoiMTk5Mi0wOS0wOCIsImFuaXZlcnNhcnlfZGF0ZSI6IjIwMjMtMDUtMDIifQ.mViWLWVpzu4o5xORv9y8J1yWjE9IrFDHAp8nLpW1atA";
        const postData = {
          carpenter_id: "1",
          qrcode_id: "Ad_662b51439f8a3"
        }
    
        const formData = new FormData();
    
        // Convert data object to FormData
        for (const key in postData) {
          formData.append(key, postData[key]);
        }
    
        try {
          const { data } = await axiosInstance.post("https://admin.annidoors.in/Api/scan_pointsv1", formData, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
    
          if (data.status) {
 
            // setResponseData(data.message);
          }
          else{
            console.log(data)
            // setResponseData(data.message);
          }
        } catch (error) {
          console.log("error" ,error)
        }
      }
  return (
    <div>
        <button onClick={addPointApi}>Click me</button>
    </div>
  )
}

export default Testing