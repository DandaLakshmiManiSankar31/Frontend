import React, { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { useSelector } from "react-redux";
import styled from "styled-components";
import Label from "../styled/Label";
import Button from "../Universal/Button";
import { addressLookup } from "../../utils/address";
import { UPDATE_LAB_DETAILS, UPDATE_PHOTO } from "../../config";
import { toast } from "react-toastify";
import { axiosInstance } from "@config/axiosconfig";
import { userDetailActions } from "../../store/userDetails";
import { useDispatch } from "react-redux";
import { setData } from "../../utils/local";
import { Spin } from "antd";
import { Input, Select } from "../styled/StyledComponents";

// const Select = styled.select`
//   border-radius: 12px;
//   border: 1px solid #adadad;
//   background: #fafafa;
//   padding: 10px 10px;
// `;

const Upload = styled.input`
  border-radius: 4px;
  border: 1px solid #adadad;
  background: #fafafa;
  padding: 10px 10px;
`;

const LabProfile = () => {
  const [decodedToken, setDecodedToken] = useState({
    address: "",
    district: "",
    state: "",
    email: "",
    lab_name: "",
    phone: "",
    pincode: "",
    state: "",
  });

  console.log("decodedToken.state==========>", decodedToken.state);

  const [selectedState, setSelectedState] = useState(
    decodedToken?.state.toString().trim() || ""
  );
  const [photo, setPhoto] = useState(null);

  const [isLoading, setIsLoading] = useState(false);

  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");

  const dispatch = useDispatch();

  const notify = () => toast.success("Profile updated succesfully!");

  const errorNotify = () =>
    toast.error("Something went wrong. Try again later!");

  const handleStateChange = (event) => {
    const newState = event.target.value;
    setSelectedState(newState);
  };

  const onFormSubmit = (e) => {
    setIsLoading(true);
    e.preventDefault();

    const formData = new URLSearchParams();

    formData.append("lab_name", decodedToken.lab_name);
    formData.append("phone", decodedToken.phone);
    formData.append("email", decodedToken.email);
    formData.append(
      "state",
      selectedState === "" ? decodedToken.state : selectedState
    );
    formData.append("district", decodedToken.district);
    formData.append("pincode", decodedToken.pincode);
    formData.append("address", decodedToken.address);

    const updateProfile = async () => {
      try {
        const { data } = await axiosInstance.post(
          UPDATE_LAB_DETAILS,
          formData,
          {
            headers: {
              Authorization: `Bearer ${authToken}`,
              // 'Content-Type': 'multipart/form-data'
            },
          }
        );

        if (data.status) {
          dispatch(userDetailActions.updateUserDetails(data.data.token));
          setData("token", data.data.token);

          notify();
          setIsLoading(false);
        } else {
          setIsLoading(false);
          errorNotify();
          console.log(data);
        }
      } catch (error) {
        console.log(error);
        errorNotify();
        setIsLoading(false);
      }
    };
    updateProfile();
  };

  const handleFileChange = (e) => {
    const file = e.currentTarget.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        img.onload = () => {
          // Set maximum dimensions for resizing
          const MAX_WIDTH = 300; // Adjust as needed
          const MAX_HEIGHT = 300; // Adjust as needed
          let width = img.width;
          let height = img.height;

          // Calculate the new dimensions while maintaining the aspect ratio
          if (width > MAX_WIDTH || height > MAX_HEIGHT) {
            if (width > height) {
              height = (height * MAX_WIDTH) / width;
              width = MAX_WIDTH;
            } else {
              width = (width * MAX_HEIGHT) / height;
              height = MAX_HEIGHT;
            }
          }

          // Draw the resized image on a canvas
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);

          // Convert the canvas to a Base64 string
          const base64String = canvas.toDataURL("image/jpeg", 0.7); // Adjust quality (0.1 to 1.0) as needed
          setPhoto(base64String);
        };
      };
      reader.readAsDataURL(file);
    }
  };

  const changePhoto = async () => {
    setIsLoading(true);

    // const formData = new URLSearchParams();
    // formData.append("lab_profile", photo);
    const postData = {
      lab_profile: photo,
    };

    // console.log(photo)

    try {
      const { data } = await axiosInstance.post(UPDATE_PHOTO, postData, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      console.log(data);
      if (data.status) {
        dispatch(userDetailActions.updateUserDetails(data.data.token));
        setData("token", data.data.token);

        notify();
        setIsLoading(false);
      } else {
        setIsLoading(false);
        errorNotify();
        console.log(data);
      }
    } catch (error) {
      console.log(error);
      errorNotify();
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (authToken) {
      const decoded = jwtDecode(authToken);
      setDecodedToken(decoded);
    }
  }, [authToken]);

  useEffect(() => {
    if (decodedToken.state && addressLookup[decodedToken.state]) {
      setSelectedState(decodedToken.state);
    }
  }, [decodedToken.state, addressLookup]);
  return (
    <div className="bg-white px-12">
      <div className="flex gap-4">
        <div>
          <Label title="Lab logo" />
          <div className="flex items-center gap-4">
            <Upload
              type="file"
              onChange={handleFileChange}
              accept=".png, .jpg "
            />
            <Button
              title={isLoading ? "Loading..." : "Upload"}
              type="button"
              disable={isLoading}
              onClick={changePhoto}
            />
          </div>
        </div>
      </div>

      <div className="flex gap-4 pt-4">
        <div>
          <Label title="Lab UID" />
          <Input value={decodedToken.uid} onChange={() => {}} disabled />
        </div>
        <div className="flex-grow">
          <Label title="Lab Name" />
          <Input
            className="w-full focus:outline-none"
            placeholder="Enter Lab Name"
            value={decodedToken.lab_name}
            onChange={(e) =>
              setDecodedToken({ ...decodedToken, lab_name: e.target.value })
            }
          />
        </div>
        <div className="flex-grow">
          <Label title="Phone Number" />
          <Input
            className="w-full focus:outline-none"
            placeholder="Enter Mobile Number"
            value={decodedToken.phone}
            onChange={(e) =>
              setDecodedToken({ ...decodedToken, phone: e.target.value })
            }
          />
        </div>
        <div className="flex-grow">
          <Label title="Email" />
          <Input
            className="w-full focus:outline-none"
            placeholder="Enter Email Address"
            value={decodedToken.email}
            onChange={(e) =>
              setDecodedToken({ ...decodedToken, email: e.target.value })
            }
          />
        </div>
      </div>

      <div className="flex gap-4 mt-4">
        <div className="flex-grow">
          <Label title={`Selected State`} />
          <Select
            className="focus:outline-none w-full"
            value={selectedState}
            onChange={handleStateChange}
          >
            <option value="">Select State</option>
            {Object.keys(addressLookup).map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex-grow">
          <Label title={`Selected District`} />
          <Select
            className="focus:outline-none w-full"
            value={decodedToken.district}
            onChange={(e) =>
              setDecodedToken({ ...decodedToken, district: e.target.value })
            }
          >
            <option value="">Select District</option>
            {selectedState &&
              Object?.keys(addressLookup[selectedState])?.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
          </Select>
        </div>
        <div className="flex-grow">
          <Label title="Pincode" />
          <Input
            className="w-full focus:outline-none"
            placeholder="Enter Pincode"
            value={decodedToken.pincode}
            onChange={(e) =>
              setDecodedToken({ ...decodedToken, pincode: e.target.value })
            }
          />
        </div>
      </div>

      <div className="mt-4">
        <Label title="Address" />
        <Input
          className="w-full focus:outline-none"
          placeholder="Enter Address"
          value={decodedToken.address}
          onChange={(e) =>
            setDecodedToken({ ...decodedToken, address: e.target.value })
          }
        />
      </div>

      <div className="mt-4 flex justify-end">
        <Button
          title={isLoading ? "Loading..." : "Update"}
          type="button"
          disable={isLoading}
          onClick={onFormSubmit}
        />
      </div>
    </div>
  );
};

export default LabProfile;
