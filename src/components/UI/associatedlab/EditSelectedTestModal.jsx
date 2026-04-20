import React from 'react'
import Label from '../../styled/Label'
import { Input } from '../../styled/StyledComponents'
import { Modal, Switch } from 'antd'
import Button from '../../Universal/Button'
import HorizontalLine from '../../Universal/HorizontalLine'

const EditSelectedTestModal = ({ isEditOpen, setIsEditOpen, editTestDetails, setEditTestDetails, setListOfSelectedTests, listOfSelectedTests }) => {

    const onCancelEdit = () => {
        setIsEditOpen(false);
        setEditTestDetails({});
    };

    const onUpdate = () => {
        setListOfSelectedTests(listOfSelectedTests.map(test => {
            if (test.key === editTestDetails.key) {
                return editTestDetails;
            }
            return test;
        }));
        setIsEditOpen(false);
        setEditTestDetails({});
    };



    return (
        <Modal
            open={isEditOpen}
            title={"Edit Test Details"}
            onCancel={onCancelEdit}
            cancelButtonProps={{ style: { display: 'none' } }}
            okButtonProps={{ style: { display: 'none' } }}
            width={"90%"}
        >
            <HorizontalLine />
            <div className="flex gap-4">
                <div className='flex-grow'>
                    <Label title={"Test Name"} />
                    <Input placeholder='Test Name' value={editTestDetails.testname} onChange={(e) => setEditTestDetails({ ...editTestDetails, testname: e.target.value })} />
                </div>
                <div className='flex-grow'>
                    <Label title={"Lab-To-Lab Cost"} />
                    <Input placeholder='Enter Cost' type='number' value={editTestDetails.test_price} onChange={(e) => setEditTestDetails({ ...editTestDetails, test_price: e.target.value })} />
                </div>
                <div className='flex-grow'>
                    <Label title={"Final Price (Our Price)"} />
                    <Input placeholder='Final Price' type='number' value={editTestDetails.final_price} onChange={(e) => setEditTestDetails({ ...editTestDetails, final_price: e.target.value })} />
                </div>
            </div>

            <div className='flex justify-end gap-8 mt-4 items-center'>
                <div className="flex gap-2 items-center">
                    <p>Test Status Control</p>
                    <Switch value={editTestDetails.test_status} onChange={(e) => setEditTestDetails({ ...editTestDetails, test_status: e })} />
                </div>
                <div className="flex gap-2 items-center">
                    <p>Discount Applicable</p>
                    <Switch value={editTestDetails.discount_applicable} onChange={(e) => setDiscountApplicable({ ...editTestDetails, discount_applicable: e })} />
                </div>
                <Button title={"Update"} onClick={onUpdate} />
            </div>
        </Modal>
    )
}

export default EditSelectedTestModal