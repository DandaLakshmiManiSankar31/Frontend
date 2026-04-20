import React from 'react'

const CancelBtn = ({onClick}) => {
  return (
    <button className='text-tertiary h-8 border-[1px] border-tertiary rounded-lg px-6' onClick={onClick}>
        Cancel
    </button>
  )
}

export default CancelBtn