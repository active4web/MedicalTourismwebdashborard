import "./TextEditor.scss";
import { useState, useRef } from "react";
import { Editor } from "@tinymce/tinymce-react";
import EmojiPicker from "emoji-picker-react";

function TextEditor({
    setContentAr,
    setContentEn,
    contentAr,
    contentEn,
    title,
    lang,
    setLang,
}) {
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const editorRef = useRef(null);

    const handleEditorChange = (value) => {
        { lang === "en" ? setContentEn(value) : setContentAr(value) };
    };

    const handleEmojiClick = (emojiData) => {
        if (editorRef.current) {
            const editor = editorRef.current;
            editor.execCommand("mceInsertContent", false, emojiData.emoji);
        }
        setShowEmojiPicker(false);
    };

    const setupCustomToolbarButton = (editor) => {
        editor.ui.registry.addMenuItem("customemoji", {
            text: "Emoji 😊",
            onAction: function () {
                setShowEmojiPicker(!showEmojiPicker);
            },
        });
    };

    return (
        <div className="text-editor">
            <div className="header-text-editor">
                <h2>{title}</h2>

                <div className="tab">
                    <button
                        type="button"
                        className={lang === "en" ? "active" : ""}
                        onClick={() => setLang("en")}
                    >
                        انجليزى
                    </button>
                    <button
                        type="button"
                        className={lang === "ar" ? "active" : ""}
                        onClick={() => setLang("ar")}
                    >
                        عربى
                    </button>
                </div>
            </div>

            <Editor
                apiKey="occyzkk1mzy38zj4yx6069160oo6sxmuy3qqtgxso057kbii"
                onInit={(_, editor) => {
                    editorRef.current = editor;
                    setupCustomToolbarButton(editor);
                }}
                value={lang === "en" ? (contentEn || "") : (contentAr || "")}
                onEditorChange={handleEditorChange}
                init={{
                    height: 400,
                    menubar: "format insert table",

                    menu: {
                        format: {
                            title: 'Format',
                            items: 'styles blocks fontfamily fontsize | align lineheight | removeformat'
                        },
                        insert: {
                            title: 'Insert',
                            items: 'link image media customemoji | hr | code'
                        },
                        table: {
                            title: "Table",
                            items: "inserttable tableprops deletetable | cell row column"
                        }
                    },

                    plugins: [
                        "code",
                        "autolink",
                        "hr",
                        "image",
                        "link",
                        "table",
                        "lists",
                        "advlist",
                        "media",
                        "directionality"
                    ],

                    toolbar:
                        "fontfamily fontsize | " +
                        "bold italic underline | forecolor backcolor | " +
                        "alignleft aligncenter alignright alignjustify | " +
                        "ltr rtl | " +
                        "bullist numlist | link image media | ",

                    block_formats: "Paragraph=p; Heading 1=h1; Heading 2=h2; Heading 3=h3; Heading 4=h4; Heading 5=h5; Heading 6=h6;",

                    font_formats:
                        "Arial=arial,helvetica,sans-serif;" +
                        "Courier New=courier new,courier,monospace;" +
                        "Georgia=georgia,palatino;" +
                        "Tahoma=tahoma,arial,helvetica,sans-serif;" +
                        "Times New Roman=times new roman,times;" +
                        "Verdana=verdana,geneva;" +
                        "Mister Grape='Mister Grape',cursive;",

                    fontsize_formats: "8px 10px 12px 14px 16px 18px 20px 24px 28px 32px",

                    content_style: `
                        body {font - family: Arial, sans-serif; font-size: 14px; }
                        img {max - width: 300px; height: auto; }
                        .emoji {font - size: 16px; vertical-align: middle; }
                    `,

                    setup: (editor) => {
                        setupCustomToolbarButton(editor);
                    },
                }}
            />

            {showEmojiPicker && (
                <div className="emoji-picker-modal">
                    <div className="header">
                        <button
                            onClick={() => setShowEmojiPicker(false)}
                            className="close-button"
                        >
                            ✕
                        </button>
                    </div>

                    <EmojiPicker
                        onEmojiClick={handleEmojiClick}
                        searchDisabled={false}
                        skinTonesDisabled={true}
                        width="350px"
                        height="400px"
                    />
                </div>
            )}
        </div>
    );
}

export default TextEditor;