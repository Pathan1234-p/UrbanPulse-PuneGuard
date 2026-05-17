import * as XLSX from 'xlsx';
import fs from 'fs';

const RAINFALL_TEMP_PATH = 'public/data/pune_rainfall_temperature.xlsx';

function debugExcel(path) {
  const buffer = fs.readFileSync(path);
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const sheet = workbook.Sheets['Final'];
  const data = XLSX.utils.sheet_to_json(sheet);
  console.log('Sample Data (Rows 0-5):', data.slice(0, 5));
}

debugExcel(RAINFALL_TEMP_PATH);
