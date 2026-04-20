import React, { useEffect, useState } from "react";
import Title from "../UI/patiententry/Title";
import HorizontalLine from "../Universal/HorizontalLine";
import { Input } from "../styled/StyledComponents";
import Label from "../styled/Label";
import { axiosInstance } from "@config/axiosconfig";
import {
  LAB_USER_MANAGEMENT,
  LAB_USER_USERNAME_EXITS_CHECK,
} from "../../config";
import { useForm } from "react-hook-form";
import Button from "../Universal/Button";
import { toast } from "react-toastify";
import { useLocation, useNavigate } from "react-router-dom";
import styled from "styled-components";
import {
  CheckCircleFilled,
  CloseCircleFilled,
  EyeInvisibleOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import moment from "moment";
import capitalizeWords from "../../utils/capitalizeWords";
import PermissionsManager from "../UI/labuser/PermissionsManager";
import DepartmentPermissionForDoctor from "../UI/labuser/DepartmentPermissionForDoctor";
import { addressLookup } from "../../utils/address";
import { Select as AntSelect, Spin } from "antd";

const notify = () => toast.success("User created successfully");
const updateNotify = () => toast.success("User updated successfully");
const usernameErrorNotify = () => toast.error("Username Not Available");
const errorNotify = () => toast.error("Something went wrong, Try again later!");

const InputContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-radius: 4px;
  border: 1px solid #d9d9d9;
  height: 48px;
  padding: 0px 10px;

  &:hover {
    border-color: #15c2d5;
    box-shadow: 0 0 1px #15c2d5;
  }
`;

const Select = styled(AntSelect)`
  width: 100%;
  height: 48px;
  border-radius: 4px;
  background: #fafafa;
`;

const roles = [
  { value: "FRONT_DESK", label: "Front Desk" },
  { value: "TECHNICIAN", label: "Lab Technician" },
  { value: "ACCESSION_DESK", label: "Accession Desk" },
  { value: "DOCTOR", label: "Doctor" },
  { value: "INHOUSE_PHLEBOTOMIST", label: "Phlebotomist" },
  // { value: "STOCK_MANAGER", label: "Stock Manager" },
];

const salutations = [
  { label: "Mr.", value: "Mr." },
  { label: "Mrs.", value: "Mrs." },
  { label: "Miss", value: "Miss" },
  { label: "Dr.", value: "Dr." },
];

const AddLabUser = () => {
  const location = useLocation();
  const record = location.state;
  const navigate = useNavigate();

  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [selectedDepartmentPermissions, setSelectedDepartmentPermissions] =
    useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [action, setAction] = useState("add");
  const [isPasswordVisible, setIsPasswordVisible] = useState(true);
  const [userUid, setUserUid] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [userType, setUserType] = useState(null);
  const [mobile, setMobile] = useState();
  const [selectedState, setSelectedState] = useState(null);
  const [username, setUsername] = useState("");
  const [availability, setAvailability] = useState(null);
  const [userNameAvailable, setUsernameAvailable] = useState(null);
  const [loading, setLoading] = useState(false);
  const [usernameError, setUsernameError] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const { register, handleSubmit, setValue, reset, watch } = useForm();

  const dob = watch("dob");
  const salutation = watch("salutation");

  const handlePermission = (value) => {
    // Check if the value is already in the selectedPermissions array
    if (selectedPermissions.includes(value)) {
      // If already selected, remove it
      setSelectedPermissions((prev) => prev.filter((item) => item !== value));
    } else {
      // If not selected, add it
      setSelectedPermissions((prev) => [...prev, value]);
    }
  };

  const onSubmit = async (values) => {
    if (availability === false) {
      usernameErrorNotify();
      return;
    }
    setIsLoading(true);

    let postData = {
      ...values,
      user_type: userType,
      action: action,
      username: username,
      state: selectedState,
      permissions: JSON.stringify(selectedPermissions),
      dept_permissions: JSON.stringify(selectedDepartmentPermissions),
    };

    const formData = new FormData();

    for (const key in postData) {
      if (key === "signature_image" && postData[key] instanceof File) {
        formData.append(key, postData[key]);
      } else {
        formData.append(key, postData[key]);
      }
    }

    if (userUid) {
      formData.append("user_uid", userUid);
    }

    try {
      const { data } = await axiosInstance.post(LAB_USER_MANAGEMENT, formData, {
        headers: {
          Authorization: `Bearer ${authToken}`,
          "Content-Type": "multipart/form-data",
        },
      });

      if (data.status) {
        action === "update" ? updateNotify() : notify();
        navigate("/labuserlist");
      } else {
        console.log(data);
        errorNotify();
      }
    } catch (error) {
      console.error(error);
      errorNotify();
    } finally {
      setIsLoading(false);
    }
  };

  const handleStateChange = (event) => {
    setSelectedState(event);
  };

  const checkUsername = async () => {
    console.log("checkUsername")
    setLoading(true);
    const formData = new FormData();
    formData.append("username", username);

    try {
      const { data } = await axiosInstance.post(
        LAB_USER_USERNAME_EXITS_CHECK,
        formData,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (!data.status) {
        setAvailability(true);
        setUsernameAvailable(data?.message);
      } else if (data.status) {
        setAvailability(false);

        toast.error("Username Not Available");
      }
    } catch (error) {
      console.error(error);
      errorNotify();
    } finally {
      setLoading(false);
    }
  };

  // When Age changes, calculate and update DOB
  const handleAgeChange = (e) => {
    const newAge = e.target.value;
    if (!isNaN(newAge) && newAge > 0) {
      const newDob = moment().subtract(newAge, "years").format("YYYY-MM-DD");
      setValue("dob", newDob);
    }
  };

  const handleMobileChange = (e) => {
    if (e.target.value.length > 10) {
      return;
    }
    const value = e.target.value;
    setMobile(value);
  };

  const handleUsernameChange = (e) => {
    const value = e.target.value.toLowerCase();
    // Only allow letters and numbers; remove invalid characters if pasted in
    const sanitizedValue = value.replace(/[^a-z0-9]/g, "");
    setUsername(sanitizedValue);
    setIsTyping(true); // User has started typing

    // Clear error if the value is valid
    if (/^[a-z0-9]*$/.test(sanitizedValue)) {
      setUsernameError("");
    }
  };

  // Prevent entry of invalid characters via keyDown and show error message
  const handleKeyDown = (e) => {
    if (e.key.length === 1 && !/[a-z0-9]/.test(e.key.toLowerCase())) {
      e.preventDefault();
      setUsernameError("Username cannot have spaces or symbols");
    } else {
      // Optionally clear error if a valid key is pressed
      setUsernameError("");
    }
  };

  useEffect(() => {
    if (isTyping && username) {
      const timeoutId = setTimeout(() => {
        checkUsername();
      }, 500);

      return () => clearTimeout(timeoutId);
    }
  }, [username, isTyping]);

  useEffect(() => {
    if (record) {
      setValue("salutation", record.salutation);
      setValue("first_name", record.first_name);
      setValue(
        "middle_name",
        record.middle_name !== null ? record.middle_name : ""
      );
      setValue("last_name", record.last_name);
      setValue("gender", record.gender);
      setValue("dob", record.dob);
      setValue("age", record.age);
      setValue("user_email", record.user_email);
      setValue("password", "");
      setValue("user_mobile", record.user_mobile);
      setValue("district", record.district);
      setValue("city", record.city);
      setValue("address", record.address);
      setValue("pincode", record.pincode);
      setValue("registration_no", record.registration_no);
      setValue("designation", record.designation);
      setValue("work_exp", record.work_exp);
      setSelectedPermissions(record.permissions || []);
      setSelectedDepartmentPermissions(
        record.dept_permissions || []
      );
      setUsername(record.username);
      setAction("update");
      setIsPasswordVisible(false);
      setUserUid(record?.user_uid);
      setUserType(record?.user_type);
      setSelectedState(record.state);
    }
  }, []);

  useEffect(() => {
    if (record?.user_type === "DOCTOR") {
      setValue("registration_no", record.registration_no);
      setValue("work_exp", record?.work_exp);
    }
  }, [userType, record]);

  useEffect(() => {
    if (userType === "DOCTOR") {
      setValue("salutation", "Dr.");
    }
  }, [userType]);

  useEffect(() => {
    if (dob) {
      const calculatedAge = moment().diff(moment(dob, "YYYY-MM-DD"), "years");
      setValue("age", calculatedAge);
    }
  }, [dob]);

  useEffect(() => {
    if (salutation === "Mr." || salutation === "Ms.") {
      setValue("gender", "male");
    } else if (salutation === "Mrs." || salutation === "Miss") {
      setValue("gender", "female");
    }
  }, [salutation]);

  return (
    <div className="px-8 bg-white">
      <Title title={"Create Lab User"} />
      <HorizontalLine />

      <div className="w-1/3">
        <Label title={"Specify Role"} />
        <Select
          value={userType}
          disabled={record}
          onChange={(e) => setUserType(e)}
          placeholder="Select Role"
          showSearch
          required={true}
        >
          {roles.map((role) => (
            <Option key={role.value} value={role.value}>
              {role.label}
            </Option>
          ))}
        </Select>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6">
        <div className="flex gap-4">
          <div className="flex-grow">
            <Label title={"Salutation"} />
            <Select
              value={watch("salutation")}
              onChange={(value) => {
                setValue("salutation", value);
              }}
              showSearch
              placeholder="Select Salutation"
              required={true}
            >
              {salutations.map((salutation) => (
                <Option key={salutation.value} value={salutation.value}>
                  {salutation.label}
                </Option>
              ))}
            </Select>
          </div>
          <div className="flex-grow">
            <Label title={"First Name"} />
            <Input
              placeholder="Enter first Name"
              {...register("first_name", {
                onChange: (e) => {
                  const capitalizedValue = capitalizeWords(e.target.value);
                  setValue("first_name", capitalizedValue, {
                    shouldValidate: true,
                  });
                },
              })}
              required
            />
          </div>
          <div className="flex-grow">
            <Label title={"Middle Name (Optional)"} />
            <Input
              placeholder="Enter middle Name"
              {...register("middle_name", {
                onChange: (e) => {
                  const capitalizedValue = capitalizeWords(e.target.value);
                  setValue("middle_name", capitalizedValue, {
                    shouldValidate: true,
                  });
                },
              })}
            />
          </div>
          <div className="flex-grow">
            <Label title={"Last Name"} />
            <Input
              placeholder="Enter last Name"
              {...register("last_name", {
                onChange: (e) => {
                  const capitalizedValue = capitalizeWords(e.target.value);
                  setValue("last_name", capitalizedValue, {
                    shouldValidate: true,
                  });
                },
              })}
              required
            />
          </div>
        </div>

        <div className="flex gap-4 mt-4">
          <div className="w-1/3">
            <Label title={"Gender"} />
            <Select
              value={watch("gender")}
              onChange={(value) => {
                setValue("gender", value);
              }}
              showSearch
              placeholder="Select Gender"
              required={true}
            >
              <Option value="male">Male</Option>
              <Option value="female">Female</Option>
            </Select>
          </div>

          {userType !== "DOCTOR" ? (
            <>
              <div className="w-1/3">
                <Label title={"D.O.B"} />
                <Input type="date" {...register("dob")} required />
              </div>
              <div className="w-1/3">
                <Label title={"Age(In Years)"} />
                <Input
                  type="number"
                  placeholder="Enter Age"
                  {...register("age")}
                  required
                  onChange={handleAgeChange}
                />
              </div>
            </>
          ) : (
            <>
              <div className="w-1/3">
                <Label title={"MCI / Registration No. (Optional)"} />
                <Input
                  type="text"
                  {...register("registration_no")}
                  placeholder="Enter MCI / Registration No."
                />
              </div>
              <div className="w-1/3">
                <Label title={"Work Experience"} />
                <Input
                  type="text"
                  placeholder="Enter Work Experience (Optional)"
                  value={watch("work_exp")}
                  onChange={(e) => setValue("work_exp", e.target.value)}
                />
              </div>
            </>
          )}
        </div>

        <div className="flex gap-4 pt-4">
          <div className="w-1/3">
            <Label title={"State (Optional)"} />
            <Select
              onChange={(e) => handleStateChange(e)}
              value={selectedState}
              showSearch
              placeholder="Select State"
            >
              {Object?.keys(addressLookup)?.map((state) => (
                <Option key={state} value={state}>
                  {state}
                </Option>
              ))}
            </Select>
          </div>

          <div className="w-1/3">
            {<Label title={"District (Optional)"} />}
            <Select
              className="focus:outline-none w-full"
              value={watch("district")}
              onChange={(value) => {
                setValue("district", value);
              }}
              showSearch
              placeholder="Select District"
            >
              {selectedState &&
                Object?.keys(addressLookup[selectedState] || "")?.map(
                  (district) => (
                    <option
                      key={district}
                      value={district}
                      selected={watch(district || record?.district)}
                    >
                      {district}
                    </option>
                  )
                )}
            </Select>
          </div>

          <div className="w-1/3">
            <Label title={"City (Optional)"} />
            <Input
              type="text"
              placeholder="Enter City"
              className="focus:outline-none w-full"
              {...register("city", {
                onChange: (e) => {
                  const capitalizedValue = capitalizeWords(e.target.value);
                  setValue("city", capitalizedValue, { shouldValidate: true });
                },
              })}
            />
          </div>
        </div>

        <div className="flex gap-4 mt-4">
          <div className="w-2/3">
            <Label title={"Address (Optional)"} />
            <Input
              type="text"
              placeholder="Enter Address Here"
              className="focus:outline-none w-full"
              {...register("address", {
                onChange: (e) => {
                  const capitalizedValue = capitalizeWords(e.target.value);
                  setValue("address", capitalizedValue, {
                    shouldValidate: true,
                  });
                },
              })}
            />
          </div>
          <div className="flex-grow">
            <Label title={"Pincode (Optional)"} />
            <Input
              type="text"
              placeholder="Enter Pincode"
              className="focus:outline-none w-full"
              {...register("pincode")}
            />
          </div>
        </div>

        <div className="flex gap-4 mt-4">
          <div className="w-1/3">
            <Label title={"Email"} />
            <Input
              placeholder="Enter Email"
              name="randomEmail123"
              {...register("user_email")}
              autoComplete="off"
              required
            />
          </div>

          <div className="w-1/3">
            <Label title={"Create User Name"} />
            <div className="border-[1px] flex items-center p-2 justify-between bg-white h-12 border-[#dddddd] rounded-[4px]">
              <input
                type="text"
                placeholder="Enter User Name"
                className="border-0 focus:outline-none bg-transparent w-full"
                value={username}
                maxLength={15}
                onChange={handleUsernameChange}
                onKeyDown={handleKeyDown}
                required
              />
              {username && (
                loading ? (
                  <Spin />
                ) : availability === true ? (
                  <CheckCircleFilled style={{ color: "green" }} />
                ) : availability === false ? (
                  <CloseCircleFilled style={{ color: "red" }} />
                ) : null
              )}

            </div>
            <div className="p-0 ml-2 text-xs">
              {usernameError ? (
                <p className="text-red-400">{usernameError}</p>
              ) : username ? (
                availability === true ? (
                  <p className="text-green-400">{userNameAvailable}</p>
                ) : availability === false ? (
                  <p className="text-red-400">Username Not Available</p>
                ) : null
              ) : null}
            </div>
          </div>

          <div className="w-1/3">
            <Label title={isPasswordVisible ? "Password" : "Change Password"} />
            <InputContainer>
              <input
                type={showPassword ? "text" : "password"}
                className="w-full focus:outline-none bg-transparent"
                name="randompass123"
                placeholder="Enter password"
                {...register("password")}
                autoComplete="new-password"
              />
              {showPassword ? (
                <EyeOutlined
                  className="text-tertiary text-xl"
                  onClick={() => setShowPassword(!showPassword)}
                />
              ) : (
                <EyeInvisibleOutlined
                  className="text-tertiary text-xl"
                  onClick={() => setShowPassword(!showPassword)}
                />
              )}
            </InputContainer>
          </div>
        </div>

        <div className="flex gap-4 mt-4">
          <div className="w-1/3">
            <Label title={"Mobile Number"} />
            <Input
              placeholder="Enter Mobile"
              {...register("user_mobile")}
              required
              maxLength={10}
            />
          </div>
          <div className="w-1/3">
            <Label title={"Signature"} />
            <Input
              type="file"
              accept="image/*"
              onChange={(e) => {
                setValue("signature_image", e.target.files[0]); // Save file in form state
              }}
              style={{ paddingTop: "10px" }}
            />
          </div>

          <div className="w-1/3">
            <Label title={"Designation"} />
            <Input
              type="text"
              {...register("designation")}
              required
              placeholder="Enter Designation"
            />
          </div>
        </div>

        <div className="my-8">
          <HorizontalLine />
          {(userType === "DOCTOR" || userType === "TECHNICIAN") && (
            <DepartmentPermissionForDoctor
              selectedPermissions={selectedDepartmentPermissions}
              setSelectedPermissions={setSelectedDepartmentPermissions}
            />
          )}

          <PermissionsManager
            handlePermission={handlePermission}
            selectedPermissions={selectedPermissions}
            setSelectedPermissions={setSelectedPermissions}
          />
        </div>

        <div className="flex justify-end mb-4">
          <Button
            title={isLoading ? "Loading..." : "Submit"}
            type={"submit"}
            disable={isLoading}
          />
        </div>
      </form>
    </div>
  );
};

export default AddLabUser;