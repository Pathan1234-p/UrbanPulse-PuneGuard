import * as XLSX from 'xlsx';

const RAINFALL_TEMP_PATH = '/data/pune_rainfall_temperature.xlsx';
const WARD_POP_TREES_PATH = '/data/pune_ward_population_trees.xlsx';

export const calculateHeatRisk = (ward) => {
  const popPercent = ward.populationPercent || 0;
  const treePercent = ward.treePercent || 0;
  
  const deficit = Math.max(0, popPercent - treePercent);
  const rawRisk = (deficit / Math.max(popPercent, 0.1)) * 100;
  const score = Math.min(100, Math.round(rawRisk * 0.65 + popPercent * 1.8));
  
  let level = 'LOW';
  if (score > 70) level = 'CRITICAL';
  else if (score > 45) level = 'HIGH';
  else if (score > 20) level = 'MODERATE';
  
  const treesNeeded = Math.max(0, (deficit / 100) * 3860000);
  
  return { score, level, deficit, treesNeeded };
};

export const loadAllData = async () => {
  // Load Ward Population & Trees Data
  const wtResponse = await fetch(WARD_POP_TREES_PATH);
  const wtBuffer = await wtResponse.arrayBuffer();
  const wtWorkbook = XLSX.read(wtBuffer, { type: 'buffer' });
  
  // 1. Get Comparison Data
  const compSheet = wtWorkbook.Sheets['Comparison'];
  const compData = XLSX.utils.sheet_to_json(compSheet);
  
  // 2. Get No. of Trees Data
  const treeSheet = wtWorkbook.Sheets['No. of Trees'];
  const treeData = XLSX.utils.sheet_to_json(treeSheet);
  const treeMap = {};
  treeData.forEach(row => {
    treeMap[row['Ward Name']] = row['No. of Trees'];
  });

  // 3. Process Wards
  const popRow = compData[0] || {};
  const treeRow = compData[1] || {};
  const wardNames = Object.keys(popRow).filter(k => k !== '__EMPTY' && k !== 'Forest Area');
  
  const wards = wardNames.map(name => {
    const popPercent = parseFloat(popRow[name]) || 0;
    const treePercent = parseFloat(treeRow[name]) || 0;
    const noOfTrees = parseInt(treeMap[name] || treeMap[name.replace('.', '')] || treeMap[name.split('/')[0]] || 0) || 0;
    
    const risk = calculateHeatRisk({ populationPercent: popPercent, treePercent: treePercent });
    
    return {
      name: name,
      populationPercent: popPercent,
      treePercent: treePercent,
      noOfTrees: noOfTrees,
      heatRiskScore: risk.score || 0,
      riskLevel: risk.level || 'LOW',
      greenDeficit: risk.deficit || 0,
      treesNeeded: risk.treesNeeded || 0
    };
  });

  // 4. Carbon Data
  const carbonSheet = wtWorkbook.Sheets['Carbon'];
  const carbonRaw = carbonSheet ? XLSX.utils.sheet_to_json(carbonSheet) : [];
  const carbonSources = carbonRaw.map((row, i) => ({
    name: row['Source'] || `Source ${i+1}`,
    value: (parseFloat(row['Contribution (%)']) || 0) * 100,
    color: ['#3b82f6', '#f97316', '#eab308', '#ef4444'][i % 4]
  }));

  // 5. Electricity Data
  const elecSheet = wtWorkbook.Sheets['Electricity-tCO2'];
  const elecRaw = elecSheet ? XLSX.utils.sheet_to_json(elecSheet) : [];
  const electricitySectors = elecRaw.map((row, i) => ({
    name: row['Sector'] || `Sector ${i+1}`,
    value: parseFloat(row['Contribution']) || 0,
    color: ['#3b82f6', '#f97316', '#eab308', '#22c55e', '#ef4444'][i % 5]
  })).filter(s => s.name && !s.name.toLowerCase().includes('total'));

  // 6. Petroleum Data
  const petroSheet = wtWorkbook.Sheets['Petroleum Emissions'];
  const petroRaw = petroSheet ? XLSX.utils.sheet_to_json(petroSheet) : [];
  const petroleumSectors = petroRaw.map((row, i) => ({
    name: row['Sector'] || `Sector ${i+1}`,
    value: parseFloat(row['Contribution']) || 0,
    color: ['#f97316', '#3b82f6', '#eab308', '#ef4444'][i % 4]
  })).filter(s => s.name && !s.name.toLowerCase().includes('total'));

  // 7. Climate Data
  const rtResponse = await fetch(RAINFALL_TEMP_PATH);
  const rtBuffer = await rtResponse.arrayBuffer();
  const rtWorkbook = XLSX.read(rtBuffer, { type: 'buffer' });
  const rtSheetName = rtWorkbook.SheetNames.includes('Data') ? 'Data' : rtWorkbook.SheetNames[0];
  const rtSheet = rtWorkbook.Sheets[rtSheetName];
  const rtData = XLSX.utils.sheet_to_json(rtSheet);
  
  const normalizedClimate = rtData.map(row => {
    const newRow = {};
    Object.keys(row).forEach(k => {
      let nk = k.trim();
      if (nk.toLowerCase().includes('max')) nk = 'Max Temp (°C)';
      else if (nk.toLowerCase().includes('min')) nk = 'Min Temp (°C)';
      else if (nk.toLowerCase().includes('rain')) nk = 'Rainfall (mm)';
      else if (nk.toLowerCase() === 'month') nk = 'Month';
      else if (nk.toLowerCase() === 'year') nk = 'Year';
      newRow[nk] = row[k];
    });
    
    // Handle units (e.g. 326 -> 32.6)
    let max = parseFloat(newRow['Max Temp (°C)']);
    if (isNaN(max)) max = parseFloat(row['synop_max']) / 10;
    if (isNaN(max) || max > 60 || max < 5) max = 32; // Sanity check

    let min = parseFloat(newRow['Min Temp (°C)']);
    if (isNaN(min)) min = parseFloat(row['minimum_temperature']) / 10;
    if (isNaN(min) || min > 40 || min < -5) min = 20;

    let rain = parseFloat(newRow['Rainfall (mm)']);
    if (isNaN(rain)) rain = 0;

    return {
      'Max Temp (°C)': max,
      'Min Temp (°C)': min,
      'Rainfall (mm)': rain,
      'Month': parseInt(newRow['Month']) || 1,
      'Year': parseInt(newRow['Year']) || 2012
    };
  });

  return {
    climate: normalizedClimate,
    wards: wards,
    carbon: {
      sources: carbonSources,
      electricity: electricitySectors,
      petroleum: petroleumSectors
    },
    energy: {
      monthlyIndex: [45, 48, 65, 82, 88, 72, 55, 52, 58, 62, 50, 46]
    }
  };
};
