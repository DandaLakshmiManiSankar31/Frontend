import React from 'react'

const OutlinedButton = ({onClick, title, style}) => {
  return (
    <button type='button' onClick={onClick} className='border-primary border-[1px] rounded-lg flex gap-4 justify-center items-center text-primary h-12 min-w-[152px]' style={{...style}}>{title}</button>
  )
}

export default OutlinedButton