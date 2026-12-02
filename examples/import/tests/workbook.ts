import { zipSync, strToU8 } from 'fflate';
/** Small actual XLSX workbook: multi-sheet, offset header, blanks, dates and cached formula. */
export function workbookFixture(date1904 = false) {
  const files: Record<string, string> = {
    '[Content_Types].xml':
      '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/></Types>',
    '_rels/.rels':
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    'xl/workbook.xml': `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><workbookPr date1904="${date1904 ? '1' : '0'}"/><sheets><sheet name="Read me" sheetId="1" r:id="rId1"/><sheet name="Orders" sheetId="2" r:id="rId2"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels':
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>',
    'xl/styles.xml':
      '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cellXfs count="2"><xf numFmtId="0"/><xf numFmtId="14"/></cellXfs></styleSheet>',
    'xl/worksheets/sheet1.xml':
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>Information</t></is></c></row><row r="2"><c r="A2" t="inlineStr"><is><t>Choose Orders</t></is></c></row></sheetData></worksheet>',
    'xl/worksheets/sheet2.xml': `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>Sales data</t></is></c></row><row r="3">${['Region', 'Revenue', 'Order ID', 'Date'].map((name, i) => `<c r="${'ABCD'[i]}3" t="inlineStr"><is><t>${name}</t></is></c>`).join('')}</row>${[10.25, -2.5, null, 20, 5, 7, 8, 9, 10, 1000].map((amount, i) => `<row r="${i + 4}"><c r="A${i + 4}" t="inlineStr"><is><t>${i % 2 ? 'US' : 'EU'}</t></is></c>${amount === null ? '' : `<c r="B${i + 4}">${i === 9 ? '<f>500*2</f>' : ''}<v>${amount}</v></c>`}<c r="C${i + 4}" t="inlineStr"><is><t>00${i + 1}</t></is></c><c r="D${i + 4}" s="1"><v>${date1904 ? 44561 : 46023}</v></c></row>`).join('')}</sheetData></worksheet>`,
  };
  return Buffer.from(
    zipSync(
      Object.fromEntries(
        Object.entries(files).map(([name, content]) => [
          name,
          strToU8(content),
        ]),
      ),
    ),
  );
}
