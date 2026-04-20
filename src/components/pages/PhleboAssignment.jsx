import React, { useState } from 'react'
import Title from '../UI/patiententry/Title'
import HorizontalLine from '../Universal/HorizontalLine'

import { Select } from '../styled/StyledComponents';
import {axiosInstance} from '@config/axiosconfig';
import { FETCH_AVAILABLE_PHLEBO } from '../../config';
import { useSelector } from 'react-redux';
import { Spin } from 'antd';

const slots = {
    "morning": {
        "05:00AM - 05:30AM": {
            startTime: "05:00",
            startMeridiem: "AM",
            endTime: "05:30",
            endMeridiem: "AM"
        },
        "05:30AM - 06:00AM": {
            startTime: "05:30",
            startMeridiem: "AM",
            endTime: "06:00",
            endMeridiem: "AM"
        },
        "06:00AM - 06:30AM": {
            startTime: "06:00",
            startMeridiem: "AM",
            endTime: "06:30",
            endMeridiem: "AM"
        },
        "06:30AM - 07:00AM": {
            startTime: "06:30",
            startMeridiem: "AM",
            endTime: "07:00",
            endMeridiem: "AM"
        },
        "07:00AM - 07:30AM": {
            startTime: "07:00",
            startMeridiem: "AM",
            endTime: "07:30",
            endMeridiem: "AM"
        },
        "07:30AM - 08:00AM": {
            startTime: "07:30",
            startMeridiem: "AM",
            endTime: "08:00",
            endMeridiem: "AM"
        },
        "08:00AM - 08:30AM": {
            startTime: "08:00",
            startMeridiem: "AM",
            endTime: "08:30",
            endMeridiem: "AM"
        },
        "08:30AM - 09:00AM": {
            startTime: "08:30",
            startMeridiem: "AM",
            endTime: "09:00",
            endMeridiem: "AM"
        },
        "09:00AM - 09:30AM": {
            startTime: "09:00",
            startMeridiem: "AM",
            endTime: "09:30",
            endMeridiem: "AM"
        },
        "09:30AM - 10:00AM": {
            startTime: "09:30",
            startMeridiem: "AM",
            endTime: "10:00",
            endMeridiem: "AM"
        },
        "10:00AM - 10:30AM": {
            startTime: "10:00",
            startMeridiem: "AM",
            endTime: "10:30",
            endMeridiem: "AM"
        },
        "10:30AM - 11:00AM": {
            startTime: "10:30",
            startMeridiem: "AM",
            endTime: "11:00",
            endMeridiem: "AM"
        },
        "11:00AM - 11:30AM": {
            startTime: "11:00",
            startMeridiem: "AM",
            endTime: "11:30",
            endMeridiem: "AM"
        },
        "11:30AM - 12:00PM": {
            startTime: "11:30",
            startMeridiem: "AM",
            endTime: "12:00",
            endMeridiem: "PM"
        }
    },
    "afternoon": {
        "12:00PM - 12:30PM": {
            startTime: "12:00",
            startMeridiem: "PM",
            endTime: "12:30",
            endMeridiem: "PM"
        },
        "12:30PM - 01:00PM": {
            startTime: "12:30",
            startMeridiem: "PM",
            endTime: "01:00",
            endMeridiem: "PM"
        },
        "01:00PM - 01:30PM": {
            startTime: "01:00",
            startMeridiem: "PM",
            endTime: "01:30",
            endMeridiem: "PM"
        },
        "01:30PM - 02:00PM": {
            startTime: "01:30",
            startMeridiem: "PM",
            endTime: "02:00",
            endMeridiem: "PM"
        },
        "02:00PM - 02:30PM": {
            startTime: "02:00",
            startMeridiem: "PM",
            endTime: "02:30",
            endMeridiem: "PM"
        },
        "02:30PM - 03:00PM": {
            startTime: "02:30",
            startMeridiem: "PM",
            endTime: "03:00",
            endMeridiem: "PM"
        },
        "03:00PM - 03:30PM": {
            startTime: "03:00",
            startMeridiem: "PM",
            endTime: "03:30",
            endMeridiem: "PM"
        },
        "03:30PM - 04:00PM": {
            startTime: "03:30",
            startMeridiem: "PM",
            endTime: "04:00",
            endMeridiem: "PM"
        },
        "04:00PM - 04:30PM": {
            startTime: "04:00",
            startMeridiem: "PM",
            endTime: "04:30",
            endMeridiem: "PM"
        },
        "04:30PM - 05:00PM": {
            startTime: "04:30",
            startMeridiem: "PM",
            endTime: "05:00",
            endMeridiem: "PM"
        },
        "05:00PM - 05:30PM": {
            startTime: "05:00",
            startMeridiem: "PM",
            endTime: "05:30",
            endMeridiem: "PM"
        },
        "05:30PM - 06:00PM": {
            startTime: "05:30",
            startMeridiem: "PM",
            endTime: "06:00",
            endMeridiem: "PM"
        }
    },
    "evening": {
        "06:00PM - 06:30PM": {
            startTime: "06:00",
            startMeridiem: "PM",
            endTime: "06:30",
            endMeridiem: "PM"
        },
        "06:30PM - 07:00PM": {
            startTime: "06:30",
            startMeridiem: "PM",
            endTime: "07:00",
            endMeridiem: "PM"
        },
        "07:00PM - 07:30PM": {
            startTime: "07:00",
            startMeridiem: "PM",
            endTime: "07:30",
            endMeridiem: "PM"
        },
        "07:30PM - 08:00PM": {
            startTime: "07:30",
            startMeridiem: "PM",
            endTime: "08:00",
            endMeridiem: "PM"
        },
        "08:00PM - 08:30PM": {
            startTime: "08:00",
            startMeridiem: "PM",
            endTime: "08:30",
            endMeridiem: "PM"
        },
        "08:30PM - 09:00PM": {
            startTime: "08:30",
            startMeridiem: "PM",
            endTime: "09:00",
            endMeridiem: "PM"
        },
        "09:00PM - 09:30PM": {
            startTime: "09:00",
            startMeridiem: "PM",
            endTime: "09:30",
            endMeridiem: "PM"
        },
        "09:30PM - 10:00PM": {
            startTime: "09:30",
            startMeridiem: "PM",
            endTime: "10:00",
            endMeridiem: "PM"
        },
        "10:00PM - 10:30PM": {
            startTime: "10:00",
            startMeridiem: "PM",
            endTime: "10:30",
            endMeridiem: "PM"
        },
        "10:30PM - 11:00PM": {
            startTime: "10:30",
            startMeridiem: "PM",
            endTime: "11:00",
            endMeridiem: "PM"
        },
        "11:00PM - 11:30PM": {
            startTime: "11:00",
            startMeridiem: "PM",
            endTime: "11:30",
            endMeridiem: "PM"
        },
        "11:30PM - 12:00AM": {
            startTime: "11:30",
            startMeridiem: "PM",
            endTime: "12:00",
            endMeridiem: "AM"
        }
    }
};

const PhleboAssignment = ({selectedSlot, setSelectedSlot, phleboDate, setPhleboDate, setSelectedPhlebo}) => {

    const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
    const [slotShift, setSlotShift] = useState("morning");
    
    const [mobilePhleboList, setMobilePhleboList] = useState([]);
    const [phleboListIsLoading, setPhleboListIsLoading] = useState(false);
    

    const fetchAvailablePhlebo = async (slot) => {

        setPhleboListIsLoading(true);

        const postData = {
            date: phleboDate,
            time_slot: slot.timeSlot,
            slot_details: slot.details
        }

        try {
            const { data } = await axiosInstance.post(FETCH_AVAILABLE_PHLEBO, postData, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });

            setMobilePhleboList(data.data);

        } catch (error) {
            console.log(error)
        } finally {
            setPhleboListIsLoading(false);
        }
    };

    return (
        <div className='mt-14'>
            <Title title={"Assign Phlebotomist Details"} />
            <HorizontalLine />

            <div className="flex gap-16 mt-6 items-center">
                <p className='text-sm'>Select Time Slot</p>
                <div className="flex gap-4">

                    <input type='date' className='border-tertiary border-[1px] rounded-md p-2' value={phleboDate} min={new Date().toISOString().split("T")[0]} onChange={(e) => setPhleboDate(e.target.value)} />

                    <Select value={slotShift} onChange={(e) => { setSlotShift(e.target.value); setSelectedSlot("") }} className='focus:outline-none'>
                        <option value={"morning"}>Morning</option>
                        <option value={"afternoon"}>Afternoon</option>
                        <option value={"evening"}>Evening</option>
                    </Select>
                </div>
            </div>

            <div className="flex gap-4 mt-6 flex-wrap">
                {Object.keys(slots[slotShift]).map(slot => (
                    <button
                        key={slot}
                        type="button"
                        className={`w-[151px] border-[1px] p-2 rounded-lg whitespace-nowrap ${selectedSlot.timeSlot === slot ? 'text-lime-500 border-lime-500' : 'border-tertiary text-tertiary'}`}
                        onClick={() => {
                            fetchAvailablePhlebo({ timeSlot: slot, details: slots[slotShift][slot] })
                            setSelectedSlot({ timeSlot: slot, details: slots[slotShift][slot] })
                        }}
                    >
                        {slot}
                    </button>
                ))}
            </div>

            <div className='mt-8'>
                <Title title={"Phlebotomist Name"}/>

                {!mobilePhleboList.length && <p className='gray-text'>Please select a time slot</p>}
                {phleboListIsLoading ? <Spin className='flex justify-center' size='large' tip="Loading">Loading...</Spin> : <div className="flex gap-4 mt-4 px-2">
                    {mobilePhleboList.map(item => (
                        <div key={item.user_uid} className='flex flex-col mt-2'>
                            <div className='flex gap-4'>
                                <input type="radio" name="mobile_phlebo" value={item.user_uid} onChange={(e)=> setSelectedPhlebo(e.target.value)}/>
                                <p className='text-base'>{item.user_name} <span className='text-tertiary'>({item.gender})</span></p>
                            </div>
                            <p className='text-slate-500 ps-10'>{item.qualification} / {item.work_exp}</p>
                        </div>
                    ))}
                </div>}


            </div>

        </div>
    )
}

export default PhleboAssignment