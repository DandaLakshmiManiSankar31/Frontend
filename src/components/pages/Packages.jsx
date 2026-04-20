import React, { useEffect, useMemo, useState } from "react";
import SearchTable from "../Universal/SearchTable";
import { axiosInstance } from "@config/axiosconfig";
import {
  CREATE_PACKAGE,
  EDIT_PACKAGE,
  GET_OUT_LAB_TEST_LIST,
  GET_PACKAGE_LIST,
  TOGGLE_PACKAGE_DISCOUNT,
  TOGGLE_PACKAGE_ENABLE_DISABLE,
} from "../../config";
import { useDispatch, useSelector } from "react-redux";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Modal, Spin, Switch } from "antd";
import Button from "../Universal/Button";
import HorizontalLine from "../Universal/HorizontalLine";
import Label from "../styled/Label";
import { Input } from "../styled/StyledComponents";
import { CheckOutlined, CloseOutlined, EditFilled } from "@ant-design/icons";
import styled from "styled-components";
import { toast } from "react-toastify";
import AntSpinner from "../Universal/AntSpinner";
import { labDetailActions } from "../../store/getLabs";
import Spinner from "../Universal/Spinner";
import capitalizeWords from "../../utils/capitalizeWords";

const Suggestions = styled.p`
  border-radius: 4px;
  background: #cbf4ff;
  padding: 8px 16px;
  white-space: nowrap;
  cursor: pointer;
`;

const successNotify = () => toast.success("Package created successfully!!");
const warnNotify = () =>
  toast.warn("Please fill all fields to create new package!!");
const errorNotify = () => toast.error("Something went wrong!!");

const Packages = () => {
  const authToken = useSelector((state) => state.userInfo.data);
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const details = useSelector((state) => state.labInfo.data);
  const [labDetails, setLabDetails] = useState([]);
  const [selectedTests, setSelectedTests] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [packageName, setPackageName] = useState("");
  const [packagePrice, setPackagePrice] = useState("");
  const [createPackageIsLoading, setCreatePackageIsLoading] = useState(false);
  const [packageModal, setPackageModal] = useState({
    open: false,
    package_id: "",
  });
  const [packageList, setPackageList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [switchLoading, setSwitchLoading] = useState(false);
  const [discountApplied, setDiscountApplied] = useState(false);
  const [concessionApplicable, setConcessionApplicable] = useState(null);
  const [isPackageShow,setIsPackageShow]=useState(false);
  const [isPackageActive, setIsPackageActive] = useState(false);
  const dispatch = useDispatch();
  // const labPackageDetails = useSelector((state) => state.labDetails.data);

  const queryClient = useQueryClient();

  const toggleNotify = (msg) => toast.success(msg);
  const deactiveNotify = (msg) => toast.error(msg);

  const columns = [
    {
      title: "S. No.",
      render: (_, record, index) => <p>{index + 1}</p>,
    },
    {
      title: "Package Name",
      dataIndex: "package_name",
    },
    {
      title: "Tests Name",
      render: (_, record) =>
        record?.package_content?.map((test, index) => (
          <p key={test.id + test.lab_uid}>
            {index + 1}. {test.testname}
          </p>
        )),
    },
    {
      title: "Price",
      render: (_, record) => <p>₹ {record.package_price} /-</p>,
    },
    {
      title: (
        <div>
          <p className="text-center">Action</p>
          <div className="flex justify-between whitespace-nowrap  mt-4">
            <p>Edit ₹</p>

            <p>Discount</p>
            <p>Enable Package</p>
          </div>
        </div>
      ),
      render: (_, record) => (
        <div className="flex justify-between items-center m-2 ">
          <div>
            <EditFilled
              className="text-xl cursor-pointer gap-4"
              onClick={() => {
                setPackageModal({ open: true, package_id: record.package_uid });
                setPackageName(record.package_name);
                setPackagePrice(record.package_price);
                setSelectedTests(
                  record.package_content.map((item) => ({
                    key: item.test_uid,
                    id: item.test_uid + (selectedTests.length + 1),
                    testname: item.testname,
                  }))
                );
                setConcessionApplicable(record?.concession_applicable);
                setIsPackageActive(record?.is_active);
              }}
            />
          </div>

          <div className="flex flex-col gap-4">
            <Switch
              checkedChildren={<CheckOutlined />}
              unCheckedChildren={<CloseOutlined />}
              loading={switchLoading}
              checked={record.concession_applicable}
              // defaultValue={record.concession_applicable}
              onChange={() =>
                toggleConcession(
                  record.package_uid,
                  !record.concession_applicable
                )
              }
            />
          </div>
          <div className="flex flex-col gap-4">
            <Switch
              checkedChildren={<CheckOutlined />}
              unCheckedChildren={<CloseOutlined />}
              loading={switchLoading}
              checked={record.is_active}
              // defaultValue={record.concession_applicable}
              onChange={() =>
                togglePackageStatus(record.package_uid, !record.is_active)
              }
            />
          </div>
        </div>
      ),
    },
  ];

  const toggleConcession = async (package_uid, status) => {
    setSwitchLoading(true);
    const postData = {
      package_uid,
      status,
    };

    try {
      const { data } = await axiosInstance.post(
        TOGGLE_PACKAGE_DISCOUNT,
        postData,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (data.status) {
        if (status) {
          toggleNotify("Discount has been applied!");
        } else {
          deactiveNotify("Discount has been removed!");
        }
        getPackages();
        dispatch(
          labDetailActions.updatePackageConcession({ package_uid, status })
        );
        // dispatch(labDetailActions.updateTestConcession({ test_uid, status }));
      } else {
        console.log(data);
        errorNotify();
      }
    } catch (error) {
      console.log(error);
    } finally {
      setSwitchLoading(false);
    }
  };

  const togglePackageStatus = async (package_uid, status) => {
    setSwitchLoading(true);
    const postData = {
      package_uid,
      status,
    };

    try {
      const { data } = await axiosInstance.post(
        TOGGLE_PACKAGE_ENABLE_DISABLE,
        postData,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (data.status) {
        if (status) {
          toggleNotify("Pacakge Enabled");
        } else {
          deactiveNotify("Package Disabled");
        }
        getPackages();
        dispatch(
          labDetailActions.updatePackageConcession({ package_uid, status })
        );
        // dispatch(labDetailActions.updateTestConcession({ test_uid, status }));
      } else {
        console.log(data);
        errorNotify();
      }
    } catch (error) {
      console.log(error);
    } finally {
      setSwitchLoading(false);
    }
  };

  const fetchOutLabTests = async (inLabTests) => {
    setLabDetails([
      ...inLabTests.map((item) => {
        return { ...item, is_out_lab: false };
      }),
    ]);
    // try {
    //   const { data } = await axiosInstance.get(GET_OUT_LAB_TEST_LIST, {
    //     headers: {
    //       Authorization: `Bearer ${authToken}`,
    //     },
    //   });

    //   if (data.status) {
    //     setLabDetails([
    //       ...inLabTests.map((item) => {
    //         return { ...item, is_out_lab: false };
    //       }),
    //       ...data.data.map((item) => {
    //         return { ...item, is_out_lab: true };
    //       }),
    //     ]);
    //   } else {
    //     setLabDetails([
    //       ...inLabTests.map((item) => {
    //         return { ...item, is_out_lab: false };
    //       }),
    //     ]);
    //   }
    // } catch (error) {
    //   console.log(error);
    // }
  };

  const [shuffledDetails, setShuffledDetails] = useState([]);

  const shuffleArray = (array) => {
    const shuffledArray = [...array];
    for (let i = shuffledArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledArray[i], shuffledArray[j]] = [
        shuffledArray[j],
        shuffledArray[i],
      ];
    }
    return shuffledArray;
  };

  const updateShuffledDetails = () => {
    if (labDetails.length > 0) {
      const filteredDetails = labDetails.filter(
        (item) =>
          !selectedTests.some((selected) => selected.key === item.test_uid)
      );

      setShuffledDetails(
        shuffleArray(filteredDetails).slice(
          0,
          Math.min(5, filteredDetails.length)
        )
      );
    }
  };

  const handleSearch = (e) => {
    const term = e.target.value;
    setSearchTerm(term);

    if (term.trim() === "") {
      setFilteredData([]);
    } else {
      const filtered = labDetails.filter((item) => {
        return item.testname.toLowerCase().includes(term.toLowerCase());
      });
      setFilteredData(filtered);
    }

    updateShuffledDetails();
  };

  useEffect(() => {
    updateShuffledDetails();
  }, [open]);

  useEffect(() => {
    if (details && authToken) {
      fetchOutLabTests(details);
    }
  }, [details, authToken]);

  const getPackages = async () => {
    if (!packageList) {
      setIsLoading(true);
    }
    try {
      const { data } = await axiosInstance.get(GET_PACKAGE_LIST, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      setPackageList(data.data.reverse());
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  const creeatePackage = async () => {
    if (
      packageName === "" ||
      packagePrice === 0 ||
      selectedTests.length === 0
    ) {
      warnNotify();
    } else {
      setCreatePackageIsLoading(true);

      const postData = {
        package: packageName,
        price: packagePrice,
        test: selectedTests.map((test) => {
          return test.key;
        }),
        concession_applicable: discountApplied,
        is_active:isPackageShow
      };

      try {
        const { data } = await axiosInstance.post(CREATE_PACKAGE, postData, {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        });

        if (data.status) {
          getPackages();
          setOpen(false);
          setPackageName("");
          setPackagePrice(0);
          setSelectedTests([]);
          successNotify();
        } else {
          errorNotify();
        }
      } catch (error) {
        console.log(error);
        errorNotify();
      } finally {
        setCreatePackageIsLoading(false);
      }
    }
  };

  const updatePackage = async () => {
    setCreatePackageIsLoading(true);

    const postData = {
      package_uid: packageModal.package_id,
      package: packageName,
      price: packagePrice,
      concession_applicable: concessionApplicable,
      is_active: isPackageActive,
      test: selectedTests.map((test) => {
        return test.key;
      }),
    };

    try {
      const { data } = await axiosInstance.post(EDIT_PACKAGE, postData, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        getPackages();
        setPackageModal({ open: false, package_id: "" });
        setPackageName("");
        setPackagePrice(0);
        setSelectedTests([]);
        successNotify();
      } else {
        errorNotify();
      }
    } catch (error) {
      console.log(error);
    } finally {
      setCreatePackageIsLoading(false);
    }
  };

  useEffect(() => {
    if (authToken) {
      getPackages();
    }
  }, [authToken]);

  if (isLoading) {
    return <AntSpinner />;
  }

  return (
    <div className="px-12 pt-4 bg-white">
      <div className="flex justify-between items-center">
        <h1 className="font-bold text-lg">Packages</h1>
        <Button title={"Create Package"} onClick={() => setOpen(true)} />
      </div>

      <HorizontalLine />
      <SearchTable columns={columns} dataSource={packageList} />

      <Modal
        title="Create Package"
        centered
        open={open}
        cancelButtonProps={{ style: { display: "none" } }}
        width={"90%"}
        okButtonProps={{ style: { display: "none" } }}
        onCancel={() => {
          setOpen(false);
          setPackageName("");
          setPackagePrice(0);
          setSelectedTests([]);
          setSearchTerm("");
          setDiscountApplied(false);
        }}
      >
        <HorizontalLine />

        <div className="flex gap-8 mt-8 mb-4">
          <div className="w-[60%]">
            <Label title={"Package Name"} />
            <Input
              className="w-full"
              placeholder="Package Name"
              value={packageName
                .split(" ")
                .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                .join(" ")}
              onChange={(e) => setPackageName(e.target.value)}
            />
          </div>
          <div className="w-[40%]">
            <Label title={"Price"} />
            <Input
              className="w-full"
              type="number"
              placeholder="Package Price"
              value={packagePrice}
              onChange={(e) => setPackagePrice(e.target.value)}
            />
          </div>
        </div>

        <Label title={"Select Test Name"} />
        <div className="rounded-md border-[1px] border-[#adadad] bg-[#fafafa] py-2 px-3 flex gap-2 items-center flex-wrap">
          {selectedTests.map((item) => (
            <div
              className="bg-[#F3FCFF] py-2 px-4 flex gap-4 border-[1px] border-[#A0A0A0] rounded-md items-center"
              key={item.id}
            >
              <p>{item.testname}</p>
              <CloseOutlined
                onClick={() =>
                  setSelectedTests(
                    selectedTests.filter((test) => test.id !== item.id)
                  )
                }
              />
            </div>
          ))}

          <input
            type="text"
            className="outline-none focus:outline-none flex-grow bg-transparent min-w-[20%]"
            placeholder="Search Here"
            value={searchTerm
              .split(" ")
              .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
              .join(" ")}
            onChange={handleSearch}
          />
        </div>

        {filteredData.length !== 0 && (
          <ul
            style={{ background: "#fafafa" }}
            className="p-2 shadow-lg flex flex-col gap-1"
          >
            {filteredData?.map((item, index) => (
              <li
                key={index + 100}
                style={{ color: "#adadad" }}
                className="cursor-pointer p-2"
                onClick={() => {
                  setSelectedTests((prevTests) => {
                    const isAlreadySelected = prevTests.some(
                      (test) => test.key === item.test_uid
                    );

                    if (isAlreadySelected) {
                      toast.error("Test is already selected");
                      return prevTests;
                    }

                    const updatedTests = [
                      ...prevTests,
                      {
                        key: item.test_uid,
                        testname: item.testname,
                        id: item.test_uid + (prevTests.length + 1),
                      },
                    ];

                    return updatedTests;
                  });

                  setFilteredData([]);
                  setSearchTerm("");
                }}
              >
                {item.testname}
              </li>
            ))}
          </ul>
        )}

        <div className="flex items-center gap-4 mt-4">
          <p>Suggestions: </p>
          <div className="flex flex-wrap gap-4 items-center">
            {shuffledDetails && shuffledDetails.length > 0 ? (
              shuffledDetails.map((item) => (
                <Suggestions
                  key={item.test_uid}
                  onClick={() => {
                    setSelectedTests((prevTests) => {
                      const isAlreadySelected = prevTests.some(
                        (test) => test.key === item.test_uid
                      );

                      if (isAlreadySelected) {
                        toast.error("Test is already selected");
                        return prevTests;
                      }

                      const updatedTests = [
                        ...prevTests,
                        {
                          key: item.test_uid,
                          testname: item.testname,
                          id: item.test_uid + (prevTests.length + 1),
                        },
                      ];

                      return updatedTests;
                    });
                    updateShuffledDetails();
                  }}
                >
                  {item.testname}
                </Suggestions>
              ))
            ) : (
              <p>No suggestions available</p>
            )}
          </div>
        </div>

        <div className="mt-4 flex justify-end items-center gap-4">
          <div>
            {" "}
            Discount Applied :{" "}
            <Switch
              checkedChildren={<CheckOutlined />}
              unCheckedChildren={<CloseOutlined />}
              value={discountApplied}
              onChange={() => setDiscountApplied(!discountApplied)}
            />
          </div>
          <div>
            {" "}
            Package Enable :{" "}
            <Switch
              checkedChildren={<CheckOutlined />}
              unCheckedChildren={<CloseOutlined />}
              value={isPackageShow}
              onChange={() => setIsPackageShow(!isPackageShow)}
            />
          </div>
          <div>
            <Button
              title={createPackageIsLoading ? "Loading..." : "Submit"}
              onClick={creeatePackage}
            />
          </div>
        </div>
      </Modal>

      <Modal
        title="Edit Package"
        centered
        open={packageModal.open}
        cancelButtonProps={{ style: { display: "none" } }}
        width={"90%"}
        okButtonProps={{ style: { display: "none" } }}
        onCancel={() => {
          setPackageModal({ open: false, package_id: "" });
          setPackageName("");
          setPackagePrice(0);
          setSelectedTests([]);
        }}
      >
        <HorizontalLine />

        <div className="flex gap-8 mt-8 mb-4">
          <div className="w-[60%]">
            <Label title={"Package Name"} />
            <Input
              className="w-full"
              placeholder="Package Name"
              value={packageName
                .split(" ")
                .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                .join(" ")}
              onChange={(e) => setPackageName(e.target.value)}
            />
          </div>
          <div className="w-[40%]">
            <Label title={"Price"} />
            <Input
              className="w-full"
              type="number"
              placeholder="Package Price"
              value={packagePrice}
              onChange={(e) => setPackagePrice(e.target.value)}
            />
          </div>
        </div>

        <Label title={"Select Test Name"} />
        <div className="rounded-md border-[1px] border-[#adadad] bg-[#fafafa] py-2 px-3 flex gap-2 items-center flex-wrap">
          {selectedTests.map((item) => (
            <div
              className="bg-[#F3FCFF] py-2 px-4 flex gap-4 border-[1px] border-[#A0A0A0] rounded-md items-center"
              key={item.id}
            >
              <p>{item.testname}</p>
              <CloseOutlined
                onClick={() =>
                  setSelectedTests(
                    selectedTests.filter((test) => test.id !== item.id)
                  )
                }
              />
            </div>
          ))}

          <input
            type="text"
            className="outline-none focus:outline-none flex-grow bg-transparent min-w-[20%]"
            placeholder="Search Here"
            value={searchTerm
              .split(" ")
              .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
              .join(" ")}
            onChange={handleSearch}
          />
        </div>

        {filteredData.length !== 0 && (
          <ul
            style={{ background: "#fafafa" }}
            className="p-2 shadow-lg flex flex-col gap-1"
          >
            {filteredData?.map((item, index) => (
              <li
                key={index + 100}
                style={{ color: "#adadad" }}
                className="cursor-pointer p-2"
                onClick={() => {
                  setSelectedTests([
                    ...selectedTests,
                    {
                      key: item.test_uid,
                      testname: item.testname,
                      id: item.test_uid + (selectedTests.length + 1),
                    },
                  ]);

                  setFilteredData([]);
                  setSearchTerm("");
                }}
              >
                {item.testname}
              </li>
            ))}
          </ul>
        )}

        <div className="flex items-center gap-4 mt-4">
          <p>Suggestions: </p>
          <div className="flex flex-wrap gap-4 items-center">
            {shuffledDetails && shuffledDetails.length > 0 ? (
              shuffledDetails.map((item) => (
                <Suggestions
                  key={item.test_uid}
                  onClick={() => {
                    setSelectedTests((prevTests) => {
                      const isAlreadySelected = prevTests.some(
                        (test) => test.key === item.test_uid
                      );

                      if (isAlreadySelected) {
                        toast.error("Test is already selected");
                        return prevTests;
                      }

                      const updatedTests = [
                        ...prevTests,
                        {
                          key: item.test_uid,
                          testname: item.testname,
                          id: item.test_uid + (prevTests.length + 1),
                        },
                      ];

                      return updatedTests;
                    });
                  }}
                >
                  {item.testname}
                </Suggestions>
              ))
            ) : (
              <p>No suggestions available</p>
            )}
          </div>
        </div>

        <div className="mt-4 flex justify-end gap-4">
          <div className="flex justify-end items-center gap-1">
            {" "}
            Discount Applied :{" "}
            <Switch
              checkedChildren={<CheckOutlined />}
              unCheckedChildren={<CloseOutlined />}
              value={concessionApplicable}
              onChange={() => setConcessionApplicable(!concessionApplicable)}
            />
          </div>
          <div className="flex justify-end items-center gap-1">
            {" "}
            Enable Package :{" "}
            <Switch
              checkedChildren={<CheckOutlined />}
              unCheckedChildren={<CloseOutlined />}
              value={isPackageActive}
              onChange={() => setIsPackageActive(!isPackageActive)}
            />
          </div>
          <Button
            title={createPackageIsLoading ? "Loading..." : "Update"}
            onClick={updatePackage}
          />
        </div>
      </Modal>
    </div>
  );
};

export default Packages;
