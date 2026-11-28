import {chassis, cpuCoolers} from './catalog.mjs';
import {gpuProfiles} from './gpu-profiles.mjs';

export const cases = {
  valor:{...chassis,brand:'XPG',name:'Valor Mesh TG',forms:['ATX','Micro-ATX','Mini-ITX'],
    gpuLength:335,psuLength:180,stockFans:[0,1,2,3],stockFan:'vento',frontResistance:.64,
    mounts:['front240','front280','front360','top240','rear120']},
  airflow4000:{brand:'Corsair',name:'4000D Airflow',height:466,width:230,depth:453,maxCpuCoolerHeight:170,
    forms:['ATX','Micro-ATX','Mini-ITX'],gpuLength:360,psuLength:220,
    stockFans:[1,3],stockFan:'corsairStock',frontResistance:.73,
    mounts:['front240','front280','front360','top240','top280','rear120'],
    source:'https://www.corsair.com/us/en/p/pc-cases/cc-9011200-ww/4000d-airflow-tempered-glass-mid-tower-atx-case-black-cc-9011200-ww'}
};

export const boards = {
  b550mp:{brand:'ASRock',name:'B550M Pro4',socket:'AM4',form:'Micro-ATX',width:244,height:244,
    memory:'DDR4',slots:4,maxMemory:128,nvme:2,sata:4,idle:9,load:15,
    source:'https://www.asrock.com/mb/AMD/B550M%20Pro4/'},
  b550a:{brand:'MSI',name:'B550-A PRO',socket:'AM4',form:'ATX',width:244,height:305,
    memory:'DDR4',slots:4,maxMemory:128,nvme:2,sata:6,idle:10,load:17,
    source:'https://www.msi.com/Motherboard/B550-A-PRO/Specification'},
  b650mp:{brand:'ASRock',name:'B650M Pro RS',socket:'AM5',form:'Micro-ATX',width:244,height:244,
    memory:'DDR5',slots:4,maxMemory:256,nvme:3,sata:4,idle:12,load:19,
    source:'https://www.asrock.com/MB/AMD/B650M%20Pro%20RS/'},
  b760d4:{brand:'ASUS',name:'PRIME B760M-A D4',socket:'LGA1700',form:'Micro-ATX',width:244,height:244,
    memory:'DDR4',slots:4,maxMemory:128,nvme:2,sata:4,idle:11,load:17,
    source:'https://www.asus.com/motherboards-components/motherboards/prime/prime-b760m-a-d4/techspec/'}
};

export const processors = {
  r5700x:{brand:'AMD',name:'Ryzen 7 5700X',socket:'AM4',memory:['DDR4'],idle:18,game:65,stress:88,limit:90,
    source:'https://www.amd.com/en/products/processors/desktops/ryzen/5000-series/amd-ryzen-7-5700x.html'},
  r5600:{brand:'AMD',name:'Ryzen 5 5600',socket:'AM4',memory:['DDR4'],idle:15,game:53,stress:78,limit:90,
    source:'https://www.amd.com/en/products/processors/desktops/ryzen/5000-series/amd-ryzen-5-5600.html'},
  r7600:{brand:'AMD',name:'Ryzen 5 7600',socket:'AM5',memory:['DDR5'],idle:22,game:65,stress:88,limit:95,
    source:'https://www.amd.com/en/products/processors/desktops/ryzen/7000-series/amd-ryzen-5-7600.html'},
  i12400f:{brand:'Intel',name:'Core i5-12400F',socket:'LGA1700',memory:['DDR4','DDR5'],idle:14,game:65,stress:117,limit:100,
    source:'https://www.intel.com/content/www/us/en/products/sku/134587/intel-core-i512400f-processor-18m-cache-up-to-4-40-ghz/specifications.html'}
};

export const memories = {
  fury4:{brand:'Kingston',name:'FURY Beast 32 GB · KF432C16BBK2/32',type:'DDR4',height:34.1,ramModules:2,ramSize:16,ramSpeed:3200,ramCL:16,
    source:'https://www.kingston.com/datasheets/KF432C16BBK2_32.pdf'},
  lpx:{brand:'Corsair',name:'Vengeance LPX 32 GB · CMK32GX4M2E3200C16',type:'DDR4',height:34,ramModules:2,ramSize:16,ramSpeed:3200,ramCL:16,
    source:'https://www.corsair.com/es/es/p/memory/cmk32gx4m2e3200c16/'},
  fury5:{brand:'Kingston',name:'FURY Beast 32 GB · KF560C36BBEK2-32',type:'DDR5',height:34.9,ramModules:2,ramSize:16,ramSpeed:6000,ramCL:36,
    source:'https://www.kingston.com/datasheets/KF560C36BBEK2-32.pdf'},
  generic:{brand:'Genérica',name:'DDR4 sin modelo',type:'DDR4',height:0,ramModules:2,ramSize:16,ramSpeed:3200,ramCL:16}
};

export const drives = {
  none:{brand:'Sin unidad',name:'Sin almacenamiento',kind:'none',idle:0,load:0},
  evo:{brand:'Samsung',name:'870 EVO 1 TB',kind:'SATA 2,5″',width:69.85,length:100,height:6.8,idle:.1,load:2.5,
    source:'https://download.semiconductor.samsung.com/resources/data-sheet/Samsung_SSD_870_EVO_Data_Sheet_Rev1.1_230509_10129505081200.pdf'},
  pro:{brand:'Samsung',name:'990 PRO 1 TB',kind:'NVMe M.2',width:22,length:80,height:2.3,idle:.05,load:5.4,
    source:'https://semiconductor.samsung.com/consumer-storage/internal-ssd/990-pro/'},
  su650:{brand:'ADATA',name:'Ultimate SU650 1 TB',kind:'SATA 2,5″',width:69.85,length:100.45,height:7,idle:.1,load:3,
    source:'https://www.adata.com/en/consumer/category/ssds/503/'}
};

export const supplies = {
  elite:{brand:'Cooler Master',name:'Elite Gold 750',form:'ATX',depth:140,watts:750,pcie8:3,native16:true,efficiency:.9,
    source:'https://www.coolermaster.com/es-global/products/elite-gold-750.html'},
  rm750e:{brand:'Corsair',name:'RM750e (2023)',form:'ATX',depth:140,watts:750,pcie8:3,native16:true,efficiency:.9,
    source:'https://assets.corsair.com/image/upload/v1697839967/documents/psu/49_002690_AA_WW_RMe_Series_Web_QSG_F.pdf'}
};

export const liquidCoolers = {
  genericAio:{brand:'Genérica',name:'AIO configurable',coolingType:'aio',thickness:27},
  arctic240:{brand:'Arctic',name:'Liquid Freezer III 240',coolingType:'aio',size:240,length:277,thickness:38,sockets:['AM4','AM5','LGA1700','LGA1851'],
    source:'https://support.arctic.de/es/liquid-freezer-iii-240'}
};
export const coolerOptions = {...cpuCoolers,...liquidCoolers};
export const componentCatalogs={caseModel:cases,boardModel:boards,cpuModel:processors,ramModel:memories,driveModel:drives,psuModel:supplies};
export const componentDefaults={caseModel:'valor',boardModel:'b550mp',cpuModel:'r5700x',ramModel:'generic',driveModel:'none',psuModel:'elite',aioModel:'genericAio'};
export const caseFor=s=>cases[s.caseModel]??cases.valor;
export const cpuFor=s=>processors[s.cpuModel]??processors.r5700x;
export const memoryFor=s=>memories[s.ramModel]??memories.generic;
export const boardFor=s=>boards[s.boardModel]??boards.b550mp;
export const supplyFor=s=>supplies[s.psuModel]??supplies.elite;
export const driveFor=s=>drives[s.driveModel]??drives.none;

export function compatibility(s,radiator){
  const enclosure=caseFor(s),board=boardFor(s),cpu=cpuFor(s),memory=memoryFor(s);
  const gpu=gpuProfiles[s.gpuModel]??gpuProfiles.rx6700xt, supply=supplyFor(s), drive=driveFor(s);
  const cooler=s.coolingType==='aio'?(liquidCoolers[s.aioModel]??liquidCoolers.genericAio):cpuCoolers[s.cpuCooler];
  const output=[];
  const item=(status,label,message)=>output.push({status,label,message});
  const check=(pass,label,yes,no)=>item(pass?'ok':'error',label,pass?yes:no);
  check(enclosure.forms.includes(board.form),'Gabinete y motherboard',`Admite ${board.form}.`,`El gabinete no admite ${board.form}.`);
  check(board.socket===cpu.socket,'Motherboard y procesador',`Coinciden en ${cpu.socket}. Revisá la lista de CPU y la versión de BIOS de la placa.`,`La motherboard usa ${board.socket} y el CPU requiere ${cpu.socket}.`);
  const total=s.ramSize*s.ramModules;
  const ramFits=memory.type===board.memory&&cpu.memory.includes(memory.type)&&s.ramModules<=board.slots&&total<=board.maxMemory;
  check(ramFits,'Memoria',`${total} GB ${memory.type} en ${s.ramModules} módulos. La velocidad real depende de la BIOS y el controlador.`,
    `Requiere ${board.memory}, hasta ${board.slots} módulos y ${board.maxMemory} GB. Verificá también la memoria admitida por el procesador.`);
  if(cooler?.sockets)check(cooler.sockets.includes(cpu.socket),'Anclaje del cooler',`El cooler admite ${cpu.socket}.`,`El cooler seleccionado no admite ${cpu.socket}.`);
  else item('notice','Anclaje del cooler','Confirmá el kit de montaje para el socket elegido.');
  if(radiator){
    const supported=enclosure.mounts.includes(s.aioProfile)&&(!cooler.size||radiator.length===cooler.size);
    check(supported,'Radiador',`El gabinete indica soporte de ${radiator.length} mm en ese anclaje.`,'El tamaño o el anclaje elegido no coincide con el gabinete o el AIO.');
    item('notice','Espacio del radiador',`Bloque de ${radiator.thickness} mm más ventiladores. Revisá tapas, RAM y motherboard; la ficha solo confirma el anclaje nominal.`);
  } else if(cooler){
    check(cooler.height<=enclosure.maxCpuCoolerHeight,'Altura del cooler',`${cooler.height} mm de ${enclosure.maxCpuCoolerHeight} mm disponibles.`,`${cooler.height} mm supera el máximo de ${enclosure.maxCpuCoolerHeight} mm.`);
    if(cooler.towers===2)item('notice','Holgura de memoria',memory.height?`Módulos de ${memory.height} mm. Revisá el espacio bajo el ventilador delantero.`:'Cargá un kit con altura conocida y verificá el espacio bajo el ventilador.');
  }
  const gpuLimit=enclosure.gpuLength-(radiator?.edge==='front'?radiator.thickness:0);
  check(gpu.depth<=gpuLimit,'Longitud de la GPU',`${gpu.depth} mm frente a ${gpuLimit} mm disponibles${radiator?.edge==='front'?' con radiador frontal (estimado)':''}.`,`${gpu.depth} mm supera los ${gpuLimit} mm disponibles (estimado con los accesorios actuales).`);
  const psuDepth=s.psuDepth??supply.depth;
  check(supply.form==='ATX'&&psuDepth<=enclosure.psuLength,'Fuente y gabinete',`ATX · ${psuDepth} mm de ${enclosure.psuLength} mm disponibles.`,`El montaje admite fuente ATX de hasta ${enclosure.psuLength} mm.`);
  const designWatts=Math.max(cpu.stress,s.cpu??0)+Math.max(gpu.power,s.gpu??0)+board.load+drive.load+Math.max(10,s.other??0);
  check(supply.watts>=designWatts,'Potencia de fuente',`${supply.watts} W para una carga estimada de ${Math.ceil(designWatts)} W, sin incluir picos transitorios.`,`La carga estimada de ${Math.ceil(designWatts)} W supera los ${supply.watts} W nominales.`);
  if(supply.watts>=designWatts&&designWatts>supply.watts*.8)item('notice','Margen de fuente','El margen frente a la carga calculada es menor al 20 %. Revisá la recomendación del fabricante de la GPU.');
  check(supply.pcie8>=gpu.pcie8,'Alimentación de GPU','La fuente ofrece los conectores PCIe de 8 pines del modelo de referencia. Verificá los cables de la variante exacta.','Faltan conectores PCIe de 8 pines.');
  if(drive.kind!=='none'){
    const ports=drive.kind==='NVMe M.2'?board.nvme:board.sata;
    check(ports>0,'Almacenamiento',`La placa admite ${drive.kind}. La disponibilidad depende de los puertos ocupados.`,`No hay un puerto compatible con ${drive.kind}.`);
  }
  return output;
}
