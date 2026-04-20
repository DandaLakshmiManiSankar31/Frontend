import React from 'react'
import { ClassicEditor, Context, Bold, Essentials, Italic, Paragraph, ContextWatchdog } from 'ckeditor5';
import { CKEditor, CKEditorContext } from '@ckeditor/ckeditor5-react';

const MyCKEditor = () => {
    return (
        <div className='mx-4'>
            <CKEditorContext context={Context} contextWatchdog={ContextWatchdog}>
                <CKEditor
                    editor={ClassicEditor}
                    config={{
                        plugins: [Essentials, Bold, Italic, Paragraph],
                        toolbar: ['undo', 'redo', '|', 'heading', '|', 'bold', 'italic', 'numberedList', 'bulletedList'],
                    }}
                    data='<p>Hello from the second editor working with the context!</p>'
                    onReady={(editor) => {
                        // You can store the "editor" and use when it is needed.
                        console.log('Editor 2 is ready to use!', editor);
                    }}
                />
            </CKEditorContext>
        </div>

    )
}

export default MyCKEditor