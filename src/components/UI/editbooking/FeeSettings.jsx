import React from 'react'
import HorizontalLine from '../../Universal/HorizontalLine'
import styled from 'styled-components';
import { InfoCircleOutlined } from "@ant-design/icons";
import { Tooltip } from "antd";
import Label from '../../styled/Label';
import Title from '../patiententry/Title';

const Input = styled.input`
  border-radius: 4px;
  border: 1px solid #adadad;
  background: #fafafa;
  padding: 14px 14px;
`;

const InputContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-itmes: center;
  border-radius: 4px;
  border: 1px solid #f1f1f1;
  padding: 8px 8px;
`;

const FeeSettings = ({ fees, onChange, is_own_lab, refundTests, setValue, balance, setBalance, cash_to_send, online_to_send }) => {

    const onCashChange = (cash) => {
        setValue("cash_to_send", cash)
        setBalance(fees.balanceAmt - cash - online_to_send)
    }

    const onOnlineChange = (online) => {
        setValue("online_to_send", online)
        setBalance(fees.balanceAmt - cash_to_send - online)
    };
    
    return (
        <div className='mx-6'>
            <Title title="Patient Summary" />
        
                <div>
                    <div className="mt-4 overflow-x-auto rounded-lg bg-white p-2">

                        {/* Payment Details */}
                        <div className="mx-2 pb-1 border-b-[1px] border-b-slate-200">
                            <p className="font-normal text-base mt-2">Payment Details</p>
                        </div>

                        {/* Table Container for Responsiveness */}
                        <div className="w-full overflow-x-auto">
                            <table className="w-full table-fixed border-collapse">
                                {/* Define Column Widths */}
                                <colgroup>
                                    <col style={{ width: "40%" }} />
                                    <col style={{ width: "10%" }} />
                                    <col style={{ width: "50%" }} />
                                </colgroup>

                                <tbody>

                                    {/* Test Amount */}
                                    <tr>
                                        <td className="py-2">
                                            <Label title="Test Amount" />
                                        </td>
                                        <td className="py-2 text-center"></td>
                                        <td className="py-2">
                                            <InputContainer style={{ background: "#e9e9e9" }}>
                                                <input
                                                    type="number"
                                                    className="w-full focus:outline-none border-0"
                                                    value={fees.testAmt}
                                                    disabled
                                                />
                                                <p>In&nbsp;₹</p>
                                            </InputContainer>
                                        </td>
                                    </tr>

                                    {/* E Locker */}
                                    <tr>
                                        <td className="py-2">
                                            <Label title="E Locker" />
                                        </td>
                                        <td className="py-2 text-center"></td>
                                        <td className="py-2">
                                            <InputContainer style={{ background: "#e9e9e9" }}>
                                                <input
                                                    type="number"
                                                    className="w-full focus:outline-none border-0"
                                                    value={fees.eLockerFee}
                                                    disabled
                                                />
                                                <p>In&nbsp;₹</p>
                                            </InputContainer>
                                        </td>
                                    </tr>

                                    {/* Home Collection Charge */}
                                 <tr className={`${is_own_lab==false && "hidden"}`}>
                                        <td className="py-2">
                                            <Label title="Home Collection" />
                                        </td>
                                        <td className="py-2 text-center"></td>
                                        <td className="py-2">
                                            <InputContainer>
                                                <input
                                                    type="number"
                                                    className="w-full focus:outline-none border-0"
                                                    value={fees.homeCharges || ""}
                                                    onChange={(e) => onChange('homeCharges', parseInt(e.target.value) || "")}
                                                />
                                                <p>In&nbsp;₹</p>
                                            </InputContainer>
                                        </td>
                                    </tr>

                                    {/* Total Amount */}
                                    <tr>
                                        <td className="py-2">
                                            <Label title="Total Amount" />
                                        </td>
                                        <td className="py-2 text-center">
                                            <Tooltip
                                                title="Test Amount + E Locker + Home Collection Charge"
                                                className="cursor-pointer"
                                            >
                                                <InfoCircleOutlined />
                                            </Tooltip>
                                        </td>
                                        <td className="py-2">
                                            <InputContainer style={{ background: "#e9e9e9" }}>
                                                <input
                                                    type="number"
                                                    className="w-full focus:outline-none border-0"
                                                    value={
                                                        fees.totalAmt
                                                    }
                                                    disabled
                                                />
                                                <p>In&nbsp;₹</p>
                                            </InputContainer>
                                        </td>
                                    </tr>

                                    {/* Test Discount */}
                                    <tr className={`${is_own_lab==false && "hidden"}`}>
                                        <td className="py-2">
                                            <Label title="Test Discount" />
                                            <Label title="(In ₹ or %)" />
                                        </td>
                                        <td className="p-2 text-center">
                                            <Tooltip
                                                title="Discount will be applied on test amount only"
                                                className="cursor-pointer"
                                            >
                                                <InfoCircleOutlined />
                                            </Tooltip>
                                        </td>
                                        <td className="py-2">
                                            <InputContainer>
                                                <input
                                                    className="w-full focus:outline-none border-0"
                                                    value={fees.concessionPercent || ""}
                                                    onChange={(e) => onChange('concessionPercent', e.target.value)}
                                                />
                                                <p className="whitespace-nowrap opacity-0">
                                                    In ₹
                                                </p>
                                            </InputContainer>
                                        </td>
                                    </tr>

                                    {/* Net Amount */}
                                    <tr>
                                        <td className="py-2">
                                            <Label title="Net Amount" />
                                        </td>
                                        <td className="py-2 text-center">
                                            <Tooltip
                                                title="Total Amount - Test Discount"
                                                className="cursor-pointer"
                                            >
                                                <InfoCircleOutlined />
                                            </Tooltip>
                                        </td>
                                        <td className="py-2">
                                            <InputContainer style={{ background: "#e9e9e9" }}>
                                                <input
                                                    type="number"
                                                    className="w-full focus:outline-none border-0"
                                                    value={fees.netAmt}
                                                    disabled
                                                />
                                                <p>In&nbsp;₹</p>
                                            </InputContainer>
                                        </td>
                                    </tr>

                                    {/* Paid Amount */}
                                    <tr>
                                        <td className="py-2">
                                            <Label title="Paid Amount" />
                                        </td>
                                        <td className="py-2 text-center"></td>
                                        <td className="py-2">
                                            <InputContainer style={{ background: "#e9e9e9" }}>
                                                <input
                                                    type="number"
                                                    className="w-full focus:outline-none border-0"
                                                    value={fees.paidAmt}
                                                    disabled
                                                />
                                                <p>In&nbsp;₹</p>
                                            </InputContainer>
                                        </td>
                                    </tr>

                                    {refundTests.length > 0 && (
                                        <>
                                            <tr>
                                                <td className="py-2">
                                                    <Label title="Cancellation Charge" />
                                                    <Label title="(Optional)"/>
                                                </td>
                                                <td className="py-2"></td>
                                                <td className="py-2">
                                                    <InputContainer>
                                                        <input
                                                            className="w-full focus:outline-none border-0"
                                                            placeholder="Enter Cancellation Charge"
                                                            value={fees.modificationFee || ""}
                                                            onChange={(e) => onChange('modificationFee', parseInt(e.target.value) || "")}
                                                        />
                                                        <p>In&nbsp;₹</p>
                                                    </InputContainer>
                                                </td>
                                            </tr>

                                            <tr>
                                                <td className="py-2">
                                                    <Label title="Refund Amount" />
                                                </td>
                                                <td className="py-2 text-center"></td>
                                                <td className="py-2">
                                                    <InputContainer style={{ background: "#e9e9e9" }}>
                                                        <input
                                                            type="number"
                                                            className="w-full focus:outline-none border-0"
                                                            value={fees.refundAmt}
                                                            disabled
                                                        />
                                                        <p>In&nbsp;₹</p>
                                                    </InputContainer>
                                                </td>
                                            </tr>
                                        </>
                                    )}

                                    <tr>
                                        <td className="py-2">
                                            <Label title="Balance Amount" />
                                        </td>
                                        <td className="py-2 text-center"></td>
                                        <td className="py-2">
                                            <InputContainer style={{ background: "#e9e9e9" }}>
                                                <input
                                                    type="number"
                                                    className="w-full focus:outline-none border-0"
                                                    value={fees.balanceAmt}
                                                    disabled
                                                />
                                                <p>In&nbsp;₹</p>
                                            </InputContainer>
                                        </td>
                                    </tr>

                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="mt-6 p-2 rounded-lg bg-white flex gap-8">
                        <div className="flex-grow">
                            <div className="mx-2 pb-1 border-b-[1px] border-b-slate-200">
                                <p className="font-normal text-base mt-2">Payment Modes</p>
                            </div>

                            <div className="flex flex-wrap gap-4 mt-4">
                                <div className="flex-grow">
                                    <Label title="Cash" />

                                    <Input
                                        placeholder="Enter Cash"
                                        type="number"
                                        className="w-full focus:outline-none"
                                        value={cash_to_send || ""}
                                        onChange={(e) => onCashChange(parseInt(e.target.value) || "")}
                                    />
                                </div>

                                <div className="flex-grow">
                                    <Label title="Online" />

                                    <Input
                                        placeholder="Enter UPI Amount"
                                        type="number"
                                        className="w-full focus:outline-none"
                                        value={online_to_send || ""}
                                        onChange={(e) => onOnlineChange(parseInt(e.target.value) || "")}
                                    />
                                </div>


                                <div className="flex-grow">
                                    <Label title="Balance" />
                                    <InputContainer
                                        style={{ background: "#e9e9e9", padding: "14px 14px" }}
                                    >
                                        <input
                                            type="number"
                                            className="w-full focus:outline-none border-0"
                                            name=""
                                            id=""
                                            value={balance}
                                            onChange={() => { }}
                                            disabled
                                        />
                                        <p>In&nbsp;₹</p>
                                    </InputContainer>
                                </div>
                            </div>
                        </div>
                    </div>
                </div> :
               
        </div>
    )
}

export default FeeSettings