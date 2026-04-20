import { useState } from "react";
import { Select, Tooltip } from "antd";
import { ADD_ANALYTE_METHOD, GET_ANALYTE_METHODS } from "../../../config";
import { useApiRequest } from "../../../Api/GetRequest";
import { toast } from "react-toastify";
import { postRequest } from "../../../Api/PostRequest";
import { useDispatch } from "react-redux";
import { labDetailActions } from "../../../store/getLabs";
import Button from "../../Universal/Button";

const { Option } = Select;

const MethodSelector = ({
  parameters,
  setIsModalOpen,
  testList
}) => {
  const [localParams, setLocalParams] = useState(parameters?.childData || []);
  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  const dispatch = useDispatch();

  const {
    data: methodList,
    loading: methodLoading,
    error: methodError,
    refetch: refetchMethods,
  } = useApiRequest(GET_ANALYTE_METHODS, "GET", null, authToken);

  const handleMethodChange = (index, selectedMethodUid, parameteruid) => {
    const updated = [...localParams];

    // Set the selected method_uid for the parameter at the given index
    updated[index] = {
      ...updated[index],
      uid: parameteruid, // ensure param_uid is present
      method_uid: selectedMethodUid, // save method_uid for later use
    };

    setLocalParams(updated);
  };

  const handleSave = async () => {
    const methodDetails = localParams
      .filter((param) => param.method_uid)
      .map((param) => ({
        [param.uid]: param.method_uid,
      }));

    const queryParams = {
      lab_uid: parameters?.labuid,
      test_uid: parameters?.testuid,
      method_details: methodDetails,
    };

    try {
      const response = await postRequest(
        ADD_ANALYTE_METHOD,
        queryParams,
        {},
        authToken
      );

      if (response.status) {
        const updatedLabDetails = JSON.parse(JSON.stringify(testList));

        const testIndex = updatedLabDetails.findIndex(
          (test) => test.test_uid === localParams[0].test_uid
        );

        if (testIndex !== -1) {

          const paramArray = updatedLabDetails[testIndex].param;

          methodDetails.forEach((methodObj) => {
            const parameter_uid = Object.keys(methodObj)[0];
            const method_uid = methodObj[parameter_uid];

            const paramIndex = paramArray.findIndex(
              (p) => p.parameter_uid === parameter_uid
            );

            if (paramIndex !== -1) {
              paramArray[paramIndex].parameter_method = method_uid;
            }
          });

          dispatch(labDetailActions.updateLabDetails(updatedLabDetails));
        }

        toast.success(response.message);
        setIsModalOpen(false);
      }
    } catch (error) {
      toast.error("Error updating method details");
      console.error("Error:", error);
    }
  };
 

  return (
    <div className="bg-white w-full max-w-4xl rounded-lg shadow p-6">
      <div className="mb-4 border-b pb-3">
        <h2 className="text-lg font-semibold">{localParams[0]?.testname}</h2>
      </div>

      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-gray-100 text-sm">
            <th className="p-2 w-1/12">SL</th>
            <th className="p-2 w-7/12">Parameter Detail</th>
            <th className="p-2 w-4/12">Method</th>
          </tr>
        </thead>
        <tbody>
          {localParams.map((param, index) => (
            <tr key={param.uid || index} className="border-t text-sm">
              <td className="p-2 text-center">
                {String(index + 1).padStart(2, "0")}
              </td>
              <td className="p-2">{param.parameter}</td>
              <td className="p-2">
                <Select
                  showSearch
                  placeholder="Select Method"
                  optionFilterProp="children"
                  onChange={(value) =>
                    handleMethodChange(index, value, param.parameter_uid)
                  }
                  defaultValue={param.parameter_method || undefined}
                  value={param.method_uid || undefined}
                  loading={methodLoading}
                  style={{ width: "100%" }}
                  filterOption={(input, option) => {
                    const methodFullName =
                      option?.method_full_name?.toLowerCase() || "";
                    const methodShort = option?.method?.toLowerCase() || "";

                    return (
                      methodFullName.includes(input.toLowerCase()) ||
                      methodShort.includes(input.toLowerCase())
                    );
                  }}
                >
                  {methodList?.map((methodObj) => (
                    <Option
                      key={methodObj.method_uid}
                      value={methodObj.method_uid}
                      method={methodObj.method || ""}
                      method_full_name={methodObj.method_full_name || ""}
                    >
                      <Tooltip title={methodObj.method_full_name} placement="right">
                        {methodObj.method
                          ? methodObj.method
                          : methodObj.method_full_name}
                      </Tooltip>
                    </Option>
                  ))}
                </Select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="pt-4 flex justify-end">
        <Button onClick={handleSave} title="Save" />
      </div>
    </div>
  );
};

export default MethodSelector;
