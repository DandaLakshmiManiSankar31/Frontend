import React from 'react'

const OutlinedButtonWithIcon = ({ onClick, title, image, icon }) => {
    return (
        <button type='button' onClick={onClick} className='border-[#5B5B5B] border-[1px] rounded-lg flex gap-4 justify-center items-center text-[#5B5B5B] w-[161px] h-[48px]'>
            {icon && icon}
            {image && <img src={image} alt="" />}
            {title}
        </button>
    )
}

export default OutlinedButtonWithIcon