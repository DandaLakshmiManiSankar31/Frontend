import React, { useState } from 'react'
import Title from '../patiententry/Title'
import HorizontalLine from '../../Universal/HorizontalLine'
import { ClassicEditor, Context, Bold, Essentials, Italic, Paragraph, ContextWatchdog, Heading, List } from 'ckeditor5';
import { CKEditor, CKEditorContext } from '@ckeditor/ckeditor5-react';
import { Modal } from 'antd';
import Button from '../../Universal/Button';

const VerifySamplesModal = ({ rejectionModal, setRejectionModal }) => {

    const [rejectionNote, setRejectionNote] = useState("");

    const handleEditorChange = (event, editor) => {
        const data = editor.getData();
        setRejectionNote(data);
    };

    return (
        <Modal
            title="Test Name"
            centered
            open={rejectionModal.open}
            okButtonProps={{ style: { display: 'none' } }}
            width={"80%"}
            cancelButtonProps={{ style: { display: 'none' } }}
            onCancel={() => setRejectionModal({ open: false, test_uid: "" })}
        >
            <div className="flex flex-col gap-4">
                <div className='border-[1px] rounded-lg pb-4 px-4'>
                    <Title title={"Select a reason for sample rejection"} />
                    <HorizontalLine />
                </div>
                <CKEditorContext context={Context} contextWatchdog={ContextWatchdog}>
                    <CKEditor
                        editor={ClassicEditor}
                        config={{
                            plugins: [Essentials, Bold, Italic, Paragraph, Heading, List],
                            toolbar: ['undo', 'redo', '|', 'bold', 'italic', '|', 'heading', 'bulletedList', 'numberedList'],
                        }}
                        data={rejectionNote}
                        onChange={handleEditorChange}
                    />
                </CKEditorContext>

                <div className="flex justify-end">
                    <Button title={"Save"} />
                </div>

            </div>
        </Modal>
    )
}

export default VerifySamplesModal