"use client";

import React, { useRef, useMemo, useCallback } from "react";
import dynamic from "next/dynamic";
import "react-quill-new/dist/quill.snow.css";
import { uploadEditorImage } from "@/app/admin/actions";
import { toastError } from "@/lib/swalTheme";

interface QuillEditorInstance {
    getSelection: (focus?: boolean) => { index: number } | null;
    insertEmbed: (index: number, format: string, value: string) => void;
}

interface QuillWrapperRef {
    getEditor: () => QuillEditorInstance;
}

interface DynamicQuillProps {
    theme?: string;
    value?: string;
    onChange?: (value: string) => void;
    placeholder?: string;
    modules?: Record<string, unknown>;
    style?: React.CSSProperties;
}

// Dynamic import to prevent SSR issues with Quill, while forwarding the ref
const ReactQuill = dynamic<DynamicQuillProps & React.RefAttributes<QuillWrapperRef>>(
    async () => {
        const { default: RQ, Quill } = await import("react-quill-new");
        const { default: BlotFormatter } = await import("quill-blot-formatter");
        const { default: ImageDropAndPaste } = await import("quill-image-drop-and-paste");

        // Register custom image blot to preserve inline styles (like float, display, margin, width, height)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const BaseImageFormat = Quill.import("formats/image") as any;
        class ImageFormat extends BaseImageFormat {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            static formats(domNode: any) {
                return ["height", "width", "style"].reduce(function (formats: Record<string, string | null>, attribute: string) {
                    if (domNode.hasAttribute(attribute)) {
                        formats[attribute] = domNode.getAttribute(attribute);
                    }
                    return formats;
                }, {});
            }
            format(name: string, value: unknown) {
                if (["height", "width", "style"].indexOf(name) > -1) {
                    if (value) {
                        this.domNode.setAttribute(name, String(value));
                    } else {
                        this.domNode.removeAttribute(name);
                    }
                } else {
                    super.format(name, value);
                }
            }
        }
        Quill.register(ImageFormat, true);
        Quill.register("modules/blotFormatter", BlotFormatter);
        Quill.register("modules/imageDropAndPaste", ImageDropAndPaste);

        const ForwardedQuill = React.forwardRef<QuillWrapperRef, DynamicQuillProps>((props, ref) => (
            <RQ ref={ref as unknown as React.Ref<InstanceType<typeof RQ>>} {...props} />
        ));
        ForwardedQuill.displayName = "ForwardedQuill";
        return ForwardedQuill;
    },
    { ssr: false }
);

interface RichTextEditorProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    label?: string;
    name?: string;
    minHeight?: string;
}

export default function RichTextEditor({
    value,
    onChange,
    placeholder,
    label,
    name,
    minHeight = "220px",
}: RichTextEditorProps) {
    const quillRef = useRef<QuillWrapperRef | null>(null);

    const imageHandler = useCallback(() => {
        const input = document.createElement("input");
        input.setAttribute("type", "file");
        input.setAttribute("accept", "image/*");
        input.click();

        input.onchange = async () => {
            if (input.files && input.files[0]) {
                const file = input.files[0];

                try {
                    const formData = new FormData();
                    formData.append("file", file);

                    // Call the server action directly
                    const res = await uploadEditorImage(formData);

                    if (res && res.success && res.url) {
                        const quill = quillRef.current?.getEditor();
                        if (quill) {
                            const range = quill.getSelection(true);
                            quill.insertEmbed(range?.index || 0, "image", res.url);
                        }
                    } else {
                        toastError("Lỗi khi tải ảnh lên!");
                    }
                } catch (error) {
                    console.error("Upload error:", error);
                    toastError(error instanceof Error ? error.message : "Đã xảy ra lỗi khi tải ảnh.");
                }
            }
        };
    }, []);

    const imageDropHandler = useCallback((_imageDataUrl: string, _type: string, imageData: { toFile: () => File | null }) => {
        const file = imageData.toFile();
        if (!file) return;

        const upload = async () => {
            try {
                const formData = new FormData();
                formData.append("file", file);
                const res = await uploadEditorImage(formData);

                if (res && res.success && res.url) {
                    const quill = quillRef.current?.getEditor();
                    if (quill) {
                        const range = quill.getSelection(true);
                        quill.insertEmbed(range?.index || 0, "image", res.url);
                    }
                } else {
                    toastError("Lỗi khi tải ảnh copy/paste lên!");
                }
            } catch (error) {
                console.error("Upload error:", error);
                toastError(error instanceof Error ? error.message : "Đã xảy ra lỗi khi tải ảnh copy/paste.");
            }
        };
        upload();
    }, []);

    const modules = useMemo(() => ({
        toolbar: {
            container: [
                [{ font: [] }, { size: [] }],
                [{ header: [1, 2, 3, 4, 5, 6, false] }],
                ["bold", "italic", "underline", "strike"],
                [{ color: [] }, { background: [] }],
                [{ script: "sub" }, { script: "super" }],
                ["blockquote", "code-block"],
                [{ list: "ordered" }, { list: "bullet" }, { indent: "-1" }, { indent: "+1" }],
                [{ direction: "rtl" }, { align: [] }],
                ["link", "image", "video"],
                ["clean"],
            ],
            handlers: {
                image: imageHandler
            }
        },
        blotFormatter: {},
        imageDropAndPaste: {
            handler: imageDropHandler
        }
    }), [imageHandler, imageDropHandler]);

    return (
        <div className="admin-form-group" style={{ marginBottom: "20px" }}>
            {label && <label className="admin-label">{label}</label>}
            <div className="admin-editor-shell" style={{ "--ql-min-height": minHeight } as React.CSSProperties}>
                <ReactQuill
                    ref={quillRef}
                    theme="snow"
                    value={value || ""}
                    onChange={onChange}
                    placeholder={placeholder}
                    modules={modules}
                />
                {name && <input type="hidden" name={name} value={value || ""} />}
            </div>
            <style jsx global>{`
                .admin-editor-shell .ql-editor {
                    min-height: var(--ql-min-height, 220px);
                    font-size: 0.96rem;
                    line-height: 1.7;
                    color: #0f172a;
                }
                .admin-editor-shell .ql-editor.ql-blank::before {
                    color: #94a3b8;
                    font-style: normal;
                }
                .admin-editor-shell .ql-editor img {
                    max-width: 100%;
                    height: auto;
                    border-radius: 6px;
                }
            `}</style>
        </div>
    );
}

