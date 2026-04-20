import React from 'react'

const SubmitBtn = ({onClick, disable, title}) => {
    return (
        <button className='text-white bg-primary h-8 border-[1px] border-primary rounded-lg px-6' onClick={onClick} disabled = {disable ? disable : false}>
            {title}
        </button>
    )
}

export default SubmitBtn