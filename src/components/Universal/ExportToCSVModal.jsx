import React, { useState } from 'react';
import { CSVLink } from 'react-csv';
import { Modal } from 'antd';
import styled from 'styled-components';

const Input = styled.input.attrs({ type: "checkbox" })``;

const CheckboxContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
`;

function ExportToCSVModal({ filename, data, headers, open, close }) {
    const [headersWanted, setHeadersWanted] = useState(headers);

    return (
        <div className='pt-8 px-8 pb-4 bg-white whitespace-nowrap'>
            <Modal
                title="Select Columns to export in receipt"
                centered
                open={open}
                onCancel={() => close(false)}
                cancelButtonProps={{ style: { display: 'none' } }}
                width={"25%"}
                okButtonProps={{ style: { display: 'none' } }}
            >
                <CheckboxContainer>
                    {Object.keys(headers).map((item, index) => (
                        <div key={index} className="flex items-center gap-2 whitespace-nowrap ">
                            <Input
                                checked={headersWanted.includes(headers[item])}
                                onChange={(e) => {
                                    if (e.target.checked && !headersWanted.includes(headers[item])) {
                                        setHeadersWanted([...headersWanted, headers[item]]);
                                    } else {
                                        setHeadersWanted(headersWanted.filter(header => header !== headers[item]));
                                        
                                    }
                                }}
                            />
                            <p className='whitespace-nowrap'>{headers[item].label}</p>
                        </div>
                    ))}
                </CheckboxContainer>
                <div className="mt-4 whitespace-nowrap">
                    <CSVLink data={data} headers={headersWanted} filename={filename} className="rounded-lg px-4 py-2 bg-[#15C2D5] text-white hover:text-white">
                        Download CSV
                    </CSVLink>
                </div>
            </Modal>
        </div>
    );
}

export default ExportToCSVModal;
