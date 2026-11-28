import {defaultMemory} from './performance.mjs';
import {defaultGpu,getGpu,estimateGpu} from './gpu-profiles.mjs';
import { catalog,getFan,fanFraction,getCooler,defaultCooler } from './catalog.mjs';

import {interior,gpu as gpuPosition} from './interior.mjs';

import {caseFor,cpuFor,liquidCoolers,componentDefaults} from './hardware.mjs';

export const W = 34;
export const H = 46;
const N = W * H;
const heatPerCFM = 0.56;
const index = (x, y) => y * W + x;
export const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

export const slots = [
  { name:'Frontal alto', edge:'front', center:74, center140:92, model:'vento' },
  { name:'Frontal medio', edge:'front', center:197, model:'vento' },
  { name:'Frontal bajo', edge:'front', center:320, center140:243, model:'vento' },
  { name:'Trasero', edge:'rear', center:95, model:'vento' },
  { name:'Superior trasero', edge:'top', center:103, model:'custom' },
  { name:'Superior frontal', edge:'top', center:250, model:'custom' },
  { name:'Inferior trasero', edge:'bottom', center:63, model:'custom' },
  { name:'Inferior central', edge:'bottom', center:185.5, model:'custom' },
  { name:'Inferior frontal', edge:'bottom', center:308, model:'custom' }
];

export const radiators = {
  top240:{positions:[4,5],edge:'top',size:120,length:240},
  top280:{positions:[4,5],edge:'top',size:140,length:280},
  front240:{positions:[0,1],edge:'front',size:120,length:240},
  front280:{positions:[0,2],edge:'front',size:140,length:280},
  front360:{positions:[0,1,2],edge:'front',size:120,length:360},
  rear120:{positions:[3],edge:'rear',size:120,length:120}
};

export function radiatorFor(settings) {
  if(settings.coolingType!=='aio')return null;
  const profile=radiators[settings.aioProfile]??radiators.top240;
  const cooler=liquidCoolers[settings.aioModel]??liquidCoolers.genericAio;
  return {...profile,thickness:cooler.thickness,physicalLength:cooler.length??profile.length};
}

export function mounts(s) {
  const chassis=caseFor(s);
  const radiator=radiatorFor(s);
  const frontSize=radiator?.edge==='front'?radiator.size:s.frontSize;
  return slots.map((slot,i)=>{
    const fan=s.fans[i];
    const onRadiator=radiator?.positions.includes(i)??false;
    const front140=slot.edge==='front'&&frontSize===140;
    const allowed=onRadiator?[radiator.size]:slot.edge==='top'?[120,140]:[front140?140:120];
    const candidate=Object.hasOwn(catalog,fan.model)?catalog[fan.model]:undefined;
    const spec=candidate&&allowed.includes(candidate.size)?candidate:{
      size:allowed.includes(fan.size)?fan.size:allowed[0],thickness:25,
      rpm:fan.rpm??1500,minRpm:null,pressure:fan.pressure??1.5,cfm:fan.cfm??58
    };
    const axis=slot.edge==='front'||slot.edge==='rear'?chassis.height:chassis.depth;
    const nominal=front140&&slot.center140?slot.center140:slot.center;
    const center=nominal*axis/(slot.edge==='front'||slot.edge==='rear'?460:371);
    return {...slot,...fan,i,allowed,spec,onRadiator,at:center/axis,span:spec.size/(2*axis),
      fraction:fanFraction(spec,fan.speed),
      visible:!(slot.edge==='bottom'&&!s.hyp)&&!(front140&&!slot.center140)};
  });
}

export function cpuCooling(s) {
  const chassis=caseFor(s);
  const cooler=getCooler(s.cpuCooler);
  const original=getFan(cooler.fan);
  const fans=[[s.cpuFan,s.cpuSpeed],[s.cpuSecondFan,s.cpuSecond?s.cpuSecondSpeed:0]].map(([id,speed])=>{
    const candidate=getFan(id);
    const spec=candidate?.size===original.size?candidate:original;
    const fraction=fanFraction(spec,speed);
    const nominal=spec.cfm/catalog.af125.cfm;
    const pressure=spec.pressure/catalog.af125.pressure;
    return {spec,fraction,strength:fraction*nominal**.65*pressure**.22};
  });
  const finDepth=cooler.depth-cooler.fans*original.thickness;
  // Use the real footprint for the sketch and a geometric approximation for heat transfer.
  const center=.32;
  const halfDepth=(finDepth+fans[0].spec.thickness+(s.cpuSecond?fans[1].spec.thickness:0))/(2*chassis.depth);
  const capacity=(finDepth*cooler.width/(48*120))**.22*(cooler.pipes/4)**.12;
  return {cooler,fans,finDepth,center,halfDepth,capacity};
}

export const workloads = {
  idle:{cpu:18,gpu:16,other:3,cpuSpeed:35,gpuSpeed:20},
  game:{cpu:65,gpu:210,other:7,cpuSpeed:70,gpuSpeed:65},
  stress:{cpu:88,gpu:230,other:12,cpuSpeed:90,gpuSpeed:80}
};

export function workloadFor(id,gpuId,cpuModel){
  const profile=getGpu(gpuId);
  const watts={idle:12,game:profile.gameWatts,stress:profile.power};
  return {...workloads[id],cpu:cpuFor({cpuModel})[id],gpu:id==='idle'&&gpuId===defaultGpu?16:watts[id]};
}

export function makeFans(preset,settings) {
  const enclosure=caseFor(settings??{});
  return slots.map((slot, i) => ({
    dir: (i<3&&enclosure.stockFans.includes(i)) || (preset === 'bottom' && i >= 6) ||
      (preset === 'underGpu' && (i === 6 || i === 7)) ? 'in' :
      i === 3 || ((preset === 'top' || preset === 'bottom') && i === 4) ? 'out' : 'off',
    speed:i>=4?70:80, model:i<4?enclosure.stockFan:slot.model, cfm:58, rpm:1500, pressure:1.5, size:120
  }));
}

export function fresh() {
  return {preset:'stock', hyp:false, frontSize:120, psuDepth:140, psuSpeed:55, psuOrient:'down', hddCage:false, fans:makeFans('stock'), ambient:24, workload:'game',
    ...workloadFor('game',defaultGpu), ...defaultMemory, ...componentDefaults, coolingType:'air',aioProfile:'top240',gpuModel:defaultGpu,gpuCoreOffset:0,gpuTuning:{},cpuDir:'rear', cpuCooler:defaultCooler, cpuFan:'af125', cpuSecond:true, cpuSecondFan:'af125', cpuSecondSpeed:70, gpuType:'axial',hotspotDelta:getGpu(defaultGpu).hotspotDelta};
}

function geometry(s,caseFans,cpu,layout,gpuShape) {
  const {chassis,cageShape:cage}=layout;
  const links = Array.from({length:N}, () => []);
  const borders = Array.from({length:N}, () => []);
  const right = new Float64Array(N);
  const down = new Float64Array(N);
  const power = new Float64Array(N);
  const solids=Uint8Array.from({length:N},(_,i)=>layout.solid((i%W+.5)/W,(Math.floor(i/W)+.5)/H));
  const shroudRow=Math.round(layout.shroudV*H)-1;
  const psuColumns=Array.from({length:W},(_,x)=>(x+.5)/W)
    .filter(u=>Math.abs(u*chassis.depth-layout.depth/2)<=60).length;
  const [{strength:primarySpeed},{strength:secondarySpeed}]=cpu.fans;
  const stackHalfWidth=Math.max(.10,cpu.finDepth/(2*chassis.depth));
  const stackHalfHeight=cpu.cooler.width/(2*chassis.height);
  const radiator=radiatorFor(s);
  const edgeFans={front:[],rear:[],top:[],bottom:[]};
  const resistance={front:chassis.frontResistance,rear:.79,top:.68,bottom:.76};
  for(const fan of caseFans) {
    if(!fan.visible||fan.dir==='off'||fan.fraction===0||fan.spec.cfm===0) continue;
    const n=fan.edge==='front'||fan.edge==='rear'?H:W;
    const count=Array.from({length:n},(_,i)=>(i+.5)/n)
      .filter(at=>Math.abs(fan.at-at)<=fan.span).length;
    // Approximate a fan curve from its free-air flow and shutoff pressure.
    const head=17*(fan.spec.pressure/.68)*fan.fraction**2;
    const nominal=fan.spec.cfm*fan.fraction*resistance[fan.edge];
    edgeFans[fan.edge].push({...fan,g:nominal*(fan.onRadiator?.62*(27/radiator.thickness)**.4:1)/(count*head),head:fan.dir==='in'?head:-head});
  }
  // Fans in series add pressure across opposite sides of the fin stack.
  const direction = s.cpuDir === 'rear' ? -1 : 1;
  function add(i,j,g,head,mix=.34,si=-1) {
    links[i].push({j,g,head,mix,si});
    links[j].push({j:i,g,head:-head,mix,si});
  }
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = index(x,y);
      if(solids[i]) continue;
      const u = (x+.5)/W;
      const v = (y+.5)/H;
      const inGPU = u > gpuShape.x/chassis.depth && u < (gpuShape.x+gpuShape.depth)/chassis.depth && v > gpuShape.y/chassis.height && v < (gpuShape.y+gpuShape.height)/chassis.height;
      const xMm=u*chassis.depth;
      const inLower=y>shroudRow;
      const overPsu=inLower&&xMm<layout.depth;
      const inCage=layout.cage&&inLower&&xMm>=cage.x&&xMm<cage.x+cage.depth&&v*chassis.height>layout.floor-cage.height;
      const lowerResistance=overPsu?.10:inCage?.24:inLower?.76:1;
      const nearBoard=u>.061&&u<(.061+layout.board.width/chassis.depth)&&v>.092&&v<(.092+layout.board.height/chassis.height);
      const boardResistance=nearBoard?.92:1;
      const inCPU = !radiator && Math.abs(u-cpu.center)<stackHalfWidth && Math.abs(v-.35)<stackHalfHeight;
      if(x<W-1&&!solids[i+1]) {
        const downstream = s.cpuDir === 'rear' ? u < cpu.center : u >= cpu.center;
        const cpuHead = inCPU ? direction*(2.8*primarySpeed + (downstream ? 3.0*secondarySpeed**1.3 : 0)) : 0;
        const gpuHead = inGPU && s.gpuType === 'blower' ? -s.gpuSpeed/100 * 2 : 0;
        add(i,i+1,(inCPU?.90:inGPU?.98:2.45)*lowerResistance*boardResistance,cpuHead+gpuHead,inLower?.09:.34);
      }
      if(y<H-1&&!solids[i+W]){
        if(y===shroudRow){
          const fan=edgeFans.bottom.find(f=>Math.abs(f.at-u)<=f.span);
          const overSource=xMm<layout.depth;
          const gapFactor=overSource?.30:1;
          if(fan){
            add(i,i+W,fan.g*gapFactor,-fan.head,.08,fan.i);
          } else {
            add(i,i+W,(xMm<310?.065:.30)*gapFactor,0,.035);
          }
        } else {
          const gpuHead=inGPU&&s.gpuType==='axial'?-s.gpuSpeed/100*2:0;
          add(i,i+W,(inCPU?.37:inGPU?.55:1.12)*lowerResistance*boardResistance,gpuHead,inLower?.09:.34);
        }
      }
      function border(edge,at,normalX,normalY,leak){
        const fan=edgeFans[edge].find(f=>Math.abs(f.at-at)<=f.span);
        const obstructed=caseFans.some(mount=>mount.onRadiator&&mount.edge===edge&&Math.abs(mount.at-at)<=mount.span);
        borders[i].push(fan?{g:fan.g,head:fan.head,si:fan.i,normalX,normalY,edge}:
          {g:obstructed?leak*.62*(27/radiator.thickness)**.4:leak,head:0,si:-1,normalX,normalY,edge});
      }
      if(x===W-1) border('front',v,1,0,inLower?.13:.042);
      if(x===0&&!inLower) border('rear',v,-1,0,v<.74?.052:.019);
      if(y===0) border('top',u,0,-1,u>.09&&u<.9?.066:.008);
      // With the fan facing up, the PSU exhausts air from its compartment through the rear.
      if(layout.orient==='up'&&y===shroudRow&&Math.abs(xMm-layout.depth/2)<60){
        const speed=layout.speed/100;
        borders[i].push({g:Math.max(.025,1.4/psuColumns),head:-24*speed,si:-1,normalX:0,normalY:1,edge:'psu'});
      }
    }
  }

  function heat(watts, u, v, sx, sy) {
    let total = 0;
    const weights = new Float64Array(N);
    for (let i=0; i<N; i++) {
      if(solids[i]) continue;
      const x=(i%W+.5)/W;
      const y=(Math.floor(i/W)+.5)/H;
      weights[i] = Math.exp(-.5*(((x-u)/sx)**2+((y-v)/sy)**2));
      total += weights[i];
    }
    for (let i=0; i<N; i++) power[i] += watts*weights[i]/total;
  }
  if(radiator){
    for(const mount of caseFans.filter(fan=>fan.onRadiator)){
      const exhaust=mount.dir==='out'?mount.fraction:0;
      const roomHeat=s.cpu*(1-.9*Math.min(1,exhaust/.55))/radiator.positions.length;
      const [u,v]=radiatorPoint(mount);
      heat(roomHeat,u,v,.048,.052);
    }
  } else {
    heat(s.cpu,cpu.center+direction*stackHalfWidth*.83,.345,.051,.061);
  }
  heat(s.gpu*(s.gpuType === 'blower' ? .28+.62*(1-s.gpuSpeed/100) : 1), (gpuShape.x+gpuShape.depth*.42)/chassis.depth,(gpuShape.y-9)/chassis.height,gpuShape.depth/chassis.depth*.22,.069);
  const idle=s.workload==='idle';
  const boardHeat=idle?layout.board.idle:layout.board.load;
  const driveHeat=idle?layout.drive.idle:layout.drive.load;
  heat(s.other+boardHeat,.061+layout.board.width/chassis.depth*.36,.092+layout.board.height/chassis.height*.55,.17,.17);
  if(layout.driveShape){
    const storage=layout.driveShape;
    heat(driveHeat,(storage.x+storage.length*.5)/chassis.depth,storage.y/chassis.height,.05,.04);
  }
  const watts=s.cpu+s.gpu+s.other+boardHeat+driveHeat;
  heat(watts*(1/layout.supply.efficiency-1)*(layout.orient==='down'?.08:.15),layout.depth*.5/chassis.depth,layout.shroudV-.04,.067,.045);
  return {links,borders,power,right,down,solids,shroudRow};
}

export function radiatorPoint(mount) {
  if(mount.edge==='top')return [mount.at,.075];
  return [mount.edge==='front'?.925:.075,mount.at];
}

export function sample(data, u, v) {
  const x = clamp(u*W-.5,0,W-1);
  const y = clamp(v*H-.5,0,H-1);
  const a = Math.floor(x), b = Math.floor(y), c = Math.min(a+1,W-1), d = Math.min(b+1,H-1);
  return (data[index(a,b)]*(1-(x-a))+data[index(c,b)]*(x-a))*(1-(y-b)) +
    (data[index(a,d)]*(1-(x-a))+data[index(c,d)]*(x-a))*(y-b);
}

export function solve(s) {
  const caseFans=mounts(s), cpuSetup=cpuCooling(s);
  const layout=interior(s);
  const chassis=layout.chassis,cpuProfile=cpuFor(s);
  const gpuProfile=getGpu(s.gpuModel);
  const gpuShape={...gpuPosition,depth:gpuProfile.depth,width:gpuProfile.width,height:gpuProfile.height};
  const {links,borders,power,right,down,solids,shroudRow}=geometry(s,caseFans,cpuSetup,layout,gpuShape);
  const p = new Float64Array(N);
  const rhs = new Float64Array(N);
  const inv = new Float64Array(N);
  for (let i=0; i<N; i++) {
    let sum=0;
    for (const l of links[i]) { sum+=l.g; rhs[i]-=l.g*l.head; }
    for (const b of borders[i]) { sum+=b.g; rhs[i]+=b.g*b.head; }
    inv[i]=sum?1/sum:0;
  }
  for (let pass=0; pass<1700; pass++) {
    let maxError=0;
    for (let i=0; i<N; i++) {
      let t=rhs[i];
      for (const l of links[i]) t+=p[l.j]*l.g;
      const error=t*inv[i]-p[i];
      p[i]+=1.82*error;
      maxError=Math.max(maxError,Math.abs(error));
    }
    if(maxError<.000015) break;
  }

  let inflow=0, outflow=0, caseIn=0, caseOut=0;
  const vx=new Float64Array(N), vy=new Float64Array(N);
  const fanFlow=slots.map(() => 0);
  const lowerFresh=slots.map(()=>0);
  const outside={front:{in:0,out:0},rear:{in:0,out:0},top:{in:0,out:0},psu:{in:0,out:0}};
  let lowerFront=0;
  let lowerReturn=0;
  for (let i=0; i<N; i++) {
    for (const l of links[i]) {
      l.q=l.g*(p[i]-p[l.j]+l.head);
      if (l.j === i+1) right[i]=l.q;
      if(l.j===i+W){
        down[i]=l.q;
        if(Math.floor(i/W)===shroudRow) lowerReturn+=Math.max(0,l.q);
        if(l.si>=0) fanFlow[l.si]-=l.q;
      }
    }
    for (const b of borders[i]) {
      b.q=b.g*(p[i]-b.head);
      outside[b.edge].in+=Math.max(0,-b.q);
      outside[b.edge].out+=Math.max(0,b.q);
      if(b.edge==='front'&&Math.floor(i/W)>shroudRow) lowerFront+=Math.max(0,-b.q);
      inflow+=Math.max(0,-b.q);
      outflow+=Math.max(0,b.q);
      if (b.si >= 0) {
        fanFlow[b.si]-=b.q;
        caseIn+=Math.max(0,-b.q);
        caseOut+=Math.max(0,b.q);
      }
    }
  }

  // Track air that reaches the cover directly from the front, before it joins the main chamber.
  const freshShare=new Float64Array(N);
  const firstLower=(shroudRow+1)*W;
  for(let pass=0;pass<175;pass++){
    let change=0;
    for(let i=firstLower;i<N;i++){
      if(solids[i]) continue;
      let weighted=0, total=0;
      for(const l of links[i]){
        const q=Math.max(0,-l.q)+.045;
        total+=q;
        weighted+=q*freshShare[l.j];
      }
      for(const b of borders[i]){
        const q=Math.max(0,-b.q);
        total+=q;weighted+=q;
      }
      const next=total?weighted/total:0;
      change=Math.max(change,Math.abs(next-freshShare[i]));
      freshShare[i]=next;
    }
    if(change<.0001) break;
  }
  for(let i=shroudRow*W;i<firstLower;i++){
    for(const l of links[i]){
      if(l.j===i+W&&l.si>=0&&l.q<0) lowerFresh[l.si]+=-l.q*freshShare[l.j];
    }
  }

  const t=new Float64Array(N);
  const thermalInv=new Float64Array(N);
  for (let i=0; i<N; i++) {
    const x=i%W, y=Math.floor(i/W);
    vx[i]=((x>0 ? right[i-1] : 0)+right[i])/2;
    vy[i]=((y>0 ? down[i-W] : 0)+down[i])/2;
    let heatOut=.027;
    for (const l of links[i]) heatOut+=(Math.max(0,l.q)+l.mix)*heatPerCFM;
    for (const b of borders[i]) {
      heatOut+=Math.max(0,b.q)*heatPerCFM;
      vx[i]+=b.normalX*b.q/2;
      vy[i]+=b.normalY*b.q/2;
    }
    thermalInv[i]=1/heatOut;
  }
  for (let pass=0; pass<600; pass++) {
    let maxError=0;
    for (let i=0; i<N; i++) {
      let gain=power[i];
      for (const l of links[i]) gain+=t[l.j]*(Math.max(0,-l.q)+l.mix)*heatPerCFM;
      const error=gain*thermalInv[i]-t[i];
      t[i]+=1.32*error;
      maxError=Math.max(maxError,Math.abs(error));
    }
    if(maxError<.00025) break;
  }
  const ambient=s.ambient;
  const intakeDirection=s.cpuDir==='rear'?1:-1;
  let cpuAir=ambient+sample(t,cpuSetup.center+intakeDirection*(cpuSetup.halfDepth+.048),.35);
  const gpuAir=ambient+[.22,.44,.67].reduce((sum,r)=>sum+sample(t,(gpuShape.x+gpuShape.depth*r)/chassis.depth,
    (gpuShape.y+gpuShape.height+12)/chassis.height),0)/3;
  const [{strength:primarySpeed},{strength:secondarySpeed}]=cpuSetup.fans;
  const effectiveSpeed=clamp(primarySpeed+Math.max(0,1-primarySpeed)*.70*secondarySpeed,0,1);
  const cpuResistance=.31+.54*(1-effectiveSpeed)**1.4;
  let cpu=cpuAir+s.cpu*cpuResistance/(cpuSetup.capacity*(1+.09*secondarySpeed));
  const radiator=radiatorFor(s);
  if(radiator){
    const radiatorFans=caseFans.filter(fan=>fan.onRadiator);
    const flow=radiatorFans.reduce((sum,fan)=>sum+Math.abs(fanFlow[fan.i]),0);
    const intakeHeat=radiatorFans.reduce((sum,fan)=>{
      const q=fanFlow[fan.i];
      return sum+(q<0?-q*sample(t,...radiatorPoint(fan)):0);
    },0);
    cpuAir=ambient+(flow>.1?intakeHeat/flow:sample(t,...radiatorPoint(radiatorFans[0])));
    const coolingArea=radiator.length*radiator.size/(240*120)*(radiator.thickness/27)**.25;
    cpu=cpuAir+s.cpu*(.19+.33/(.65+flow/24)/coolingArea**.55);
  }
  const gpuRange=estimateGpu(gpuProfile,gpuAir,s.gpu,s.gpuSpeed,s.gpuType,s.hotspotDelta,s.gpuCoreOffset);
  const gpu=gpuRange.general;
  const mainCells=(shroudRow+1)*W;
  const psuFlow=layout.orient==='down'?37*layout.speed/100:outside.psu.out;
  return { t,vx,vy,cpuProfile,hotspot:gpuRange.hotspot,gpuRange,gpuProfile,gpuShape,solids,layout,radiator,outside,lowerFront,lowerReturn,lowerFresh,psuFlow,caseFans,cpuSetup,cpu,gpu,cpuAir,gpuAir,ambient,fanFlow,caseIn,caseOut,inflow,outflow,pressure:p.subarray(0,mainCells).reduce((a,b)=>a+b,0)/mainCells,
    air:ambient+t.subarray(0,mainCells).reduce((a,b)=>a+b,0)/mainCells, peak:ambient+Math.max(...t) };
}
