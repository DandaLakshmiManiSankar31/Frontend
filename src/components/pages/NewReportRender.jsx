import { useEffect, useState } from "react";
import { PDFViewer } from "@react-pdf/renderer";
import NewReport from "../Universal/NewReport";
import { CloseSquareOutlined } from "@ant-design/icons";
import { useLocation, useNavigate } from "react-router-dom";
import {
  GET_REPORT_HEADERS,
  GET_REPORT_PREVIEW_DETAILS,
  imageURL,
  UPDATE_HEADER_DIMENSIONS,
} from "../../config";
import { axiosInstance } from "@config/axiosconfig";
import AntSpinner from "../Universal/AntSpinner";
import { jwtDecode } from "jwt-decode";
import { AwaitedBadge, SuccessBadge, WarnBadge } from "../Universal/Badges";
import { BarcodeToBase64 } from "../Universal/BarcodeToBase64";
import { Input } from "../styled/StyledComponents";
import Label from "../styled/Label";
import HorizontalLine from "../Universal/HorizontalLine";
import Button from "../Universal/Button";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { Select, Checkbox } from "antd";
import AdvanceEdit from "../UI/editbooking/AdvanceView";

const successNotify = () =>
  toast.success("Header dimensions updated successfully!!");
const errorNotify = () => toast.error("Something went wrong!!");

const { Option, OptGroup } = Select;

const NewReportRender = () => {
  const [updatedSampleProcessingLog, setUpdatedSampleProcessingLog] =
    useState();

  const handleUpdateSampleProcessingLog = (updatedData) => {
    setUpdatedSampleProcessingLog((prevData) => ({
      ...prevData,
      ...updatedData,
    }));

    console.log("Updated data:", {
      ...sample_processing_log,
      ...updatedData,
    });
  };
  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  const navigation = useNavigate();
  const location = useLocation();
  const {
    report_uid,
    patient_uid,
    patient_name,
    sample_processing_log,
    report_status,
  } = location.state;
  const [isLoading, setIsLoading] = useState(false);
  const [reportData, setReportData] = useState({});
  const [authenticators, setAuthenticators] = useState([]);
  const [logo, setLogo] = useState("");
  const [barcodeBase64, setBarcodeBase64] = useState("");
  const [letterOptions, setLetterOptions] = useState([]);
  const [selectedLetterHead, setSelectedLetterHead] = useState({});
  const [withHeader, setWithHeader] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  // const [selectedTest, setSelectedTest] = useState([]);
  // const [selectedPackage, setSelectedPackage] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);

  useEffect(() => {
    if (sample_processing_log) {
      setUpdatedSampleProcessingLog({
        patient_registered_on:
          sample_processing_log?.patient_registered_on || "",
        sample_collected_at: sample_processing_log?.sample_collected_at || "",
        sample_collected_on: sample_processing_log?.sample_collected_on || "",
        report_released_on: sample_processing_log?.report_released_on || null,
        sample_received_on: sample_processing_log?.sample_received_on || "",
        sample_type: sample_processing_log?.sample_type || "",
        sample_uid: sample_processing_log?.sample_uid || null,
      });
    }
  }, [sample_processing_log]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    mode: "onChange",
  });

  const headerHeight = watch("headerHeight");
  const footerHeight = watch("footerHeight");
  const leftMargin = watch("leftMargin");
  const rightMargin = watch("rightMargin");

  useEffect(() => {
    const allSelections = [...allTestIds, ...allPackageTests.flat()];

    setSelectedItems([...new Set(allSelections)]);
  }, [reportData]);

  const getReportData = async () => {
    setIsLoading(true);

    try {
      const { data } = await axiosInstance.get(
        `${GET_REPORT_PREVIEW_DETAILS}?report_uid=${report_uid}&patient_uid=${patient_uid}`,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      if (data.status) {
        setReportData(data.data);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  const getLabReportHeaders = async () => {
    try {
      const { data } = await axiosInstance.get(GET_REPORT_HEADERS, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        setLetterOptions(data.data);
        setSelectedLetterHead(data.data[0]);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const onSubmit = async (values) => {
    const postData = {
      ...values,
      profileuid: selectedLetterHead.profile_uid,
    };

    setSubmitLoading(true);
    try {
      const { data } = await axiosInstance.post(
        UPDATE_HEADER_DIMENSIONS,
        postData,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );
      if (data.status) {
        successNotify();
      } else {
        errorNotify();
      }
    } catch (error) {
      console.log(error);
      errorNotify();
    } finally {
      setSubmitLoading(false);
    }
  };

  useEffect(() => {
    if (authToken) {
      const decoded = jwtDecode(authToken);
      getReportData();
      setLogo(imageURL + decoded.lab_profile.replace(/^\./, ""));
      getLabReportHeaders();
    }
  }, [authToken]);

  useEffect(() => {
    if (selectedLetterHead) {
      setValue("headerHeight", selectedLetterHead.header_height);
      setValue("footerHeight", selectedLetterHead.footer_height);
      setValue("leftMargin", selectedLetterHead.left_margin);
      setValue("rightMargin", selectedLetterHead.right_margin);
      setAuthenticators(selectedLetterHead.authenticators);
    }
  }, [selectedLetterHead]);

  useEffect(() => {
    const convertBarcode = async () => {
      try {
        const base64 = await BarcodeToBase64(patient_uid);
        setBarcodeBase64(base64);
      } catch (error) {
        console.error("Failed to generate barcode Base64:", error);
      }
    };

    if (patient_uid) {
      convertBarcode();
    }
  }, []);

  if (isLoading) {
    return <AntSpinner />;
  }
  
  const testDetails = reportData?.investigation?.test_details || [];

  const packageDetail = reportData?.investigation?.package_test_details || [];

  const allOptions = [
    ...testDetails.map((test) => ({ ...test, type: "test" })),
    ...packageDetail.map((pkg) => ({ ...pkg, type: "package" })),
  ];

  const allUids = allOptions.map((item) =>
    item.type === "test" ? item.test_uid : item.package_uid
  );

  const allTestIds = testDetails.map((test) => test?.test_uid);
  const allPackageIds = packageDetail.map((pkg) => pkg?.package_uid);
  const allPackageTests = packageDetail.map((pkg) =>
    pkg.test_data.map((test) => test.test_uid)
  );

  // Mapping of package_uid to its contained test_uids
  const packageTestsMap = packageDetail.reduce((acc, pkg) => {
    acc[pkg.package_uid] = pkg.test_data?.map((test) => test.test_uid); // Assuming `tests` contains test_uid
    return acc;
  }, {});

  const handleSelectChange = (values) => {
    // Handle the "Select All" option
    if (values.includes("select_all")) {
      // If "select_all" is being added (which means it wasn't there before)
      // Select everything
      const allSelections = [
        ...allTestIds,
        ...allPackageTests.flat(),
        // "select_all",
      ];

      // Remove duplicates and set as selected
      setSelectedItems([...new Set(allSelections)]);
    } else {
      // "select_all" is being unchecked - deselect everything
      setSelectedItems([]);
    }

    // If we're here, "select_all" is not being toggled.
    // Create a new Set from the selected values
    let newSelected = new Set(values);

    // Process packages - when a package is selected, also select all its tests
    values.forEach((selectedValue) => {
      // Check if it's a package UID
      if (allPackageIds.includes(selectedValue)) {
        const testsInPackage = packageTestsMap[selectedValue] || [];
        // Add all tests from the package to the selection
        testsInPackage.forEach((testUid) => newSelected.add(testUid));
      }
    });

    // Check if all possible items are selected to determine if we should add "select_all"
    const allPossibleItems = [
      ...allTestIds,
      ...allPackageIds,
      ...allPackageTests.flat(),
    ];

    const allItemsSelected = allPossibleItems.every((item) =>
      newSelected.has(item)
    );

    // If all items are selected, add "select_all" to the selection
    if (allItemsSelected) {
      newSelected.add("select_all");
    }

    // Update the state with the new selection
    setSelectedItems([...newSelected]);
  };

  // When a package is selected/deselected, update test selection
  const handlePackageSelection = (pkg) => {
    // Check if all tests in the package are already selected
    const allTestsSelected = pkg.test_data?.every((test) =>
      selectedItems.includes(test.test_uid)
    );

    let newSelected = [...selectedItems];

    if (allTestsSelected) {
      // Deselect all tests within the package
      newSelected = newSelected.filter(
        (item) => !pkg.test_data.some((test) => test.test_uid === item)
      );
    } else {
      // Select all tests within the package
      const testUids = pkg.test_data.map((test) => test.test_uid);
      // Add only test UIDs that aren't already selected
      testUids.forEach((uid) => {
        if (!newSelected.includes(uid)) {
          newSelected.push(uid);
        }
      });
    }

    setSelectedItems(newSelected);
  };

  const handleTestSelection = (packageUid, testUid) => {
    let newSelected = [...selectedItems];

    if (newSelected.includes(testUid)) {
      // Deselect only the test
      newSelected = newSelected.filter((item) => item !== testUid);
      // If all tests are unchecked, remove the package selection
      const remainingTests = packageDetail
        .find((pkg) => pkg.package_uid === packageUid)
        ?.test_data.map((t) => t.test_uid);
      if (remainingTests.every((tid) => !newSelected.includes(tid))) {
        newSelected = newSelected.filter((item) => item !== packageUid);
      }
    } else {
      // Select the test
      newSelected.push(testUid);
    }

    setSelectedItems(newSelected);
  };

  const filteredTests =
    selectedItems.length > 0
      ? testDetails.filter((test) => {
        return selectedItems.includes(test.test_uid);
      })
      : [];

  const filteredPackages =
    (selectedItems.length > 0 &&
      packageDetail.map((pkg) => ({
        ...pkg,
        test_data: pkg.test_data.filter((test) =>
          selectedItems.includes(test.test_uid)
        ),
      }))) ||
    [];

  return (
    <div className="px-8 bg-white w-full">
      <p className="font-bold text-2xl">Print Settings</p>
      <HorizontalLine />

      <div className="">
        {letterOptions.map((letterHead) => (
          <div
            className="flex justify-between items-center "
            key={letterHead.profile_uid}
          >
            <div className="flex items-center gap-4">
              <input
                type="radio"
                name="letterhead"
                value={letterHead.profile_uid}
                onChange={() => setSelectedLetterHead(letterHead)}
                defaultChecked={
                  letterHead.profile_uid === selectedLetterHead.profile_uid
                }
              />
              <p className="text-[#897575] text-sm">
                {letterHead.profile_name}
              </p>
            </div>
            <div className="flex flex-row gap-3">
              <div className="multi-select-dropdown">
                <Label title="Select Test or Package" />
                <Select
                  mode="multiple"
                  placeholder="Select Test or Package"
                  value={selectedItems.length > 0 ? selectedItems : undefined}
                  size="large"
                  onChange={handleSelectChange}
                  style={{ width: "300px" }}
                  maxTagCount="responsive"
                  optionFilterProp="label"
                >
                  <Option
                    key="select_all"
                    value="select_all"
                    label="Select All"
                  >
                    <Checkbox
                      checked={
                        (allTestIds || []).every((id) =>
                          selectedItems.includes(id)
                        ) &&
                        (allPackageTests || [])
                          .flat()
                          .every((id) => selectedItems.includes(id))
                      }
                      indeterminate={
                        selectedItems.length > 0 &&
                        (!allTestIds.every((id) =>
                          selectedItems.includes(id)
                        ) ||
                          !allPackageTests
                            .flat()
                            .every((id) => selectedItems.includes(id)))
                      }
                      onChange={(e) => {
                        if (e.target.checked) {
                          const allSelections = [
                            ...allTestIds,
                            ...allPackageTests.flat(),
                          ];
                          setSelectedItems([...new Set(allSelections)]);
                        } else {
                          setSelectedItems([]);
                        }
                      }}
                    />
                    <span style={{ marginLeft: "8px" }}>Select All</span>
                  </Option>
                  {/* Grouped Tests */}
                  <OptGroup label="Tests">
                    {testDetails.map((test) => (
                      <Option
                        key={test?.test_uid}
                        value={test?.test_uid}
                        label={test?.test?.Testname || "Unknown Test"}
                      >
                        <Checkbox
                          checked={selectedItems.includes(test?.test_uid)}
                        />
                        <span style={{ marginLeft: "8px" }}>
                          {test?.test?.Testname || "Unknown Test"}
                        </span>
                      </Option>
                    ))}
                  </OptGroup>
                  {/* Grouped Packages with Expandable Tests */}
                  <OptGroup label="Packages">
                    {packageDetail.map((pkg) => {
                      // Check if all tests within this package are selected
                      const allPackageTestsSelected = pkg.test_data?.every(
                        (test) => selectedItems.includes(test.test_uid)
                      );

                      return (
                        <Option
                          key={pkg?.package_uid}
                          value={pkg?.package_uid}
                          label={pkg?.package_name || "Unknown Package"}
                        >
                          {/* Package Checkbox - checked if all tests are selected */}
                          <Checkbox
                            checked={allPackageTestsSelected}
                            onChange={() => handlePackageSelection(pkg)}
                          />
                          <span
                            style={{ marginLeft: "8px", fontWeight: "bold" }}
                            title={pkg?.package_name || "Unknown Package"} // Show full name on hover
                          >
                            {pkg?.package_name || "Unknown Package"}
                          </span>

                          {/* Nested Test Selection Inside Package */}
                          {pkg.test_data?.map((test) => (
                            <div
                              key={test.test_uid}
                              style={{ paddingLeft: "20px" }}
                            >
                              {/* Test Checkbox */}
                              <Checkbox
                                checked={selectedItems.includes(test.test_uid)}
                                onChange={() =>
                                  handleTestSelection(
                                    pkg.package_uid,
                                    test.test_uid
                                  )
                                }
                              />
                              <span
                                style={{ marginLeft: "8px" }}
                                title={test?.testname || "Unknown Test"} // Show full name on hover
                              >
                                {test?.testname || "Unknown Test"}
                              </span>
                            </div>
                          ))}
                        </Option>
                      );
                    })}
                  </OptGroup>
                </Select>
              </div>

              <div className="advance-edit-container pt-6">
                <AdvanceEdit
                  patientData={
                    updatedSampleProcessingLog || sample_processing_log
                  }
                  onUpdate={handleUpdateSampleProcessingLog}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <form
        className="flex gap-4 mt-2 items-end "
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="flex-grow ">
          <Label title={"Header Height (In cm)"} />
          <Input
            name="headerHeight"
            {...register("headerHeight", {
              required: "Header height is required",
              min: { value: 1, message: "Value must be at least 1" },
              max: { value: 10, message: "Value must be at most 10" },
            })}
            type="number"
          />

          <p className="text-red-500 h-1 text-sm">
            {errors.headerHeight?.message}
          </p>
        </div>
        <div className="flex-grow">
          <Label title={"Footer Height (In cm)"} />
          <Input
            name="footerHeight"
            {...register("footerHeight", {
              required: "Header height is required",
              min: { value: 1, message: "Value must be at least 1" },
              max: { value: 10, message: "Value must be at most 10" },
            })}
            required
            type="number"
          />
          <p className="text-red-500 h-1 text-sm">
            {errors.footerHeight?.message}
          </p>
        </div>
        <div className="flex-grow">
          <Label title={"Left Margin (In cm)"} />
          <Input
            name="leftMargin"
            {...register("leftMargin", {
              required: "Header height is required",
              min: { value: 1, message: "Value must be at least 1" },
              max: { value: 10, message: "Value must be at most 10" },
            })}
            required
            type="number"
          />
          <p className="text-red-500 h-1 text-sm">
            {errors.leftMargin?.message}
          </p>
        </div>

        <div className="flex-grow">
          <Label title={"Right Margin (In cm)"} />
          <Input
            name="rightMargin"
            {...register("rightMargin", {
              required: "Header height is required",
              min: { value: 1, message: "Value must be at least 1" },
              max: { value: 10, message: "Value must be at most 10" },
            })}
            required
            type="number"
          />
          <p className="text-red-500 h-1 text-sm">
            {errors.rightMargin?.message}
          </p>
        </div>
        <div className="mb-1">
          <Button
            title={submitLoading ? "Loading..." : "Update"}
            disable={submitLoading}
          />
        </div>
      </form>

      <div className="border rounded-md p-4 mt-4">
        <div className="flex justify-between items-center border-b pb-2">
          <p className="font-bold text-lg">{patient_name}'s Report</p>

          <div className="flex gap-4 items-center">
            <div>
              {report_status === "PENDING" && (
                <AwaitedBadge title={"Pending Report"} />
              )}
              {report_status === "FINAL" && (
                <SuccessBadge title={"Final Report"} />
              )}
              {report_status === "INPROGRESS" && (
                <WarnBadge title={"Interim Report"} />
              )}
              {!report_status && <AwaitedBadge title={"NA"} />}
            </div>
            <CloseSquareOutlined
              className="text-3xl text-tertiary cursor-pointer"
              onClick={() => navigation("/reportfrontdesk")}
            />
          </div>
        </div>

        <div className="flex gap-4 items-center mt-4">
          <div className="flex items-center">
            <input
              type="checkbox"
              id="withLetterhead"
              checked={withHeader}
              onChange={(e) => setWithHeader(e.target.checked)}
            />
            <Label title={"With Letterhead"} htmlFor="withLetterhead" />
          </div>
        </div>

        {selectedLetterHead.header_height <= 10 &&
          selectedLetterHead.header_height > 0 && (
            <PDFViewer className="h-[88vh] w-full mt-4">
              <NewReport
                patient_details={reportData?.patient_details}
                test_details={filteredTests}
                report_values={reportData?.investigation?.report_values}
                packageDetails={filteredPackages}
                packageReportValues={
                  reportData?.investigation?.package_report_values
                }
                lab_details={reportData?.lab_details}
                authenticators={authenticators}
                sample_processing_log={updatedSampleProcessingLog}
                sample_id={reportData?.sample_uid}
                ref_by={
                  reportData?.reffered_by === "SELF"
                    ? "Self"
                    : reportData?.reffered_by
                }
                logo={logo}
                Header={
                  imageURL + selectedLetterHead?.header_file?.replace(/^\./, "")
                }
                report_status={report_status}
                Barcode={barcodeBase64}
                Footer={
                  imageURL + selectedLetterHead?.footer_file?.replace(/^\./, "")
                }
                headerHeight={headerHeight > 10 ? 10 : headerHeight}
                footerHeight={footerHeight > 10 ? 10 : footerHeight}
                isLetterHead={withHeader > 10 ? 10 : withHeader}
                leftMargin={leftMargin > 10 ? 10 : leftMargin}
                rightMargin={rightMargin > 10 ? 10 : rightMargin}
              />
            </PDFViewer>
          )}
      </div>
    </div>
  );
};

export default NewReportRender;
