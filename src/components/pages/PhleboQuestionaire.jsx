import React from 'react'
import Title from '../UI/patiententry/Title'
import HorizontalLine from '../Universal/HorizontalLine'
import OutlinedButton from '../Universal/OutlinedButton'
import Button from '../Universal/Button'
import CommunicatePng from "../../assets/img/communicate.svg";
import { Link } from 'react-router-dom'

export const PhleboQuestionaire = () => {
    return (
        <div className='px-8 bg-white'>
            <Title title={"Patient Details"} />
            <HorizontalLine />

            <div className='border-[1px] border-tertiary rounded-lg pb-6 px-4'>
                <Title title={"Patient Questions"} />
            </div>

            <div className="flex justify-between mt-8">
                <div className="flex gap-4 items-center">
                    <p>Communication note:</p>
                    <img src={CommunicatePng} alt="" className='w-10 h-10 cursor-pointer' />
                </div>
                <div className="flex gap-4">
                    <Link to={"/collector"}><OutlinedButton title={"Cancel"} style={{ borderColor: "#AF0000", color: "#AF0000" }} /></Link>
                    <Button title={"Submit"} />
                </div>
            </div>
        </div>
    )
}
