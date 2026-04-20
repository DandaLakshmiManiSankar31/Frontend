import { Modal, Switch } from 'antd'
import React, { useEffect, useState } from 'react'
import HorizontalLine from '../../Universal/HorizontalLine'
import Label from '../../styled/Label'
import { Input } from '../../styled/StyledComponents'
import Button from '../../Universal/Button'
import { axiosInstance } from '@config/axiosconfig'
import { toast } from 'react-toastify'
import { EDIT_LAB_ASSOCIATED_LAB_TEST } from '../../../config'

const updateNotify = () => toast.success("Test updated successfully!");

const EditParticularTest = ({ isOpen, setIsOpen, errorNotify, authToken, setTestDetails, lab_center_uid }) => {

    const [testData, setTestData] = useState({});
    const [isLoading, setIsLoading] = useState(false);

    const onUpdate = async () => {
        setIsLoading(true);
        const postData = {
            lab_center_uid: lab_center_uid,
            test_uid: testData.test_uid,
            testname: testData.test_name,
            lab_to_lab_price: testData.test_price,
            final_price: testData.final_price,
            is_active: testData.is_active ? 1 : 0,
            concession_applicable: testData.concession_applicable ? 1 : 0,
        }

        const formData = new FormData();

        Object.keys(postData).forEach(key => {
            formData.append(key, postData[key]);
        });

        try {
            const { data } = await axiosInstance.post(EDIT_LAB_ASSOCIATED_LAB_TEST, formData, {
                headers: {
                    Authorization: `Bearer ${authToken}`,
                }
            });

            if (data.status) {
                setTestDetails(prevTests =>
                    prevTests.map(test =>
                        test.test_uid === testData.test_uid ? testData : test
                    )
                );
                setIsOpen({ open: false });
                updateNotify();
            } else {
                errorNotify()
            }
        } catch (error) {
            console.log(error);
            errorNotify()
        } finally {
            setIsLoading(false)
        }
    };

    useEffect(() => {
        setTestData(isOpen);
    }, [isOpen])

    return (
        <Modal
            title="Edit Test Details"
            centered
            open={testData.open}
            onCancel={() => setTestData({ open: false, record: {} })}
            okButtonProps={{ style: { display: 'none' } }}
            cancelButtonProps={{ style: { display: 'none' } }}
            width={"90%"}
        >
            <HorizontalLine />
            <div className="flex gap-4">
                <div className='flex-grow'>
                    <Label title={"Test Name"} />
                    <Input placeholder='Test Name' value={testData.test_name} onChange={(e) => setTestData({ ...testData, test_name: e.target.value })} />
                </div>
                <div className='flex-grow'>
                    <Label title={"Lab-To-Lab Cost"} />
                    <Input placeholder='Enter Cost' type='number' value={testData.test_price} onChange={(e) => setTestData({ ...testData, test_price: e.target.value })} />
                </div>
                <div className='flex-grow'>
                    <Label title={"Final Price (Our Price)"} />
                    <Input placeholder='Final Price' type='number' value={testData.final_price} onChange={(e) => setTestData({ ...testData, final_price: e.target.value })} />
                </div>
            </div>

            <div className='flex justify-end gap-8 mt-4 items-center'>
                <div className="flex gap-2 items-center">
                    <p>Test Status Control</p>
                    <Switch value={testData.is_active} onChange={(e) => setTestData({ ...testData, is_active: e })} />
                </div>
                <div className="flex gap-2 items-center">
                    <p>Discount Applicable</p>
                    <Switch value={testData.concession_applicable} onChange={(e) => setTestData({ ...testData, concession_applicable: e })} />
                </div>
                <Button title={isLoading ? "Updating..." : "Update"} onClick={onUpdate} disable={isLoading} />
            </div>
        </Modal>
    )
}

export default EditParticularTest