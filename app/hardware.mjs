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
    source:'https://www.corsair.com/us/en/p/pc-cases/cc-9011200-ww/4000d-airflow-tempered-glass-mid-tower-atx-case-black-cc-9011200-ww'},
  popAir:{brand:'Fractal Design',name:'Pop Air',height:454,width:215,depth:473.5,maxCpuCoolerHeight:170,
    forms:['ATX','Micro-ATX','Mini-ITX'],gpuLength:405,psuLength:170,stockFans:[0,1,3],
    stockFan:'aspect120',frontResistance:.69,mounts:['front240','front280','top240','rear120'],topRamLimit:46,
    source:'https://assets.fractal-design.com/files/uxzbxy2o/production/aee3c31f032ec28432cd15cf6396576b01b43ec4.pdf'},
  air100:{brand:'Montech',name:'AIR 100 LITE',height:425,width:210,depth:405,maxCpuCoolerHeight:161,
    forms:['Micro-ATX','Mini-ITX'],gpuLength:330,psuLength:160,stockFans:[1,3],
    stockFan:'montech120',frontResistance:.67,mounts:['front240','front280','top240','rear120'],
    source:'https://www.montechpc.com/air-100-lite'}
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
    source:'https://www.asus.com/motherboards-components/motherboards/prime/prime-b760m-a-d4/techspec/'},
  tufB550:{brand:'ASUS',name:'TUF GAMING B550-PLUS WIFI II',socket:'AM4',form:'ATX',width:244,height:305,
    memory:'DDR4',slots:4,maxMemory:128,nvme:2,sata:6,idle:10,load:18,
    source:'https://www.asus.com/motherboards-components/motherboards/tuf-gaming/tuf-gaming-b550-plus-wifi-ii/techspec/'},
  tufB650:{brand:'ASUS',name:'TUF GAMING B650-PLUS WIFI',socket:'AM5',form:'ATX',width:244,height:305,
    memory:'DDR5',slots:4,maxMemory:256,nvme:3,sata:4,idle:12,load:22,
    source:'https://www.asus.com/latin/motherboards-components/motherboards/tuf-gaming/tuf-gaming-b650-plus-wifi/techspec/'},
  tomahawkB650:{brand:'MSI',name:'MAG B650 TOMAHAWK WIFI',socket:'AM5',form:'ATX',width:244,height:305,
    memory:'DDR5',slots:4,maxMemory:256,nvme:3,sata:6,idle:13,load:23,
    source:'https://www.msi.com/Motherboard/MAG-B650-TOMAHAWK-WIFI/Specification'},
  a520mp:{brand:'ASRock',name:'A520M Pro4',socket:'AM4',form:'Micro-ATX',width:244,height:244,
    memory:'DDR4',slots:4,maxMemory:128,nvme:2,sata:4,idle:8,load:14,
    source:'https://download.asrock.com/Manual/A520M%20Pro4.pdf'},
  proB850:{brand:'MSI',name:'PRO B850-P WIFI',socket:'AM5',form:'ATX',width:244,height:305,
    memory:'DDR5',slots:4,maxMemory:256,nvme:3,sata:4,idle:13,load:23,
    source:'https://latam.msi.com/Motherboard/PRO-B850-P-WIFI/Specification'}
};

export const processors = {
  r5700x:{brand:'AMD',name:'Ryzen 7 5700X',socket:'AM4',memory:['DDR4'],cores:8,tdp:65,idle:18,game:65,stress:88,limit:90,
    source:'https://www.amd.com/en/products/processors/desktops/ryzen/5000-series/amd-ryzen-7-5700x.html'},
  r5600:{brand:'AMD',name:'Ryzen 5 5600',socket:'AM4',memory:['DDR4'],cores:6,tdp:65,idle:15,game:53,stress:78,limit:90,
    source:'https://www.amd.com/en/products/processors/desktops/ryzen/5000-series/amd-ryzen-5-5600.html'},
  r7600:{brand:'AMD',name:'Ryzen 5 7600',socket:'AM5',memory:['DDR5'],cores:6,tdp:65,idle:22,game:65,stress:88,limit:95,
    source:'https://www.amd.com/en/products/processors/desktops/ryzen/7000-series/amd-ryzen-5-7600.html'},
  i12400f:{brand:'Intel',name:'Core i5-12400F',socket:'LGA1700',memory:['DDR4','DDR5'],cores:6,tdp:65,idle:14,game:65,stress:117,limit:100,
    source:'https://www.intel.com/content/www/us/en/products/sku/134587/intel-core-i512400f-processor-18m-cache-up-to-4-40-ghz/specifications.html'},
  r5700x3d:{brand:'AMD',name:'Ryzen 7 5700X3D',socket:'AM4',memory:['DDR4'],cores:8,tdp:105,idle:20,game:75,stress:142,limit:90,
    source:'https://www.amd.com/en/support/downloads/drivers.html/processors/ryzen/ryzen-5000-series/amd-ryzen-7-5700x3d.html'},
  r5700g:{brand:'AMD',name:'Ryzen 7 5700G',socket:'AM4',memory:['DDR4'],cores:8,tdp:65,idle:16,game:55,stress:88,limit:95,
    source:'https://www.amd.com/es/support/downloads/drivers.html/processors/ryzen/ryzen-5000-series/amd-ryzen-7-5700g.html'},
  r7700:{brand:'AMD',name:'Ryzen 7 7700',socket:'AM5',memory:['DDR5'],cores:8,tdp:65,idle:23,game:70,stress:88,limit:95,
    source:'https://www.amd.com/en/products/processors/desktops/ryzen/7000-series/amd-ryzen-7-7700.html'},
  r7800x3d:{brand:'AMD',name:'Ryzen 7 7800X3D',socket:'AM5',memory:['DDR5'],cores:8,tdp:120,idle:24,game:75,stress:162,limit:89,
    source:'https://www.amd.com/es/support/downloads/drivers.html/processors/ryzen/ryzen-7000-series/amd-ryzen-7-7800x3d.html'},
  r9700x:{brand:'AMD',name:'Ryzen 7 9700X',socket:'AM5',memory:['DDR5'],cores:8,tdp:65,idle:22,game:62,stress:88,limit:95,
    source:'https://www.amd.com/es/products/processors/desktops/ryzen/9000-series/amd-ryzen-7-9700x.html'}
};

export const memories = {
  fury4:{brand:'Kingston',name:'FURY Beast 32 GB · KF432C16BBK2/32',type:'DDR4',height:34.1,ramModules:2,ramSize:16,ramSpeed:3200,ramCL:16,
    source:'https://www.kingston.com/datasheets/KF432C16BBK2_32.pdf'},
  lpx:{brand:'Corsair',name:'Vengeance LPX 32 GB · CMK32GX4M2E3200C16',type:'DDR4',height:34,ramModules:2,ramSize:16,ramSpeed:3200,ramCL:16,
    source:'https://www.corsair.com/es/es/p/memory/cmk32gx4m2e3200c16/'},
  fury5:{brand:'Kingston',name:'FURY Beast 32 GB · KF560C36BBEK2-32',type:'DDR5',height:34.9,ramModules:2,ramSize:16,ramSpeed:6000,ramCL:36,
    source:'https://www.kingston.com/datasheets/KF560C36BBEK2-32.pdf'},
  generic:{brand:'Genérica',name:'DDR4 sin modelo',type:'DDR4',height:0,ramModules:2,ramSize:16,ramSpeed:3200,ramCL:16},
  fury4kit16:{brand:'Kingston',name:'FURY Beast 16 GB · KF432C16BBK2/16',type:'DDR4',height:34.1,ramModules:2,ramSize:8,ramSpeed:3200,ramCL:16,
    source:'https://www.kingston.com/datasheets/KF432C16BBK2_16TR.pdf'},
  fury5kit64:{brand:'Kingston',name:'FURY Beast 64 GB · KF560C30BBEK2-64',type:'DDR5',height:34.9,ramModules:2,ramSize:32,ramSpeed:6000,ramCL:30,
    source:'https://www.kingston.com/datasheets/KF560C30BBEK2-64.pdf'},
  vengeance5:{brand:'Corsair',name:'Vengeance 32 GB · CMK32GX5M2B6000Z30',type:'DDR5',height:0,ramModules:2,ramSize:16,ramSpeed:6000,ramCL:30,
    source:'https://www.corsair.com/ww/en/p/memory/cmk32gx5m2b6000z30/'},
  crucial5:{brand:'Crucial',name:'32 GB · CT2K16G56C46U5',type:'DDR5',height:0,ramModules:2,ramSize:16,ramSpeed:5600,ramCL:46,
    source:'https://stage-uk.crucial.com/content/crucial/en-gb/home/memory.ddr5.ct2k16g56c46u5.html'}
};

export const drives = {
  none:{brand:'Sin unidad',name:'Sin almacenamiento',kind:'none',capacity:0,idle:0,load:0},
  evo:{brand:'Samsung',name:'870 EVO 1 TB',kind:'SATA 2,5″',width:69.85,length:100,height:6.8,idle:.1,load:2.5,capacity:1000,powerBasis:'Consumo activo de ficha',
    source:'https://download.semiconductor.samsung.com/resources/data-sheet/Samsung_SSD_870_EVO_Data_Sheet_Rev1.1_230509_10129505081200.pdf'},
  pro:{brand:'Samsung',name:'990 PRO 1 TB',kind:'NVMe M.2',width:22,length:80,height:2.3,idle:.05,load:5.4,peak:7.8,capacity:1000,powerBasis:'Máximo de ficha (ráfaga)',
    source:'https://semiconductor.samsung.com/consumer-storage/internal-ssd/990-pro/'},
  su650:{brand:'ADATA',name:'Ultimate SU650 1 TB',kind:'SATA 2,5″',width:69.85,length:100.45,height:7,idle:.1,load:3,capacity:1000,
    source:'https://www.adata.com/en/consumer/category/ssds/503/'},
  kc3000:{brand:'Kingston',name:'KC3000 1024 GB',kind:'NVMe M.2',width:22,length:80,height:2.21,idle:.05,load:6.3,capacity:1024,powerBasis:'Escritura máxima de ficha',
    source:'https://www.kingston.com/datasheets/KC3000_es.pdf'},
  kc3000_2t:{brand:'Kingston',name:'KC3000 2048 GB',kind:'NVMe M.2',width:22,length:80,height:3.5,idle:.05,load:9.9,capacity:2048,powerBasis:'Escritura máxima de ficha',
    source:'https://www.kingston.com/datasheets/KC3000_es.pdf'}
};

export const supplies = {
  elite:{brand:'Cooler Master',name:'Elite Gold 750',form:'ATX',depth:140,watts:750,pcie8:2,pcieCables:1,native16Watts:300,atx:'ATX 3.1',efficiency:.9,
    source:'https://www.coolermaster.com/es-global/products/elite-gold-750.html'},
  rm750e:{brand:'Corsair',name:'RM750e (2023)',form:'ATX',depth:140,watts:750,pcie8:3,native16Watts:600,atx:'ATX 3.0',efficiency:.9,
    source:'https://assets.corsair.com/image/upload/v1697839967/documents/psu/49_002690_AA_WW_RMe_Series_Web_QSG_F.pdf'},
  pure550:{brand:'be quiet!',name:'Pure Power 12 M 550 W',form:'ATX',depth:160,watts:550,pcie8:2,native16Watts:300,atx:'ATX 3.0',efficiency:.9,
    source:'https://www.bequiet.com/es/powersupply/4075'},
  focus850:{brand:'Seasonic',name:'FOCUS GX-850 ATX 3.1',form:'ATX',depth:140,watts:850,pcie8:3,native16Watts:600,atx:'ATX 3.1',efficiency:.9,
    source:'https://seasonic.com/wp-content/uploads/2026/08/FOCUS_GX_ATX3.1_v5_Datasheet.pdf'},
  focus1000:{brand:'Seasonic',name:'FOCUS GX-1000 ATX 3.1',form:'ATX',depth:140,watts:1000,pcie8:3,native16Watts:600,atx:'ATX 3.1',efficiency:.9,
    source:'https://seasonic.com/wp-content/uploads/2026/08/FOCUS_GX_ATX3.1_v5_Datasheet.pdf'},
  pure650:{brand:'be quiet!',name:'Pure Power 12 M 650 W ATX 3.1',form:'ATX',depth:160,watts:650,pcie8:2,native16Watts:450,atx:'ATX 3.1',efficiency:.9,
    source:'https://www.bequiet.com/es/powersupply/4079'}
};

export const liquidCoolers = {
  genericAio:{brand:'Genérica',name:'AIO configurable',coolingType:'aio',thickness:27},
  arctic240:{brand:'Arctic',name:'Liquid Freezer III 240',coolingType:'aio',size:240,length:277,thickness:38,sockets:['AM4','AM5','LGA1700','LGA1851'],
    source:'https://support.arctic.de/es/liquid-freezer-iii-240'},
  arctic360:{brand:'Arctic',name:'Liquid Freezer III 360',coolingType:'aio',size:360,length:398,thickness:38,sockets:['AM4','AM5','LGA1700','LGA1851'],
    source:'https://www.arctic.de/media/16/63/19/1708429821/Spec_Sheet_Liquid_Freezer_III_360_Black_EN.pdf'}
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

export function compatibility(s,radiator,caseFans){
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
    if(radiator.edge==='front'&&['sealed','aquarium'].includes(s.frontPath))item('notice','Aire al radiador','El frente sellado bloquea el aire exterior para un radiador frontal.');
    if(radiator.edge==='top'&&enclosure.topRamLimit){
      if(memory.height)check(memory.height<=enclosure.topRamLimit,'Radiador superior y RAM',`RAM de ${memory.height} mm. El gabinete admite hasta ${enclosure.topRamLimit} mm con radiador superior.`,`La RAM supera los ${enclosure.topRamLimit} mm disponibles con radiador superior.`);
      else item('notice','Radiador superior y RAM',`Confirmá que los módulos midan ${enclosure.topRamLimit} mm o menos.`);
    }
    item('notice','Espacio del radiador',`Bloque de ${radiator.thickness} mm más ventiladores. Revisá tapas, RAM y motherboard; la ficha solo confirma el anclaje nominal.`);
  } else if(cooler){
    check(cooler.height<=enclosure.maxCpuCoolerHeight,'Altura del cooler',`${cooler.height} mm de ${enclosure.maxCpuCoolerHeight} mm disponibles.`,`${cooler.height} mm supera el máximo de ${enclosure.maxCpuCoolerHeight} mm.`);
    if(cooler.towers===2)item('notice','Holgura de memoria',memory.height?`Módulos de ${memory.height} mm. Revisá el espacio bajo el ventilador delantero.`:'Cargá un kit con altura conocida y verificá el espacio bajo el ventilador.');
  }
  const gpuLimit=enclosure.gpuLength-(radiator?.edge==='front'?radiator.thickness:0);
  check(gpu.depth<=gpuLimit,'Longitud de la GPU',`${gpu.depth} mm frente a ${gpuLimit} mm disponibles${radiator?.edge==='front'?' con radiador frontal (estimado)':''}.`,`${gpu.depth} mm supera los ${gpuLimit} mm disponibles (estimado con los accesorios actuales).`);
  const psuDepth=s.psuDepth??supply.depth;
  check(supply.form==='ATX'&&psuDepth<=enclosure.psuLength,'Fuente y gabinete',`ATX · ${psuDepth} mm de ${enclosure.psuLength} mm disponibles.`,`El montaje admite fuente ATX de hasta ${enclosure.psuLength} mm.`);
  const budget=powerBudget(s,caseFans);
  check(supply.watts>=budget.load,'Capacidad nominal',`${supply.watts} W para ${Math.ceil(budget.load)} W de carga estimada.`,`La carga estimada supera la capacidad nominal de ${supply.watts} W.`);
  if(supply.watts>=budget.load&&supply.watts<budget.target)item('notice','Margen de fuente',`La recomendación del armado es de al menos ${budget.target} W.`);
  const powered=gpu.pcie16?supply.native16Watts>=gpu.pcie16||supply.pcie8>=gpu.pcie8:supply.pcie8>=gpu.pcie8;
  check(powered,'Alimentación de GPU','Hay conexiones para la GPU de referencia. Usá únicamente el cable compatible con la fuente o el adaptador que indica el ensamblador.','Faltan conectores o capacidad en el cable indicado para esta GPU.');
  if(powered&&gpu.pcie8>=2&&supply.pcieCables===1&&!(gpu.pcie16&&supply.native16Watts>=gpu.pcie16)){
    item('notice','Cableado PCIe','La ficha indica dos conectores en el mismo cable. Confirmá si la GPU o su adaptador requieren cables separados.');
  }
  if(drive.kind!=='none'){
    const ports=drive.kind==='NVMe M.2'?board.nvme:board.sata;
    check(ports>0,'Almacenamiento',`La placa admite ${drive.kind}. La disponibilidad depende de los puertos ocupados.`,`No hay un puerto compatible con ${drive.kind}.`);
  }
  return output;
}

export const platformDefaults={
  AM4:{cpuModel:'r5700x',boardModel:'b550mp',ramModel:'fury4'},
  AM5:{cpuModel:'r7600',boardModel:'b650mp',ramModel:'fury5'}
};

export function modelsOnPlatform(key,models,platform){
  if(!Object.hasOwn(platformDefaults,platform??''))return models;
  if(!['cpuModel','boardModel','ramModel'].includes(key))return models;
  const generation=platform==='AM4'?'DDR4':'DDR5';
  return Object.fromEntries(Object.entries(models).filter(([,model])=>key==='ramModel'?model.type===generation:model.socket===platform));
}

export const buildUses={
  games:{label:'Juegos',ram:16,vram:8,cores:6,storage:500,
    note:'Punto de partida para juegos. La resolución, el preset y el título definen los requisitos reales.'},
  daily:{label:'Vida diaria',ram:8,vram:0,cores:4,storage:256,
    note:'Punto de partida para navegación, ofimática y multimedia. La VRAM dedicada no es un requisito de este perfil.'},
  design:{label:'Diseño',ram:32,vram:8,cores:8,storage:1000,
    note:'Guía para edición y diseño con proyectos pesados. Los umbrales de RAM y VRAM toman como ejemplo la edición 4K.',
    source:'https://helpx.adobe.com/premiere/desktop/get-started/technical-requirements/adobe-premiere-pro-technical-requirements.html'},
  localAi:{label:'IA local',ram:32,vram:12,cores:6,storage:1000,
    note:'Punto de partida para modelos pequeños cuantizados. Revisá el tamaño del modelo, el contexto, el sistema operativo y la compatibilidad de la GPU con tu motor.',
    source:'https://docs.ollama.com/gpu'}
};

export function suitability(s){
  const profile=buildUses[s.buildUse];
  if(!profile)return null;
  const cpu=cpuFor(s),gpu=gpuProfiles[s.gpuModel]??gpuProfiles.rx6700xt,drive=driveFor(s);
  const targets=[
    {label:'CPU',actual:cpu.cores,target:profile.cores,unit:'núcleos'},
    {label:'RAM',actual:s.ramModules*s.ramSize,target:profile.ram,unit:'GB'},
    {label:'VRAM',actual:gpu.vram,target:profile.vram,unit:'GB'},
    {label:'SSD',actual:drive.capacity,target:profile.storage,unit:'GB'}
  ].filter(item=>item.target>0);
  return {...profile,targets,meets:targets.every(item=>item.actual>=item.target)};
}

export const powerReserve=.25;

export function powerBudget(s,caseFans){
  const cpu=cpuFor(s),gpu=gpuProfiles[s.gpuModel]??gpuProfiles.rx6700xt;
  const board=boardFor(s),memory=memoryFor(s),drive=driveFor(s),supply=supplyFor(s);
  const cooler=s.coolingType==='aio'?(liquidCoolers[s.aioModel]??liquidCoolers.genericAio):cpuCoolers[s.cpuCooler];
  const installed=(caseFans??s.fans??[]).filter(fan=>fan.visible!==false&&fan.dir!=='off');
  const wattsPerFan=2.4;
  const radiatorFanCount=installed.filter(fan=>fan.onRadiator).length;
  const stockElectric=Boolean(cooler?.fanWatts&&s.cpuFan===cooler.fan);
  const coolerWatts=s.coolingType==='aio'?6+radiatorFanCount*wattsPerFan:
    (stockElectric?cooler.fanWatts:wattsPerFan)+(s.cpuSecond?wattsPerFan:0);
  const rows=[
    {label:'Gabinete y ventiladores',watts:(installed.length-radiatorFanCount)*wattsPerFan,basis:'2,4 W por ventilador de gabinete instalado, estimado'},
    {label:'Motherboard',watts:board.load,basis:'Consumo de placa estimado sin CPU ni periféricos'},
    {label:'Procesador',watts:Math.max(cpu.stress,s.cpu??0),basis:cpu.socket==='LGA1700'?'Potencia turbo de ficha o ajuste manual mayor':
      `TDP de ficha ${cpu.tdp} W. Se calcula con el techo de carga del modelo o ajuste manual mayor`},
    {label:'Cooler de procesador',watts:coolerWatts,basis:s.coolingType==='aio'?'Bomba y ventiladores del radiador (estimados)':
      stockElectric?'Ventilador principal de ficha. Segundo ventilador estimado, si está activo.':'Ventiladores del disipador (estimados)'},
    {label:'Placa de video',watts:Math.max(gpu.power,s.gpu??0),basis:'Potencia de tarjeta (TBP/TGP) o ajuste manual mayor'},
    {label:'RAM',watts:s.ramModules*(memory.type==='DDR5'?4:3),basis:'3 W por módulo DDR4 o 4 W por DDR5, estimados'},
    {label:'Almacenamiento',watts:drive.peak??drive.load,basis:drive.kind==='none'?'Sin unidad':drive.powerBasis??'Consumo activo estimado'},
    {label:'Otros consumos',watts:s.other??0,basis:'Potencia auxiliar del simulador'}
  ];
  const load=rows.reduce((sum,row)=>sum+row.watts,0);
  const reserveWatts=Math.ceil(load*(1+powerReserve));
  const vendor=gpu.minPsu;
  const target=Math.max(reserveWatts,vendor);
  return {rows,load,reserveWatts,vendor,target,capacity:supply.watts,spare:supply.watts-load,
    usage:load/supply.watts,status:load>supply.watts?'bad':target>supply.watts?'notice':'ok'};
}
