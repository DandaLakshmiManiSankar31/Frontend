import { PDFViewer } from '@react-pdf/renderer'
import React from 'react'
import RefundReceipt from '../Universal/RefundReceipt'

const RefundPdfRender = () => {
    return (
        <div>
            <PDFViewer className='h-[88vh] w-full mt-4'>
                <RefundReceipt documentData={{}}/>
            </PDFViewer>
        </div>
    )
}

export default RefundPdfRender