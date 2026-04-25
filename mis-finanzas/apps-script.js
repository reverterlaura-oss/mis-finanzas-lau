const SPREADSHEET_ID = '12oAtu_gGTLL-AkMjYPEP0BV1fWxP4L_7eskx_4Yth4U';
const SHEET_GASTOS   = 'Diario';
const SHEET_INGRESOS = 'Ingresos';
const FILA_INICIO_GASTOS = 3;

// Columnas Diario: A=mes, B=fecha, C=concepto, D=categoría, E=subcategoría, F=monto
const COL_FECHA     = 2;
const COL_CONCEPTO  = 3;
const COL_CATEGORIA = 4;
const COL_SUBCATEG  = 5;
const COL_MONTO     = 6;

// Meses en orden (col C=ene, D=feb, E=mar, F=abr...)
const MESES_ISO = ['2026-01','2026-02','2026-03','2026-04','2026-05','2026-06',
                   '2026-07','2026-08','2026-09','2026-10','2026-11','2026-12'];

function doGet(e) {
  const action = e?.parameter?.action || 'getData';
  if (action === 'getData') {
    return jsonResponse({ gastos: leerGastos(), ingresos: leerIngresos() });
  }
  return jsonResponse({ error: 'Acción no reconocida' });
}

function doPost(e) {
  let data;
  try { data = JSON.parse(e.postData.contents); }
  catch(err) { return jsonResponse({ error: 'JSON inválido' }); }
  if (data.action === 'addGasto')   { agregarGasto(data);   return jsonResponse({ ok: true }); }
  if (data.action === 'addIngreso') { agregarIngreso(data); return jsonResponse({ ok: true }); }
  return jsonResponse({ error: 'Acción no reconocida' });
}

function leerGastos() {
  const hoja  = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_GASTOS);
  const datos = hoja.getDataRange().getValues();
  const gastos = [];

  for (let i = FILA_INICIO_GASTOS - 1; i < datos.length; i++) {
    const fila  = datos[i];
    const celda = fila[COL_FECHA - 1];

    // La fecha puede ser objeto Date o texto
    let fechaISO = '';
    if (celda instanceof Date && !isNaN(celda)) {
      const y  = celda.getFullYear();
      const m  = String(celda.getMonth() + 1).padStart(2, '0');
      const d  = String(celda.getDate()).padStart(2, '0');
      fechaISO = `${y}-${m}-${d}`;
    } else {
      const str = String(celda).trim();
      const regexFecha = /^\d{1,2}\/\d{1,2}\/\d{4}$/;
      if (!regexFecha.test(str)) continue;
      const [d, m, y] = str.split('/');
      fechaISO = `${y}-${m.padStart(2,'0')}-${d.padStart(2,'0')}`;
    }

    if (!fechaISO) continue;

    const monto = typeof fila[COL_MONTO - 1] === 'number'
      ? fila[COL_MONTO - 1]
      : parsearMonto(fila[COL_MONTO - 1]);

    if (!monto || monto <= 0) continue;

    gastos.push([
      fechaISO,
      String(fila[COL_CONCEPTO  - 1]).trim(),
      String(fila[COL_CATEGORIA - 1]).trim(),
      String(fila[COL_SUBCATEG  - 1]).trim(),
      monto,
    ]);
  }
  return gastos;
}

function leerIngresos() {
  const hoja  = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_INGRESOS);
  if (!hoja) return [];
  const datos = hoja.getDataRange().getValues();
  const ingresos = [];

  // Fila 1 tiene las fechas de cada mes — las convertimos a YYYY-MM
  const filaMeses = datos[0];
  const mesesISO = [];
  for (let c = 2; c < filaMeses.length; c++) {
    const celda = filaMeses[c];
    if (celda instanceof Date && !isNaN(celda)) {
      const y = celda.getFullYear();
      const m = String(celda.getMonth() + 1).padStart(2, '0');
      mesesISO.push(`${y}-${m}`);
    } else {
      mesesISO.push(null);
    }
  }

  // Filas a ignorar
  const ignorar = ['total ingresos x mes', 'total al mes', 'ingresos'];
  let categoriaActual = 'Otros';

  for (let i = 1; i < datos.length; i++) {
    const fila     = datos[i];
    const colA     = String(fila[0] || '').trim();
    const concepto = String(fila[1] || '').trim();

    if (colA && !ignorar.includes(colA.toLowerCase())) {
      categoriaActual = colA;
    }

    if (!concepto) continue;
    if (ignorar.some(ig => concepto.toLowerCase().includes(ig))) continue;

    // Leer cada columna de mes
    for (let c = 0; c < mesesISO.length; c++) {
      if (!mesesISO[c]) continue;
      const val   = fila[2 + c];
      const monto = typeof val === 'number' ? val : parsearMonto(val);
      if (monto && monto > 0) {
        ingresos.push({
          mes:       mesesISO[c],
          concepto:  concepto,
          categoria: categoriaActual,
          monto:     monto,
        });
      }
    }
  }
  return ingresos;
}

function agregarGasto(data) {
  const hoja = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_GASTOS);
  hoja.insertRowBefore(FILA_INICIO_GASTOS);
  const mesesES = {
    '01':'enero','02':'febrero','03':'marzo','04':'abril','05':'mayo','06':'junio',
    '07':'julio','08':'agosto','09':'septiembre','10':'octubre','11':'noviembre','12':'diciembre'
  };
  const partes   = String(data.fecha || '').split('/');
  const mesLabel = mesesES[partes[1]] || '';
  hoja.getRange(FILA_INICIO_GASTOS, 1, 1, 6).setValues([[
    mesLabel,
    data.fecha || '',
    data.concepto || '',
    data.categoria || '',
    data.subcategoria || '',
    parseFloat(data.monto) || 0,
  ]]);
  hoja.getRange(FILA_INICIO_GASTOS, 6).setNumberFormat('$#,##0.00');
}

function agregarIngreso(data) {
  // Los ingresos nuevos van a una hoja auxiliar simple
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let hoja = ss.getSheetByName('Ingresos+');
  if (!hoja) {
    hoja = ss.insertSheet('Ingresos+');
    hoja.getRange(1,1,1,4).setValues([['Mes','Concepto','Categoría','Monto']]);
  }
  hoja.appendRow([data.mes||'', data.concepto||'', data.categoria||'', parseFloat(data.monto)||0]);
}

function parsearMonto(valor) {
  if (!valor) return 0;
  const str = String(valor).replace(/\$/g,'').replace(/\./g,'').replace(',','.').trim();
  const num = parseFloat(str);
  return isNaN(num) ? 0 : num;
}

function jsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

// ── TEST: ejecutá esto primero para verificar ──────────────────
function test_leerGastos() {
  const g = leerGastos();
  Logger.log('Gastos leídos: ' + g.length);
  Logger.log('Primeros 3: ' + JSON.stringify(g.slice(0,3)));
}

function test_leerIngresos() {
  const i = leerIngresos();
  Logger.log('Ingresos leídos: ' + i.length);
  Logger.log(JSON.stringify(i));
}

function diagnostico() {
  const ss    = SpreadsheetApp.openById(SPREADSHEET_ID);
  const hoja  = ss.getSheetByName(SHEET_GASTOS);
  
  if (!hoja) {
    Logger.log('❌ HOJA NO ENCONTRADA: ' + SHEET_GASTOS);
    Logger.log('Hojas disponibles: ' + ss.getSheets().map(h => h.getName()).join(', '));
    return;
  }
  
  Logger.log('✅ Hoja encontrada: ' + hoja.getName());
  Logger.log('Total filas con datos: ' + hoja.getLastRow());
  
  // Ver las primeras 5 filas
  const datos = hoja.getRange(1, 1, 6, 6).getValues();
  for (let i = 0; i < datos.length; i++) {
    const fila = datos[i];
    Logger.log(`Fila ${i+1}: [${fila.map(v => `"${v}" (${typeof v})`).join(' | ')}]`);
  }
}

function diagnostico_ingresos() {
  const ss   = SpreadsheetApp.openById(SPREADSHEET_ID);
  const hoja = ss.getSheetByName(SHEET_INGRESOS);

  if (!hoja) {
    Logger.log('❌ Hoja no encontrada: ' + SHEET_INGRESOS);
    Logger.log('Hojas disponibles: ' + ss.getSheets().map(h => h.getName()).join(', '));
    return;
  }

  Logger.log('✅ Hoja: ' + hoja.getName() + ' | Filas: ' + hoja.getLastRow());

  const datos = hoja.getRange(1, 1, Math.min(10, hoja.getLastRow()), 8).getValues();
  for (let i = 0; i < datos.length; i++) {
    Logger.log(`Fila ${i+1}: [${datos[i].map(v => `"${v}"`).join(' | ')}]`);
  }
}
