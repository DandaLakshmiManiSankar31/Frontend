import React from 'react'
import NextPng from '../../../assets/icons/next.svg';

const NextBtn = ({onClick}) => {
  return (
    <button className='border-[#343434] border-[1px] rounded-lg flex gap-4 justify-center items-center text-[#343434] px-6 py-2 mb-4' type='button' onClick={onClick}>
        <p>Next</p>
        <img src={NextPng} alt="" />
    </button>
  )
}

export default NextBtn