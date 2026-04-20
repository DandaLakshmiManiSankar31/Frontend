import React from 'react'
import Title from '../UI/patiententry/Title'
import HorizontalLine from '../Universal/HorizontalLine'
import { Tabs } from 'antd';
import IncomingSamples from '../UI/accession/IncomingSamples';
import OutgoingSamples from '../UI/accession/OutgoingSamples';
import RejectedSamples from '../UI/accession/RejectedSamples';

const AccessionDepartment = () => {

    const items = [
        {
            key: '1',
            label: 'Monitoring Samples',
            children: <OutgoingSamples />,
        },
        {
            key: '2',
            label: 'Incoming Samples',
            children: <IncomingSamples />,
        },
        {
            key: '3',
            label: 'Rejected Samples',
            children: <RejectedSamples />,
        },
    ];

    return (
        <div className='px-8 bg-white'>
            <Title title={"Patient Details"} />
            <HorizontalLine />

            <Tabs defaultActiveKey="1" items={items} />

        </div>
    )
}

export default AccessionDepartment