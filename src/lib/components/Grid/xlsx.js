// A minimal .xlsx writer, so grids whose rows never reach a server can still export a real
// workbook. Entries are stored uncompressed: valid zip, no dependency and no async step.
import { cellValue, displayValue } from './tableLayout';

const crcTable = (() => {
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
        let value = i;
        for (let bit = 0; bit < 8; bit++) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
        table[i] = value >>> 0;
    }
    return table;
})();

const crc32 = bytes => {
    let crc = 0xffffffff;
    for (const byte of bytes) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
    return (crc ^ 0xffffffff) >>> 0;
};

const encoder = new TextEncoder();

// Stored-entry zip, written in one pass: local headers, then the central directory.
const zip = entries => {
    const files = entries.map(([name, text]) => {
        const nameBytes = encoder.encode(name);
        const data = encoder.encode(text);
        return { nameBytes, data, crc: crc32(data) };
    });
    let size = 0;
    for (const file of files) size += 30 + file.nameBytes.length + file.data.length + 46 + file.nameBytes.length;
    const out = new Uint8Array(size + 22);
    const view = new DataView(out.buffer);
    let at = 0;
    for (const file of files) {
        file.offset = at;
        view.setUint32(at, 0x04034b50, true);
        view.setUint16(at + 4, 20, true);
        view.setUint16(at + 6, 0x0800, true); // names are UTF-8
        view.setUint32(at + 14, file.crc, true);
        view.setUint32(at + 18, file.data.length, true);
        view.setUint32(at + 22, file.data.length, true);
        view.setUint16(at + 26, file.nameBytes.length, true);
        at += 30;
        out.set(file.nameBytes, at); at += file.nameBytes.length;
        out.set(file.data, at); at += file.data.length;
    }
    const directoryAt = at;
    for (const file of files) {
        view.setUint32(at, 0x02014b50, true);
        view.setUint16(at + 4, 20, true);
        view.setUint16(at + 6, 20, true);
        view.setUint16(at + 8, 0x0800, true);
        view.setUint32(at + 16, file.crc, true);
        view.setUint32(at + 20, file.data.length, true);
        view.setUint32(at + 24, file.data.length, true);
        view.setUint16(at + 28, file.nameBytes.length, true);
        view.setUint32(at + 42, file.offset, true);
        at += 46;
        out.set(file.nameBytes, at); at += file.nameBytes.length;
    }
    view.setUint32(at, 0x06054b50, true);
    view.setUint16(at + 8, files.length, true);
    view.setUint16(at + 10, files.length, true);
    view.setUint32(at + 12, at - directoryAt, true);
    view.setUint32(at + 16, directoryAt, true);
    return out;
};

const xmlText = value => String(value ?? '')
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    // Keep only what XML allows: tab, newline, carriage return and everything from a space up.
    .replace(/[^\t\n\r\u{20}-\u{10FFFF}]/gu, '');

const columnName = index => {
    let name = '', left = index;
    do { name = String.fromCharCode(65 + (left % 26)) + name; left = Math.floor(left / 26) - 1; } while (left >= 0);
    return name;
};

const cellXml = (reference, value, numeric, header) => {
    const style = header ? ' s="1"' : '';
    if (numeric) return `<c r="${reference}"${style}><v>${value}</v></c>`;
    return `<c r="${reference}"${style} t="inlineStr"><is><t xml:space="preserve">${xmlText(value)}</t></is></c>`;
};

const parts = sheet => [
    ['[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
    ['_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs></styleSheet>`],
    ['xl/worksheets/sheet1.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${sheet}</sheetData></worksheet>`]
];

const grouped = new Intl.NumberFormat(undefined, { maximumFractionDigits: 20 });

// The grid's visible columns and sorted rows as a workbook, with the headers and formatted values
// the CSV export writes. A number the grid shows unchanged, or only with
// thousands separators, stays a number; everything else is text.
export const buildXlsx = ({ columns, rows, apiRef }) => {
    const lines = [`<row r="1">${columns.map((column, index) =>
        cellXml(`${columnName(index)}1`, column.headerName ?? column.field, false, true)).join('')}</row>`];
    rows.forEach((row, rowIndex) => {
        const reference = rowIndex + 2;
        lines.push(`<row r="${reference}">${columns.map((column, index) => {
            const value = cellValue(column, row, apiRef);
            const shown = displayValue(column, value, row, apiRef);
            const numeric = typeof value === 'number' && Number.isFinite(value)
                && [String(value), grouped.format(value)].includes(String(shown).trim());
            return cellXml(`${columnName(index)}${reference}`, numeric ? value : shown, numeric);
        }).join('')}</row>`);
    });
    return zip(parts(lines.join('')));
};

export const downloadBytes = (fileName, bytes, type) => {
    const url = URL.createObjectURL(new Blob([bytes], { type }));
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    // The download reads the URL after the click returns.
    setTimeout(() => URL.revokeObjectURL(url), 100);
};
