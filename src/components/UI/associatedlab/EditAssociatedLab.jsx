import { Modal, Spin } from 'antd';
import React, { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form';
import { DELETE_LAB_CENTER, EDIT_ASSOCIATED_LAB_TEST_DISCOUNT, EDIT_LAB_ASSOCIATED_LAB_DETAILS } from '../../../config';
import { axiosInstance } from '@config/axiosconfig';
import Label from '../../styled/Label';
import { Input, Select } from '../../styled/StyledComponents';
import HorizontalLine from '../../Universal/HorizontalLine';
import Button from '../../Universal/Button';
import SearchTable from '../../Universal/SearchTable';
import EditParticularTest from './EditParticularTest';
import {
    EditOutlined,
    RedoOutlined
} from "@ant-design/icons";
import ConfirmationModal from '../../Universal/ConfirmationModal';
import CancelSvg from "../../../assets/confirmationicons/remove-test.svg";
import { toast } from 'react-toastify';
import { addressLookup } from '../../../utils/address';
import EditCenterTest from '../centers/EditCenterTest';

const updateNotify = () => toast.success("Center updated succesfully!");
const removeNotify = () => toast.success("Center removed succesfully!");

const EditAssociatedLab = ({ errorNotify, authToken, decodedToken, getLabApi, lab_center_uid, isOpen, setIsOpen, centerDetails, setCenterDetails, testDetails, setTestDetails }) => {

    const [isLoading, setIsLoading] = useState(false);
    const [isEditParticularTestOpen, setIsEditParticularTestOpen] = useState({
        open: false
    });
    const [confirmModal, setConfirmModal] = useState({
        open: false,
        center_lab_uid: "",
    });
    const [isDeleteLoading, setIsDeleteLoading] = useState(false);
    const [testDiscountVal, setTestDiscountVal] = useState({
        open: false,
        test_uid: "",
        test_price: "",
        concession: "",
        lab_center_uid: "",
        is_active:false
    });

    const {
        control: modalForm,
        handleSubmit: handleOnSubmitModal,
        setValue,
        watch
    } = useForm();

    const selectedState = watch("state_modal");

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
                    EDIT_LAB_ASSOCIATED_LAB_DETAILS,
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
                    // getLabApi();
                    setCenterDetails(
                        {
                            ...postData,
                            contact_person_name: `${values.first_name_modal} ${values.middle_name_modal} ${values.last_name_modal}`,
                            lab_center_address: `${values.center_address_modal}, ${postData.city}, ${postData.district}, ${postData.state}, ${postData.pincode}`
                        })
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
            dataIndex: "test_name",
        },
        {
            title: "Lab-To-Lab Price",
            dataIndex: "test_price",
            render: (text) => <p>₹ {text}</p>,
        },
        {
            title: "Final Price",
            dataIndex: "final_price",
            render: (text) => <p>₹ {text}</p>,
        },
        {
            title: "Action",
            render: (_, record) => (
                <EditOutlined className="text-lg cursor-pointer" onClick={() => setIsEditParticularTestOpen({ open: true, ...record })} />
            )
        }
    ];

    const centerTestColumns = [
        {
            title: "S.No.",
            render: (_, record, index) => {
                const { current, pageSize } = record.pagination;
                return <p>{(current - 1) * pageSize + index + 1}</p>;
            },
        },
        {
            title: "Test Name",
            dataIndex: "test_name",
        },
        {
            title: "Price",
            dataIndex: "test_price",
            render: (text) => <p>₹ {text}</p>,
        },
        {
            title: "Discount ( In % or ₹ )",
            dataIndex: "discount"
        },
        {
            title: "Final Price",
            dataIndex: "final_price",
            render: (text) => <p>₹ {text}</p>,
        },
        {
            title: "Action",
            render: (_, record) => (
                <EditOutlined className="text-lg cursor-pointer"
                    onClick={() => setTestDiscountVal({
                        open: true,
                        test_name: record.test_name,
                        final_price: record.final_price,
                        test_uid: record.test_uid,
                        test_price: record.test_price,
                        concession: record?.discount,
                        lab_center_uid,
                        is_active:record?.is_active
                    })}
                />
            )
        }
    ];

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

    useEffect(() => {
        if (isOpen) {
            // getLabApi();
            // getParticularCenterTests();
            setValue("lab_center_uid", centerDetails.lab_center_uid);
            setValue("lab_center_name_modal", centerDetails.lab_center_name || "");
            setValue("center_address_modal", centerDetails.address || "");
            setValue("first_name_modal", centerDetails.first_name || "");
            setValue("middle_name_modal", centerDetails.middle_name || "");
            setValue("last_name_modal", centerDetails.last_name || "");
            setValue("mobile_modal", centerDetails.mobile || "");
            setValue("email_modal", centerDetails.email || "");
            setValue("district_modal", centerDetails?.district || "");
            setValue("city_modal", centerDetails?.city || "");
            setValue("state_modal", centerDetails?.state || "");
            setValue("pincode_modal", centerDetails?.pincode || "");
        }
    }, [isOpen]);

    return (
        <>
            <Modal
                title={`Edit ${centerDetails.center_type === "CENTER_LAB" ? "Center" : "Associated"} Lab Details`}
                centered
                open={isOpen}
                okButtonProps={{ style: { display: "none" } }}
                onCancel={() => {
                    setIsOpen(false);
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
                                rules={{ required: false }}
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

                <SearchTable columns={centerDetails.center_type === "CENTER_LAB" ? centerTestColumns : concessionColumns} dataSource={testDetails} />
            </Modal>

            <EditCenterTest
                errorNotify={errorNotify}
                authToken={authToken}
                testDiscountVal={testDiscountVal}
                setTestDiscountVal={setTestDiscountVal}
                setTestDetails={setTestDetails}
            />

            <EditParticularTest
                isOpen={isEditParticularTestOpen}
                setIsOpen={setIsEditParticularTestOpen}
                errorNotify={errorNotify}
                authToken={authToken}
                testDetails={testDetails}
                setTestDetails={setTestDetails}
                lab_center_uid={lab_center_uid}
            />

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
        </>
    )
}

export default EditAssociatedLab