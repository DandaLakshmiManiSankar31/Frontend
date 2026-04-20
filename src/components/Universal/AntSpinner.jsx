import { Spin } from 'antd'
import React from 'react'

const AntSpinner = () => {
  return (
    <Spin className='bg-white pt-16 flex justify-center' size='large' tip={'Loading...'}>Loading...</Spin>
  )
}

export default AntSpinner