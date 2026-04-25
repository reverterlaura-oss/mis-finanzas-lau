// ============================================================
//  MIS FINANZAS — Google Apps Script
//  Pegá este código en script.google.com
//  Luego: Implementar → Nueva implementación → Aplicación web
// ============================================================

const SPREADSHEET_ID = '12oAtu_gGTLL-AkMjYPEP0BV1fWxP4L_7eskx_4Yth4U';

// Nombre exacto de la pestaña donde están los gastos
// (revisá cómo se llama la hoja en tu planilla, por defecto "Hoja 1")
const SHEET_GASTOS   = 'Hoja 1';
const SHEET_INGRESOS = 'Hoja 1'; // si ingresos están en otra hoja, cambiá el nombre

// ── Fila donde empiezan los datos (después del encabezado) ──
const FILA_INICIO_GASTOS = 4; // fila 4 en tu planilla (las primeras son encabezado)

// ── Columnas de gastos (A=1, B=2, etc.) ──────────────────────
const COL_FECHA      = 2; // B
const COL_CONCEPTO   = 3; // C
const COL_CATEGORIA  = 4; // D
const COL_SUBCATEG   = 5; // E
const COL_MONTO      = 6; // F

// ============================================================
//  GET — la app lo llama para leer los datos
// ============================================================
function doGet(e) {
  const action = e?.parameter?.action || 'getData';

  if (action === 'getData') {
    const result = {
      gastos:   leerGastos(),
      ingresos: leerIngresos(),
    };
    return jsonResponse(result);
  }

  return jsonResponse({ error: 'Acción no reconocida' });
}

// ============================================================
//  POST — la app lo llama para escribir datos nuevos
// ============================================================
function doPost(e) {
  let data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch(err) {
    return jsonResponse({ error: 'JSON inválido' });
  }

  const action = data.action;

  if (action === 'addGasto') {
    agregarGasto(data);
    return jsonResponse({ ok: true });
  }

  if (action === 'addIngreso') {
    agregarIngreso(data);
    return jsonResponse({ ok: true });
  }

  return jsonResponse({ error: 'Acción no reconocida' });
}

// ============================================================
//  LEER GASTOS
//  Lee las filas que tienen fecha con formato DD/MM/YYYY
// ============================================================
function leerGastos() {
  const ss    = SpreadsheetApp.openById(SPREADSHEET_ID);
  const hoja  = ss.getSheetByName(SHEET_GASTOS);
  const datos = hoja.getDataRange().getValues();
  const gastos = [];
  const regexFecha = /^\d{1,2}\/\d{1,2}\/\d{4}$/;

  for (let i = FILA_INICIO_GASTOS - 1; i < datos.length; i++) {
    const fila = datos[i];
    const fecha = String(fila[COL_FECHA - 1]).trim();

    // Solo procesar filas que tengan fecha y monto válido
    if (!regexFecha.test(fecha)) continue;
    const monto = parsearMonto(fila[COL_MONTO - 1]);
    if (!monto || monto <= 0) continue;

    // Convertir fecha DD/MM/YYYY → YYYY-MM-DD para la app
    const [d, m, y] = fecha.split('/');
    const fechaISO = `${y}-${m.padStart(2,'0')}-${d.padStart(2,'0')}`;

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

// ============================================================
//  LEER INGRESOS
//  Busca la sección INGRESOS en la hoja y devuelve los datos
// ============================================================
function leerIngresos() {
  const ss    = SpreadsheetApp.openById(SPREADSHEET_ID);
  const hoja  = ss.getSheetByName(SHEET_INGRESOS);
  const datos = hoja.getDataRange().getValues();
  const ingresos = [];

  // Mes labels que mapeamos a formato YYYY-MM
  const mesMap = {
    'Enero':'01','Febrero':'02','Marzo':'03','Abril':'04',
    'Mayo':'05','Junio':'06','Julio':'07','Agosto':'08',
    'Septiembre':'09','Octubre':'10','Noviembre':'11','Diciembre':'12',
    'ene':'01','feb':'02','mar':'03','abr':'04',
    'may':'05','jun':'06','jul':'07','ago':'08',
    'sep':'09','oct':'10','nov':'11','dic':'12',
  };

  // Columnas de ingresos según tu planilla (ajustá si es necesario)
  // Tu planilla tiene ingresos con: concepto en col C, categoría en col B, montos en E-P
  // Esta lectura es simplificada: buscamos filas dentro de la sección INGRESOS
  let enSeccionIngresos = false;

  for (let i = 0; i < datos.length; i++) {
    const fila = datos[i];

    // Detectar inicio de sección INGRESOS
    if (String(fila[0]).toUpperCase().includes('INGRESOS') ||
        String(fila[1]).toUpperCase().includes('INGRESOS')) {
      enSeccionIngresos = true;
      continue;
    }

    // Detectar fin de sección (otra sección comienza)
    if (enSeccionIngresos && (
      String(fila[0]).toUpperCase().includes('AHORRO') ||
      String(fila[0]).toUpperCase().includes('CATEGORÍA') ||
      String(fila[0]).toUpperCase().includes('TOTAL EGRESOS')
    )) {
      break;
    }

    if (!enSeccionIngresos) continue;

    // Leer filas de ingresos: concepto en col B, categoría en col A
    const concepto  = String(fila[1] || '').trim();
    const categoria = String(fila[0] || '').trim();
    if (!concepto || concepto === 'INGRESOS') continue;

    // Los montos están en columnas E (ene), F (feb), G (mar), H (abr)...
    const meses = ['2026-01','2026-02','2026-03','2026-04'];
    const colInicio = 4; // columna E = índice 4

    for (let m = 0; m < meses.length; m++) {
      const monto = parsearMonto(fila[colInicio + m]);
      if (monto && monto > 0) {
        ingresos.push({
          mes: meses[m],
          concepto,
          categoria: categoria || 'Otros',
          monto,
        });
      }
    }
  }

  return ingresos;
}

// ============================================================
//  AGREGAR GASTO
//  Inserta una nueva fila al principio de los gastos (fila 4)
// ============================================================
function agregarGasto(data) {
  const ss   = SpreadsheetApp.openById(SPREADSHEET_ID);
  const hoja = ss.getSheetByName(SHEET_GASTOS);

  // Insertar fila en la posición FILA_INICIO_GASTOS
  hoja.insertRowBefore(FILA_INICIO_GASTOS);

  const fila = hoja.getRange(FILA_INICIO_GASTOS, 1, 1, 6);

  // Mes en español para columna A
  const fechaParts = String(data.fecha || '').split('/');
  const mesNum = fechaParts[1] || '';
  const mesesES = {'04':'abril','03':'marzo','02':'febrero','01':'enero','05':'mayo','06':'junio','07':'julio','08':'agosto','09':'septiembre','10':'octubre','11':'noviembre','12':'diciembre'};
  const mesLabel = mesesES[mesNum] || '';

  fila.setValues([[
    mesLabel,
    data.fecha || '',       // DD/MM/YYYY
    data.concepto || '',
    data.categoria || '',
    data.subcategoria || '',
    parseFloat(data.monto) || 0,
  ]]);

  // Formatear columna F como moneda ARS
  hoja.getRange(FILA_INICIO_GASTOS, 6).setNumberFormat('$#,##0.00');
}

// ============================================================
//  AGREGAR INGRESO
//  Por ahora solo lo registra en una hoja auxiliar "Ingresos+"
//  (agregar a la estructura compleja de ingresos requiere más lógica)
// ============================================================
function agregarIngreso(data) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);

  // Intentar encontrar o crear hoja auxiliar
  let hoja = ss.getSheetByName('Ingresos+');
  if (!hoja) {
    hoja = ss.insertSheet('Ingresos+');
    hoja.getRange(1,1,1,4).setValues([['Mes','Concepto','Categoría','Monto']]);
  }

  hoja.appendRow([
    data.mes || '',
    data.concepto || '',
    data.categoria || '',
    parseFloat(data.monto) || 0,
  ]);
}

// ============================================================
//  HELPERS
// ============================================================
function parsearMonto(valor) {
  if (!valor) return 0;
  const str = String(valor)
    .replace(/\$/g, '')
    .replace(/\./g, '')   // separador de miles
    .replace(',', '.')    // decimal
    .trim();
  const num = parseFloat(str);
  return isNaN(num) ? 0 : num;
}

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

// ============================================================
//  PARA PROBAR LOCALMENTE EN APPS SCRIPT:
//  Ejecutá esta función desde el editor para ver qué devuelve
// ============================================================
function test_leerGastos() {
  const g = leerGastos();
  Logger.log('Total gastos leídos: ' + g.length);
  Logger.log('Primeros 3: ' + JSON.stringify(g.slice(0,3)));
}

function test_leerIngresos() {
  const i = leerIngresos();
  Logger.log('Total ingresos: ' + i.length);
  Logger.log(JSON.stringify(i.slice(0,5)));
}
