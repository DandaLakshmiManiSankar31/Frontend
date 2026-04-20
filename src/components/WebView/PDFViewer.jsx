import { useLocation } from 'react-router-dom';
import ReportWebView from './ReportWebView';
import React, { useState, useEffect } from 'react';
import { Viewer, Worker } from '@react-pdf-viewer/core';
import { pdf } from '@react-pdf/renderer';
import '@react-pdf-viewer/core/lib/styles/index.css';

const PDFViewer = () => {
    const useQuery = () => new URLSearchParams(useLocation().search);
    const query = useQuery();
    const patientUid = query.get("patient_uid");
    const reportUid = query.get("report_uid");
    const [pdfBlob, setPdfBlob] = useState(null);

    console.log("hello");
    // useEffect(() => {
    //     // Generate the PDF as a Blob
    //     const generatePdf = async () => {
            
    //         try {
    //             // Generate the PDF as a Blob
    //             const instance = pdf(<ReportWebView patientUid={patientUid} reportUid={reportUid} />);
    //             const blob = await instance.toBlob();
    //             const pdfBlobUrl = URL.createObjectURL(blob);
    //             setPdfBlob(pdfBlobUrl);
    //         } catch (error) {
    //             console.error('Error generating PDF:', error);
    //         }
    //     };

    //     generatePdf();
    // }, []);

    if (!pdfBlob) {
        return <p>Loading PDF...</p>;
    }

    return (
        <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.7.107/build/pdf.worker.min.js">
            <div style={{ height: '750px', border: '1px solid rgba(0, 0, 0, 0.3)' }}>
                <Viewer fileUrl={pdfBlob} />
            </div>
        </Worker>
    );
}

export default PDFViewer