import { useState, useEffect, useMemo, useCallback } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend, CartesianGrid, AreaChart, Area } from "recharts";

// ─── URL del Apps Script (se configura en Vercel como variable de entorno) ────
const API_URL = import.meta.env.VITE_APPS_SCRIPT_URL || null;

// ─── DATOS HARDCODEADOS (fallback si no hay API configurada) ──────────────────
const DATA_BASE = [
  ['2026-04-23','dolares','Gastos Fijos','Ahorro',140500],
  ['2026-04-22','dietetica','Gastos Diarios','Supermercado',35500],
  ['2026-04-18','uber','Gastos Diarios','Transporte',6855],
  ['2026-04-18','helado','Gastos Diarios','Comida',7000],
  ['2026-04-18','cena','Gastos Diarios','Comida',29000],
  ['2026-04-18','verduleria','Gastos Diarios','Supermercado',17270],
  ['2026-04-18','carniceria','Gastos Diarios','Supermercado',19662],
  ['2026-04-17','moran','Gastos Diarios','Comida',15000],
  ['2026-04-17','chino','Gastos Diarios','Supermercado',7300],
  ['2026-04-17','gomitas','Gastos Diarios','Dentista',7000],
  ['2026-04-17','dentista','Gastos Fijos','Dentista',60000],
  ['2026-04-15','arreglo auto','Gastos Diarios','Otro',162000],
  ['2026-04-15','panaderia','Gastos Diarios','Comida',12800],
  ['2026-04-14','carniceria','Gastos Diarios','Supermercado',7300],
  ['2026-04-13','cafe','Gastos Diarios','Comida',5000],
  ['2026-04-10','dentista','Gastos Fijos','Dentista',220000],
  ['2026-04-10','seguro','Gastos Fijos','Seguros',86297.80],
  ['2026-04-10','helado','Gastos Diarios','Supermercado',24000],
  ['2026-04-10','farmacia','Gastos Diarios','Dentista',5027],
  ['2026-04-09','verduleria','Gastos Diarios','Supermercado',8436],
  ['2026-04-09','supermercado','Gastos Diarios','Supermercado',13455],
  ['2026-04-09','almuerzo','Gastos Diarios','Comida',6800],
  ['2026-04-09','cafe','Gastos Diarios','Comida',5700],
  ['2026-04-09','carniceria','Gastos Diarios','Supermercado',12322],
  ['2026-04-09','farmacity','Gastos Diarios','Supermercado',21435.25],
  ['2026-04-07','abl abril','Gastos Fijos','Impuestos',25869.99],
  ['2026-04-07','Internet','Gastos Fijos','Servicios',55425.01],
  ['2026-04-07','Edenor','Gastos Fijos','Servicios',8138.91],
  ['2026-04-07','Movistar','Gastos Fijos','Servicios',23669.34],
  ['2026-04-07','moran','Gastos Diarios','Comida',18500],
  ['2026-04-07','kiosco','Gastos Diarios','Comida',2900],
  ['2026-04-07','fiambreria','Gastos Diarios','Supermercado',17291.50],
  ['2026-04-07','alquiler abril','Gastos Fijos','Hogar',645300],
  ['2026-04-07','tarjeta master','Gastos Fijos','Deudas',69377.32],
  ['2026-04-07','tarjeta visa','Gastos Fijos','Deudas',158876.43],
  ['2026-04-07','tarjeta macro','Gastos Fijos','Deudas',54130.85],
  ['2026-04-06','cafe','Gastos Diarios','Comida',12400],
  ['2026-04-04','supermercado','Gastos Diarios','Comida',17300],
  ['2026-04-02','panaderia','Gastos Diarios','Comida',28000],
  ['2026-04-01','kiosco','Gastos Diarios','Comida',4400],
  ['2026-03-31','transporte x macro','Gastos Fijos','Transporte',12226.62],
  ['2026-03-31','transporte x bco provincia','Gastos Fijos','Transporte',9313.13],
  ['2026-03-29','super','Gastos Diarios','Supermercado',4899.80],
  ['2026-03-29','almuerzo','Gastos Diarios','Supermercado',4590],
  ['2026-03-27','almuerzo','Gastos Diarios','Comida',9838],
  ['2026-03-25','almuerzo','Gastos Diarios','Comida',8769],
  ['2026-03-24','marcha','Gastos Diarios','Comida',15000],
  ['2026-03-23','supermercado','Gastos Diarios','Supermercado',15166.57],
  ['2026-03-22','farmacity','Gastos Diarios','Otro',10175],
  ['2026-03-22','panaderia','Gastos Diarios','Comida',8975],
  ['2026-03-21','salida flor lu','Gastos Diarios','Ocio',27000],
  ['2026-03-20','natura','Gastos Diarios','Otro',34920],
  ['2026-03-20','helado','Gastos Diarios','Comida',11000],
  ['2026-03-20','salida lu y viqui','Gastos Diarios','Ocio',15900],
  ['2026-03-19','birra','Gastos Diarios','Comida',16200],
  ['2026-03-17','almuerzo/merienda','Gastos Diarios','Comida',9400],
  ['2026-03-15','supermercado','Gastos Diarios','Comida',4300],
  ['2026-03-14','supermercado','Gastos Diarios','Supermercado',4760],
  ['2026-03-13','cafe','Gastos Diarios','Comida',14000],
  ['2026-03-12','ahorro cocos','Gastos Fijos','Ahorro',300000],
  ['2026-03-12','ahorro dolares','Gastos Fijos','Ahorro',75434.12],
  ['2026-03-11','supermercado','Gastos Diarios','Supermercado',10415],
  ['2026-03-10','cafe','Gastos Diarios','Comida',6100],
  ['2026-03-09','marcha','Gastos Diarios','Otro',6000],
  ['2026-03-09','supermercado','Gastos Diarios','Supermercado',7360],
  ['2026-03-09','verduleria','Gastos Diarios','Supermercado',1400],
  ['2026-03-08','merienda','Gastos Diarios','Comida',12500],
  ['2026-03-08','expensas febrero 26','Gastos Fijos','Hogar',247520.05],
  ['2026-03-08','abl marzo','Gastos Fijos','Impuestos',25559.18],
  ['2026-03-08','tarjeta master','Gastos Fijos','Deudas',96154.59],
  ['2026-03-08','tarjeta visa','Gastos Fijos','Deudas',174816.35],
  ['2026-03-07','espejo auto','Gastos Diarios','Otro',54000],
  ['2026-03-07','almuerzo','Gastos Diarios','Comida',10000],
  ['2026-03-07','cumple fio','Gastos Diarios','Comida',10000],
  ['2026-03-07','nafta','Gastos Fijos','Transporte',50000],
  ['2026-03-06','internet marzo','Gastos Fijos','Servicios',48438],
  ['2026-03-06','edenor marzo','Gastos Fijos','Servicios',14427.70],
  ['2026-03-06','telefono marzo','Gastos Fijos','Servicios',28700],
  ['2026-03-06','almuerzo','Gastos Diarios','Comida',6000],
  ['2026-03-06','Federacion patronal','Gastos Fijos','Seguros',83243.77],
  ['2026-03-04','alquiler','Gastos Fijos','Hogar',575500],
  ['2026-03-04','kiosco','Gastos Diarios','Comida',3800],
  ['2026-03-04','almuerzo','Gastos Diarios','Comida',20000],
  ['2026-03-04','tarjeta macro marzo','Gastos Fijos','Deudas',94497.38],
  ['2026-03-04','supermercado','Gastos Diarios','Supermercado',10063.80],
  ['2026-03-02','almuerzo','Gastos Diarios','Comida',6000],
  ['2026-03-01','regalos','Gastos Diarios','Otro',21600],
  ['2026-02-26','sube','Gastos Diarios','Transporte',5933.34],
  ['2026-02-22','comida cata','Gastos Diarios','Ocio',9000],
  ['2026-02-21','supermercado','Gastos Diarios','Supermercado',13800],
  ['2026-02-21','salida','Gastos Diarios','Ocio',20000],
  ['2026-02-20','comida','Gastos Diarios','Comida',5131.51],
  ['2026-02-19','ropa','Gastos Diarios','Ropa',25000],
  ['2026-02-19','helado','Gastos Diarios','Comida',11000],
  ['2026-02-19','cena flor','Gastos Diarios','Comida',20000],
  ['2026-02-18','supermercado vea','Gastos Diarios','Supermercado',21169.63],
  ['2026-02-15','lobos','Gastos Diarios','Ocio',15000],
  ['2026-02-15','lobos','Gastos Diarios','Ocio',6000],
  ['2026-02-14','easy','Gastos Diarios','Decoracion',25385],
  ['2026-02-14','nafta','Gastos Diarios','Transporte',20000],
  ['2026-02-14','lobos','Gastos Diarios','Ocio',20000],
  ['2026-02-13','chino','Gastos Diarios','Supermercado',14740],
  ['2026-02-12','zapatos','Gastos Diarios','Ropa',25000],
  ['2026-02-12','supermercado','Gastos Diarios','Supermercado',12450],
  ['2026-02-12','cafe','Gastos Diarios','Comida',8000],
  ['2026-02-12','huevos','Gastos Diarios','Supermercado',6000],
  ['2026-02-11','chino','Gastos Diarios','Otro',15700],
  ['2026-02-11','almuerzo lore','Gastos Diarios','Comida',14500],
  ['2026-02-11','helado lu','Gastos Diarios','Comida',12500],
  ['2026-02-11','supermercado','Gastos Diarios','Supermercado',5700],
  ['2026-02-10','futbol','Gastos Diarios','Ocio',7700],
  ['2026-02-10','chino','Gastos Diarios','Supermercado',4895],
  ['2026-02-10','ahorro FCI','Gastos Fijos','Ahorro',150000],
  ['2026-02-09','supermercado','Gastos Diarios','Supermercado',13475.20],
  ['2026-02-08','farmacity','Gastos Diarios','Supermercado',10948.50],
  ['2026-02-08','feria','Gastos Diarios','Decoracion',5800],
  ['2026-02-08','merienda','Gastos Diarios','Comida',4500],
  ['2026-02-08','expensas enero 26','Gastos Fijos','Hogar',247520.05],
  ['2026-02-07','farmacity','Gastos Diarios','Supermercado',17870.70],
  ['2026-02-07','cancha','Gastos Diarios','Ocio',11000],
  ['2026-02-07','empanadas','Gastos Diarios','Comida',8800],
  ['2026-02-07','Federacion patronal','Gastos Fijos','Seguros',86061.95],
  ['2026-02-07','tarjeta visa febrero','Gastos Fijos','Deudas',269998.92],
  ['2026-02-07','tarjeta master febrero','Gastos Fijos','Deudas',72810.48],
  ['2026-02-06','supermercado vea','Gastos Diarios','Supermercado',31960.59],
  ['2026-02-06','subte','Gastos Diarios','Transporte',2640],
  ['2026-02-05','panaderia','Gastos Diarios','Comida',6500],
  ['2026-02-05','salida','Gastos Diarios','Comida',37300],
  ['2026-02-05','masajista','Gastos Diarios','Otro',35000],
  ['2026-02-04','panaderia','Gastos Diarios','Comida',5000],
  ['2026-02-04','alquiler febrero','Gastos Fijos','Hogar',575500],
  ['2026-02-04','Internet febrero','Gastos Fijos','Servicios',47272.50],
  ['2026-02-04','Edenor febrero','Gastos Fijos','Servicios',12707.32],
  ['2026-02-04','Movistar febrero','Gastos Fijos','Servicios',28142.72],
  ['2026-02-04','ABL febrero','Gastos Fijos','Impuestos',25280.40],
  ['2026-02-04','tarjeta macro febrero','Gastos Fijos','Deudas',260203.57],
  ['2026-02-04','supermercado','Gastos Diarios','Supermercado',7558.87],
  ['2026-02-03','supermercado','Gastos Diarios','Supermercado',4471.84],
  ['2026-02-02','verduleria','Gastos Diarios','Supermercado',4860],
  ['2026-02-01','helado','Gastos Diarios','Comida',6500],
  ['2026-01-31','cena','Gastos Diarios','Comida',47000],
  ['2026-01-30','fiambreria','Gastos Diarios','Supermercado',9800],
  ['2026-01-29','cafe','Gastos Diarios','Comida',4900],
  ['2026-01-29','verduleria','Gastos Diarios','Supermercado',2750],
  ['2026-01-28','comida','Gastos Fijos','Comida',6800],
  ['2026-01-27','futbol','Gastos Diarios','Ocio',7000],
  ['2026-01-27','almuerzo','Gastos Diarios','Comida',22000],
  ['2026-01-26','cena en lo de santi','Gastos Diarios','Comida',10000],
  ['2026-01-23','supermercado','Gastos Diarios','Supermercado',10715.60],
  ['2026-01-23','deuda monotributo','Gastos Diarios','Deudas',7139.81],
  ['2026-01-23','cafe','Gastos Diarios','Comida',5800],
  ['2026-01-23','mc donalds','Gastos Diarios','Comida',12700],
  ['2026-01-21','panaderia','Gastos Diarios','Comida',10800],
  ['2026-01-21','almuerzo','Gastos Diarios','Comida',15000],
  ['2026-01-21','panaderia','Gastos Diarios','Comida',10500],
  ['2026-01-20','dentista enero','Gastos Fijos','Otro',100000],
  ['2026-01-20','kiosco','Gastos Diarios','Ocio',5700],
  ['2026-01-20','taxi','Gastos Diarios','Transporte',7500],
  ['2026-01-18','supermercado','Gastos Diarios','Supermercado',4000],
  ['2026-01-17','uber','Gastos Diarios','Transporte',4000],
  ['2026-01-17','salida','Gastos Diarios','Ocio',35000],
  ['2026-01-16','mercado libre','Gastos Diarios','Otro',16609],
  ['2026-01-16','libro','Gastos Diarios','Otro',15000],
  ['2026-01-16','cafe','Gastos Diarios','Comida',11000],
  ['2026-01-15','ejercito de salvacion','Gastos Diarios','Decoracion',12900],
  ['2026-01-15','supermercado dia','Gastos Diarios','Supermercado',9748.75],
  ['2026-01-14','desayuno','Gastos Diarios','Comida',14800],
  ['2026-01-14','dietetica','Gastos Diarios','Supermercado',15800],
  ['2026-01-11','vivero','Gastos Diarios','Decoracion',43000],
  ['2026-01-10','desayuno','Gastos Diarios','Comida',18000],
  ['2026-01-10','tarde paseo','Gastos Diarios','Comida',10100],
  ['2026-01-10','comida mc','Gastos Diarios','Comida',14100],
  ['2026-01-10','pago tarjeta visa enero','Gastos Fijos','Deudas',227054.25],
  ['2026-01-10','pago tarjeta master enero','Gastos Fijos','Deudas',104944.63],
  ['2026-01-10','pago tarjeta macro','Gastos Fijos','Deudas',41452.49],
  ['2026-01-08','Federacion Patronal','Gastos Fijos','Seguros',81761.05],
  ['2026-01-07','ahorro','Gastos Fijos','Ahorro',349500],
  ['2026-01-06','verduleria','Gastos Diarios','Supermercado',13000],
  ['2026-01-06','Alquiler enero','Gastos Fijos','Hogar',575500],
  ['2026-01-06','Expensas diciembre 25','Gastos Fijos','Hogar',247520.05],
  ['2026-01-06','Internet','Gastos Fijos','Servicios',45909.01],
  ['2026-01-06','Edenor','Gastos Fijos','Servicios',12231.51],
  ['2026-01-06','Movistar','Gastos Fijos','Servicios',26849.97],
  ['2026-01-06','ABL','Gastos Fijos','Impuestos',25007.63],
  ['2026-01-03','kiosco','Gastos Diarios','Otro',4000],
  ['2026-01-01','supermercado','Gastos Diarios','Supermercado',5300],
];

const INGRESOS_BASE = [
  {mes:'2026-01',concepto:'Sueldo',categoria:'Sueldo',monto:2208841.71},
  {mes:'2026-01',concepto:'Saldos',categoria:'Otros',monto:69189},
  {mes:'2026-02',concepto:'Sueldo',categoria:'Sueldo',monto:2275144.57},
  {mes:'2026-02',concepto:'SAC',categoria:'Sueldo',monto:31200.87},
  {mes:'2026-02',concepto:'Saldos',categoria:'Otros',monto:5000},
  {mes:'2026-03',concepto:'Sueldo',categoria:'Sueldo',monto:2390911.64},
  {mes:'2026-03',concepto:'Saldos',categoria:'Otros',monto:45000},
  {mes:'2026-04',concepto:'Sueldo',categoria:'Sueldo',monto:2508753.28},
  {mes:'2026-04',concepto:'Saldos',categoria:'Otros',monto:79458.97},
  {mes:'2026-04',concepto:'Extras honorarios',categoria:'Otros',monto:245000},
];

const AHORROS_BASE = [
  {id:'a01',mes:'2026-01',instrumento:'COCOS',tipo:'FCI Pesos',moneda:'ARS',monto:508105},
  {id:'a02',mes:'2026-01',instrumento:'FCI Provincia',tipo:'FCI Pesos',moneda:'ARS',monto:0},
  {id:'a03',mes:'2026-01',instrumento:'USD Provincia',tipo:'USD',moneda:'USD',monto:501.53},
  {id:'a04',mes:'2026-01',instrumento:'FCI USD',tipo:'USD',moneda:'USD',monto:12.50},
  {id:'a05',mes:'2026-01',instrumento:'CEPU',tipo:'Acciones',moneda:'ARS',monto:21300},
  {id:'a06',mes:'2026-01',instrumento:'GGAL',tipo:'Acciones',moneda:'ARS',monto:49470},
  {id:'a07',mes:'2026-01',instrumento:'TGNO',tipo:'Acciones',moneda:'ARS',monto:33530},
  {id:'a08',mes:'2026-01',instrumento:'TGSU',tipo:'Acciones',moneda:'ARS',monto:56730},
  {id:'a09',mes:'2026-01',instrumento:'YPF',tipo:'Acciones',moneda:'ARS',monto:220400},
  {id:'a10',mes:'2026-01',instrumento:'PAMP',tipo:'Acciones',moneda:'ARS',monto:16170},
  {id:'a11',mes:'2026-01',instrumento:'AL30',tipo:'Titulos',moneda:'ARS',monto:8070},
  {id:'a12',mes:'2026-01',instrumento:'BA37',tipo:'Titulos',moneda:'ARS',monto:101250},
  {id:'a13',mes:'2026-01',instrumento:'FCI ARS',tipo:'Fondos',moneda:'ARS',monto:1185},
  {id:'b01',mes:'2026-02',instrumento:'COCOS',tipo:'FCI Pesos',moneda:'ARS',monto:512637},
  {id:'b02',mes:'2026-02',instrumento:'FCI Provincia',tipo:'FCI Pesos',moneda:'ARS',monto:103288.97},
  {id:'b03',mes:'2026-02',instrumento:'USD Provincia',tipo:'USD',moneda:'USD',monto:599.57},
  {id:'b04',mes:'2026-02',instrumento:'FCI USD',tipo:'USD',moneda:'USD',monto:13.42},
  {id:'b05',mes:'2026-02',instrumento:'CEPU',tipo:'Acciones',moneda:'ARS',monto:19520},
  {id:'b06',mes:'2026-02',instrumento:'GGAL',tipo:'Acciones',moneda:'ARS',monto:48510},
  {id:'b07',mes:'2026-02',instrumento:'TGNO',tipo:'Acciones',moneda:'ARS',monto:30730},
  {id:'b08',mes:'2026-02',instrumento:'TGSU',tipo:'Acciones',moneda:'ARS',monto:55080},
  {id:'b09',mes:'2026-02',instrumento:'YPF',tipo:'Acciones',moneda:'ARS',monto:230800},
  {id:'b10',mes:'2026-02',instrumento:'PAMP',tipo:'Acciones',moneda:'ARS',monto:15180},
  {id:'b11',mes:'2026-02',instrumento:'AL30',tipo:'Titulos',moneda:'ARS',monto:7020},
  {id:'b12',mes:'2026-02',instrumento:'BA37',tipo:'Titulos',moneda:'ARS',monto:104310},
  {id:'b13',mes:'2026-02',instrumento:'FCI ARS',tipo:'Fondos',moneda:'ARS',monto:1487},
  {id:'c01',mes:'2026-03',instrumento:'COCOS',tipo:'FCI Pesos',moneda:'ARS',monto:455417.89},
  {id:'c02',mes:'2026-03',instrumento:'FCI Provincia',tipo:'FCI Pesos',moneda:'ARS',monto:207886.89},
  {id:'c03',mes:'2026-03',instrumento:'USD Provincia',tipo:'USD',moneda:'USD',monto:597.61},
  {id:'c04',mes:'2026-03',instrumento:'FCI USD',tipo:'USD',moneda:'USD',monto:13.45},
  {id:'c05',mes:'2026-03',instrumento:'CEPU',tipo:'Acciones',moneda:'ARS',monto:18560},
  {id:'c06',mes:'2026-03',instrumento:'GGAL',tipo:'Acciones',moneda:'ARS',monto:39270},
  {id:'c07',mes:'2026-03',instrumento:'TGNO',tipo:'Acciones',moneda:'ARS',monto:26757.50},
  {id:'c08',mes:'2026-03',instrumento:'TGSU',tipo:'Acciones',moneda:'ARS',monto:51330},
  {id:'c09',mes:'2026-03',instrumento:'YPF',tipo:'Acciones',moneda:'ARS',monto:203100},
  {id:'c10',mes:'2026-03',instrumento:'PAMP',tipo:'Acciones',moneda:'ARS',monto:13485},
  {id:'c11',mes:'2026-03',instrumento:'AL30',tipo:'Titulos',moneda:'ARS',monto:6859.20},
  {id:'c12',mes:'2026-03',instrumento:'BA37',tipo:'Titulos',moneda:'ARS',monto:93555},
  {id:'c13',mes:'2026-03',instrumento:'FCI ARS',tipo:'Fondos',moneda:'ARS',monto:2501.19},
  {id:'d01',mes:'2026-04',instrumento:'COCOS',tipo:'FCI Pesos',moneda:'ARS',monto:703768.83},
  {id:'d02',mes:'2026-04',instrumento:'FCI Provincia',tipo:'FCI Pesos',moneda:'ARS',monto:765.09},
  {id:'d03',mes:'2026-04',instrumento:'USD Provincia',tipo:'USD',moneda:'USD',monto:793.63},
  {id:'d04',mes:'2026-04',instrumento:'FCI USD',tipo:'USD',moneda:'USD',monto:14.02},
  {id:'d05',mes:'2026-04',instrumento:'CEPU',tipo:'Acciones',moneda:'ARS',monto:19944},
  {id:'d06',mes:'2026-04',instrumento:'GGAL',tipo:'Acciones',moneda:'ARS',monto:41340},
  {id:'d07',mes:'2026-04',instrumento:'TGNO',tipo:'Acciones',moneda:'ARS',monto:50627.50},
  {id:'d08',mes:'2026-04',instrumento:'TGSU',tipo:'Acciones',moneda:'ARS',monto:60900},
  {id:'d09',mes:'2026-04',instrumento:'YPF',tipo:'Acciones',moneda:'ARS',monto:337500},
  {id:'d10',mes:'2026-04',instrumento:'PAMP',tipo:'Acciones',moneda:'ARS',monto:36400},
  {id:'d11',mes:'2026-04',instrumento:'BA37',tipo:'Titulos',moneda:'ARS',monto:89784},
  {id:'d12',mes:'2026-04',instrumento:'Letras',tipo:'Titulos',moneda:'ARS',monto:150269.96},
  {id:'d13',mes:'2026-04',instrumento:'FCI ARS',tipo:'Fondos',moneda:'ARS',monto:67273.33},
];

const TC_MES = {'2026-01':1449.78,'2026-02':1447.00,'2026-03':1397.00,'2026-04':1391.74};

const SUBCATS = {
  'Gastos Diarios':['Comida','Supermercado','Transporte','Ocio','Ropa','Decoracion','Dentista','Otro'],
  'Gastos Fijos':['Hogar','Servicios','Impuestos','Seguros','Deudas','Transporte','Ahorro','Dentista','Suscripciones','Otro'],
};
const TIPO_AHORRO = ['FCI Pesos','USD','Acciones','Titulos','Fondos','Efectivo','Crypto','Otro'];
const MN={'01':'Enero','02':'Febrero','03':'Marzo','04':'Abril','05':'Mayo','06':'Junio','07':'Julio','08':'Agosto','09':'Septiembre','10':'Octubre','11':'Noviembre','12':'Diciembre'};
const MC={'01':'Ene','02':'Feb','03':'Mar','04':'Abr','05':'May','06':'Jun','07':'Jul','08':'Ago','09':'Sep','10':'Oct','11':'Nov','12':'Dic'};
const SC={Comida:'#E07B39',Supermercado:'#4D9B6F',Hogar:'#5080C0',Deudas:'#C04040',Ahorro:'#7B5EA7',Servicios:'#D08830',Transporte:'#30A898',Ocio:'#B84878',Seguros:'#6A9820',Impuestos:'#38A0C0',Dentista:'#D04858',Ropa:'#B87038',Decoracion:'#907050',Suscripciones:'#5878A8',Otro:'#7A8090'};
const TC_CLR={'FCI Pesos':'#7B5EA7','USD':'#5B87C8','Acciones':'#E07B39','Titulos':'#4D9B6F','Fondos':'#D08830','Efectivo':'#30A898','Crypto':'#C04040','Otro':'#7A8090'};
const TI={'FCI Pesos':'📦','USD':'💵','Acciones':'📈','Titulos':'📜','Fondos':'🏦','Efectivo':'💶','Crypto':'🪙','Otro':'💰'};
const CI={Comida:'🍽️',Supermercado:'🛒',Hogar:'🏠',Deudas:'💳',Ahorro:'🐷',Servicios:'💡',Transporte:'🚗',Ocio:'🎉',Seguros:'🛡️',Impuestos:'🏛️',Dentista:'🦷',Ropa:'👗',Decoracion:'🪴',Suscripciones:'📺',Otro:'📎'};
const PAL=Object.values(SC);

const $c=n=>{if(!n&&n!==0)return'$0';const a=Math.abs(n);if(a>=1000000)return`$${(n/1000000).toFixed(1)}M`;if(a>=1000)return`$${(n/1000).toFixed(0)}K`;return`$${Math.round(n)}`;};
const $f=n=>`$${Math.round(n).toLocaleString('es-AR')}`;
const pct=n=>n>=0?`+${n.toFixed(1)}%`:`${n.toFixed(1)}%`;
const gm=f=>f?.substring(0,7)||'';
const ml=m=>`${MC[m?.substring(5,7)]} ${m?.substring(2,4)}`;
const mL=m=>`${MN[m?.substring(5,7)]||''} ${m?.substring(0,4)}`;
const fd=f=>{if(!f)return'';const[y,mo,d]=f.split('-');return`${d}/${mo}/${y}`;};

// ─── Convierte fecha DD/MM/YYYY → YYYY-MM-DD ──────────────────────────────────
const parseFecha = f => {
  if (!f) return '';
  if (f.includes('-')) return f; // ya es ISO
  const [d, m, y] = f.split('/');
  return `${y}-${m.padStart(2,'0')}-${d.padStart(2,'0')}`;
};

const TT=({active,payload,label})=>{
  if(!active||!payload?.length)return null;
  return(<div style={{background:'#fff',border:'1px solid #EAD9C8',borderRadius:12,padding:'10px 14px',fontSize:12,boxShadow:'0 4px 20px #00000018'}}>
    <div style={{color:'#A09080',marginBottom:4,fontWeight:700}}>{label}</div>
    {payload.map((p,i)=><div key={i} style={{color:p.color,marginTop:2,fontWeight:800}}>{p.name}: {$f(p.value)}</div>)}
  </div>);
};

const Chip=({label,color})=>(
  <span style={{background:color+'18',color,border:`1px solid ${color}35`,borderRadius:20,padding:'3px 10px',fontSize:11,fontWeight:700,display:'inline-flex',alignItems:'center',whiteSpace:'nowrap'}}>{label}</span>
);
const Card=({children,style={}})=>(
  <div style={{background:'#FFFAF5',borderRadius:18,border:'1px solid #EDD8C0',padding:'16px 18px',boxShadow:'0 2px 14px #C8A07015',...style}}>{children}</div>
);
const Stat=({icon,label,value,sub,color='#E07B39',bg='#FEF5EE'})=>(
  <div style={{flex:1,minWidth:130,background:bg,borderRadius:16,padding:'14px 16px',border:'1px solid #EDD8C0'}}>
    <div style={{fontSize:24,marginBottom:6}}>{icon}</div>
    <div style={{fontSize:10,color:'#B09080',fontWeight:800,textTransform:'uppercase',letterSpacing:'0.08em'}}>{label}</div>
    <div style={{fontSize:20,fontWeight:900,color,marginTop:4,lineHeight:1.1}}>{value}</div>
    {sub&&<div style={{fontSize:11,color:'#C0A898',marginTop:5,fontWeight:600}}>{sub}</div>}
  </div>
);
const Inp=({style={},...p})=><input style={{background:'#FFF7EE',border:'1.5px solid #E5CEBA',borderRadius:10,padding:'9px 12px',fontSize:13,color:'#4A3828',width:'100%',outline:'none',...style}} {...p}/>;
const Sel=({children,style={},...p})=><select style={{background:'#FFF7EE',border:'1.5px solid #E5CEBA',borderRadius:10,padding:'9px 12px',fontSize:13,color:'#4A3828',width:'100%',cursor:'pointer',outline:'none',...style}} {...p}>{children}</select>;
const Btn=({children,color='#E07B39',style={},...p})=><button style={{background:color,color:'#fff',border:'none',borderRadius:10,padding:'10px 18px',fontSize:13,fontWeight:800,cursor:'pointer',whiteSpace:'nowrap',...style}} {...p}>{children}</button>;

// ─── SYNC STATUS BADGE ────────────────────────────────────────────────────────
const SyncBadge = ({status}) => {
  const map = {
    idle:    {icon:'🔗', text:'Conectado con Sheets', color:'#3D7F58', bg:'#EDFAF2'},
    syncing: {icon:'🔄', text:'Sincronizando...', color:'#D08830', bg:'#FEF8E8'},
    offline: {icon:'📴', text:'Modo local', color:'#C0A890', bg:'#F5EDE0'},
    error:   {icon:'⚠️', text:'Error de conexión', color:'#C04040', bg:'#FFF0F0'},
  };
  const s = map[status] || map.offline;
  return (
    <div style={{background:s.bg,color:s.color,border:`1px solid ${s.color}30`,borderRadius:20,padding:'4px 12px',fontSize:11,fontWeight:800,display:'inline-flex',alignItems:'center',gap:5}}>
      <span>{s.icon}</span>{s.text}
    </div>
  );
};

export default function App() {
  const [tab,setTab]=useState('inicio');
  const [stab,setStab]=useState('ingresos');
  const [filterMes,setFilterMes]=useState('2026-04');
  const [filterCat,setFilterCat]=useState('');
  const [filterSub,setFilterSub]=useState('');
  const [search,setSearch]=useState('');
  const [sortBy,setSortBy]=useState('fecha');

  // Datos desde API (cuando esté configurado)
  const [apiGastos, setApiGastos] = useState(null); // null = no cargado aún
  const [apiIngresos, setApiIngresos] = useState(null);
  const [syncStatus, setSyncStatus] = useState(API_URL ? 'syncing' : 'offline');

  const [extraG,setExtraG]=useState([]);
  const [extraI,setExtraI]=useState([]);
  const [extraA,setExtraA]=useState([]);
  const [ingPanel,setIngPanel]=useState(false);
  const [aPanel,setAPanel]=useState(false);
  const [added,setAdded]=useState(false);
  const [form,setForm]=useState({fecha:new Date().toISOString().split('T')[0],concepto:'',categoria:'Gastos Diarios',subcategoria:'Comida',monto:''});
  const [formI,setFormI]=useState({mes:'2026-04',concepto:'',categoria:'Sueldo',monto:''});
  const [formA,setFormA]=useState({mes:'2026-04',instrumento:'',tipo:'FCI Pesos',moneda:'ARS',monto:''});

  // ── Cargar datos desde Apps Script al iniciar ─────────────────────────────
  useEffect(() => {
    if (!API_URL) return;
    setSyncStatus('syncing');
    fetch(`${API_URL}?action=getData`)
      .then(r => r.json())
      .then(data => {
        if (data.gastos) setApiGastos(data.gastos);
        if (data.ingresos) setApiIngresos(data.ingresos);
        setSyncStatus('idle');
      })
      .catch(() => setSyncStatus('error'));
  }, []);

  // ── Cargar extras del localStorage como respaldo ──────────────────────────
  useEffect(()=>{
    try {
      const g=localStorage.getItem('eg26'); if(g) setExtraG(JSON.parse(g));
      const i=localStorage.getItem('ei26'); if(i) setExtraI(JSON.parse(i));
      const a=localStorage.getItem('ea26'); if(a) setExtraA(JSON.parse(a));
    } catch(e) {}
  },[]);

  const svLocal = (k,d) => { try { localStorage.setItem(k, JSON.stringify(d)); } catch(e){} };

  // ── POST al Apps Script ───────────────────────────────────────────────────
  const postToSheet = async (action, payload) => {
    if (!API_URL) return false;
    try {
      setSyncStatus('syncing');
      await fetch(API_URL, {
        method: 'POST',
        body: JSON.stringify({ action, ...payload }),
      });
      // Refrescar datos
      const r = await fetch(`${API_URL}?action=getData`);
      const data = await r.json();
      if (data.gastos) setApiGastos(data.gastos);
      if (data.ingresos) setApiIngresos(data.ingresos);
      setSyncStatus('idle');
      return true;
    } catch(e) {
      setSyncStatus('error');
      return false;
    }
  };

  // ── Datos efectivos (API si disponible, fallback a hardcoded) ─────────────
  const gastos = useMemo(() => {
    const base = apiGastos
      ? apiGastos.map((r,i) => ({
          id:`api${i}`,
          fecha: parseFecha(r[0]),
          concepto: r[1],
          categoria: r[2],
          subcategoria: r[3],
          monto: parseFloat(String(r[4]).replace(/[$.\s]/g,'').replace(',','.')) || 0
        }))
      : DATA_BASE.map((r,i) => ({id:`b${i}`,fecha:r[0],concepto:r[1],categoria:r[2],subcategoria:r[3],monto:r[4]||0}));
    return [...base, ...extraG].filter(g => g.monto > 0).sort((a,b) => b.fecha.localeCompare(a.fecha));
  }, [apiGastos, extraG]);

  const ingresos = useMemo(() => {
    const base = apiIngresos
      ? apiIngresos.map(r => ({mes:r[0],concepto:r[1],categoria:r[2],monto:parseFloat(String(r[3]).replace(/[$.\s]/g,'').replace(',','.')) || 0}))
      : INGRESOS_BASE;
    return [...base, ...extraI];
  }, [apiIngresos, extraI]);

  const ahorros = useMemo(() => [...AHORROS_BASE, ...extraA], [extraA]);
  const meses = useMemo(() => [...new Set(gastos.map(g=>gm(g.fecha)))].sort().reverse(), [gastos]);

  // ── Acciones ──────────────────────────────────────────────────────────────
  const addG = async () => {
    if (!form.concepto.trim() || !form.monto) return;
    const monto = parseFloat(String(form.monto).replace(',','.'));
    const entry = {...form, id:`n${Date.now()}`, monto};

    // Intentar sincronizar con Sheets
    const synced = await postToSheet('addGasto', {
      fecha: fd(form.fecha), // DD/MM/YYYY para la planilla
      concepto: form.concepto,
      categoria: form.categoria,
      subcategoria: form.subcategoria,
      monto,
    });

    // Si no hay API o falló, guardar local
    if (!synced) {
      const u = [...extraG, entry];
      setExtraG(u);
      svLocal('eg26', u);
    }

    setForm(f => ({...f, concepto:'', monto:''}));
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const addI = async () => {
    if (!formI.concepto.trim() || !formI.monto) return;
    const monto = parseFloat(String(formI.monto).replace(',','.'));
    const entry = {...formI, id:`ni${Date.now()}`, monto};
    const synced = await postToSheet('addIngreso', formI);
    if (!synced) {
      const u = [...extraI, entry];
      setExtraI(u);
      svLocal('ei26', u);
    }
    setFormI(f => ({...f, concepto:'', monto:''}));
  };

  const addA = async () => {
    if (!formA.instrumento.trim() || !formA.monto) return;
    const entry = {...formA, id:`na${Date.now()}`, monto:parseFloat(String(formA.monto).replace(',','.'))};
    const u = [...extraA, entry];
    setExtraA(u);
    svLocal('ea26', u);
    setFormA(f => ({...f, instrumento:'', monto:''}));
  };

  const delG = id => {
    if (!id.startsWith('n')) return;
    const u = extraG.filter(e => e.id !== id);
    setExtraG(u);
    svLocal('eg26', u);
  };
  const delA = id => {
    if (!id.startsWith('na')) return;
    const u = extraA.filter(e => e.id !== id);
    setExtraA(u);
    svLocal('ea26', u);
  };

  // ── Stats ─────────────────────────────────────────────────────────────────
  const spm = useMemo(() => {
    const r = {};
    for (const g of gastos) {
      const m = gm(g.fecha);
      if (!r[m]) r[m] = {total:0, bySub:{}, byCat:{}};
      r[m].total += g.monto;
      r[m].bySub[g.subcategoria] = (r[m].bySub[g.subcategoria]||0) + g.monto;
      r[m].byCat[g.categoria] = (r[m].byCat[g.categoria]||0) + g.monto;
    }
    return r;
  }, [gastos]);

  const ipm = useMemo(() => {
    const r = {};
    for (const i of ingresos) r[i.mes] = (r[i.mes]||0) + i.monto;
    return r;
  }, [ingresos]);

  const apm = useMemo(() => {
    const r = {};
    for (const a of ahorros) {
      if (!r[a.mes]) r[a.mes] = {totalARS:0, totalUSD:0, totalConsolidado:0, byTipo:{}, items:[]};
      const tc = TC_MES[a.mes] || 1;
      if (a.moneda === 'ARS') { r[a.mes].totalARS += a.monto; r[a.mes].byTipo[a.tipo] = (r[a.mes].byTipo[a.tipo]||0) + a.monto; }
      else if (a.moneda === 'USD') { r[a.mes].totalUSD += a.monto; r[a.mes].byTipo[a.tipo] = (r[a.mes].byTipo[a.tipo]||0) + a.monto*tc; }
      r[a.mes].totalConsolidado = r[a.mes].totalARS + (r[a.mes].totalUSD * tc);
      r[a.mes].items.push(a);
    }
    return r;
  }, [ahorros]);

  const cur = spm[filterMes] || {total:0, bySub:{}, byCat:{}};
  const curI = ipm[filterMes] || 0;
  const bal = curI - cur.total;
  const mCon = meses.filter(m => spm[m]?.total > 0);
  const pgasto = mCon.length ? mCon.reduce((s,m) => s+(spm[m]?.total||0), 0)/mCon.length : 0;
  const ping = mCon.length ? mCon.reduce((s,m) => s+(ipm[m]||0), 0)/mCon.length : 0;

  const cSubMes = Object.entries(cur.bySub).sort((a,b) => b[1]-a[1]).map(([n,v]) => ({name:n, value:Math.round(v)}));
  const cMens = meses.slice().reverse().map(m => ({name:ml(m), Gastos:Math.round(spm[m]?.total||0), Ingresos:Math.round(ipm[m]||0)}));
  const cAnual = useMemo(() => {
    const r = {};
    for (const g of gastos) r[g.subcategoria] = (r[g.subcategoria]||0) + g.monto;
    return Object.entries(r).sort((a,b) => b[1]-a[1]).map(([n,v]) => ({name:n, value:Math.round(v)}));
  }, [gastos]);
  const ulM = Object.keys(apm).sort().reverse()[0] || '2026-04';
  const cAhPie = Object.entries(apm[ulM]?.byTipo||{}).filter(([,v]) => v>0).map(([n,v]) => ({name:n, value:Math.round(v)}));
  const cAhMes = Object.keys(apm).sort().map(m => ({name:ml(m), Consolidado:Math.round(apm[m]?.totalConsolidado||0), ARS:Math.round(apm[m]?.totalARS||0)}));

  const gFilt = useMemo(() => {
    let r = gastos;
    if (filterMes) r = r.filter(g => gm(g.fecha) === filterMes);
    if (filterCat) r = r.filter(g => g.categoria === filterCat);
    if (filterSub) r = r.filter(g => g.subcategoria === filterSub);
    if (search) r = r.filter(g => g.concepto.toLowerCase().includes(search.toLowerCase()));
    if (sortBy === 'monto') r = [...r].sort((a,b) => b.monto-a.monto);
    return r;
  }, [gastos, filterMes, filterCat, filterSub, search, sortBy]);
  const totF = gFilt.reduce((s,g) => s+g.monto, 0);

  const pSub = useMemo(() => {
    const tot = {};
    for (const g of gastos) {
      if (!tot[g.subcategoria]) tot[g.subcategoria] = {};
      const m = gm(g.fecha);
      tot[g.subcategoria][m] = (tot[g.subcategoria][m]||0) + g.monto;
    }
    return Object.entries(tot).map(([sub,byM]) => {
      const ms = Object.keys(byM);
      return {sub, prom:ms.reduce((s,m) => s+byM[m], 0)/ms.length, t:ms.reduce((s,m) => s+byM[m], 0), ms:ms.length};
    }).sort((a,b) => b.t-a.t);
  }, [gastos]);

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap');
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
    body{background:#FFF4EA;font-family:'Nunito',sans-serif;}
    ::-webkit-scrollbar{width:5px;height:5px;}
    ::-webkit-scrollbar-track{background:#FFF0E5;}
    ::-webkit-scrollbar-thumb{background:#E0C4A8;border-radius:10px;}
    input,select,button{font-family:'Nunito',sans-serif;}
    input[type=number]::-webkit-inner-spin-button,input[type=number]::-webkit-outer-spin-button{-webkit-appearance:none;}
    input[type=number]{-moz-appearance:textfield;}
    input:focus,select:focus{border-color:#E07B39!important;box-shadow:0 0 0 3px #E07B3918;outline:none;}
    .row{display:flex;align-items:center;gap:10px;padding:10px 16px;border-bottom:1px solid #F5E8D8;transition:background .1s;}
    .row:hover{background:#FFF8F2;}
    .tab-btn{background:transparent;border:none;cursor:pointer;padding:11px 16px;font-size:13px;font-weight:800;color:#C8B090;border-bottom:3px solid transparent;transition:all .15s;font-family:'Nunito',sans-serif;white-space:nowrap;}
    .tab-btn.on{color:#E07B39;border-bottom-color:#E07B39;}
    .tab-btn:hover:not(.on){color:#B07840;}
    .pill-btn{background:transparent;border:1.5px solid #E5CEBA;cursor:pointer;padding:7px 14px;font-size:12px;font-weight:800;color:#C0A890;border-radius:20px;transition:all .15s;font-family:'Nunito',sans-serif;white-space:nowrap;}
    .pill-btn.on{background:#FEF0E0;color:#E07B39;border-color:#E07B39;}
    .pill-btn:hover:not(.on){color:#B07840;border-color:#D0B890;}
    .xbtn{background:none;border:none;cursor:pointer;color:#D0B8A0;font-size:17px;padding:2px 6px;transition:color .12s;line-height:1;}
    .xbtn:hover{color:#C04040;}
    @keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
    .fade{animation:fadeUp .22s ease-out;}
    th{position:sticky;top:0;background:#FFF8F0;z-index:2;}
  `;

  const TABS = [['inicio','🏠 Inicio'],['gastos','📋 Gastos'],['stats','📊 Estadísticas'],['dinero','💰 Ingresos & Ahorros']];

  return (
    <div style={{fontFamily:"'Nunito',sans-serif",background:'#FFF4EA',minHeight:'100vh',color:'#3A2818',maxWidth:1100,margin:'0 auto',paddingBottom:52}}>
      <style dangerouslySetInnerHTML={{__html:css}}/>

      {/* HEADER */}
      <div style={{background:'linear-gradient(135deg,#FF9052 0%,#E07B39 55%,#C86020 100%)',padding:'18px 24px 14px',position:'sticky',top:0,zIndex:50,boxShadow:'0 4px 24px #D0601830'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:10}}>
          <div>
            <div style={{fontSize:22,fontWeight:900,color:'#fff',letterSpacing:'-0.02em',lineHeight:1}}>💸 MIS FINANZAS</div>
            <div style={{marginTop:4}}>
              <SyncBadge status={syncStatus}/>
            </div>
          </div>
          <div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}>
            <select style={{background:'#FFFFFF28',border:'1.5px solid #FFFFFF45',color:'#fff',borderRadius:10,padding:'7px 12px',fontSize:12,fontWeight:700,outline:'none',cursor:'pointer'}}
              value={filterMes} onChange={e=>setFilterMes(e.target.value)}>
              {meses.map(m=><option key={m} value={m} style={{color:'#3A2818',background:'#FFF4EA'}}>{mL(m)}</option>)}
            </select>
            <div style={{display:'flex',gap:10,background:'#FFFFFF22',borderRadius:14,padding:'8px 16px',border:'1px solid #FFFFFF30'}}>
              {[['📥','INGRESOS',$c(curI),'#B8FFD4'],[' 📤','GASTOS',$c(cur.total),'#FFE4C8'],['⚖️','BALANCE',(bal>=0?'+':'')+$c(bal),bal>=0?'#B8FFD4':'#FFB8B8']].map(([ic,lb,vl,vc])=>(
                <div key={lb} style={{textAlign:'center'}}>
                  <div style={{fontSize:9,color:'#FFD0A0',fontWeight:800,letterSpacing:'0.08em'}}>{ic} {lb}</div>
                  <div style={{fontSize:15,fontWeight:900,color:vc,lineHeight:1.2}}>{vl}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* INGRESO RÁPIDO */}
      <div style={{padding:'14px 20px 0'}}>
        <Card style={{padding:0,overflow:'hidden'}}>
          <div style={{padding:'11px 18px',background:'linear-gradient(90deg,#FFF2E2,#FFFAF5)',borderBottom:'1px solid #EDD8C0',display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:8}}>
            <span style={{fontWeight:900,fontSize:14,color:'#B07030'}}>⚡ Ingreso rápido</span>
            <div style={{display:'flex',gap:6}}>
              <button className={`pill-btn${ingPanel?' on':''}`} onClick={()=>{setIngPanel(!ingPanel);setAPanel(false);}}>
                {ingPanel?'▲ cerrar':'＋ ingreso dinero'}
              </button>
              <button className={`pill-btn${aPanel?' on':''}`} onClick={()=>{setAPanel(!aPanel);setIngPanel(false);}}>
                {aPanel?'▲ cerrar':'🐷 registrar ahorro'}
              </button>
            </div>
          </div>
          <div style={{padding:'13px 18px',display:'flex',gap:8,flexWrap:'wrap',alignItems:'flex-end'}}>
            <Inp type="date" style={{width:138}} value={form.fecha} onChange={e=>setForm(f=>({...f,fecha:e.target.value}))}/>
            <Inp placeholder="¿en qué gastaste? 🛍️" style={{flex:2,minWidth:130}} value={form.concepto}
              onChange={e=>setForm(f=>({...f,concepto:e.target.value}))} onKeyDown={e=>e.key==='Enter'&&addG()}/>
            <Sel style={{width:152}} value={form.categoria}
              onChange={e=>setForm(f=>({...f,categoria:e.target.value,subcategoria:SUBCATS[e.target.value][0]}))}>
              <option>Gastos Diarios</option><option>Gastos Fijos</option>
            </Sel>
            <Sel style={{width:128}} value={form.subcategoria} onChange={e=>setForm(f=>({...f,subcategoria:e.target.value}))}>
              {SUBCATS[form.categoria].map(s=><option key={s}>{s}</option>)}
            </Sel>
            <Inp type="number" placeholder="$ monto" style={{width:116}} value={form.monto}
              onChange={e=>setForm(f=>({...f,monto:e.target.value}))} onKeyDown={e=>e.key==='Enter'&&addG()}/>
            <Btn onClick={addG} color={added?'#4D9B6F':'#E07B39'} style={{height:40,minWidth:114}}>
              {added?'✅ guardado!':'+ Agregar'}
            </Btn>
          </div>
          {ingPanel&&(
            <div style={{padding:'11px 18px 14px',borderTop:'1px solid #F0E0CC',background:'#FFFDF8',display:'flex',gap:8,flexWrap:'wrap',alignItems:'flex-end'}}>
              <Sel style={{width:128}} value={formI.mes} onChange={e=>setFormI(f=>({...f,mes:e.target.value}))}>
                {meses.map(m=><option key={m} value={m}>{mL(m)}</option>)}
              </Sel>
              <Inp placeholder="concepto 💼" style={{flex:2,minWidth:130}} value={formI.concepto} onChange={e=>setFormI(f=>({...f,concepto:e.target.value}))}/>
              <Sel style={{width:108}} value={formI.categoria} onChange={e=>setFormI(f=>({...f,categoria:e.target.value}))}>
                <option>Sueldo</option><option>Otros</option>
              </Sel>
              <Inp type="number" placeholder="$ monto" style={{width:116}} value={formI.monto} onChange={e=>setFormI(f=>({...f,monto:e.target.value}))}/>
              <Btn onClick={addI} color='#4D9B6F' style={{height:40}}>+ Ingreso</Btn>
            </div>
          )}
          {aPanel&&(
            <div style={{padding:'11px 18px 14px',borderTop:'1px solid #F0E0CC',background:'#F9F5FF',display:'flex',gap:8,flexWrap:'wrap',alignItems:'flex-end'}}>
              <Sel style={{width:128}} value={formA.mes} onChange={e=>setFormA(f=>({...f,mes:e.target.value}))}>
                {meses.map(m=><option key={m} value={m}>{mL(m)}</option>)}
              </Sel>
              <Inp placeholder="instrumento 🐷 (ej: COCOS)" style={{flex:2,minWidth:140}} value={formA.instrumento} onChange={e=>setFormA(f=>({...f,instrumento:e.target.value}))}/>
              <Sel style={{width:118}} value={formA.tipo} onChange={e=>setFormA(f=>({...f,tipo:e.target.value}))}>
                {TIPO_AHORRO.map(t=><option key={t}>{t}</option>)}
              </Sel>
              <Sel style={{width:88}} value={formA.moneda} onChange={e=>setFormA(f=>({...f,moneda:e.target.value}))}>
                <option>ARS</option><option>USD</option>
              </Sel>
              <Inp type="number" placeholder="monto" style={{width:108}} value={formA.monto} onChange={e=>setFormA(f=>({...f,monto:e.target.value}))}/>
              <Btn onClick={addA} color='#7B5EA7' style={{height:40}}>+ Guardar</Btn>
            </div>
          )}
        </Card>
      </div>

      {/* TABS */}
      <div style={{margin:'14px 20px 0',background:'#FFFAF5',borderRadius:'18px 18px 0 0',border:'1px solid #EDD8C0',borderBottom:'none',display:'flex',overflowX:'auto'}}>
        {TABS.map(([k,l])=><button key={k} className={`tab-btn${tab===k?' on':''}`} onClick={()=>setTab(k)}>{l}</button>)}
      </div>

      <div style={{margin:'0 20px',background:'#FFFAF5',border:'1px solid #EDD8C0',borderTop:'none',borderRadius:'0 0 18px 18px',padding:'18px'}}>

        {/* ── INICIO ── */}
        {tab==='inicio'&&(
          <div style={{display:'flex',flexDirection:'column',gap:16}} className="fade">
            <div style={{display:'flex',gap:12,flexWrap:'wrap'}}>
              <Stat icon="💸" label="Gastos del mes" value={$c(cur.total)} sub={`promedio ${$c(pgasto)}/mes`} color='#C04040' bg='#FFF0F0'/>
              <Stat icon="💰" label="Ingresos del mes" value={$c(curI)} sub={`promedio ${$c(ping)}/mes`} color='#3D7F58' bg='#EDFAF2'/>
              <Stat icon="⚖️" label="Balance" value={$c(bal)} sub={bal>=0?'✅ Superávit':'❌ Déficit'} color={bal>=0?'#3D7F58':'#C04040'} bg={bal>=0?'#EDFAF2':'#FFF0F0'}/>
              <Stat icon="🔒" label="Gastos fijos" value={$c(cur.byCat['Gastos Fijos']||0)} sub={mL(filterMes)} color='#5080C0' bg='#EEF2FB'/>
            </div>
            <div style={{display:'flex',gap:12,flexWrap:'wrap'}}>
              <Card style={{flex:2,minWidth:280}}>
                <div style={{fontSize:13,fontWeight:900,color:'#B07030',marginBottom:12}}>📊 Gastos por categoría — {mL(filterMes)}</div>
                {cSubMes.length>0?(
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={cSubMes} layout="vertical" barSize={14}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F0E0CC" horizontal={false}/>
                      <XAxis type="number" tickFormatter={v=>$c(v)} tick={{fontSize:10,fill:'#B09070'}} axisLine={false} tickLine={false}/>
                      <YAxis type="category" dataKey="name" width={95} tick={{fontSize:11,fill:'#7A5838',fontWeight:700}} axisLine={false} tickLine={false}/>
                      <Tooltip content={<TT/>}/>
                      <Bar dataKey="value" name="Gasto" radius={[0,6,6,0]}>
                        {cSubMes.map((e,i)=><Cell key={i} fill={SC[e.name]||PAL[i%PAL.length]}/>)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ):<div style={{color:'#C0A898',fontSize:12,padding:'20px 0',textAlign:'center'}}>Sin datos para este mes</div>}
              </Card>
              <Card style={{flex:1,minWidth:230}}>
                <div style={{fontSize:13,fontWeight:900,color:'#B07030',marginBottom:10}}>🍩 Distribución</div>
                {cSubMes.length>0?(
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={cSubMes} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={34}>
                        {cSubMes.map((e,i)=><Cell key={i} fill={SC[e.name]||PAL[i%PAL.length]}/>)}
                      </Pie>
                      <Tooltip formatter={v=>$f(v)} contentStyle={{background:'#FFFAF5',border:'1px solid #EDD8C0',borderRadius:10,fontSize:12}}/>
                      <Legend iconSize={9} wrapperStyle={{fontSize:10,fontWeight:700}}/>
                    </PieChart>
                  </ResponsiveContainer>
                ):<div style={{color:'#C0A898',fontSize:12,padding:'20px 0',textAlign:'center'}}>Sin datos</div>}
              </Card>
            </div>
            <Card style={{padding:0,overflow:'hidden'}}>
              <div style={{padding:'12px 16px',fontSize:13,fontWeight:900,color:'#B07030',borderBottom:'1px solid #F0E0CC'}}>🕐 Últimos movimientos</div>
              {gastos.slice(0,8).map(g=>(
                <div key={g.id} className="row">
                  <span style={{fontSize:18,flexShrink:0}}>{CI[g.subcategoria]||'📎'}</span>
                  <div style={{width:68,fontSize:11,color:'#C0A898',fontWeight:700,flexShrink:0}}>{fd(g.fecha)}</div>
                  <div style={{flex:1,fontSize:13,fontWeight:700,textTransform:'capitalize',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{g.concepto}</div>
                  <Chip label={g.subcategoria} color={SC[g.subcategoria]||'#9A8070'}/>
                  <div style={{fontSize:13,fontWeight:800,color:'#C04040',marginLeft:4,whiteSpace:'nowrap'}}>{$c(g.monto)}</div>
                </div>
              ))}
            </Card>
          </div>
        )}

        {/* ── GASTOS ── */}
        {tab==='gastos'&&(
          <div style={{display:'flex',flexDirection:'column',gap:14}} className="fade">
            <Card style={{padding:'12px 16px'}}>
              <div style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'flex-end'}}>
                <Inp placeholder="🔍 buscar..." style={{width:158}} value={search} onChange={e=>setSearch(e.target.value)}/>
                <Sel style={{width:138}} value={filterMes} onChange={e=>setFilterMes(e.target.value)}>
                  <option value="">Todos los meses</option>
                  {meses.map(m=><option key={m} value={m}>{mL(m)}</option>)}
                </Sel>
                <Sel style={{width:144}} value={filterCat} onChange={e=>{setFilterCat(e.target.value);setFilterSub('');}}>
                  <option value="">Todas categorías</option>
                  <option>Gastos Diarios</option><option>Gastos Fijos</option>
                </Sel>
                <Sel style={{width:128}} value={filterSub} onChange={e=>setFilterSub(e.target.value)}>
                  <option value="">Todas sub.</option>
                  {(filterCat?SUBCATS[filterCat]:[...SUBCATS['Gastos Diarios'],...SUBCATS['Gastos Fijos']]).map(s=><option key={s}>{s}</option>)}
                </Sel>
                <Sel style={{width:118}} value={sortBy} onChange={e=>setSortBy(e.target.value)}>
                  <option value="fecha">📅 Fecha</option><option value="monto">💰 Monto</option>
                </Sel>
                {(filterCat||filterSub||search)&&<Btn color='#C8B090' style={{height:40,fontSize:12}} onClick={()=>{setFilterCat('');setFilterSub('');setSearch('');}}>✕ limpiar</Btn>}
              </div>
            </Card>
            <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
              {[{icon:'📋',lb:'Movimientos',v:gFilt.length,f:n=>n,c:'#E07B39',bg:'#FEF5EE'},{icon:'💸',lb:'Total',v:totF,f:$f,c:'#C04040',bg:'#FFF0F0'},{icon:'📐',lb:'Promedio',v:gFilt.length?totF/gFilt.length:0,f:$c,c:'#B07030',bg:'#FFFAF5'}].map(({icon,lb,v,f,c,bg})=>(
                <div key={lb} style={{flex:1,minWidth:118,background:bg,borderRadius:14,padding:'12px 14px',border:'1px solid #EDD8C0'}}>
                  <div style={{fontSize:20,marginBottom:4}}>{icon}</div>
                  <div style={{fontSize:10,color:'#C0A890',fontWeight:800,textTransform:'uppercase',letterSpacing:'0.07em'}}>{lb}</div>
                  <div style={{fontSize:18,fontWeight:900,color:c,marginTop:3}}>{f(v)}</div>
                </div>
              ))}
            </div>
            <Card style={{padding:0,overflow:'hidden'}}>
              <div style={{padding:'10px 16px',borderBottom:'1px solid #EDD8C0',display:'flex',gap:8,color:'#C0A898',fontSize:11,fontWeight:800,textTransform:'uppercase',letterSpacing:'0.06em',background:'#FFF8F0'}}>
                <span style={{width:74}}>Fecha</span><span style={{flex:1}}>Concepto</span><span style={{width:102}}>Cat.</span><span style={{width:88,textAlign:'right'}}>Monto</span><span style={{width:28}}/>
              </div>
              <div style={{maxHeight:460,overflowY:'auto'}}>
                {gFilt.length===0&&<div style={{padding:30,textAlign:'center',color:'#C0A898',fontSize:13}}>😶 Sin resultados</div>}
                {gFilt.map(g=>(
                  <div key={g.id} className="row">
                    <span style={{fontSize:17,flexShrink:0}}>{CI[g.subcategoria]||'📎'}</span>
                    <div style={{width:64,fontSize:11,color:'#C0A898',fontWeight:700,flexShrink:0}}>{fd(g.fecha)}</div>
                    <div style={{flex:1,fontSize:13,fontWeight:700,textTransform:'capitalize',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{g.concepto}</div>
                    <Chip label={g.subcategoria} color={SC[g.subcategoria]||'#9A8070'}/>
                    <div style={{width:88,fontSize:13,fontWeight:800,color:'#C04040',textAlign:'right',flexShrink:0}}>{$f(g.monto)}</div>
                    <button className="xbtn" onClick={()=>delG(g.id)}>×</button>
                  </div>
                ))}
              </div>
              <div style={{padding:'10px 16px',borderTop:'1px solid #EDD8C0',background:'#FFF8F0',display:'flex',justifyContent:'space-between'}}>
                <span style={{fontSize:12,color:'#C0A898',fontWeight:700}}>Total mostrado</span>
                <span style={{fontSize:15,fontWeight:900,color:'#C04040'}}>{$f(totF)}</span>
              </div>
            </Card>
          </div>
        )}

        {/* ── ESTADÍSTICAS ── */}
        {tab==='stats'&&(
          <div style={{display:'flex',flexDirection:'column',gap:16}} className="fade">
            <Card style={{padding:0,overflow:'hidden'}}>
              <div style={{padding:'13px 18px',background:'linear-gradient(90deg,#FFF8F0,#FFFAF5)',borderBottom:'1px solid #EDD8C0',fontSize:13,fontWeight:900,color:'#B07030'}}>
                📅 Gastos por mes y categoría
              </div>
              <div style={{overflowX:'auto',maxHeight:340,overflowY:'auto'}}>
                <table style={{width:'100%',borderCollapse:'collapse',fontSize:12}}>
                  <thead>
                    <tr style={{borderBottom:'2px solid #EDD8C0'}}>
                      <th style={{padding:'9px 14px',textAlign:'left',color:'#B07030',fontWeight:900,fontSize:12,minWidth:110,background:'#FFF8F0'}}>Categoría</th>
                      {meses.slice().reverse().map(m=>(
                        <th key={m} style={{padding:'9px 10px',textAlign:'right',color:'#C0A898',fontSize:11,fontWeight:800,whiteSpace:'nowrap',background:'#FFF8F0'}}>{ml(m)}</th>
                      ))}
                      <th style={{padding:'9px 10px',textAlign:'right',color:'#E07B39',fontSize:11,fontWeight:900,background:'#FFF8F0'}}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{background:'#FFF0E8',borderBottom:'2px solid #EDD8C0'}}>
                      <td style={{padding:'9px 14px',fontWeight:900,color:'#C04040',fontSize:13}}>💸 Total mes</td>
                      {meses.slice().reverse().map(m=>(
                        <td key={m} style={{padding:'9px 10px',textAlign:'right',fontWeight:900,color:'#C04040',fontSize:12,whiteSpace:'nowrap'}}>{$f(spm[m]?.total||0)}</td>
                      ))}
                      <td style={{padding:'9px 10px',textAlign:'right',fontWeight:900,color:'#C04040',fontSize:13}}>{$f(gastos.reduce((s,g)=>s+g.monto,0))}</td>
                    </tr>
                    {pSub.map(({sub,t})=>{
                      const totalSub=meses.reduce((s,m)=>(spm[m]?.bySub?.[sub]||0)+s,0);
                      return(
                        <tr key={sub} style={{borderBottom:'1px solid #F5E8D8'}}>
                          <td style={{padding:'9px 14px'}}>
                            <div style={{display:'flex',alignItems:'center',gap:7}}>
                              <span style={{fontSize:16}}>{CI[sub]||'📎'}</span>
                              <span style={{fontWeight:700,color:'#5A3820'}}>{sub}</span>
                            </div>
                          </td>
                          {meses.slice().reverse().map(m=>{
                            const v=spm[m]?.bySub?.[sub]||0;
                            return <td key={m} style={{padding:'9px 10px',textAlign:'right',fontWeight:700,color:v>0?'#7A4020':'#D0C0B0',whiteSpace:'nowrap'}}>{v>0?$f(v):'—'}</td>;
                          })}
                          <td style={{padding:'9px 10px',textAlign:'right',fontWeight:800,color:'#E07B39',whiteSpace:'nowrap'}}>{$f(totalSub)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
            <Card>
              <div style={{fontSize:13,fontWeight:900,color:'#B07030',marginBottom:14}}>🌍 Resumen global 2026</div>
              <div style={{display:'flex',gap:10,flexWrap:'wrap',marginBottom:16}}>
                {[{icon:'💸',l:'Total gastado',v:gastos.reduce((s,g)=>s+g.monto,0),c:'#C04040',bg:'#FFF0F0'},{icon:'💰',l:'Total ingresos',v:ingresos.reduce((s,i)=>s+i.monto,0),c:'#3D7F58',bg:'#EDFAF2'},{icon:'⚖️',l:'Balance neto',v:ingresos.reduce((s,i)=>s+i.monto,0)-gastos.reduce((s,g)=>s+g.monto,0),c:'#E07B39',bg:'#FEF5EE'},{icon:'📐',l:'Prom. gasto/mes',v:pgasto,c:'#C04040',bg:'#FFF0F0'},{icon:'📈',l:'Prom. ingreso/mes',v:ping,c:'#3D7F58',bg:'#EDFAF2'}].map(({icon,l,v,c,bg})=>(
                  <div key={l} style={{flex:1,minWidth:130,background:bg,borderRadius:14,padding:'11px 13px',border:'1px solid #EDD8C0'}}>
                    <div style={{fontSize:20,marginBottom:3}}>{icon}</div>
                    <div style={{fontSize:10,color:'#C0A898',fontWeight:800,textTransform:'uppercase',letterSpacing:'0.07em'}}>{l}</div>
                    <div style={{fontSize:16,fontWeight:900,color:c,marginTop:3}}>{$c(v)}</div>
                    <div style={{fontSize:10,color:'#C0A898',marginTop:1}}>{$f(Math.abs(v))}</div>
                  </div>
                ))}
              </div>
              <div style={{fontSize:12,fontWeight:800,color:'#B07030',marginBottom:8}}>🏆 Top categorías (anual)</div>
              {pSub.slice(0,5).map(({sub,t})=>{
                const maxT=pSub[0]?.t||1;
                return(
                  <div key={sub} style={{display:'flex',alignItems:'center',gap:10,marginBottom:8}}>
                    <span style={{fontSize:16,width:22,flexShrink:0}}>{CI[sub]||'📎'}</span>
                    <span style={{width:100,fontSize:12,fontWeight:700,color:'#5A3820',flexShrink:0}}>{sub}</span>
                    <div style={{flex:1,background:'#F0E4D4',borderRadius:6,overflow:'hidden',height:14}}>
                      <div style={{height:'100%',background:SC[sub]||'#E07B39',width:`${(t/maxT)*100}%`,borderRadius:6}}/>
                    </div>
                    <span style={{fontSize:12,fontWeight:800,color:SC[sub]||'#E07B39',minWidth:70,textAlign:'right'}}>{$f(t)}</span>
                  </div>
                );
              })}
            </Card>
            <Card>
              <div style={{fontSize:13,fontWeight:900,color:'#B07030',marginBottom:14}}>📈 Evolución mensual</div>
              <ResponsiveContainer width="100%" height={185}>
                <LineChart data={cMens}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0E0CC"/>
                  <XAxis dataKey="name" tick={{fontSize:12,fill:'#B09070',fontWeight:700}} axisLine={false} tickLine={false}/>
                  <YAxis tickFormatter={v=>$c(v)} tick={{fontSize:10,fill:'#B09070'}} axisLine={false} tickLine={false} width={52}/>
                  <Tooltip content={<TT/>}/><Legend wrapperStyle={{fontSize:12,fontWeight:700}}/>
                  <Line type="monotone" dataKey="Ingresos" stroke="#4D9B6F" strokeWidth={2.5} dot={{r:5,fill:'#4D9B6F'}}/>
                  <Line type="monotone" dataKey="Gastos" stroke="#E07B39" strokeWidth={2.5} dot={{r:5,fill:'#E07B39'}}/>
                </LineChart>
              </ResponsiveContainer>
            </Card>
          </div>
        )}

        {/* ── INGRESOS & AHORROS ── */}
        {tab==='dinero'&&(
          <div style={{display:'flex',flexDirection:'column',gap:14}} className="fade">
            <div style={{display:'flex',gap:6}}>
              {[['ingresos','💰 Ingresos'],['ahorros','🐷 Ahorros & Inversiones']].map(([k,l])=>(
                <button key={k} className={`pill-btn${stab===k?' on':''}`} onClick={()=>setStab(k)}>{l}</button>
              ))}
            </div>
            {stab==='ingresos'&&(
              <div style={{display:'flex',flexDirection:'column',gap:14}}>
                <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
                  {meses.map(m=>{const i=ipm[m]||0,g=spm[m]?.total||0,b=i-g;return(
                    <div key={m} style={{flex:1,minWidth:128,background:'#FFFAF5',borderRadius:16,padding:'12px 14px',border:'1px solid #EDD8C0'}}>
                      <div style={{fontSize:11,color:'#C0A898',fontWeight:800,marginBottom:4}}>{mL(m)}</div>
                      <div style={{fontSize:17,fontWeight:900,color:'#3D7F58'}}>{$c(i)}</div>
                      <div style={{fontSize:11,color:'#C04040',marginTop:2,fontWeight:700}}>− {$c(g)}</div>
                      <div style={{fontSize:13,fontWeight:900,color:b>=0?'#3D7F58':'#C04040',marginTop:3}}>{b>=0?'+':''}{$c(b)}</div>
                    </div>
                  );})}
                </div>
                <Card style={{padding:0,overflow:'hidden'}}>
                  <div style={{padding:'12px 18px',background:'#EDFAF2',borderBottom:'1px solid #C8E8D8',fontSize:13,fontWeight:900,color:'#2D6848'}}>💼 Detalle de ingresos</div>
                  {ingresos.map((i,idx)=>(
                    <div key={idx} className="row">
                      <span style={{fontSize:18}}>{i.categoria==='Sueldo'?'💼':'💵'}</span>
                      <div style={{width:66,fontSize:11,color:'#C0A898',fontWeight:700,flexShrink:0}}>{ml(i.mes)}</div>
                      <div style={{flex:1,fontSize:13,fontWeight:700,textTransform:'capitalize'}}>{i.concepto}</div>
                      <Chip label={i.categoria} color={i.categoria==='Sueldo'?'#4D9B6F':'#30A898'}/>
                      <div style={{fontSize:13,fontWeight:900,color:'#3D7F58',marginLeft:8,whiteSpace:'nowrap'}}>{$f(i.monto)}</div>
                    </div>
                  ))}
                  <div style={{padding:'10px 18px',borderTop:'1px solid #EDD8C0',background:'#F8FAF5',display:'flex',justifyContent:'space-between'}}>
                    <span style={{fontSize:12,color:'#C0A898',fontWeight:700}}>Total anual 2026</span>
                    <span style={{fontSize:16,fontWeight:900,color:'#3D7F58'}}>{$f(ingresos.reduce((s,i)=>s+i.monto,0))}</span>
                  </div>
                </Card>
              </div>
            )}
            {stab==='ahorros'&&(
              <div style={{display:'flex',flexDirection:'column',gap:14}}>
                <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
                  <Stat icon="🐷" label="Cartera ARS" value={$c(apm[ulM]?.totalARS||0)} sub={`al ${mL(ulM)}`} color='#7B5EA7' bg='#F5EEFF'/>
                  <Stat icon="💵" label="USD total" value={`U$D ${(apm[ulM]?.totalUSD||0).toFixed(0)}`} sub="último mes" color='#5B87C8' bg='#EEF2FB'/>
                  <Stat icon="🌐" label="Consolidado ARS" value={$c(apm[ulM]?.totalConsolidado||0)} sub={`TC $${TC_MES[ulM]?.toLocaleString('es-AR')||'—'}`} color='#3D7F58' bg='#EDFAF2'/>
                  <Stat icon="📈" label="Acciones" value={$c(apm[ulM]?.byTipo?.['Acciones']||0)} sub="cartera bolsa" color='#E07B39' bg='#FEF5EE'/>
                </div>
                <Card>
                  <div style={{fontSize:13,fontWeight:900,color:'#B07030',marginBottom:12}}>📈 Evolución cartera</div>
                  <ResponsiveContainer width="100%" height={185}>
                    <AreaChart data={cAhMes}>
                      <defs>
                        <linearGradient id="gc" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#7B5EA7" stopOpacity={0.3}/><stop offset="95%" stopColor="#7B5EA7" stopOpacity={0}/></linearGradient>
                        <linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#4D9B6F" stopOpacity={0.2}/><stop offset="95%" stopColor="#4D9B6F" stopOpacity={0}/></linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F0E0CC"/>
                      <XAxis dataKey="name" tick={{fontSize:12,fill:'#B09070',fontWeight:700}} axisLine={false} tickLine={false}/>
                      <YAxis tickFormatter={v=>$c(v)} tick={{fontSize:10,fill:'#B09070'}} axisLine={false} tickLine={false} width={58}/>
                      <Tooltip content={<TT/>}/><Legend wrapperStyle={{fontSize:12,fontWeight:700}}/>
                      <Area type="monotone" dataKey="Consolidado" stroke="#7B5EA7" strokeWidth={2.5} fill="url(#gc)" dot={{r:5,fill:'#7B5EA7',strokeWidth:0}} name="Consolidado ARS eq."/>
                      <Area type="monotone" dataKey="ARS" stroke="#4D9B6F" strokeWidth={2} fill="url(#ga)" dot={{r:4,fill:'#4D9B6F',strokeWidth:0}} name="Solo ARS"/>
                    </AreaChart>
                  </ResponsiveContainer>
                </Card>
                <div style={{display:'flex',gap:12,flexWrap:'wrap'}}>
                  <Card style={{flex:1,minWidth:240}}>
                    <div style={{fontSize:13,fontWeight:900,color:'#B07030',marginBottom:10}}>🍩 Por tipo — {mL(ulM)}</div>
                    <ResponsiveContainer width="100%" height={195}>
                      <PieChart>
                        <Pie data={cAhPie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={75} innerRadius={30}>
                          {cAhPie.map((e,i)=><Cell key={i} fill={TC_CLR[e.name]||'#8A8F9A'}/>)}
                        </Pie>
                        <Tooltip formatter={v=>$f(v)} contentStyle={{background:'#FFFAF5',border:'1px solid #EDD8C0',borderRadius:10,fontSize:12}}/>
                        <Legend iconSize={9} wrapperStyle={{fontSize:11,fontWeight:600}}/>
                      </PieChart>
                    </ResponsiveContainer>
                  </Card>
                  <Card style={{flex:1,minWidth:240,padding:0,overflow:'hidden'}}>
                    <div style={{padding:'12px 16px',fontSize:13,fontWeight:900,color:'#B07030',borderBottom:'1px solid #EDD8C0',background:'#FFF8F0'}}>📊 Variación vs mes anterior</div>
                    <div style={{maxHeight:210,overflowY:'auto'}}>
                      {Object.keys(apm).sort().reverse().slice(0,1).map(mesActual=>{
                        const mesPrev=Object.keys(apm).sort().reverse()[1];
                        return(apm[mesActual]?.items||[]).filter(a=>a.moneda==='ARS').map(a=>{
                          const prev=(apm[mesPrev]?.items||[]).find(p=>p.instrumento===a.instrumento&&p.moneda==='ARS');
                          const diff=prev?((a.monto-prev.monto)/prev.monto)*100:null;
                          return(
                            <div key={a.id} className="row">
                              <span style={{fontSize:16}}>{TI[a.tipo]||'💰'}</span>
                              <div style={{flex:1,fontSize:12,fontWeight:700}}>{a.instrumento}</div>
                              <div style={{fontSize:12,fontWeight:900,color:'#7B5EA7',whiteSpace:'nowrap'}}>{$f(a.monto)}</div>
                              {diff!==null&&<div style={{fontSize:11,fontWeight:800,color:diff>=0?'#3D7F58':'#C04040',minWidth:48,textAlign:'right'}}>{pct(diff)}</div>}
                            </div>
                          );
                        });
                      })}
                    </div>
                  </Card>
                </div>
                {Object.keys(apm).sort().reverse().map(mes=>{
                  const items=apm[mes]?.items||[];if(!items.length)return null;
                  return(
                    <Card key={mes} style={{padding:0,overflow:'hidden'}}>
                      <div style={{padding:'12px 18px',background:'linear-gradient(90deg,#F5EEFF,#FFFAF5)',borderBottom:'1px solid #E0D0EE',display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:8}}>
                        <span style={{fontWeight:900,color:'#7B5EA7',fontSize:14}}>🗓️ {mL(mes)}</span>
                        <div style={{display:'flex',gap:14}}>
                          <div style={{textAlign:'right'}}><div style={{fontSize:10,color:'#B0A0C8',fontWeight:700}}>ARS</div><div style={{fontSize:13,fontWeight:800,color:'#7B5EA7'}}>{$f(apm[mes]?.totalARS||0)}</div></div>
                          {(apm[mes]?.totalUSD||0)>0&&<div style={{textAlign:'right'}}><div style={{fontSize:10,color:'#B0A0C8',fontWeight:700}}>USD</div><div style={{fontSize:13,fontWeight:800,color:'#5B87C8'}}>U$D {(apm[mes]?.totalUSD||0).toFixed(2)}</div></div>}
                          <div style={{textAlign:'right'}}><div style={{fontSize:10,color:'#B0A0C8',fontWeight:700}}>CONSOLIDADO</div><div style={{fontSize:13,fontWeight:900,color:'#3D7F58'}}>{$f(apm[mes]?.totalConsolidado||0)}</div></div>
                        </div>
                      </div>
                      {items.map((a,i)=>(
                        <div key={i} className="row">
                          <span style={{fontSize:18,flexShrink:0}}>{TI[a.tipo]||'💰'}</span>
                          <div style={{flex:1,fontSize:13,fontWeight:700}}>{a.instrumento}</div>
                          <Chip label={a.tipo} color={TC_CLR[a.tipo]||'#8A8F9A'}/>
                          <div style={{fontSize:13,fontWeight:900,color:a.moneda==='USD'?'#5B87C8':'#7B5EA7',marginLeft:8,minWidth:110,textAlign:'right'}}>
                            {a.moneda==='USD'?`U$D ${parseFloat(a.monto).toFixed(2)}`:$f(a.monto)}
                          </div>
                          <button className="xbtn" onClick={()=>delA(a.id||'')} title="Solo entradas nuevas">×</button>
                        </div>
                      ))}
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
