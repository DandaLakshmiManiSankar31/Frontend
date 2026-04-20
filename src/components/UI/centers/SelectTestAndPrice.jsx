import React from 'react'
import SearchTest from '../associatedlab/SearchTest';
import { Modal } from 'antd';
import HorizontalLine from '../../Universal/HorizontalLine';
import PackageList from '../patiententry/PackageList';
import Label from '../../styled/Label';
import { Input } from '../../styled/StyledComponents';
import {
    CloudUploadOutlined,
    CloudDownloadOutlined
} from "@ant-design/icons";

const SelectTestAndPrice = ({ selectTestModalIsOpen, setSelectTestModalIsOpen, listOfSelectedTests, setListOfSelectedTests, authToken }) => {

    const [selectedPackage, setSelecetedPackage] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");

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

    return (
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

            <div className="flex gap-4 items-center mb-8">
                <p>Packages: </p>
                <PackageList
                    data={selectedPackage}
                    setSelecetedPackage={setSelecetedPackage}
                />
            </div>

            <div className="flex gap-4 mt-4">
                <div className="flex-grow">
                    <Label title={"Price"} />
                    <Input
                        placeholder="Test Price"
                        value={selectedTest.test_price}
                        onChange={(e) => { setselectedTest({ ...selectedTest, test_price: e.target.value }) }}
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

            <div className="flex gap-4 items-center mt-4">
                <HorizontalLine />
                <p className="text-tertiary mt-4">Or Upload mastery File via Excel</p>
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

            <div className="mt-4 flex justify-end">
                <Button title={"Add"} onClick={onAddTest} />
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
                    title={"Submit"}
                    onClick={() => setSelectTestModalIsOpen(false)}
                />
            </div>
        </Modal>
    )
}

export default SelectTestAndPrice