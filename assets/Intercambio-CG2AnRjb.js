import{n as e}from"./rolldown-runtime-Dl_DZoUm.js";import{F as t,V as n,h as se,l as i,o,r as a,v as s,y as c}from"./comunes-DxC4atam.js";import{N,O,c as d,i as f,l,m,n as h,r as k,s as _,t as v,u}from"./piezas-D3kCv5XG.js";import{B,L,M,U,q}from"./index-CradDg6o.js";import{n as T,o as E,r as D,t as y}from"./series-BcEPgfO2.js";import{g,p,r as j,s as S}from"./calculo-8qt9ZSWL.js";var A=e(n(),1),P=Uint32Array.from({length:256},(e,t)=>{let n=t;for(let e=0;e<8;e++)n=n&1?0xedb88320^n>>>1:n>>>1;return n>>>0});function ee(e){let t=0xffffffff;for(let n of e)t=P[(t^n)&255]^t>>>8;return(t^0xffffffff)>>>0}function F(e,t){let n=new DataView(new ArrayBuffer(e));for(let[e,r,i]of t)r===2?n.setUint16(e,i,!0):n.setUint32(e,i,!0);return new Uint8Array(n.buffer)}var I=2048,x=33;function te(e){let t=new TextEncoder,n=[],r=[],i=0;for(let[o,a]of Object.entries(e)){let e=t.encode(o),s=t.encode(a),c=ee(s),N=F(30,[[0,4,67324752],[4,2,20],[6,2,I],[12,2,x],[14,4,c],[18,4,s.length],[22,4,s.length],[26,2,e.length]]);r.push(F(46,[[0,4,33639248],[4,2,20],[6,2,20],[8,2,I],[14,2,x],[16,4,c],[20,4,s.length],[24,4,s.length],[28,2,e.length],[42,4,i]]),e),n.push(N,e,s),i+=N.length+e.length+s.length}let o=r.reduce((e,t)=>e+t.length,0),a=Object.keys(e).length,s=F(22,[[0,4,0x6054b50],[8,2,a],[10,2,a],[12,4,o],[16,4,i]]),c=new Uint8Array(i+o+s.length),N=0;for(let e of[...n,...r,s])c.set(e,N),N+=e.length;return c}var R=`from hms.model.JythonHms import OpenProject, Compute, Exit
from hec.heclib.dss import HecDss
from hec.heclib.util import HecTime
from hec.io import TimeSeriesContainer, PairedDataContainer
import os, sys, traceback

CARPETA = os.environ.get("CARPETA_PROYECTO", "").rstrip("\\\\/ ")
PROYECTO = "@PROYECTO@"
MESES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]


def minuto(texto):
    h = HecTime(HecTime.MINUTE_INCREMENT)
    h.set("%s%s%s" % (texto[8:10], MESES[int(texto[5:7]) - 1], texto[0:4]), texto[11:13] + texto[14:16])
    return h.value()


def filas(nombre):
    f = open(os.path.join(CARPETA, "datos", nombre))
    lineas = [x.strip().split(",") for x in f.read().splitlines() if x.strip()]
    f.close()
    return lineas


def cargar():
    dss = HecDss.open(os.path.join(CARPETA, PROYECTO + ".dss"))
    for archivo, ruta, unidad, tipo in [x for x in filas("series.csv")[1:]]:
        datos = filas(archivo)[1:]
        tiempos = [minuto(x[0]) for x in datos]
        c = TimeSeriesContainer()
        c.fullName = ruta
        c.interval = tiempos[1] - tiempos[0]
        c.times = tiempos
        c.values = [float(x[1]) for x in datos]
        c.numberValues = len(datos)
        c.units = unidad
        c.type = tipo
        dss.put(c)
    for archivo, ruta, ux, uy in [x for x in filas("tablas.csv")[1:]]:
        datos = filas(archivo)[1:]
        p = PairedDataContainer()
        p.fullName = ruta
        p.xOrdinates = [float(x[0]) for x in datos]
        p.yOrdinates = [[float(x[1]) for x in datos]]
        p.numberCurves = 1
        p.numberOrdinates = len(datos)
        p.xunits = ux
        p.yunits = uy
        p.xtype = "UNT"
        p.ytype = "UNT"
        dss.put(p)
    dss.done()


def exportar():
    dss = HecDss.open(os.path.join(CARPETA, "Simulacion.dss"))
    vistas = {}
    for ruta in dss.getCatalogedPathnames():
        partes = ruta.split("/")
        if partes[3] in ("FLOW", "ELEVATION", "STORAGE"):
            vistas[partes[2] + "|" + partes[3]] = ruta
    claves = vistas.keys()
    claves.sort()
    columnas = [dss.get(vistas[k], True) for k in claves]
    f = open(os.path.join(CARPETA, "resultados_hms.csv"), "w")
    f.write("fecha," + ",".join(claves) + "\\n")
    base = columnas[0]
    for i in range(base.numberValues):
        h = HecTime(HecTime.MINUTE_INCREMENT)
        h.set(base.times[i])
        fecha = "%04d-%02d-%02d %02d:%02d" % (h.year(), h.month(), h.day(), h.hour(), h.minute())
        f.write(fecha + "," + ",".join([repr(float(c.values[i])) for c in columnas]) + "\\n")
    f.close()
    dss.done()


codigo = 1
try:
    cargar()
    OpenProject(PROYECTO, CARPETA)
    Compute("Simulacion")
    exportar()
    print("LISTO: resultados_hms.csv")
    codigo = 0
except:
    traceback.print_exc()
Exit(codigo)
`,z=`@echo off
setlocal
set "CARPETA_PROYECTO=%~dp0"
if "%CARPETA_PROYECTO:~-1%"=="\\" set "CARPETA_PROYECTO=%CARPETA_PROYECTO:~0,-1%"
if not defined HMS_HOME set "HMS_HOME=C:\\Program Files\\HEC\\HEC-HMS\\4.14"
if not exist "%HMS_HOME%\\HEC-HMS.cmd" (
  echo No se encontro HEC-HMS en "%HMS_HOME%". Defina la variable HMS_HOME con su carpeta de instalacion.
  pause
  exit /b 1
)
cd /d "%HMS_HOME%"
call HEC-HMS.cmd -s "%CARPETA_PROYECTO%\\ejecutar_hms.py"
echo Si termino bien, el archivo resultados_hms.csv queda en "%CARPETA_PROYECTO%".
pause
`,b=`#!/bin/bash
set -e
export CARPETA_PROYECTO="$(cd "$(dirname "$0")" && pwd)"
H="\${HMS_HOME:?Defina HMS_HOME con la carpeta de HEC-HMS 4.14}"
export LD_LIBRARY_PATH="$H/bin:$H/bin/gdal:$H/bin/javaHeclib" GDAL_DATA="$H/bin/gdal/gdal-data" PROJ_LIB="$H/bin/gdal/proj"
cd "$H"
exec jre/bin/java -Djava.awt.headless=true -Djava.library.path="$H/bin:$H/bin/gdal:$H/bin/javaHeclib" -classpath "$H/*:$H/lib/*:$H/lib/hec/*" hms.Hms -s "$CARPETA_PROYECTO/ejecutar_hms.py"
`,V=[`January`,`February`,`March`,`April`,`May`,`June`,`July`,`August`,`September`,`October`,`November`,`December`],H=[1,2,3,4,5,6,10,15,20,30,60,120,180,240,360,480,720,1440];function C(e){return String(e).normalize(`NFD`).replace(/[\u0300-\u036f]/g,``).replace(/[^A-Za-z0-9 _-]/g,` `).replace(/\s+/g,` `).trim().slice(0,48)||`elemento`}var W=e=>`${+e.slice(8,10)} ${V[e.slice(5,7)-1]} ${e.slice(0,4)}`,G=e=>e.slice(11,16),ne=e=>e<60?`${e}MIN`:e<1440?`${e/60}HOUR`:`1DAY`,K=e=>String(+Number(e).toFixed(6));function w(e,t){return`${e}
${t.filter(Boolean).map(e=>`     ${e}`).join(`
`)}
End:

`}function J(e,t,n,r,i,o){return w(`Table: ${e}`,[`Table Type: ${t}`,`X-Units: ${n}`,`Y-Units: ${r}`,`Use External DSS File: NO`,`DSS File: ${o}.dss`,`Pathname: ${i}`,`Interpolation: Linear Interpolation`])}var Y=(e,t,n)=>`${e},${t}
${n.map(e=>e.join(`,`)).join(`
`)}
`;function X({central:e,armada:t,t:n,nivelInicial:r,caudalEntrada:i=null,cuenca:o=null,lluvia:a=null,caudales:s={},turbinar:c=!1}){let O=Math.round(q(n)*60);if(!H.includes(O))throw Error(`HEC-HMS no admite un paso de ${O} min.`);let d=C(e.id).replace(/[ -]/g,`_`),f=new Map,l=e=>{if(f.has(e))return f.get(e);let t=C(e),n=t;for(let e=2;[...f.values()].includes(n);e++)n=`${t} ${e}`;return f.set(e,n),n},m=ne(O),h=!!(o&&a),k=h?o.salida:`Embalse`,_=h&&o.elementos.some(e=>e.metodo===`cunge`)?L(o,{t:n,lluvia:a,caudales:s}).elementos:null,v=h?o.elementos.filter(e=>e.nombre!==k).map(e=>e.metodo===`cunge`?{...e,caudalIndice:M(_[e.nombre].entrada)}:e):[{nombre:`Afluente`,tipo:`fuente`,aguasAbajo:k}],u=[],B={},U=w(`Gage Manager: ${d}`,[`Version: 4.14`,`Filepath Separator: /`]),T=(e,t,r,i,o,a)=>{let s=`//${e.toUpperCase()}/${r}//${m}/DATO/`,c=`serie_${u.length+1}.csv`;B[`datos/${c}`]=Y(`fecha`,`valor`,n.map((e,t)=>[e,K(a[t])])),u.push([c,s,i,o]),U+=function(e,t,n,r,i){return w(`Gage: ${e}`,[`Gage Type: ${t}`,`Reference Height Units: Meters`,`Reference Height: 10.0`,`Data Source Type: External DSS`,`Filename: ${r}.dss`,`Pathname: ${n}`,`Variant: Variant-1`,`  Start Time: ${W(i[0])}, ${G(i[0])}`,`  End Time: ${W(i[i.length-1])}, ${G(i[i.length-1])}`,`End Variant: Variant-1`])}(e,t,s,d,n)},E=h?[...new Set(v.filter(e=>e.tipo===`subcuenca`).map(e=>e.lluvia||`lluvia`))]:[],D=e=>C(`Pluvio ${e}`);E.forEach(e=>T(D(e),`Precipitation`,`PRECIP-INC`,`MM`,`PER-CUM`,a[e].map((e,t)=>t===0?0:e||0))),v.filter(e=>e.tipo===`fuente`).forEach(e=>T(l(e.nombre),`Flow`,`FLOW`,`M3/S`,`INST-VAL`,h?s[e.serie||e.nombre]:i));let y=N(e,t,{turbinar:c}),g=`//NIVEL-VOLUMEN/ELEVATION-STORAGE///TABLE/`,p=`//VOLUMEN-DESCARGA/STORAGE-FLOW///TABLE/`;B[`datos/nivel_volumen.csv`]=Y(`nivel_m`,`volumen_miles_m3`,y.map(e=>[K(e.nivel),K(e.volumen*1e3)])),B[`datos/volumen_descarga.csv`]=Y(`volumen_miles_m3`,`descarga_m3s`,y.map(e=>[K(e.volumen*1e3),K(e.total)])),B[`datos/series.csv`]=`archivo,ruta,unidad,tipo
${u.map(e=>e.join(`,`)).join(`
`)}
`,B[`datos/tablas.csv`]=`archivo,ruta,unidad_x,unidad_y
nivel_volumen.csv,${g},M,THOU M3
volumen_descarga.csv,${p},THOU M3,M3/S
`;let j={[`${d}.hms`]:w(`Project: ${d}`,[`Description: ${C(e.nombre)}`,`Version: 4.14`,`Filepath Separator: /`,`DSS File Name: ${d}.dss`,`Time Zone ID: America/Bogota`])+w(`Precipitation: Lluvia`,[`Filename: Lluvia.met`])+w(`Basin: Sistema`,[`Filename: Sistema.basin`])+w(`Control: Periodo`,[`FileName: Periodo.control`]),"Periodo.control":w(`Control: Periodo`,[`Version: 4.14`,`Time Zone ID: America/Bogota`,`Start Date: ${W(n[0])}`,`Start Time: ${G(n[0])}`,`End Date: ${W(n[n.length-1])}`,`End Time: ${G(n[n.length-1])}`,`Time Interval: ${O}`]),"Lluvia.met":w(`Meteorology: Lluvia`,[`Version: 4.14`,`Unit System: Metric`,`Set Missing Data to Default: Yes`,`Precipitation Method: ${h&&E.length?`Specified Average`:`None`}`,`Snowmelt Method: None`,`Evapotranspiration Method: No Evapotranspiration`,`Use Basin Model: Sistema`])+(E.length?w(`Precip Method Parameters: Specified Average`,[`Allow Depth Override: No`])+v.filter(e=>e.tipo===`subcuenca`).map(e=>w(`Subbasin: ${l(e.nombre)}`,[`Gage: ${D(e.lluvia||`lluvia`)}`])).join(``):``),[`${d}.gage`]:U,[`${d}.pdata`]:w(`Paired Data Manager: ${d}`,[`Version: 4.14`,`Filepath Separator: /`])+J(`Nivel-Volumen`,`Elevation-Storage`,`M`,`THOU M3`,g,d)+J(`Volumen-Descarga`,`Storage-Outflow`,`THOU M3`,`M3/S`,p,d),[`${d}.run`]:w(`Run: Simulacion`,[`Log File: Simulacion.log`,`DSS File: Simulacion.dss`,`Basin: Sistema`,`Precip: Lluvia`,`Control: Periodo`,`Time-Series Output: Save All`]),"Sistema.basin":w(`Basin: Sistema`,[`Version: 4.14`,`Filepath Separator: /`,`Unit System: Metric`,`Missing Flow To Zero: No`,`Enable Flow Ratio: No`,`Compute Local Flow At Junctions: No`,`Enable Sediment Routing: No`])+v.map((e,t)=>function(e,t,n){let r=[`Canvas X: ${t%6*1e3}`,`Canvas Y: ${5e3-1e3*Math.floor(t/2)}`],i=e.aguasAbajo?`Downstream: ${n(e.aguasAbajo)}`:null;if(e.tipo===`subcuenca`){let t=e.base?[`Baseflow: Recession`,`Recession Factor: ${K(e.base.recesion)}`,`Initial Baseflow: ${K(e.base.inicial)}`,`Threshold Flow to Peak Ratio: ${K(e.base.umbralPico||0)}`]:[`Baseflow: None`];return w(`Subbasin: ${n(e.nombre)}`,[...r,`Area: ${K(e.areaKm2)}`,i,`Canopy: None`,`Surface: None`,...function(e){let t=`Percent Impervious Area: ${K(e.impermeablePct||0)}`;return e.perdidas===`inicial_constante`?[`LossRate: Initial+Constant`,t,`Initial Loss: ${K(e.perdidaInicialMm)}`,`Constant Loss Rate: ${K(e.perdidaConstanteMmH)}`]:e.perdidas===`green_ampt`?[`LossRate: Green and Ampt`,t,`Initial Content: 0.1`,`Saturated Content: ${K(.1+e.deficit)}`,`Wetting Front Suction: ${K(e.succionMm)}`,`Hydraulic Conductivity: ${K(e.conductividadMmH)}`]:[`LossRate: SCS`,t,`Curve Number: ${K(e.cn)}`,e.abstraccionInicial==null?null:`Initial Abstraction: ${K(e.abstraccionInicial)}`]}(e),...function(e){return e.transformacion===`clark`?[`Transform: Clark`,`Clark Method: Specified`,`Time of Concentration: ${K(e.tcH)}`,`Storage Coefficient: ${K(e.almacenH)}`,`Time Area Method: Default`]:[`Transform: SCS`,`Lag: ${K(e.retardoMin)}`,`Unitgraph Type: STANDARD`]}(e),...t])}return e.tipo===`tramo`?w(`Reach: ${n(e.nombre)}`,[...r,`From Canvas X: ${t%6*1e3}`,`From Canvas Y: ${6e3-1e3*Math.floor(t/2)}`,i,...e.metodo===`retardo`?[`Route: Lag`,`Initial Variable: Combined Inflow`,`Lag: ${K(e.retardoMin)}`]:e.metodo===`cunge`?[`Route: Muskingum Cunge`,`Channel: ${e.talud>0?`Trapezoid`:`Rectangle`}`,`Length: ${K(e.longitudM)}`,`Energy Slope: ${K(e.pendiente)}`,`Mannings n: ${K(e.n)}`,`Bottom Width: ${K(e.ancho)}`,`Width: ${K(e.ancho)}`,e.talud>0?`Side Slope: ${K(e.talud)}`:null,`Initial Variable: Combined Inflow`,`Space-Time Method: Automatic DX and DT`,`Index Parameter Type: Index Flow`,`Index Flow: ${K(e.caudalIndice)}`]:[`Route: Muskingum`,`Initial Variable: Combined Inflow`,`Muskingum K: ${K(e.k)}`,`Muskingum x: ${K(e.x)}`,`Muskingum Steps: ${e.pasos||1}`],`Channel Loss: None`]):e.tipo===`fuente`?w(`Source: ${n(e.nombre)}`,[...r,i,`Flow Gage: ${n(e.nombre)}`]):w(`Junction: ${n(e.nombre)}`,[...r,i])}(e,t,l)).join(``)+w(`Reservoir: ${l(k)}`,[`Canvas X: 2500`,`Canvas Y: 0`,`Route: Modified Puls`,`Routing Curve: Elevation-Storage-Outflow`,`Initial Elevation: ${K(r)}`,`Elevation-Storage Table: Nivel-Volumen`,`Storage-Outflow Table: Volumen-Descarga`])},S=Object.fromEntries(Object.entries(j).map(([e,t])=>[e,t.replace(/\n/g,`\r
`)]));return{proyecto:d,embalse:l(k),nombres:Object.fromEntries(f),archivos:{...S,...B,"ejecutar_hms.py":R.replace(`@PROYECTO@`,d),"ejecutar_windows.bat":z.replace(/\n/g,`\r
`),"ejecutar_linux.sh":b,"LEEME.txt":[`Proyecto HEC-HMS 4.14 de «${e.nombre}», generado por el Simulador de crecientes.`,``,`1. Instale HEC-HMS 4.14 (gratuito, página de HEC del Cuerpo de Ingenieros de EE. UU.).`,`2. En Windows, abra ejecutar_windows.bat. En Linux, defina HMS_HOME y ejecute: bash ejecutar_linux.sh`,`   El guion crea la base DSS con los datos de la carpeta «datos», corre la simulación y escribe resultados_hms.csv.`,`3. Después puede abrir ${d}.hms en HEC-HMS y revisar o cambiar el modelo.`,`4. En la app, módulo «Intercambio con HEC», cargue resultados_hms.csv para comparar.`,``,`El embalse usa Puls modificado con las tablas nivel-volumen y volumen-descarga. La descarga corresponde a todas las obras abiertas:`,`no incluye las reglas de operación. Para comparar, elija en la app la operación «Descarga libre».`,``].join(`\r
`)}}}var re=R.replace(`    OpenProject(PROYECTO, CARPETA)
    Compute("Simulacion")
    exportar()
    print("LISTO: resultados_hms.csv")`,`    print("LISTO: " + PROYECTO + ".dss")`),Z=e=>`${String(Math.floor(e)).padStart(2,`0`)}:${String(Math.round(e%1*60)).padStart(2,`0`)}`;function ie({central:e,armada:t,politica:n,corrida:r,aporteControl:i=0}){let o=`${C(e.id).replace(/[ -]/g,`_`)}_series`,a=Math.round(q(r.t)*60),s=a<60?`${a}MIN`:a<1440?`${a/60}HOUR`:`1DAY`,c=C(e.nombre).toUpperCase(),O=[[`entrada.csv`,`//${c}/FLOW-IN//${s}/SIMULADOR/`,`M3/S`,r.qIn],[`salida.csv`,`//${c}/FLOW-OUT//${s}/SIMULADOR/`,`M3/S`,r.qOut],[`nivel.csv`,`//${c}/ELEV//${s}/SIMULADOR/`,`M`,r.nivel]],d=N(e,t),f=Object.fromEntries(O.map(([e,,,t])=>[`datos/${e}`,D(r.t,[{nombre:`valor`,valores:t}],4)]));return f[`datos/series.csv`]=`archivo,ruta,unidad,tipo
${O.map(([e,t,n])=>`${e},${t},${n},INST-VAL`).join(`
`)}
`,f[`datos/tablas.csv`]=`archivo,ruta,unidad_x,unidad_y
`,f[`datos_fisicos_embalse.csv`]=`nivel_m,volumen_miles_m3,${t.descargas.map(e=>C(e.nombre).replace(/ /g,`_`)).join(`,`)}
${d.map(e=>[e.nivel,+(e.volumen*1e3).toFixed(3),...e.obras.map(e=>+e.toFixed(3))].join(`,`)).join(`
`)}
`,f[`ejecutar_hms.py`]=re.replace(`@PROYECTO@`,o),f[`crear_dss_windows.bat`]=z.replace(`resultados_hms.csv`,`${o}.dss`).replace(/\n/g,`\r
`),f[`crear_dss_linux.sh`]=b,f[`LEEME.txt`]=[`Datos para HEC-ResSim o HEC-RAS, generados por el Simulador de crecientes.`,``,`1. Ejecute crear_dss_windows.bat (usa HEC-HMS 4.14 para escribir ${o}.dss con la entrada, la salida y el nivel).`,`2. En HEC-ResSim, cree el embalse con datos_fisicos_embalse.csv y asigne la serie FLOW-IN del DSS como caudal de entrada.`,`3. Escriba en el editor de operación las zonas y reglas de abajo, en el mismo orden de prioridad.`,`4. Corra ResSim, exporte salida y nivel a CSV desde HEC-DSSVue y cárguelos en «Intercambio con HEC» para comparar.`,`En HEC-RAS, use FLOW-OUT como hidrograma de la frontera de aguas arriba.`,``,`OPERACIÓN`,...n.tipo===`reglas`?function(e,t,n){let r=[`Central: ${e.nombre}`,`Curva guía: ${typeof t.guia==`number`?`${t.guia} m todo el año`:t.guia.map(([e,t])=>`${e}: ${t} m`).join(`; `)}`,`Horas para volver a la guía: ${t.horizonteH}`,...n?[`Aporte del río hasta el punto de control, que se descuenta del caudal máximo aguas abajo: ${n} m³/s`]:[],``];return[...t.zonas].sort((e,t)=>t.desde-e.desde).forEach((e,t)=>{r.push(`Zona ${t+1}: ${e.nombre} (${e.desde<-1e8?`hasta el fondo`:`desde ${e.desde} m`})`),e.reglas.forEach((e,t)=>{var n;return r.push(`  Prioridad ${t+1}: ${B[e.tipo].nombre}${e.valor==null?``:` = ${e.valor} ${B[e.tipo].unidad}`}${e.horas?`, de ${Z(e.horas[0])} a ${Z(e.horas[1])}`:``}${(n=e.periodos)!=null&&n.length?` (${U(e)})`:``}`)}),r.push(``)}),r}(e,n,i):[`Operación simulada: ${n.tipo===`libre`?`descarga libre`:`maniobra fija`}`]].join(`\r
`),{proyecto:o,archivos:f}}var Q=t(),$=[[`salida`,`Salida del embalse`,`m³/s`,`qOut`],[`nivel`,`Nivel del embalse`,`m`,`nivel`],[`entrada`,`Entrada al embalse`,`m³/s`,`qIn`]],ae={salida:[/\|FLOW$/i,/FLOW-OUT|OUTFLOW|SALIDA|DESCARGA/i],nivel:[/ELEV|STAGE|NIVEL/i],entrada:[/FLOW-IN|INFLOW|ENTRADA|AFLUENTE/i]};function oe({T:e,corrida:t,embalse:n}){let[r,o]=A.useState(null),[a,N]=A.useState(`salida`),[O,l]=A.useState(null),[m,k]=A.useState(null),B=$.find(e=>e[0]===a),L=r&&(O||function(e,t,n){let r=t.filter(e=>n&&e.nombre.startsWith(`${n}|`));for(let n of[r,t])for(let t of ae[e]){let e=n.find(e=>t.test(e.nombre));if(e)return e.nombre}return t[0].nombre}(a,r.columnas,n)),M=A.useMemo(()=>{var e;if(!r||!t)return null;let n=(e=r.columnas.find(e=>e.nombre===L))==null?void 0:e.valores,i=y(r.t,n||[],t.t);try{return{externa:i,...T(i,t[B[3]])}}catch(e){return{error:`${e.message} El archivo va de ${r.t[0]} a ${r.t[r.t.length-1]} y el estudio de ${t.t[0]} a ${t.t[t.t.length-1]}.`}}},[r,t,L,B]);return Q.jsxs(i,{T:e,titulo:`Comparar con un resultado de HEC`,ampliable:!1,children:[Q.jsx(d,{T:e,children:`Cargue «resultados_hms.csv» o un CSV exportado de HEC-DSSVue, HEC-ResSim o HEC-RAS: la primera columna con la fecha y las demás con los valores en unidades métricas.`}),Q.jsxs(f,{children:[Q.jsx(v,{T:e,rotulo:r?`Cambiar archivo`:`Cargar resultados`,acepta:`.csv,.txt,text/csv`,onTexto:(e,t)=>{try{o({nombre:t,...E(e)}),l(null),k(null)}catch(e){k(e.message)}},onError:k}),r&&Q.jsx(_,{T:e,rotulo:`Variable del estudio`,valor:a,onChange:e=>{N(e),l(null)},opciones:$.map(e=>[e[0],e[1]])}),r&&Q.jsx(_,{T:e,rotulo:`Columna del archivo`,valor:L,onChange:l,opciones:r.columnas.map(e=>[e.nombre,e.nombre])})]}),m&&Q.jsx(h,{T:e,tipo:`critico`,children:m}),r==null?void 0:r.avisos.map(t=>Q.jsx(h,{T:e,children:t},t)),(M==null?void 0:M.error)&&Q.jsx(h,{T:e,children:M.error}),M&&!M.error&&Q.jsxs(Q.Fragment,{children:[Q.jsx(u,{T:e,columnas:[`Medida`,`Valor`],filas:[{clave:`nse`,celdas:[`Eficiencia de Nash-Sutcliffe (1 es igual)`,M.nse==null?`sin variación`:c(M.nse,4)]},{clave:`max`,celdas:[`Diferencia máxima`,`${c(M.errorMax,3)} ${B[2]}`]},{clave:`rmse`,celdas:[`Error medio cuadrático`,`${c(M.rmse,3)} ${B[2]}`]},{clave:`pico`,celdas:[`Máximo en HEC y en la app`,`${c(M.picoReferencia,2)} y ${c(M.picoModelo,2)} ${B[2]}`]},{clave:`desfase`,celdas:[`Desfase del máximo`,`${c(M.desfasePasos*t.dtH,2)} h`]}]}),Q.jsx(se,{T:e,x:t.t,unidad:B[2],ejeY:B[2],decimales:2,nombreArchivo:`comparacion_hec`,series:[{nombre:r.nombre,datos:M.externa,color:s(e,0),ancho:3},{nombre:`Este estudio`,datos:t[B[3]],color:s(e,2),dash:!0}]})]})]})}function r({T:e,externasDe:t=()=>[]}){let{central:n,estudio:r}=O(),s=t(n.id),{e:c,entrada:N,corrida:f,error:_}=A.useMemo(()=>S(n,r,s),[n,r,s]),[v,B]=A.useState(null),L=c.fuente===`cuenca`&&c.factor===1,M=()=>{let e={central:n,armada:c.armada,t:N.t,nivelInicial:c.nivelInicial,caudalEntrada:f.qIn};if(!L)return X(e);let t=function(e,t){let n=[...new Set(e.cuenca.elementos.filter(e=>e.tipo===`subcuenca`).map(e=>e.lluvia||`lluvia`))],{lluvia:r}=p(e);return Object.fromEntries(n.map(e=>[e,r.slice(0,t.length)]))}(c,N.t),r=Object.fromEntries(c.cuenca.elementos.filter(e=>e.tipo===`fuente`).map(e=>[e.serie||e.nombre,N.t.map(()=>e.caudalConstante||0)]));return X({...e,cuenca:c.cuenca,lluvia:t,caudales:r})},U=(e,t)=>{try{let r=e();m(`${n.id}_${t}.zip`,te(r.archivos),`application/zip`),B(null)}catch(e){B(e.message)}};return Q.jsxs(`div`,{children:[Q.jsx(o,{T:e,id:`datos`,titulo:`Intercambio con HEC`,resumen:`Lleve la central y el estudio a los programas del Centro de Ingeniería Hidrológica (HEC) del Cuerpo de Ingenieros de Estados Unidos, y traiga sus resultados para compararlos con los de la app.`,puntos:[`La app ya calcula por dentro la cuenca, el embalse y el río: este intercambio sirve para contrastar o seguir en HEC.`,`Los programas de HEC se ejecutan en su computador, no dentro de esta página.`,`La app genera archivos que HEC-HMS 4.14 abre y calcula: se comprueba ejecutándolo.`]}),Q.jsx(l,{T:e}),(_||v)&&Q.jsx(h,{T:e,tipo:`critico`,children:_||v}),Q.jsxs(`div`,{className:`itu-2col`,children:[Q.jsxs(i,{T:e,titulo:`HEC-HMS`,ampliable:!1,children:[Q.jsxs(d,{T:e,children:[`Proyecto completo con `,L?`la cuenca, la lluvia`:`el caudal de entrada`,` y el embalse. Trae un guion que lo ejecuta y devuelve los resultados en CSV.`]}),c.operacion!==`libre`&&Q.jsx(h,{T:e,tipo:`neutro`,children:`El proyecto usa todas las obras abiertas. Para comparar, elija «Descarga libre» en el estudio.`}),Q.jsx(k,{T:e,principal:!0,disabled:!f,onClick:()=>U(M,`hec_hms`),children:`Descargar proyecto HEC-HMS`})]}),Q.jsxs(i,{T:e,titulo:`HEC-ResSim y HEC-RAS`,ampliable:!1,children:[Q.jsx(d,{T:e,children:`Entrada, salida y nivel para una base DSS, la tabla física del embalse y las zonas y reglas del estudio escritas en orden de prioridad para copiarlas en ResSim. El DSS se crea con HEC-HMS.`}),Q.jsx(k,{T:e,disabled:!f,onClick:()=>U(()=>ie({central:n,armada:c.armada,politica:g(c),corrida:f,aporteControl:j(c)}),`ressim_ras`),children:`Descargar datos para ResSim y RAS`})]})]}),Q.jsx(oe,{T:e,corrida:f,embalse:L?c.cuenca.salida:`Embalse`},n.id),Q.jsx(a,{T:e,id:`hec-alcance`,titulo:`Qué está integrado y qué no`,contenido:`Alcance real de cada programa`,children:Q.jsx(u,{T:e,izquierda:[0,1,2],columnas:[`Programa`,`Qué hace la app`,`Qué no hace`],filas:[{clave:`hms`,celdas:[`HEC-HMS 4.14`,`Exporta el proyecto, importa la cuenca (.basin) y compara resultados. Probado ejecutando el programa en Linux.`,`No lee tablas ni series de un archivo DSS. No importa otros métodos que los de «Verificación». El lanzador de Windows no se ha probado.`]},{clave:`ressim`,celdas:[`HEC-ResSim`,`Calcula en la página la curva guía, zonas y prioridades, uno o varios embalses en cascada, control aguas abajo y generación mínima. Entrega datos y reglas, y compara resultados en CSV.`,`No crea el proyecto de ResSim: las zonas y reglas se copian a mano. No reparte el almacenamiento entre embalses en paralelo ni en cascada. No se ha comparado contra una corrida de ResSim.`]},{clave:`ras`,celdas:[`HEC-RAS`,`Calcula en la página el río aguas abajo en una dimensión, permanente y no permanente. Importa la geometría (.g01) y entrega el hidrograma de salida en DSS.`,`No calcula en dos dimensiones ni dibuja la mancha de inundación. No incluye puentes, alcantarillas, diques ni rotura de presa. Se comparó con resultados que HEC publica en sus ejemplos, no ejecutando el programa.`]}]})})]})}export{r as default};