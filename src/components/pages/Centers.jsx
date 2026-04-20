import React, { useEffect, useState } from "react";
import styled from "styled-components";
import Label from "../styled/Label";
import Button from "../Universal/Button";
import Papa from "papaparse";
import {
    DELETE_LAB_CENTER,
    ADD_NEW_ASSOCIATE_CENTER,
    GET_ASSOCIATED_LAB_CENTERS,
    GET_PARTICULAR_LAB_CENTER_TEST_LIST,
    EDIT_ASSOCIATED_LAB_CENTER,
    EDIT_ASSOCIATED_LAB_TEST_DISCOUNT,
} from "../../config";
import { useSelector } from "react-redux";
import { useForm, Controller } from "react-hook-form";
import { jwtDecode } from "jwt-decode";
import { Modal, Switch, Table, Tabs } from "antd";
import Delete from "../../assets/icons/delete.svg";
import "react-toastify/dist/ReactToastify.css";
import { toast } from "react-toastify";
import { Spin } from "antd";
import {
    SettingOutlined,
    PhoneOutlined,
    RedoOutlined,
    CloudUploadOutlined,
    DeleteFilled,
    CloudDownloadOutlined,
    MailOutlined,
} from "@ant-design/icons";
import SearchTable from "../Universal/SearchTable";
import { axiosInstance } from "@config/axiosconfig";
import HorizontalLine from "../Universal/HorizontalLine";
import Settings from "../../assets/icons/settings.png";
import {
    DangerBadge,
    PendingBadge,
    SuccessBadge,
    WarnBadge,
} from "../Universal/Badges";
import Title from "../UI/patiententry/Title";
import OutlinedButton from "../Universal/OutlinedButton";
import SearchTest from "../UI/associatedlab/SearchTest";
import { CSVLink } from "react-csv";
import { addressLookup } from "../../utils/address";
import ConfirmationModal from "../Universal/ConfirmationModal";
import CancelSvg from "../../assets/confirmationicons/remove-test.svg";
import { Select } from "../styled/StyledComponents";

const Input = styled.input`
  border-radius: 4px;
  border: 1px solid #adadad;
  background: #fafafa;
  padding: 13px 13px;
  width: 100%;
`;

const headers = [
    { label: "Test UID", key: "test_uid" },
    { label: "Test Name", key: "testname" },
    { label: "Master Price", key: "test_price" },
    { label: "Discount", key: "discount" }
];

const notify = () => toast.success("Center added succesfully!");
const updateNotify = () => toast.success("Center updated succesfully!");
const errorNotify = () => toast.error("Something went wrong. Try again later!");
const removeNotify = () => toast.success("Center removed succesfully!");
const concessionChangedNotify = () =>
    toast.success("Concession changed succesfully!");
const addTestNotify = () =>
    toast.warn("Please add atleast one test to add center");
const warnToSelectTest = () => toast.warn("Select a test to add");
const addNotify = () =>
    toast.success("Test has been added to the Test & Price preview list!");


const Centers = () => {
    const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
    const details = useSelector((state) => state.labInfo.data);

    const [decodedToken, setDecodedToken] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isDeleteLoading, setIsDeleteLoading] = useState(false);
    const [getIsLoading, setGetIsLoading] = useState(false);
    const [data, setData] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const [selectTestModalIsOpen, setSelectTestModalIsOpen] = useState(false);
    const [testDiscountVal, setTestDiscountVal] = useState({
        test_uid: "",
        test_price: "",
        concession: "",
        lab_center_uid: "",
    });
    const [searchTerm, setSearchTerm] = useState("");
    const [priceIsLoading, setPriceIsLoading] = useState(false);
    const [labCenterTests, setLabCenterTests] = useState([]);
    const [selectedCenter, setSelectedCenter] = useState("");
    const [selectedTest, setselectedTest] = useState({});
    const [discountPrice, setDiscountPrice] = useState("");
    const [finalPrice, setFinalPrice] = useState("");
    const [listOfSelectedTests, setListOfSelectedTests] = useState([]);
    const [onBoardWithoutID, setOnBoardWithoutID] = useState(true);
    const [dataForCsv, setDataForCsv] = useState([]);
    const [selectedState, setSelectedState] = useState(null);
    const [selectedDistrict, setSelectedDistrict] = useState(null);
    const [confirmModal, setConfirmModal] = useState({
        open: false,
        center_lab_uid: "",
    });

    const {
        control: modalForm,
        handleSubmit: handleOnSubmitModal,
        setValue,
        watch,
    } = useForm();

    const { control: addForm, handleSubmit: handleAddForm } = useForm();

    const selectedStateOfModal = watch("state_modal");

    const columns = [
        {
            title: "S.No.",
            render: (text, record, index) => <p>{index + 1}</p>,
        },
        {
            title: "Lab Center ID",
            render: (_, record) => (
                <>
                    <p className="text-xs">{record.lab_center_uid}</p>
                </>
            ),
        },
        {
            title: "Lab Center Name",
            dataIndex: "lab_center_name",
            render: (text, record) => (
                <>
                    <p>
                        {text
                            .split(" ")
                            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                            .join(" ")}
                    </p>
                    {record.center_address && (
                        <p className="text-xs gray-text">
                            (
                            {record.center_address
                                .split(" ")
                                .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                                .join(" ")}
                            )
                        </p>
                    )}
                </>
            ),
        },
        {
            title: "Contact person name",
            dataIndex: "contact_person_name",
            render: (text, record) => (
                <>
                    <p className="text-xs">
                        {text
                            .split(" ")
                            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                            .join(" ")}
                    </p>
                </>
            ),
        },
        {
            title: "Contact Details",
            dataIndex: "mobile",
            render: (text, record) => (
                <>
                    <p>
                        <PhoneOutlined /> : {text}
                    </p>
                    <p className="whitespace-nowrap">
                        <MailOutlined /> : {record.email}
                    </p>
                </>
            ),
        },
        {
            title: "Approval Status",
            render: (_, record) => (
                <>
                    {record.status === "PENDING" && <WarnBadge title={"Pending"} />}
                    {record.status === "ACCEPTED" && <SuccessBadge title={"Accepted"} />}
                    {record.status === "REJECTED" && <DangerBadge title={"Rejected"} />}
                </>
            ),
        },
        {
            title: "Action",
            render: (_, record) => (
                <div className="flex gap-4">
                    <SettingOutlined
                        onClick={() => {
                            setIsOpen(true);
                            setValue("lab_center_uid", record.lab_center_uid);
                            setValue("lab_center_name_modal", record.lab_center_name || "");
                            setValue("center_address_modal", record.center_address || "");
                            setValue("first_name_modal", record.first_name || "");
                            setValue("middle_name_modal", record.middle_name || "");
                            setValue("last_name_modal", record.last_name || "");
                            setValue("mobile_modal", record.mobile || "");
                            setValue("email_modal", record.email || "");
                            setValue("district_modal", record?.district || "");
                            setValue("city_modal", record?.city || "");
                            setValue("state_modal", record?.state || "");
                            setValue("pincode_modal", record?.pincode || "");
                            getParticularCenterTests(record.lab_center_uid);
                            setSelectedCenter(record.lab_center_uid);
                        }}
                    />
                    <img
                        src={Delete}
                        onClick={() =>
                            setConfirmModal({
                                open: true,
                                center_lab_uid: record.lab_center_uid,
                            })
                        }
                        className="cursor-pointer"
                    />
                </div>
            ),
        },
    ];

    const selectTestsForSmallLabColumn = [
        {
            title: "S. No.",
            render: (_, record, index) => <p>{index + 1}</p>,
        },
        {
            title: "Test Code",
            dataIndex: "test_uid",
        },
        {
            title: "Test Name",
            dataIndex: "testname",
        },
        {
            title: "Price",
            dataIndex: "test_price",
        },
        {
            title: "Discount",
            dataIndex: "discount",
        },
        {
            title: "Final Price",
            dataIndex: "final_price",
        },
        {
            title: "Action",
            render: (_, record) => (
                <DeleteFilled
                    className="text-red-600 text-lg"
                    onClick={() =>
                        setListOfSelectedTests(
                            listOfSelectedTests.filter((test) => record.key !== test.key)
                        )
                    }
                />
            ),
        },
    ];

    const concessionColumns = [
        {
            title: "S.No.",
            render: (_, record, index) => {
                const { current, pageSize } = record.pagination;
                return <p>{(current - 1) * pageSize + index + 1}</p>;
            },
        },
        {
            title: "Test Name",
            dataIndex: "testname",
        },
        {
            title: "Price",
            dataIndex: "test_price",
            render: (text) => <p>₹ {text}</p>,
        },
        {
            title: "Discount ( In % or ₹ )",
            render: (_, record) => (
                <div className="border-2 flex items-center p-2 justify-between bg-white w-1/2">
                    <input
                        type="text"
                        placeholder="Enter Discount"
                        className="border-0 focus:outline-none bg-transparent w-full"
                        defaultValue={record?.discount}
                        onChange={(e) =>
                            setTestDiscountVal({
                                test_uid: record.test_uid,
                                test_price: record.test_price,
                                concession: e.target.value,
                                lab_center_uid: selectedCenter,
                            })
                        }
                    />

                    {priceIsLoading ? (
                        <Spin />
                    ) : (
                        <RedoOutlined
                            style={{ color: "green", fontSize: "20px" }}
                            className="cursor-pointer"
                            onClick={changeConcessionOfParticularTest}
                        />
                    )}
                </div>
            ),
        },
        {
            title: "Final Price",
            dataIndex: "final_price",
            render: (text) => <p>₹ {text}</p>,
        },
    ];

    const handleFileUpload = (e) => {
        const files = e.target.files;

        if (files) {
            Papa.parse(files[0], {
                complete: function (results) {
                    setListOfSelectedTests(
                        results.data
                            .map((item, index) => {
                                if (index !== 0 && item[3] !== "") {
                                    return {
                                        key: item[0],
                                        test_uid: item[0],
                                        testname: item[1],
                                        test_price: item[2],
                                        discount: item[3],
                                        final_price: Number(item[2]) - Number(item[3]),
                                    };
                                }
                                return null;
                            })
                            .filter((item) => item !== null)
                    );
                },
            });
        }
    }

    const onSubmitModal = (values) => {
        setIsLoading(true);
        const postData = {
            lab_center_uid: values.lab_center_uid,
            lab_center_name: values.lab_center_name_modal,
            first_name: values.first_name_modal,
            middle_name: values.middle_name_modal,
            last_name: values.last_name_modal,
            center_address: values.center_address_modal,
            mobile: values.mobile_modal,
            email: values.email_modal,
            state: values.state_modal,
            district: values.district_modal,
            city: values.city_modal,
            pincode: values.pincode_modal,
        };

        const formData = new URLSearchParams();

        for (const key in postData) {
            formData.append(key, postData[key]);
        }

        const editLabCenter = async () => {
            try {
                const { data } = await axiosInstance.post(
                    EDIT_ASSOCIATED_LAB_CENTER,
                    formData,
                    {
                        headers: {
                            Authorization: `Bearer ${authToken}`,
                        },
                    }
                );

                if (data.status) {
                    setIsLoading(false);
                    setIsOpen(false);
                    getLabApi();
                    updateNotify();
                } else {
                    console.log(data);
                    setIsLoading(false);
                    errorNotify();
                }
            } catch (error) {
                setIsLoading(false);
                console.log(error);
                errorNotify();
            }
        };

        editLabCenter();
    };

    const deleteLabApi = async (center_id) => {
        setIsDeleteLoading(true);

        const postData = {
            lab_uid: decodedToken.uid,
            lab_center_uid: center_id,
        };

        const formData = new URLSearchParams();

        for (const key in postData) {
            formData.append(key, postData[key]);
        }

        try {
            const { data } = await axiosInstance.post(DELETE_LAB_CENTER, formData, {
                headers: {
                    Authorization: `Bearer ${authToken}`,
                },
            });

            if (data.status) {
                setConfirmModal({
                    open: false,
                    center_lab_uid: "",
                });
                setIsDeleteLoading(false);
                getLabApi();
                removeNotify();
            } else {
                console.log(data);
                setIsDeleteLoading(false);
                errorNotify();
            }
        } catch (error) {
            setIsLoading(false);
            setIsDeleteLoading(false);
            console.log(error);
            errorNotify();
        }
    };

    const getLabApi = async () => {
        setGetIsLoading(true);
        try {
            const { data } = await axiosInstance.get(GET_ASSOCIATED_LAB_CENTERS, {
                headers: {
                    Authorization: `Bearer ${authToken}`,
                },
            });

            if (data.status) {
                setGetIsLoading(false);
                setData(
                    data.data.map((item) => {
                        return {
                            ...item,
                            key: item.lab_center_uid,
                        };
                    })
                );
            } else {
                setData([]);
                setGetIsLoading(false);
                console.log(data);
            }
        } catch (error) {
            setGetIsLoading(false);
            console.log(error);
        }
    };

    // const onFormSubmit = async (values) => {
    //     setIsLoading(true);

    //     const postData = values;
    //     console.log(postData)

    //     const formData = new URLSearchParams();

    //     for (const key in postData) {
    //         formData.append(key, postData[key]);
    //     }

    //     try {
    //         const { data } = await axiosInstance.post(ADD_CENTERS, formData, {
    //             headers: {
    //                 Authorization: `Bearer ${authToken}`,
    //             },
    //         });

    //         if (data.status) {
    //             getLabApi()
    //             notify()
    //         } else {
    //             console.log(data)
    //             setError("Something went wrong! Please try again.");
    //             errorNotify()
    //         }
    //     } catch (error) {
    //         console.log(error);
    //         errorNotify();
    //     } finally {
    //         setIsLoading(false);
    //     }
    // };

    // const toggleConcession = async (lab_center_uid, is_concession) => {

    //     const formData = new FormData();
    //     formData.append("lab_center_uid", lab_center_uid);
    //     formData.append("is_concession", is_concession);

    //     const { data } = await axiosInstance.post(TOGGLE_OVERALL_CONCESSION_STATUS, formData, {
    //         headers: {
    //             Authorization: `Bearer ${authToken}`
    //         }
    //     }
    //     );
    // };

    // const getConcessedPriceTests = async (lab_center_uid) => {
    //     try {
    //         const { data } = await axiosInstance.get(`${GET_CONCESSED_TESTS_OF_CENTER}?lab_center_uid=${lab_center_uid}`, {
    //             headers: {
    //                 Authorization: `Bearer ${authToken}`
    //             }
    //         });

    //         setLabCenterTests(data.data);

    //     } catch (error) {
    //         console.log(error)
    //     }

    // };

    // const handleStateChange = (value) => {
    //   setSelectedState(value);
    //   setSelectedDistrict(null);
    // };

    // const handleDistrictChange = (value) => {
    //   setSelectedDistrict(value);
    // };

    const getParticularCenterTests = async (lab_center_uid) => {
        try {
            const { data } = await axiosInstance.get(
                `${GET_PARTICULAR_LAB_CENTER_TEST_LIST}=${lab_center_uid}`,
                {
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                    },
                }
            );

            setLabCenterTests(
                data.data.map((item) => {
                    return {
                        ...item,
                        key: item.id,
                    };
                })
            );
        } catch (error) {
            console.log(error);
        }
    };

    const changeConcessionOfParticularTest = async () => {
        setPriceIsLoading(true);

        const formData = new FormData();

        formData.append("test_uid", testDiscountVal.test_uid);
        formData.append("master_price", testDiscountVal.test_price);
        formData.append("discount", testDiscountVal.concession);
        formData.append("lab_center_uid", testDiscountVal.lab_center_uid);

        // console.log( testDiscountVal.test_uid, testDiscountVal.test_price, testDiscountVal.concession, testDiscountVal.lab_center_uid )

        try {
            const { data } = await axiosInstance.post(
                EDIT_ASSOCIATED_LAB_TEST_DISCOUNT,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                    },
                }
            );

            if (data.status) {
                getParticularCenterTests(selectedCenter);
                concessionChangedNotify();
            }
        } catch (error) {
            console.log(error);
            errorNotify();
        } finally {
            setPriceIsLoading(false);
        }
    };

    // const overallConcessionChange = async () => {
    //     const formData = new FormData();

    //     formData.append("lab_center_uid", selectedCenter);
    //     formData.append("concession_amount", 20);

    //     try {
    //         const { data } = await axiosInstance.post(LAB_CENTER_OVERALL_CONCESSION, formData, {
    //             headers: {
    //                 Authorization: `Bearer ${authToken}`
    //             }
    //         });
    //     } catch (error) {
    //         console.log(error)
    //     }
    // }

    // const toggleOverallConcession = async (is_overall_concession) => {
    //     const formData = new FormData();

    //     formData.append("lab_center_uid", selectedCenter);
    //     formData.append("is_concession", is_overall_concession);

    //     try {
    //         const { data } = await axiosInstance.post(TOGGLE_OVERALL_CONCESSION_STATUS, formData, {
    //             headers: {
    //                 Authorization: `Bearer ${authToken}`
    //             }
    //         })
    //     } catch (error) {
    //         console.log(error)
    //     }

    // }

    const onConcessionChange = (e) => {
        const val = e.target.value;
        setDiscountPrice(val);
        if (val.includes("%")) {
            // If it's a percentage, calculate the amount to subtract from the total
            const percent = parseInt(val, 10); // Extract the percentage value
            setFinalPrice(
                Number(selectedTest.test_price) -
                (Number(selectedTest.test_price) * percent) / 100
            );
        } else {
            // If it's a fixed amount, directly use it as the concession
            setFinalPrice(Number(selectedTest.test_price) - Number(val));
        }
    };

    const onAddTest = () => {
        if (!selectedTest.test_uid) {
            warnToSelectTest()
            return;
        }

        setListOfSelectedTests([
            ...listOfSelectedTests,
            {
                key: selectedTest.test_uid,
                test_uid: selectedTest.test_uid,
                discount: discountPrice,
                final_price: finalPrice,
                testname: selectedTest.testname,
                test_price: selectedTest.test_price,
                is_out_lab: selectedTest.is_out_lab,
                is_remote_outlab: selectedTest.is_remote_outlab
            },
        ]);

        setFinalPrice("");
        setselectedTest({ test_price: "" });
        setDiscountPrice(0);
        setSearchTerm("");
        addNotify();
    };

    const onAddCenter = async (values) => {
        setIsLoading(true);

        try {
            if (listOfSelectedTests.length) {
                const postData = {
                    ...values,
                    testData: listOfSelectedTests,
                    inTheranize: !onBoardWithoutID,
                    lab_name: decodedToken?.lab_name,
                };

                const { data } = await axiosInstance.post(
                    ADD_NEW_ASSOCIATE_CENTER,
                    postData,
                    {
                        headers: {
                            Authorization: `Bearer ${authToken}`,
                        },
                    }
                );

                if (data.status) {
                    getLabApi();
                    notify();
                } else {
                    console.log(data);
                    errorNotify();
                }
            } else {
                addTestNotify();
            }
        } catch (error) {
            console.log(error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (authToken) {
            const decoded = jwtDecode(authToken);
            setDecodedToken(decoded);
            getLabApi();
        }
    }, [authToken]);

    useEffect(() => {
        setDiscountPrice(0);
        setFinalPrice(selectedTest.test_price);
    }, [selectedTest]);

    useEffect(() => {
        if (details) {
            setDataForCsv(
                details.map((item) => {
                    return {
                        test_uid: item.test_uid,
                        testname: item.testname,
                        test_price: item.test_price,
                        discount: ""
                    };
                })
            );
        }
    }, [details]);

    // const items = [
    //     {
    //         key: "1",
    //         label: "Theranize-Powered Lab",
    //         children: getIsLoading ? (
    //             <div>
    //                 <Spin className="bg-white pt-32" tip="Loading" size="large">
    //                     Loading...
    //                 </Spin>
    //             </div>
    //         ) : (
    //             // <SearchTable columns={columns} dataSource={associatedLab || []} />
    //             <div className="flex justify-center text-center mt-10 text-4xl font-extrabold">
    //                 Coming Soon...
    //             </div>
    //         ),
    //     },
    //     {
    //         key: "2",
    //         label: "Standard Lab (Without Theranize)",
    //         children: getIsLoading ? (
    //             <div>
    //                 <Spin className="bg-white pt-32" tip="Loading" size="large">
    //                     Loading...
    //                 </Spin>
    //             </div>
    //         ) : (
    //             <SearchTable columns={columns} dataSource={data} />
    //         ),
    //     },
    // ];

    return (
        <div className="bg-white px-8">
            <div>
                <h1 className="m-2 font-bold text-lg">Center Details</h1>
            </div>
            <hr />
            <div className="flex gap-4 justify-end">
                {/* <p>On Board without Lab ID</p>
        <Switch
          disabled={true}
          onChange={() => setOnBoardWithoutID(!onBoardWithoutID)}
        /> */}
            </div>
            <form
                onSubmit={handleAddForm(onAddCenter)}
                className="flex flex-col gap-4 mt-4"
            >
                <div className="flex gap-4">
                    {/* <div className="flex-grow"> */}
                    {/* <Label title="Lab Center ID (Lab UID)" />
            <Controller
              name="center_uid"
              control={addForm}
              rules={{ required: !onBoardWithoutID }}
              disabled={onBoardWithoutID}
              render={({ field }) => (
                <Input
                  placeholder="Enter ID"
                  className="w-full focus:outline-none flex-grow"
                  {...field}
                />
              )}
            /> */}
                    {/* </div> */}
                    <div className="flex-grow">
                        <Label title="Lab Center" />
                        <Controller
                            name="lab_center_name"
                            control={addForm}
                            rules={{ required: true }}
                            render={({ field }) => (
                                <Input
                                    placeholder="Center Name"
                                    className="w-full focus:outline-none flex-grow"
                                    {...field}
                                    required
                                />
                            )}
                        />
                    </div>

                    <div className="flex-grow">
                        <Label title="Contact person first name" />
                        <Controller
                            name="first_name"
                            control={addForm}
                            rules={{ required: true }}
                            render={({ field }) => (
                                <Input
                                    placeholder="Contact person first name"
                                    className="w-full focus:outline-none flex-grow"
                                    {...field}
                                    required
                                />
                            )}
                        />
                    </div>
                    <div className="flex-grow">
                        <Label title="Contact person middle name (optional)" />
                        <Controller
                            name="middle_name"
                            control={addForm}
                            rules={{ required: false }}
                            render={({ field }) => (
                                <Input
                                    placeholder="Contact person middle name"
                                    className="w-full focus:outline-none flex-grow"
                                    {...field}
                                />
                            )}
                        />
                    </div>
                    <div className="flex-grow">
                        <Label title="Contact person last name" />
                        <Controller
                            name="last_name"
                            control={addForm}
                            rules={{ required: true }}
                            render={({ field }) => (
                                <Input
                                    placeholder="Contact person last name"
                                    className="w-full focus:outline-none flex-grow"
                                    {...field}
                                    required
                                />
                            )}
                        />
                    </div>
                </div>

                <div className="flex gap-4">
                    <div className="flex-grow">
                        <Label title="Email" />
                        <Controller
                            name="email"
                            control={addForm}
                            rules={{ required: true }}
                            render={({ field }) => (
                                <Input
                                    placeholder="Enter email"
                                    className="w-full focus:outline-none flex-grow"
                                    {...field}
                                    required
                                />
                            )}
                        />
                    </div>

                    <div className="flex-grow">
                        <Label title="Mobile" />
                        <Controller
                            name="mobile"
                            control={addForm}
                            rules={{ required: true }}
                            render={({ field }) => (
                                <Input
                                    placeholder="Enter mobile"
                                    type="number"
                                    className="w-full focus:outline-none flex-grow"
                                    {...field}
                                    required
                                />
                            )}
                        />
                    </div>
                </div>

                <div className="flex gap-4">
                    <div className="flex-grow">
                        <Label title="State" />
                        <Controller
                            name="state"
                            control={addForm}
                            rules={{ required: true }}
                            render={({ field }) => (
                                <Select
                                    className="w-full focus:outline-none"
                                    placeholder="Select State"
                                    {...field}
                                    value={selectedState}
                                    onChange={(e) => {
                                        field.onChange(e.target.value);
                                        setSelectedState(e.target.value);
                                        setSelectedDistrict(null); // Reset district when state changes
                                    }}
                                >
                                    <option value="" className="hidden">
                                        Select State
                                    </option>
                                    {Object.keys(addressLookup).map((state) => (
                                        <option key={state} value={state}>
                                            {state}
                                        </option>
                                    ))}
                                </Select>
                            )}
                        />
                    </div>

                    {/* District Dropdown */}
                    <div className="flex-grow">
                        <Label title="District" />
                        <Controller
                            name="district"
                            control={addForm}
                            rules={{ required: true }}
                            render={({ field }) => (
                                <Select
                                    className="w-full focus:outline-none"
                                    placeholder="Select District"
                                    {...field}
                                    value={selectedDistrict}
                                    onChange={(e) => {
                                        field.onChange(e.target.value);
                                        setSelectedDistrict(e.target.value);
                                    }}
                                    disabled={!selectedState} // Disable if no state selected
                                >
                                    <option value="" className="hidden">
                                        Select District
                                    </option>
                                    {selectedState &&
                                        Object.keys(addressLookup[selectedState] || {}).map(
                                            (district) => (
                                                <option key={district} value={district}>
                                                    {district}
                                                </option>
                                            )
                                        )}
                                </Select>
                            )}
                        />
                    </div>

                    <div className="flex-grow">
                        <Label title="City" />
                        <Controller
                            name="city"
                            control={addForm}
                            rules={{ required: true }}
                            render={({ field }) => (
                                <Input
                                    placeholder="Enter City"
                                    className="w-full focus:outline-none"
                                    {...field}
                                    required
                                />
                            )}
                        />
                    </div>
                </div>

                <div className="flex gap-4">
                    {" "}
                    {/* Added flex and spacing */}
                    <div className="flex-1">
                        <Label title="Address" />
                        <Controller
                            name="center_address"
                            control={addForm}
                            rules={{ required: true }}
                            render={({ field }) => (
                                <Input
                                    placeholder="Enter Lab Address"
                                    className="w-full focus:outline-none"
                                    {...field}
                                    required
                                />
                            )}
                        />
                    </div>
                    <div className="flex-1">
                        <Label title="Pin-Code" />
                        <Controller
                            name="pincode"
                            control={addForm}
                            rules={{ required: true }}
                            render={({ field }) => (
                                <Input
                                    placeholder="Enter Pin Code"
                                    className="w-full focus:outline-none"
                                    {...field}
                                    required
                                />
                            )}
                        />
                    </div>
                </div>

                <div className="flex gap-8 justify-end">
                    <div className="flex gap-4 items-center">
                        <p>Set Test price</p>
                        <img
                            src={Settings}
                            alt=""
                            className="cursor-pointer"
                            onClick={() => setSelectTestModalIsOpen(true)}
                        />
                    </div>
                    {/* <div className="flex gap-4 items-center">
                        <p>Send Collaboration Request</p>
                        <Switch defaultChecked disabled />
                    </div> */}
                    <Button
                        title={isLoading ? "Loading..." : "Add Center"}
                        type={"submit"}
                        disable={isLoading}
                    />
                </div>
            </form>

            <div className="pt-8">
                {/* <Tabs defaultActiveKey="2" items={items} className="mt-4" /> */}
                {/* {getIsLoading && (
          <Spin className="bg-white pt-32" tip="Loading" size="large">
            Loading...
          </Spin>
        )} */}
                {/* {!getIsLoading && <SearchTable columns={columns} dataSource={data} />} */}
            </div>

            <Modal
                title="Select Test & Price"
                centered
                open={selectTestModalIsOpen}
                okButtonProps={{ style: { display: "none" } }}
                onCancel={() => {
                    setSelectTestModalIsOpen(false);
                }}
                cancelButtonProps={{ style: { display: "none" } }}
                width={"100%"}
                className="h-[90%]"
            >
                <HorizontalLine />
                <div className="py-2">
                    <SearchTest
                        data={selectedTest}
                        setData={setselectedTest}
                        authToken={authToken}
                        searchTerm={searchTerm}
                        setSearchTerm={setSearchTerm}
                        listOfSelectedTests={listOfSelectedTests}
                    />
                </div>

                <div className="flex gap-4 mt-4">
                    <div className="flex-grow">
                        <Label title={"Price"} />
                        <Input
                            placeholder="Test Price"
                            value={selectedTest.test_price}
                            onChange={(e) => {
                                setselectedTest({
                                    ...selectedTest,
                                    test_price: e.target.value,
                                });
                            }}
                        />
                    </div>

                    <div className="flex-grow">
                        <Label title={"Set Discount (In % or Rs)"} />
                        <Input
                            placeholder="Enter Discount in % or Rs"
                            value={discountPrice}
                            onChange={onConcessionChange}
                        />
                    </div>

                    <div className="flex-grow">
                        <Label title={"Final Price "} />
                        <Input
                            placeholder="Final Price"
                            value={finalPrice}
                            onChange={() => { }}
                            disabled
                        />
                    </div>

                </div>
                <div className="mt-4 flex justify-end">
                    <Button title={"Add"} onClick={onAddTest} />
                </div>
                <div className="flex gap-4 items-center mt-4">
                    <HorizontalLine />
                    <p className="text-tertiary">Or Upload Master File via Excel</p>
                    <HorizontalLine />
                </div>

                <p className="text-tertiary mt-4">Upload Excel Sheet</p>

                <div className="flex gap-8">
                    <div className="border-tertiary border-[1px] py-4 flex flex-col gap-4 rounded-lg bg-[#FAFAFA] text-center text-tertiary flex-grow">
                        <CloudDownloadOutlined className="text-2xl mx-auto" />
                        <p>Download the provided master excel sheet and edit it.</p>
                        <CSVLink
                            data={dataForCsv}
                            headers={headers}
                            filename={"Master test menu"}
                            className="py-2 px-8 border-primary text-primary border-[1px] w-fit mx-auto rounded-lg hover:text-primary"
                        >
                            Download Excel File
                        </CSVLink>
                    </div>

                    <div className="border-tertiary border-[1px] py-4 flex flex-col gap-4 rounded-lg bg-[#FAFAFA] text-center text-tertiary flex-grow">
                        <CloudUploadOutlined className="text-2xl mx-auto" />
                        <p>You can also upload excel sheet of tests with their discounts</p>
                        <button className="py-2 px-8 border-primary text-primary border-[1px] w-fit mx-auto rounded-lg">
                            <input type="file" accept=".csv" onChange={handleFileUpload} />
                            Upload Excel File
                        </button>
                    </div>
                </div>

                <Title title={"Test & Price Preview"} />
                <HorizontalLine />

                <Table
                    columns={selectTestsForSmallLabColumn}
                    dataSource={listOfSelectedTests}
                    className="mt-4"
                />

                <div className="flex gap-4 justify-end mt-4">
                    <OutlinedButton
                        onClick={() => setSelectTestModalIsOpen(false)}
                        title={"Cancel"}
                        style={{ width: 152 }}
                    />
                    <Button
                        title={"Save"}
                        onClick={() => setSelectTestModalIsOpen(false)}
                    />
                </div>
            </Modal>

            {/* Edit Prices Modal */}
            <Modal
                title="Edit Center Details"
                centered
                open={isOpen}
                okButtonProps={{ style: { display: "none" } }}
                cancelButtonProps={{ style: { display: "none" } }}
                onCancel={() => {
                    setIsOpen(false);
                    setLabCenterTests([]);
                }}
                width={"100%"}
                style={{ height: "90%" }}
            >
                <HorizontalLine />
                Select Test & price
                <form onSubmit={handleOnSubmitModal(onSubmitModal)} className="mt-4">
                    <div className="flex gap-4 w-full">
                        <Controller
                            name="lab_center_uid"
                            control={modalForm}
                            rules={{ required: true }}
                            render={({ field }) => <Input className="hidden" {...field} />}
                        />
                        <div className="flex-grow mb-4">
                            <Label title="Lab Center" />
                            <Controller
                                name="lab_center_name_modal"
                                control={modalForm}
                                rules={{ required: true }}
                                render={({ field }) => (
                                    <Input
                                        placeholder="Center Name"
                                        className="w-full focus:outline-none flex-grow"
                                        {...field}
                                    />
                                )}
                            />
                        </div>

                        <div className="flex-grow">
                            <Label title="Contact Person First Name" />
                            <Controller
                                name="first_name_modal"
                                control={modalForm}
                                rules={{ required: true }}
                                render={({ field }) => (
                                    <Input
                                        placeholder="Contact person name"
                                        className="w-full focus:outline-none flex-grow"
                                        {...field}
                                    />
                                )}
                            />
                        </div>

                        <div className="flex-grow">
                            <Label title="Contact Person Middle Name" />
                            <Controller
                                name="middle_name_modal"
                                control={modalForm}
                                render={({ field }) => (
                                    <Input
                                        placeholder="Contact person name"
                                        className="w-full focus:outline-none flex-grow"
                                        {...field}
                                    />
                                )}
                            />
                        </div>

                        <div className="flex-grow">
                            <Label title="Contact Person Last Name" />
                            <Controller
                                name="last_name_modal"
                                control={modalForm}
                                rules={{ required: true }}
                                render={({ field }) => (
                                    <Input
                                        placeholder="Contact person name"
                                        className="w-full focus:outline-none flex-grow"
                                        {...field}
                                    />
                                )}
                            />
                        </div>
                    </div>

                    <div className="flex gap-4 w-full mb-4">
                        <div className="flex-grow">
                            <Label title="Email" />
                            <Controller
                                name="email_modal"
                                control={modalForm}
                                rules={{ required: true }}
                                render={({ field }) => (
                                    <Input
                                        type="email"
                                        placeholder="Enter Email"
                                        className="w-full focus:outline-none flex-grow"
                                        {...field}
                                    />
                                )}
                            />
                        </div>

                        <div className="flex-grow">
                            <Label title="Mobile Number" />
                            <Controller
                                name="mobile_modal"
                                control={modalForm}
                                rules={{ required: true }}
                                render={({ field }) => (
                                    <Input
                                        type="number"
                                        placeholder="Enter Mobile"
                                        className="w-full focus:outline-none flex-grow"
                                        {...field}
                                    />
                                )}
                            />
                        </div>
                        <div className="flex-grow">
                            <Label title="State" />
                            <Controller
                                name="state_modal"
                                control={modalForm}
                                rules={{ required: true }}
                                render={({ field }) => (
                                    <Select
                                        className="w-full focus:outline-none"
                                        placeholder="Select State"
                                        {...field}
                                    >
                                        <option value="" className="hidden">
                                            Select State
                                        </option>
                                        {Object.keys(addressLookup).map((state) => (
                                            <option key={state} value={state}>
                                                {state}
                                            </option>
                                        ))}
                                    </Select>
                                )}
                            />
                        </div>
                        <div className="flex-grow">
                            <Label title="District" />
                            <Controller
                                name="district_modal"
                                control={modalForm}
                                rules={{ required: true }}
                                render={({ field }) => (
                                    <Select
                                        className="w-full focus:outline-none"
                                        placeholder="Select District"
                                        {...field}
                                    >
                                        <option value="" className="hidden">
                                            Select District
                                        </option>
                                        {selectedStateOfModal &&
                                            Object.keys(
                                                addressLookup[selectedStateOfModal] || {}
                                            ).map((district) => (
                                                <option key={district} value={district}>
                                                    {district}
                                                </option>
                                            ))}
                                    </Select>
                                )}
                            />
                        </div>
                        <div className="flex-grow">
                            <Label title="City" />
                            <Controller
                                name="city_modal"
                                control={modalForm}
                                rules={{ required: true }}
                                render={({ field }) => (
                                    <Input
                                        placeholder="Enter City"
                                        className="w-full focus:outline-none flex-grow"
                                        {...field}
                                    />
                                )}
                            />
                        </div>
                        <div className="flex-grow">
                            <Label title="Lab Address" />
                            <Controller
                                name="center_address_modal"
                                control={modalForm}
                                rules={{ required: true }}
                                render={({ field }) => (
                                    <Input
                                        placeholder="Center Address"
                                        className="w-full focus:outline-none flex-grow"
                                        {...field}
                                    />
                                )}
                            />
                        </div>
                        <div className="flex-grow">
                            <Label title="Pincode" />
                            <Controller
                                name="pincode_modal"
                                control={modalForm}
                                rules={{ required: true }}
                                render={({ field }) => (
                                    <Input
                                        type="number"
                                        placeholder="Enter Pincode"
                                        className="w-full focus:outline-none flex-grow"
                                        {...field}
                                    />
                                )}
                            />
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <Button
                            title={isLoading ? "Loading..." : "Update"}
                            type={"submit"}
                            disable={isLoading}
                        />
                    </div>
                </form>
                {/* <div className='my-6'>
                    <div className="flex gap-2 mt-2">
                        <p>Apply Overall Concession : </p>
                        <Switch defaultChecked={labCenterTests.is_overall_concession} />
                    </div>
                    <div className='flex-grow mt-2'>
                        <Label title={"Overall Concession (In % or ₹)"} />

                        <div className='flex items-center gap-6'>
                            <Input placeholder='Enter Concession' className='w-1/4 mt-1 focus:outline-none' defaultValue={labCenterTests.overall_concession} />
                            <Button title={"Submit"} />
                        </div>
                    </div>
                </div> */}
                <SearchTable columns={concessionColumns} dataSource={labCenterTests} />
            </Modal>

            <ConfirmationModal
                title={"Remove Center"}
                desc={`Do you really want to remove this center`}
                open={confirmModal.open}
                onOk={() => deleteLabApi(confirmModal.center_lab_uid)}
                onCancel={() => setConfirmModal({ open: false, center_lab_uid: "" })}
                isLoading={isDeleteLoading}
                confirmTitle={"Yes"}
                cancelTitle={"Cancel"}
                svg={CancelSvg}
            />
        </div>
    );
};

export default Centers;
