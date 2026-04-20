import React from 'react'

const HorizontalLine = ({margin}) => {
  return (
    <div style={{height: '1px', background: '#e2e2e2'}} className={`my-4 ${margin} flex-grow`}></div>
  )
}

export default HorizontalLine
