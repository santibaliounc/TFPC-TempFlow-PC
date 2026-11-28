import {games,gameFps,thermalImpact,memoryProfile,defaultMemory} from './performance.mjs';

import {getGpu,defaultGpu} from './gpu-profiles.mjs';
import {memoryFor} from './hardware.mjs';

const labels={competitive:'Competitivos',popular:'Populares',aaa:'AAA'};
const storageKey='tfpc-fps-v1';
const format=new Intl.NumberFormat('es-AR',{maximumFractionDigits:1});
const signed=n=>n>0?`+${format.format(n)}`:format.format(n);

export function setupGaming() {
  const el=id=>document.getElementById(id);
  const group=el('fps-group'), table=el('fps-rows'), title=el('fps-game'), resolution=el('fps-resolution');
  const a=el('fps-before'),b=el('fps-after'),diff=el('fps-delta');
  let supported=true;
  let saved={}, gpuId=defaultGpu, memory=defaultMemory, hardwareKey='';
  try {
    const raw=JSON.parse(localStorage.getItem(storageKey));
    if(raw&&typeof raw==='object'&&!Array.isArray(raw)) saved=raw;
  } catch {}

  for(const [category,label] of Object.entries(labels)){
    const choices=document.createElement('optgroup');
    choices.label=label;
    for(const game of games.filter(g=>g.group===category)) choices.append(new Option(game.name,game.id));
    title.append(choices);
  }

  function renderTable(){
    table.replaceChildren();
    if(!supported){
      const row=table.insertRow(),cell=row.insertCell();
      cell.colSpan=6;
      cell.textContent='Este armado queda fuera de los perfiles de FPS calibrados. Podés cargar tus FPS medidos.';
      return;
    }
    for(const game of games){
      if(group.value!=='all'&&game.group!==group.value) continue;
      const {fps1080,fps1440,delta,limitedMemory,limitedVram}=gameFps(game,gpuId,memory);
      const gpuDelta=fps1080-gameFps(game,defaultGpu,memory).fps1080;
      const row=document.createElement('tr');
      const name=document.createElement('th');
      name.scope='row';
      name.textContent=game.name;
      const notices=[limitedMemory?'RAM ajustada para este juego':'',limitedVram?'8 GB de VRAM: posibles tirones según texturas y escena':''].filter(Boolean);
      if(notices.length){
        const note=document.createElement('small');
        note.className='game-notice';
        note.textContent=notices.join(' · ');
        name.append(note);
      }
      row.append(name);
      for(const value of [labels[game.group],fps1080,fps1440,signed(delta),signed(gpuDelta)]){
        const cell=document.createElement('td');
        cell.textContent=value;
        row.append(cell);
      }
      table.append(row);
    }
  }

  const shortKey=()=>`${title.value}/${resolution.value}`;
  const key=()=>`${hardwareKey}/${shortKey()}`;
  const legacy=()=>supported&&gpuId===defaultGpu&&Object.keys(defaultMemory).every(k=>memory[k]===defaultMemory[k]);
  const valid=n=>Number.isFinite(n)&&n>0&&n<=3000;
  function compute(){
    const first=a.valueAsNumber,second=b.valueAsNumber;
    if(!valid(first)||!valid(second)){
      diff.textContent='Ingresá los dos promedios para calcular la diferencia.';
      return;
    }
    const delta=second-first;
    diff.textContent=`${signed(delta)} FPS · ${signed(delta/first*100)} % con el montaje nuevo`;
  }
  function restore(){
    const entry=saved[key()]??(legacy()?saved[shortKey()]:undefined);
    a.value=valid(entry?.before)?entry.before:'';
    b.value=valid(entry?.after)?entry.after:'';
    compute();
  }
  function save(){
    saved[key()]={before:valid(a.valueAsNumber)?a.valueAsNumber:null,after:valid(b.valueAsNumber)?b.valueAsNumber:null};
    try{localStorage.setItem(storageKey,JSON.stringify(saved));}catch {}
    compute();
  }
  group.addEventListener('change',renderTable);
  title.addEventListener('change',restore);
  resolution.addEventListener('change',restore);
  a.addEventListener('input',save);
  b.addEventListener('input',save);
  return (current,baseline,settings)=>{
    const memoryType=memoryFor(settings).type;
    const calibrated=current.cpuProfile.name==='Ryzen 7 5700X'&&memoryType==='DDR4'&&Boolean(getGpu(settings.gpuModel).fpsSlug);
    const referenceKey=calibrated?[]:[settings.cpuModel,memoryType];
    const next=[...referenceKey,settings.gpuModel,...Object.keys(defaultMemory).map(k=>settings[k])].join('/');
    if(next!==hardwareKey){
      supported=calibrated;hardwareKey=next;gpuId=settings.gpuModel;memory={...settings};
      const profile=getGpu(gpuId),{total,channel}=memoryProfile(memory);
      el('fps-hardware').textContent=`${profile.name} ${profile.vram} GB + ${current.cpuProfile.name} · ${total} GB ${memoryType} / ${channel.toLowerCase()} canal · Alta nativa`;
      el('fps-gpu-source').hidden=!supported;
      if(supported)el('fps-gpu-source').href=`https://fpsforecast.com/gpu/${profile.fpsSlug}/`;
      el('fps-cpu-source').hidden=!supported;
      renderTable();restore();
    }
    const workload=settings.workload;
    const currentStatus=thermalImpact(current);
    const baselineStatus=thermalImpact(baseline);
    const near={'limit':'alcanza un límite térmico','near':'queda cerca de un límite térmico','clear':'sin señales de límite térmico'};
    const status=el('fps-thermal');
    status.dataset.level=currentStatus==='clear'&&baselineStatus==='clear'?'clear':'notice';
    if(workload==='idle'){
      status.textContent='Elegí la carga Juegos en Lecturas estimadas para evaluar el efecto térmico en esa carga.';
    }else if(currentStatus==='clear'&&baselineStatus==='clear'){
      status.textContent='≈ 0 FPS de diferencia atribuible a la refrigeración en esta carga, según el modelo.';
    }else{
      status.textContent=`Carga seleccionada: el montaje actual ${near[currentStatus]} y el de referencia ${near[baselineStatus]}. Compará mediciones A/B para cuantificar el efecto en FPS.`;
    }
  };
}
