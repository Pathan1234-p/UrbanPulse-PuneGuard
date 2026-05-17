import * as XLSX from 'xlsx';
import fs from 'fs';

const WARD_POP_TREES_PATH = 'public/data/pune_ward_population_trees.xlsx';
const RAINFALL_TEMP_PATH = 'public/data/pune_rainfall_temperature.xlsx';

function debugExcel(path) {
  const buffer = fs.readFileSync(path);
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  console.log(`\n--- ${path} ---`);
  workbook.SheetNames.forEach(sheetName => {
    console.log(`Sheet: ${sheetName}`);
    const sheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(sheet, { header: 1 });
    console.log(`Rows: ${data.length}`);
    if (data.length > 0) {
      console.log('Sample Data (Rows 0-19):', data.slice(0, 20));
    }
  });
}

debugExcel(RAINFALL_TEMP_PATH);
debugExcel(WARD_POP_TREES_PATH);
