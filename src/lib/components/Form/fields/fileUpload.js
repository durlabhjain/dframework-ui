import { useState } from "react";
import { Box, Radio, TextInput, Button, Text, Tooltip, Loader, Group } from '@mantine/core';
import { useRouter, useStateContext } from "../../useRouter/StateProvider";
import { transport } from "../../Grid/httpRequest";
import { useSnackbar } from "../../SnackBar";
import utils from "../../utils";

const consts = { maxLength: 500 }; // Default max length for document link
const { errorMapping } = utils;
const MB = 1024 * 1024;
function FileUpload({ column, field, form, tTranslate = (key) => key, tOpts }) {
    const inputValue = form.values[field] || "";
    const { getApiEndpoint } = useStateContext();
    // The upload contract is column configuration; the defaults are the original document-link form.
    const { maxSize, formats, readOnly, uploadEndpoint = "upload", mediaEndpoint = "media",
        groupField = "DocumentGroupId", associationField = "AssociationId", associationParam = "associationId" } = column;
    const translated = (text, tags) => utils.replaceTags(tTranslate(text, tOpts), tags);
    const uploadApi = getApiEndpoint(uploadEndpoint);
    const mediaApi = getApiEndpoint(mediaEndpoint);
    const url = getApiEndpoint();
    const [formState, setFormState] = useState({
        isExternal: "no",
        selectedFile: null
    });
    const [loading, setLoading] = useState(false); // Add loading state
    const snackbar = useSnackbar();
    const { getParams, useParams } = useRouter();
    const associationId = (useParams() || getParams)[associationParam];
    const id = associationId?.split("-")[0] || 1;

    const handleRadioChange = (isExternal) => {
        if (readOnly) return;
        setFormState({
            ...formState,
            isExternal,
            selectedFile: null
        });
        form.setFieldValue(field, form.values[field]); // Reset form field value
    };

    const handleInputChange = (e) => {
        if (readOnly) return;
        form.setFieldValue(field, e.target.value);
    };

    const handleFileChange = (event) => {
        if (readOnly) return;
        const selectedFile = event.target.files[0];
        if (!selectedFile) return;
        if (maxSize && selectedFile.size > maxSize * MB) {
            snackbar.showError(translated("File size exceeds the maximum limit of ${maxSize} MB.", { maxSize }));
            return;
        }
        if (Array.isArray(formats) && !formats.includes(selectedFile.type)) {
            snackbar.showError(translated("Invalid file format. Allowed formats: ${formats}.", { formats: formats.join(", ") }));
            return;
        }
        setFormState((prev) => ({ ...prev, selectedFile }));
    };

    const handleFileUpload = async () => {
        if (readOnly || !formState.selectedFile) return;

        setLoading(true); // Start loading
        try {
            const formData = new FormData();
            formData.append("file", formState.selectedFile);
            formData.append(groupField, form.values[groupField]);
            formData.append(associationField, id);
            const response = await transport({
                method: 'POST',
                url: uploadApi,
                data: formData,
                headers: { 'Content-Type': 'multipart/form-data' },
                credentials: 'include'
            });
            const data = response.data || {};
            if (!data.success) {
                snackbar.showError(data.message || translated("Upload failed"));
                return;
            }
            const fileUrl = mediaApi + '/' + data.filePath;
            form.setFieldValue(field, fileUrl);
        } catch (error) {
            const statusCode = (error.message.match(/status code (\d{3})/) || [])[1];
            snackbar.showError(errorMapping[statusCode]);
        } finally {
            setLoading(false); // Stop loading
        }
    };

    const host = new URL(url, window.location.origin).hostname.toLowerCase();
    const [prevSyncKey, setPrevSyncKey] = useState(() => ({}));
    if (prevSyncKey.inputValue !== inputValue || prevSyncKey.host !== host) {
        setPrevSyncKey({ inputValue, host });
        setFormState(prev => ({
            ...prev,
            isExternal: !inputValue.toLowerCase().includes(host) ? "yes" : "no"
        }));
    }

    const isLengthExceeded = form.values[field]?.length > (column.max || consts.maxLength);
    const colorScheme = isLengthExceeded ? 'red' : '';

    return (
        <Box>
            {/* Radio group */}
            <Box style={{ display: "flex", alignItems: "center", marginBottom: 16 }}>
                <Text style={{ width: "150px", marginRight: 16 }}>
                    {translated("External Link?")}
                </Text>
                <Radio.Group value={formState.isExternal} onChange={handleRadioChange}>
                    <Group><Radio value="yes" label={translated("Yes")} disabled={readOnly} />
                        <Radio value="no" label={translated("No")} disabled={readOnly} /></Group>
                </Radio.Group>
            </Box>

            {/* Document link */}
            <Box style={{ display: "flex", alignItems: "center", marginBottom: 16 }}>
                <Text style={{ width: "150px", marginRight: 16 }}>
                    {translated("Document Link")}
                </Text>
                <Box style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                    {formState.isExternal === "yes" ? (
                        <TextInput
                            w="100%"
                            value={inputValue}
                            styles={{ input: { borderColor: colorScheme } }}
                            onChange={handleInputChange}
                            readOnly={readOnly}
                            placeholder={translated("Enter external link")}
                        />
                    ) : (
                        <TextInput
                            w="100%"
                            value={inputValue}
                            placeholder={translated("Link autopopulated once uploaded")}
                            readOnly
                        />
                    )}
                    {isLengthExceeded && <Text style={{ color: 'red' }}>{translated("Maximum allowed length for the document link is ${max} characters.", { max: column.max || consts.maxLength })}</Text>}
                </Box>
            </Box>

            {/* File upload */}
            {formState.isExternal === "no" && (
                <Box style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <Button
                        variant="outline"
                        component="label"
                        disabled={readOnly || loading}
                    >
                        {translated("Choose File")}
                        <input type="file" hidden aria-label={translated("Choose file")} disabled={readOnly} onChange={handleFileChange} />
                    </Button>
                    {formState.selectedFile && (
                        <Tooltip label={formState.selectedFile.name} withArrow>
                            <Text size="sm">
                                {formState.selectedFile.name.length > 20
                                    ? `${formState.selectedFile.name.substring(0, 20)}...`
                                    : formState.selectedFile.name}
                            </Text>
                        </Tooltip>
                    )}

                    <Button
                        variant="filled"

                        onClick={handleFileUpload}
                        disabled={readOnly || !formState.selectedFile || loading}
                    >
                        {loading ? <Loader size={24} color="inherit" /> : translated("Upload File")}
                    </Button>
                </Box>
            )}
        </Box>
    );
}

export default FileUpload;
