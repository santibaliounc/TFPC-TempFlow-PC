import { catalog,getFan,fanFraction,cpuCoolers,getCooler,defaultCooler } from './catalog.mjs';
import { slots,mounts,workloadFor,makeFans,fresh,solve,sample,clamp,radiators,radiatorFor } from './model.mjs';
import { createRenderer } from './render.mjs';
import { create3D } from './render3d.mjs';
import { traceFlow } from './flow.mjs';

import {setupGaming} from './gaming-ui.mjs';
import {memoryProfile} from './performance.mjs';
import {gpuProfiles,getGpu} from './gpu-profiles.mjs';
import {caseFor,cpuFor,memoryFor,supplyFor,coolerOptions,liquidCoolers,componentCatalogs,compatibility,platformDefaults,modelsOnPlatform,buildUses,suitability,powerBudget} from './hardware.mjs';

import {frontProfiles,lowerProfiles} from './air-paths.mjs';

const el=id=>document.getElementById(id);
const storage='tfpc-settings-v1';
const temp=n=>`${number(n)} °C`;
const number=(n,decimals=1)=>n.toLocaleString('es-AR',{minimumFractionDigits:decimals,maximumFractionDigits:decimals});
const limits={frontOpening:[5,100],bottomOpening:[5,100],hotspotDelta:[0,60],gpuCoreOffset:[-25,25],ramCL:[9,64],ambient:[10,45],psuDepth:[120,250],psuSpeed:[0,100],cpu:[0,250],gpu:[0,450],other:[0,120],cpuSpeed:[0,100],cpuSecondSpeed:[0,100],gpuSpeed:[0,100]};
const customLimits={cfm:[0,200],rpm:[100,5000],pressure:[.1,15],speed:[0,100]};
const isOption=(x,choices)=>choices.includes(x);

function readState() {
  const state=fresh();
  try {
    const raw=JSON.parse(localStorage.getItem(storage));
    if(!raw||typeof raw!=='object') return state;
    if(Object.hasOwn(frontProfiles,raw.frontPath))state.frontPath=raw.frontPath;
    if(Object.hasOwn(lowerProfiles,raw.lowerPath))state.lowerPath=raw.lowerPath;
    state.psuBehind=raw.psuBehind===true;
    if(Object.hasOwn(platformDefaults,raw.buildPlatform)&&Object.hasOwn(buildUses,raw.buildUse)){
      state.buildPlatform=raw.buildPlatform;
      state.buildUse=raw.buildUse;
    }
    for(const [key,models] of Object.entries(componentCatalogs)){
      if(Object.hasOwn(models,raw[key]))state[key]=raw[key];
    }
    if(Object.hasOwn(liquidCoolers,raw.aioModel))state.aioModel=raw.aioModel;
    if(Object.hasOwn(componentCatalogs.caseModel,raw.caseModel))state.fans=makeFans('stock',state);
    for(const [key,[min,max]] of Object.entries(limits)){
      if(Number.isFinite(raw[key])) state[key]=clamp(raw[key],min,max);
    }
    if(Object.hasOwn(gpuProfiles,raw.gpuModel)) state.gpuModel=raw.gpuModel;
    state.hotspotDelta=Number.isFinite(raw.hotspotDelta)?state.hotspotDelta:getGpu(state.gpuModel).hotspotDelta;
    for(const [key,allowed] of Object.entries({ramModules:[1,2,3,4],ramSize:[4,8,16,32],ramSpeed:[2133,2400,2667,2933,3200,3466,3600,3733,3800,4000,4800,5200,5600,6000,6400]})){
      if(allowed.includes(raw[key])) state[key]=raw[key];
    }
    for(const id of Object.keys(gpuProfiles)){
      const tune=raw.gpuTuning?.[id];
      if(!tune||typeof tune!=='object')continue;
      state.gpuTuning[id]={
        gpuCoreOffset:Number.isFinite(tune.gpuCoreOffset)?clamp(tune.gpuCoreOffset,...limits.gpuCoreOffset):0,
        hotspotDelta:Number.isFinite(tune.hotspotDelta)?clamp(tune.hotspotDelta,...limits.hotspotDelta):getGpu(id).hotspotDelta
      };
    }
    if(isOption(raw.preset,['stock','top','underGpu','bottom','custom'])) state.preset=raw.preset;
    if(isOption(raw.workload,['idle','game','stress','custom'])) state.workload=raw.workload;
    if(!Object.hasOwn(componentCatalogs.boardModel,raw.boardModel)){
      const boardEstimate=state.workload==='idle'?9:15;
      if(Number.isFinite(raw.other))state.other=Math.max(0,state.other-boardEstimate);
    }
    if(isOption(raw.cpuDir,['rear','front'])) state.cpuDir=raw.cpuDir;
    if(isOption(raw.gpuType,['axial','blower'])) state.gpuType=raw.gpuType;
    state.frontSize=raw.frontSize===140?140:120;
    state.hyp=raw.hyp===true;
    state.psuOrient=raw.psuOrient==='up'?'up':'down';
    state.hddCage=raw.hddCage===true;
    if(raw.coolingType==='aio')state.coolingType='aio';
    if(Object.hasOwn(radiators,raw.aioProfile))state.aioProfile=raw.aioProfile;
    if(Object.hasOwn(cpuCoolers,raw.cpuCooler)) state.cpuCooler=raw.cpuCooler;
    const cooler=getCooler(state.cpuCooler);
    for(const key of ['cpuFan','cpuSecondFan']){
      const saved=raw[key];
      state[key]=(Object.hasOwn(catalog,saved)||saved===cooler.fan)&&getFan(saved)?.size===getFan(cooler.fan).size?saved:cooler.fan;
    }
    if(typeof raw.cpuSecond==='boolean') state.cpuSecond=raw.cpuSecond;
    if(Array.isArray(raw.fans)) {
      state.fans=state.fans.map((fan,i)=>{
        const f=raw.fans[i];
        if(!f||!isOption(f.dir,['off','in','out'])) return fan;
        const saved={...fan,dir:f.dir};
        if(f.model==='custom'||getFan(f.model)) saved.model=f.model;
        // Earlier versions stored a manual CFM value for every slot.
        if(!f.model&&i<4&&Number.isFinite(f.cfm)&&f.cfm!==48) saved.model='custom';
        if(f.size===140) saved.size=140;
        for(const [key,[lo,hi]] of Object.entries(customLimits)){
          if(Number.isFinite(f[key])) saved[key]=clamp(f[key],lo,hi);
        }
        return saved;
      });
    }
  } catch {}
  return state;
}

const s=readState();
const map=el('map');
const renderer=createRenderer(map);
const orbit=el('orbit');
const renderer3D=create3D(orbit);
let view='2d';
const probe=el('probe');
let result,base,baseKey='',point=null,locked=false,scheduled=0;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let motionPaused=reducedMotion.matches;
const fanRows=el('fan-rows');
const controls={gpuCoreOffset:'gpu-core-offset',ramCL:'ram-cl',hotspotDelta:'hotspot-delta',ambient:'ambient',psuDepth:'psu-depth',psuSpeed:'psu-speed',cpu:'cpu',gpu:'gpu',other:'other',cpuSpeed:'cpu-speed',cpuSecondSpeed:'cpu-second-speed',gpuSpeed:'gpu-speed'};
const scenarioText={stock:'Montaje de fábrica',top:'Extractor superior trasero',underGpu:'Dos ventiladores debajo de la GPU',bottom:'Tres ventiladores sobre la cubierta',custom:'Montaje personalizado'};

function setModelOptions(select,allowed,includeCustom,bundled){
  const key=[...allowed,bundled].join(',');
  if(select.dataset.sizes===key) return;
  select.dataset.sizes=key;
  select.replaceChildren();
  const entries=Object.entries(catalog);
  if(bundled&&!Object.hasOwn(catalog,bundled)) entries.push([bundled,getFan(bundled)]);
  for(const brand of [...new Set(entries.map(([,spec])=>spec.brand))]){
    const group=document.createElement('optgroup');
    group.label=brand;
    for(const [id,spec] of entries){
      if(spec.brand===brand&&allowed.includes(spec.size)){
        group.append(new Option(`${spec.name} · ${spec.size} mm${spec.reverse?' · reverso':''}`,id));
      }
    }
    if(group.children.length) select.append(group);
  }
  if(includeCustom) select.append(new Option('Personalizado','custom'));
}

function describeFan(container,spec,speed,custom=false){
  const range=spec.minRpm!=null?`${number(spec.minRpm,0)}–`:'';
  container.querySelector('span').textContent=
    `${spec.size} × ${spec.thickness} mm · ${range}${number(spec.rpm,0)} RPM · ${spec.cfm.toLocaleString('es-AR',{maximumFractionDigits:2})} CFM · ${number(spec.pressure,2)} mmH₂O`;
  const source=container.querySelector('a');
  source.hidden=custom;
  if(!custom) source.href=spec.source;
  container.querySelector('output').textContent=
    speed===null?'':`Ahora ≈ ${number(Math.round(fanFraction(spec,speed)*spec.rpm),0)} RPM`;
}

function customPreset(){
  s.preset='custom';
  el('case-detail').textContent=scenarioText.custom;
  el('preset').value='custom';
}

const pathSelectors=[
  ['frontPath','front-path',frontProfiles],
  ['lowerPath','lower-path',lowerProfiles]
];
for(const [key,id,profiles] of pathSelectors){
  const select=el(id);
  select.replaceChildren(...Object.entries(profiles).map(([value,profile])=>new Option(profile.label,value)));
  select.addEventListener('change',()=>{
    s[key]=select.value;
    syncPaths();syncFans();queue();
  });
}
const openingControls=[['frontOpening','front-opening'],['bottomOpening','bottom-opening']];
for(const [key,id] of openingControls){
  el(id).addEventListener('input',event=>{
    s[key]=event.target.valueAsNumber;
    syncPaths();queue();
  });
}
el('psu-behind').addEventListener('change',event=>{s.psuBehind=event.target.checked;queue();});

function syncPaths(){
  for(const [key,id,profiles] of pathSelectors){
    el(id).value=s[key];
    el(id+'-note').textContent=profiles[s[key]].description;
  }
  for(const [key,id] of openingControls){
    el(id).value=s[key];
    el(id+'-value').textContent=`${s[key]} %`;
  }
  el('front-opening-field').hidden=s.frontPath!=='slotted';
  el('bottom-opening-field').hidden=s.lowerPath!=='floor';
  el('psu-behind').checked=s.psuBehind;
}

function syncFans(){
  el('preset').value=s.preset;
  const radiator=radiatorFor(s);
  const frontRadiator=radiator?.edge==='front';
  el('front-size').disabled=frontRadiator;
  el('front-size').value=frontRadiator?radiator.size:s.frontSize;
  el('aio-note').textContent=radiator?'Ventiladores del radiador: '+radiator.positions.map(i=>slots[i].name).join(', ')+'.':'';
  el('hyp').checked=s.hyp;
  el('hyp-note').hidden=!s.hyp;
  el('case-detail').textContent=scenarioText[s.preset];
  const enclosure=caseFor(s);
  el('case-name').textContent=partName(enclosure);
  el('case-detail').textContent+=` · ${enclosure.height} × ${enclosure.width} × ${enclosure.depth} mm`;
  mounts(s).forEach((mount,i)=>{
    const row=fanRows.children[i];
    row.hidden=!mount.visible;
    row.classList.toggle('radiator-fan',mount.onRadiator);
    row.querySelector('strong').textContent=mount.name+(mount.onRadiator?' · AIO':'');
    const fan=s.fans[i];
    row.querySelector('[data-dir]').value=fan.dir;
    const model=row.querySelector('[data-model]');
    setModelOptions(model,mount.allowed,true);
    model.value=mount.allowed.includes(getFan(fan.model)?.size)?fan.model:'custom';
    const info=row.querySelector('.fan-spec');
    row.querySelector('.fan-custom').hidden=model.value!=='custom';
    const size=row.querySelector('[data-size]');
    size.closest('label').hidden=mount.allowed.length===1;
    size.value=mount.spec.size;
    row.querySelectorAll('input').forEach(input=>{
      input.value=fan[input.dataset.field];
      input.disabled=fan.dir==='off'&&input.dataset.field==='speed';
    });
    describeFan(info,mount.spec,fan.dir==='off'?null:fan.speed,model.value==='custom');
  });
}

const specsMarkup='<div class="fan-spec"><span></span> <a target="_blank" rel="noopener">Ficha oficial</a><output></output></div>';
slots.forEach((slot,i)=>{
  const row=document.createElement('div');
  row.className='fan-row';
  row.innerHTML=`
    <strong>${slot.name}</strong>
    <select data-dir aria-label="Sentido del ventilador ${slot.name}"><option value="off">Sin fan</option><option value="in">Entrada</option><option value="out">Salida</option></select>
    <input data-field="speed" type="number" min="0" max="100" step="1" aria-label="Velocidad en porcentaje del ventilador ${slot.name}">
    <select data-model aria-label="Modelo del ventilador ${slot.name}"></select>
    ${specsMarkup}
    <output class="mount-flow" hidden></output>
    <div class="fan-custom">
      <label class="field">Tamaño (mm)<select data-size><option value="120">120</option><option value="140">140</option></select></label>
      <label class="field">CFM máx.<input data-field="cfm" type="number" min="0" max="200" step="any"></label>
      <label class="field">RPM máx.<input data-field="rpm" type="number" min="100" max="5000" step="1"></label>
      <label class="field">mmH₂O máx.<input data-field="pressure" type="number" min=".1" max="15" step="any"></label>
    </div>`;
  row.querySelector('[data-dir]').addEventListener('change',event=>{
    s.fans[i].dir=event.target.value;
    customPreset();syncFans();queue();
  });
  row.querySelector('[data-model]').addEventListener('change',event=>{
    const fan=s.fans[i];
    const spec=mounts(s)[i].spec;
    fan.model=event.target.value;
    if(fan.model==='custom') Object.assign(fan,{cfm:spec.cfm,rpm:spec.rpm,pressure:spec.pressure,size:spec.size});
    customPreset();syncFans();queue();
  });
  row.querySelector('[data-size]').addEventListener('change',event=>{
    s.fans[i].size=Number(event.target.value);
    customPreset();syncFans();queue();
  });
  row.querySelectorAll('input').forEach(input=>{
    input.addEventListener('input',()=>{
      if(!Number.isFinite(input.valueAsNumber)) return;
      const fan=s.fans[i];
      fan[input.dataset.field]=clamp(input.valueAsNumber,...customLimits[input.dataset.field]);
      const mount=mounts(s)[i];
      describeFan(row.querySelector('.fan-spec'),mount.spec,fan.dir==='off'?null:fan.speed,!mount.spec.source);
      customPreset();queue();
    });
    input.addEventListener('change',()=>input.value=s.fans[i][input.dataset.field]);
  });
  fanRows.append(row);
});

el('front-size').addEventListener('change',event=>{
  s.frontSize=Number(event.target.value);
  for(const i of [0,2]){
    const fan=s.fans[i];
    if(fan.model!=='custom'&&getFan(fan.model)?.size!==s.frontSize) fan.model=s.frontSize===140?'hurricane140':'vento';
  }
  customPreset();syncFans();queue();
});

el('preset').addEventListener('change',event=>{
  s.preset=event.target.value;
  if(s.preset!=='custom') {
    s.fans=makeFans(s.preset,s);
    s.frontSize=120;
    s.hyp=s.preset==='bottom'||s.preset==='underGpu';
    enableRadiatorFans();
  }
  syncFans();queue();
});
el('hyp').addEventListener('change',event=>{
  s.hyp=event.target.checked;
  s.preset='custom';
  syncFans();queue();
});

const cpuModels=[['cpuFan','cpuSpeed','cpu-fan'],['cpuSecondFan','cpuSecondSpeed','cpu-second-fan']];
function syncCpuModels(){
  const cooler=getCooler(s.cpuCooler);
  for(const [modelKey,speedKey,id] of cpuModels){
    const select=el(id);
    setModelOptions(select,[getFan(cooler.fan).size],false,cooler.fan);
    select.value=s[modelKey];
    describeFan(el(id+'-spec'),getFan(s[modelKey]),s[speedKey]);
  }
}
for(const [modelKey,,id] of cpuModels){
  el(id+'-spec').outerHTML=specsMarkup.replace('class="fan-spec"',`class="fan-spec" id="${id}-spec"`);
  el(id).addEventListener('change',event=>{s[modelKey]=event.target.value;syncCpuModels();queue();});
}

const partName=model=>`${model.brand} ${model.name}`;
const gpuModels=Object.fromEntries(Object.entries(gpuProfiles).map(([id,gpu])=>[
  id,{...gpu,name:`${gpu.name} · ${gpu.vram} GB`}
]));
const selectedCooler=()=>s.coolingType==='aio'?s.aioModel:s.cpuCooler;
const pickerSpecs={
  case:['caseModel',componentCatalogs.caseModel,model=>`${model.height} × ${model.width} × ${model.depth} mm (alto × ancho × profundidad) · GPU hasta ${model.gpuLength} mm`],
  board:['boardModel',componentCatalogs.boardModel,model=>`${model.form} · ${model.socket} · ${model.slots} ranuras ${model.memory} · ${model.nvme} M.2 NVMe / ${model.sata} SATA`],
  cpu:['cpuModel',componentCatalogs.cpuModel,model=>`${model.socket} · ${model.cores} núcleos · TDP de ficha ${model.tdp} W · límite de referencia ${model.limit} °C`],
  cooler:[null,coolerOptions,model=>model.coolingType==='aio'?`Refrigeración líquida · radiador ${model.size?`${model.size} mm`:'configurable'} · ${model.thickness} mm de grosor`:
    `${model.width} × ${model.depth} × ${model.height} mm · ${model.towers===2?'Doble torre':'Una torre'} · ${model.fans} ventilador(es) incluidos`],
  gpu:['gpuModel',gpuModels,model=>`${model.power} W · ${model.depth} × ${model.width} × ${model.height} mm`],
  ram:['ramModel',componentCatalogs.ramModel,model=>`${model.type}${model.height?` · altura ${model.height} mm`:''}`],
  drive:['driveModel',componentCatalogs.driveModel,model=>model.kind==='none'?'Sin unidad seleccionada':`${model.kind} · ${model.length} × ${model.width} × ${model.height} mm`],
  psu:['psuModel',componentCatalogs.psuModel,model=>`${model.atx??model.form} · ${model.watts} W nominales · ${model.depth} mm`]
};

function applyMemoryKit(model){
  for(const field of ['ramModules','ramSize','ramSpeed','ramCL'])s[field]=model[field];
}

function chooseModel(kind,id){
  const [key,models]=pickerSpecs[kind];
  const model=models[id];
  if(kind==='gpu'){
    s.gpuTuning[s.gpuModel]={hotspotDelta:s.hotspotDelta,gpuCoreOffset:s.gpuCoreOffset};
    const saved=s.gpuTuning[id];
    s.hotspotDelta=saved?.hotspotDelta??model.hotspotDelta;
    s.gpuCoreOffset=saved?.gpuCoreOffset??0;
    if(s.workload!=='custom')s.gpu=workloadFor(s.workload,id,s.cpuModel).gpu;
  }
  if(key)s[key]=id;
  if(kind==='case'&&s.preset!=='custom')s.fans=makeFans(s.preset,s);
  if(kind==='cpu'&&s.workload!=='custom')s.cpu=workloadFor(s.workload,s.gpuModel,id).cpu;
  if(kind==='psu')s.psuDepth=model.depth;
  if(kind==='ram')applyMemoryKit(model);
  if(kind==='cooler'){
    if(model.coolingType==='aio'){
      s.coolingType='aio';
      s.aioModel=id;
    }else{
      Object.assign(s,{coolingType:'air',cpuCooler:id,cpuFan:model.fan,cpuSecondFan:model.fan,cpuSecond:model.fans===2});
    }
  }
  if(kind==='cooler'||kind==='case'){
    const fits=mount=>caseFor(s).mounts.includes(mount)&&(!liquidCoolers[s.aioModel]?.size||radiators[mount].length===liquidCoolers[s.aioModel].size);
    if(s.coolingType==='aio'&&!fits(s.aioProfile)){
      s.aioProfile=Object.keys(radiators).find(fits)??s.aioProfile;
    }
    enableRadiatorFans();
  }
  syncFans();syncParts();queue();
}

const syncPickers=[];
for(const [kind,[key,models,describe]] of Object.entries(pickerSpecs)){
  const brands=el(kind+'-brand'), choices=el(kind+'-model');
  const shown=()=>modelsOnPlatform(key,models,s.buildPlatform);
  brands.addEventListener('change',()=>{
    const match=Object.entries(shown()).find(([,model])=>model.brand===brands.value);
    if(match)chooseModel(kind,match[0]);
  });
  choices.addEventListener('change',()=>chooseModel(kind,choices.value));
  syncPickers.push(()=>{
    const id=key?s[key]:selectedCooler();
    const model=models[id];
    const available=Object.entries(shown());
    brands.replaceChildren(...[...new Set(available.map(([,item])=>item.brand))].map(brand=>new Option(brand,brand)));
    brands.value=model.brand;
    choices.replaceChildren(...available.filter(([,item])=>item.brand===model.brand).map(([k,item])=>new Option(item.name,k)));
    choices.value=id;
    el(kind+'-spec').textContent=describe(model);
    const source=el(kind+'-source');
    if(source){
      source.hidden=!model.source;
      if(model.source)source.href=model.source;
    }
  });
}
const memoryFields={ramModules:'ram-modules',ramSize:'ram-size',ramSpeed:'ram-speed'};
for(const [key,id] of Object.entries(memoryFields)){
  el(id).addEventListener('change',event=>{s[key]=Number(event.target.value);syncMemory();queue();});
}
function syncMemory(){
  for(const [key,id] of Object.entries(memoryFields))el(id).value=s[key];
  const ram=memoryProfile(s);
  const memory=memoryFor(s);
  el('ram-summary').textContent=`${ram.total} GB · ${ram.channel} canal · latencia CAS ${number(ram.ns)} ns · ${s.ramSpeed} MT/s ${memory.type}`;
}
function syncGpu(){
  const profile=getGpu(s.gpuModel);

  el('hotspot-label').textContent=`Diferencia hotspot vs. GPU a ${profile.power} W (°C)`;
  el('gpu-thermal-help').textContent=profile.limitSensor==='hotspot'
    ?'Hotspot estimado a partir de pruebas comparables. Podés ajustar la diferencia y el sesgo del modelo con lecturas propias.'
    :'El límite oficial se aplica a la temperatura general. Si medís un hotspot válido, podés ingresar su diferencia con la temperatura general.';
  const list=el('gpu-evidence');
  list.replaceChildren();
  for(const [text,href] of profile.evidence){
    const item=document.createElement('li'),a=document.createElement('a');
    a.textContent=text;a.href=href;a.target='_blank';a.rel='noopener';
    item.append(a);list.append(item);
  }
}
el('gpu-cal-reset').addEventListener('click',()=>{
  const profile=getGpu(s.gpuModel);
  s.hotspotDelta=profile.hotspotDelta;s.gpuCoreOffset=0;
  syncParts();queue();
});

function syncParts(){
  el('workload').value=s.workload;
  for(const sync of syncPickers)sync();
  const liquid=s.coolingType==='aio';
  const enclosure=caseFor(s);
  const cooler=getCooler(s.cpuCooler);
  const current=coolerOptions[selectedCooler()];
  el('cooling-selected').textContent=partName(current)+' · Cambiá el modelo en Components.';
  for(const mount of el('aio-profile').options){
    mount.disabled=!enclosure.mounts.includes(mount.value)||(liquid&&current.size&&radiators[mount.value].length!==current.size);
  }
  el('aio-profile').value=s.aioProfile;
  el('air-cooler-controls').hidden=liquid;
  el('aio-controls').hidden=!liquid;
  el('cpu-second-note').textContent=cooler.towers===2?'El segundo ventilador se dibuja entre las dos torres.':'Los dos ventiladores mueven el aire en el mismo sentido. El segundo va del lado de salida.';
  el('cpu-dir').value=s.cpuDir;
  el('cpu-second').checked=s.cpuSecond;
  el('cpu-second-controls').hidden=!s.cpuSecond;
  el('gpu-type').value=s.gpuType;
  syncGpu();syncMemory();
  el('psu-orient').value=s.psuOrient;
  el('hdd-cage').checked=s.hddCage;
  for(const [key,id] of Object.entries(controls)) el(id).value=s[key]??'';
  syncCpuModels();
}
el('workload').addEventListener('change',event=>{
  s.workload=event.target.value;
  if(s.workload!=='custom') Object.assign(s,workloadFor(s.workload,s.gpuModel,s.cpuModel));
  syncParts();queue();
});
for(const [key,id] of Object.entries(controls)){
  const input=el(id);
  input.addEventListener('input',()=>{
    if(!Number.isFinite(input.valueAsNumber)){
      if(key==='hotspotDelta'&&input.value===''){s.hotspotDelta=getGpu(s.gpuModel).hotspotDelta;queue();}
      return;
    }
    s[key]=clamp(input.valueAsNumber,...limits[key]);
    if(!['ambient','psuDepth','psuSpeed','cpuSecondSpeed','hotspotDelta','gpuCoreOffset','ramCL'].includes(key)){
      s.workload='custom';
      el('workload').value='custom';
    }
    if(key==='cpuSpeed'||key==='cpuSecondSpeed') syncCpuModels();
    if(key==='ramCL')syncMemory();
    queue();
  });
  input.addEventListener('change',()=>input.value=s[key]??'');
}
function enableRadiatorFans() {
  const radiator=radiatorFor(s);
  if(!radiator)return;
  for(const i of radiator.positions){
    if(s.fans[i].dir==='off')s.fans[i].dir=radiator.edge==='front'?'in':'out';
  }
}
el('aio-profile').addEventListener('change',event=>{
  s.aioProfile=event.target.value;
  enableRadiatorFans();
  customPreset();
  syncFans();
  queue();
});
el('cpu-second').addEventListener('change',event=>{
  s.cpuSecond=event.target.checked;
  syncParts();
  queue();
});
el('cpu-dir').addEventListener('change',event=>{s.cpuDir=event.target.value;queue();});
el('psu-orient').addEventListener('change',event=>{s.psuOrient=event.target.value;queue();});
el('hdd-cage').addEventListener('change',event=>{s.hddCage=event.target.checked;queue();});
el('gpu-type').addEventListener('change',event=>{s.gpuType=event.target.value;queue();});
const pages=[...document.querySelectorAll('.page')];
const navigation=[...document.querySelectorAll('[data-nav]')];
let currentPage;
function syncViewVisibility(){
  renderer.visible(currentPage==='airflow'&&view==='2d');
  renderer3D.visible(currentPage==='airflow'&&view!=='2d');
}
function openPage(){
  const target=location.hash.slice(1);
  const requested=target==='fps-title'?'airflow':pages.some(page=>page.id===target)?target:'home';
  const next=requested==='components'&&!s.buildPlatform?'setup':requested;
  pages.forEach(page=>page.hidden=page.id!==next);
  for(const link of navigation){
    if(link.dataset.nav===(next==='setup'?'components':next))link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  if(target==='fps-title')el(target).scrollIntoView();
  else if(next!==currentPage)window.scrollTo(0,0);
  if(next==='setup'){
    setup.elements.platform.value=s.buildPlatform??'';
    setup.elements.purpose.value=s.buildUse??'';
  }
  currentPage=next;
  syncViewVisibility();
}
const setup=el('build-setup');
setup.addEventListener('submit',event=>{
  event.preventDefault();
  const data=new FormData(setup);
  const platform=data.get('platform');
  const use=data.get('purpose');
  if(!Object.hasOwn(platformDefaults,platform)||!Object.hasOwn(buildUses,use))return;
  s.buildPlatform=platform;
  s.buildUse=use;
  for(const [field,fallback] of Object.entries(platformDefaults[platform])){
    const allowed=modelsOnPlatform(field,componentCatalogs[field],platform);
    if(Object.hasOwn(allowed,s[field]))continue;
    s[field]=fallback;
    if(field==='ramModel')applyMemoryKit(allowed[fallback]);
    if(field==='cpuModel'&&s.workload!=='custom')s.cpu=workloadFor(s.workload,s.gpuModel,fallback).cpu;
  }
  syncParts();
  queue();
  location.hash='components';
  openPage();
});
window.addEventListener('hashchange',openPage);

const layers=[...document.querySelectorAll('[data-layer]')];
for(const button of layers){
  button.setAttribute('aria-pressed',String(button.classList.contains('active')));
  button.addEventListener('click',()=>{
    for(const layer of layers){
      layer.classList.toggle('active',layer===button);
      layer.setAttribute('aria-pressed',String(layer===button));
    }
    renderer.layer(button.dataset.layer);
    renderer3D.layer(button.dataset.layer);
  });
}
for(const button of document.querySelectorAll('[data-view]')){
  button.addEventListener('click',()=>{
    view=button.dataset.view;
    const is3D=view!=='2d';
    const real=view==='real';
    for(const other of document.querySelectorAll('[data-view]')){
      other.classList.toggle('active',other===button);
      other.setAttribute('aria-pressed',String(other===button));
    }
    map.hidden=is3D;orbit.hidden=!is3D;
    renderer3D.style(view);
    renderer3D.airflow(el('real-air').checked);
    syncViewVisibility();
    el('real-tools').hidden=!real;
    el('orbit-tools').hidden=!is3D;
    el('view-description').textContent=real?'Montaje ilustrado a escala':is3D?'Vista 3D · proyección del flujo calculado':'Vista lateral y frontal · escala común';
    el('map-hint').textContent=is3D?'Arrastrá para girar · + y − para acercar o alejar':'Tocá un punto para medir el aire';
    showProbe();
  });
}
el('real-panels').addEventListener('change',event=>renderer3D.panels(event.target.checked));
el('real-air').addEventListener('change',event=>renderer3D.airflow(event.target.checked));
el('zoom-in').addEventListener('click',()=>renderer3D.resizeZoom(1.15));
el('zoom-out').addEventListener('click',()=>renderer3D.resizeZoom(.87));
el('reset-view').addEventListener('click',()=>renderer3D.reset());
function syncPause(){
  renderer.paused(motionPaused);
  renderer3D.paused(motionPaused);
  el('pause').ariaPressed=String(motionPaused);
  el('pause').textContent=motionPaused?'Reanudar':'Pausar';
}
reducedMotion.addEventListener('change',event=>{motionPaused=event.matches;syncPause();});
el('pause').addEventListener('click',()=>{motionPaused=!motionPaused;syncPause();});
el('open-method').addEventListener('click',()=>el('method').showModal());
el('close-method').addEventListener('click',()=>el('method').close());

function setMetric(id,value,unit,sub){
  el(id+'-value').innerHTML=`${value} <small>${unit}</small>`;
  el(id+'-sub').innerHTML=sub;
}
function delta(value,baseline){
  const diff=Math.round((value-baseline)*10)/10;
  if(Math.abs(diff)<.1)return '0,0 °C vs. fábrica';
  const sign=diff<0?'−':'+';
  return `<b class="${diff>0?'hot':''}">${sign}${temp(Math.abs(diff))}</b> vs. fábrica`;
}
const updateGaming=setupGaming();

function renderCompatibility(result){
  const checks=compatibility(s,result.radiator,result.caseFans);
  const errors=checks.filter(check=>check.status==='error').length;
  const warnings=checks.filter(check=>check.status==='notice').length;
  el('compatibility-summary').textContent=errors?`${errors} incompatibilidad(es)`:warnings?'Las comprobaciones básicas coinciden. Hay detalles de montaje para revisar.':'Las comprobaciones básicas coinciden.';
  el('thermal-compatibility').hidden=errors===0;
  el('compatibility-checks').replaceChildren(...checks.map(({status,label,message})=>{
    const li=document.createElement('li');
    li.dataset.status=status;
    const title=document.createElement('strong');
    title.textContent=label;
    const detail=document.createElement('span');
    const marker=status==='ok'?'✓':status==='error'?'×':'!';
    detail.textContent=`${marker} ${message}`;
    li.append(title,detail);
    return li;
  }));
  return errors===0;
}

function renderBuildOverview(result,compatible){
  const fit=suitability(s);
  el('build-profile').textContent=fit?`${s.buildPlatform} · ${fit.label}`:'Elegí la plataforma y el uso del equipo.';
  el('use-fit').hidden=!fit;
  if(fit){
    el('use-summary').textContent=!compatible?'Hay incompatibilidades que resolver en el armado.':fit.meets?'Cumple los objetivos orientativos de este perfil.':'Hay objetivos de este perfil que todavía no se cumplen.';
    el('use-note').textContent=fit.note;
    const source=el('use-source');
    source.hidden=!fit.source;
    if(fit.source)source.href=fit.source;
    el('use-targets').replaceChildren(...fit.targets.map(({label,actual,target,unit})=>{
      const row=document.createElement('li');
      row.dataset.state=actual>=target?'ok':'notice';
      row.textContent=`${actual>=target?'✓':'!'} ${label} · ${actual} ${unit} / objetivo ${target} ${unit}`;
      return row;
    }));
  }
  const budget=powerBudget(s,result.caseFans);
  const {capacity,load,spare,target,vendor,reserveWatts,status}=budget;
  el('power-total').textContent=`${number(load,0)} / ${capacity} W`;
  const meter=el('power-meter');
  meter.value=Math.min(1,budget.usage);
  meter.setAttribute('aria-valuetext',`${number(load,0)} W de ${capacity} W`);
  meter.closest('.power-panel').dataset.state=status;
  el('power-status').textContent=status==='bad'?'Supera la capacidad nominal de la fuente.':
    status==='notice'?'La fuente queda por debajo de la recomendación del armado.':'La capacidad nominal cubre la recomendación del armado.';
  el('power-spare').textContent=spare>=0?`${number(spare,0)} W disponibles · ${number(100*budget.usage,0)} % utilizado`:
    `${number(-spare,0)} W por encima de la capacidad · ${number(100*budget.usage,0)} % utilizado`;
  el('power-target').textContent=`Objetivo: ${target} W · cálculo +25 %: ${reserveWatts} W · recomendación GPU: ${vendor} W`;
  el('power-parts').replaceChildren(...budget.rows.map(({label,watts,basis})=>{
    const row=document.createElement('li');
    const title=document.createElement('span');
    const power=document.createElement('strong');
    const detail=document.createElement('small');
    title.textContent=label;
    power.textContent=`${number(watts,1)} W`;
    detail.textContent=basis;
    row.append(title,power,detail);
    return row;
  }));
}

function update(){
  scheduled=0;
  result=solve(s);
  const compatible=renderCompatibility(result);
  renderBuildOverview(result,compatible);
  el('cpu-metric-title').textContent=partName(result.cpuProfile)+' · paquete';
  const key=JSON.stringify([s.frontPath,s.lowerPath,s.frontOpening,s.bottomOpening,s.psuBehind,s.caseModel,s.boardModel,s.cpuModel,s.ramModel,s.ramModules,s.driveModel,s.psuModel,s.workload,s.ambient,s.cpu,s.gpu,s.other,s.cpuSpeed,s.gpuSpeed,s.cpuDir,s.gpuType,s.psuOrient,s.psuSpeed,s.psuDepth,s.hddCage,s.hotspotDelta,s.gpuModel,s.gpuCoreOffset]);
  if(baseKey!==key){
    base=solve({...s,hyp:false,frontSize:120,coolingType:'air',cpuCooler:defaultCooler,cpuFan:'af125',cpuSecond:false,fans:makeFans('stock',s)});
    baseKey=key;
  }
  const span=20;
  el('scale-min').textContent=`${s.ambient} °C`;
  el('scale-max').textContent=`${s.ambient+span} °C+`;
  el('ambient-value').textContent=`${s.ambient} °C`;
  setMetric('air',number(result.air),'°C',`${delta(result.air,base.air)} · promedio`);
  setMetric('cpu',number(result.cpu),'°C',`Aire al ${result.radiator?'radiador':'cooler'} ${temp(result.cpuAir)} · ${delta(result.cpu,base.cpu)}`);
  const {gpuProfile,hotspot,gpuRange}=result;
  const edgeRange=`Rango orientativo ${Math.round(gpuRange.low)}–${Math.round(gpuRange.high)} °C`;
  el('gpu-metric-title').textContent=`${gpuProfile.name} · general`;
  setMetric('gpu',number(result.gpu),'°C',`${delta(result.gpu,base.gpu)}<br>${edgeRange}`);
  const hotspotText=hotspot?`${delta(hotspot.expected,base.hotspot.expected)}<br>Rango orientativo ${Math.round(hotspot.low)}–${Math.round(hotspot.high)} °C`:
    'Disponible al ingresar una diferencia medida en Componentes.';
  setMetric('hotspot',hotspot?number(hotspot.expected):'—',hotspot?'°C':'',hotspotText);
  const useHotspot=gpuProfile.limitSensor==='hotspot';
  const observed=useHotspot?hotspot.expected:result.gpu;
  const upper=useHotspot?hotspot.high:gpuRange.high;
  const margin=gpuProfile.limit-observed;
  const label=useHotspot?'hotspot':'temperatura general';
  el('hotspot-margin').textContent=`Límite de referencia (${label}) ${gpuProfile.limit} °C · margen ${number(margin)} °C`;
  el('hotspot-margin').classList.toggle('hot',upper>=gpuProfile.limit);
  updateGaming(result,base,s);
  const pressure=Math.abs(result.pressure)<.45?'casi neutra':result.pressure>0?'positiva':'negativa';
  const renewal=(result.inflow+result.outflow)/2;
  const change=Math.round(renewal-(base.inflow+base.outflow)/2);
  const relative=change ? ` · ${change>0?'+':'−'}${Math.abs(change)} CFM vs. fábrica` : '';
  setMetric('flow',number(renewal,0),'CFM',`Presión ${pressure}${relative}`);
  const {front,side,slits,floor}=result.outside;
  const {paths}=result.layout;
  const frontSummary={
    mesh:`${number(front.in)} CFM por la malla frontal`,
    sealed:'Frente sellado · 0 CFM por el frente',
    slotted:`${number(slits.in)} CFM por las ranuras hacia la cámara frontal`,
    aquarium:`${number(side.in)} CFM por la rejilla lateral · frente sellado`
  };
  el('outside-flow').textContent=frontSummary[paths.front];
  el('lower-flow').textContent=paths.lower==='floor'?`${number(floor.in)} CFM entran del exterior por el piso`:
    paths.lower==='solid'?'Cubierta cerrada · los ventiladores no toman aire a través de la chapa':
      `${number(result.lowerFront)} CFM llegan del frente · ${number(result.lowerReturn)} CFM bajan desde la cámara principal`;
  const psuLabel=paths.secondChamber?'Segunda cámara → fuente → salida trasera':
    s.psuOrient==='down'?'Filtro inferior → fuente → salida trasera':'Cámara principal → fuente → salida trasera';
  el('psu-flow').textContent=`${psuLabel} · ${number(result.psuFlow)} CFM estimados`;
  for(const mount of result.caseFans){
    const output=fanRows.children[mount.i].querySelector('.mount-flow');
    const q=result.fanFlow[mount.i];
    output.hidden=!mount.visible||mount.dir==='off';
    if(output.hidden)continue;
    const blocked=mount.edge==='front'&&['sealed','aquarium'].includes(paths.front)||mount.edge==='bottom'&&paths.lower==='solid';
    const source=blocked?' · paso cerrado':q>.05?' · entrada':q<-.05?' · salida':' · flujo casi nulo';
    const obstruction=mount.edge==='bottom'&&!paths.secondChamber&&mount.center-mount.spec.size/2<result.layout.depth?' · obstrucción por la fuente':'';
    const outdoor=mount.edge==='bottom'&&q>.05?` · ${Math.round(100*clamp(result.lowerFresh[mount.i]/q,0,1))} % de aire directo del exterior`:'';
    output.textContent=`${number(Math.abs(q))} CFM${source}${outdoor}${obstruction}`;
  }
  const traces=traceFlow(result);
  renderer.data(s,result,span,traces);
  renderer3D.data(s,result,span,traces);
  showProbe();
  try{localStorage.setItem(storage,JSON.stringify(s));}catch{}
}
function queue(){if(!scheduled)scheduled=requestAnimationFrame(update);}
function mousePoint(event){
  const {left,top,width,height}=map.getBoundingClientRect();
  return renderer.coords((event.clientX-left)*map.width/width,(event.clientY-top)*map.height/height);
}
function showProbe(){
  renderer.point(point);
  probe.hidden=!point||view!=='2d';
  if(!point||!result) return;
  const [x,y]=renderer.screen(...point);
  probe.style.left=`${x/map.width*100}%`;
  probe.style.top=`${y/map.height*100}%`;
  probe.textContent=result.layout.solid(...point)?'Zona ocupada':`Aire · ${temp(s.ambient+sample(result.t,...point))}`;
}
map.addEventListener('pointermove',event=>{
  if(locked||event.pointerType==='touch')return;
  point=mousePoint(event);showProbe();
});
map.addEventListener('pointerleave',()=>{
  if(!locked){point=null;showProbe();}
});
map.addEventListener('click',event=>{
  const next=mousePoint(event);
  const same=point&&next&&Math.hypot(point[0]-next[0],point[1]-next[1])<.025;
  if(locked&&same){locked=false;point=null;}
  else {point=next;locked=!!point;}
  showProbe();
});
map.addEventListener('keydown',event=>{
  const moves={ArrowLeft:[-.025,0],ArrowRight:[.025,0],ArrowUp:[0,-.025],ArrowDown:[0,.025]};
  if(event.key==='Escape'){locked=false;point=null;showProbe();return;}
  const delta=moves[event.key];
  if(!delta)return;
  event.preventDefault();
  point=(point??[.5,.5]).map((n,i)=>clamp(n+delta[i],0,1));
  locked=true;showProbe();
});
syncPaths();syncFans();syncParts();syncPause();openPage();update();
