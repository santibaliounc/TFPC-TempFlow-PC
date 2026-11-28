import {defaultGpu,getGpu} from './gpu-profiles.mjs';

export const defaultMemory=Object.freeze({ramModules:2,ramSize:16,ramSpeed:3200,ramCL:16});
export const cpuThermalLimit=90;

// Native High reference figures from FPS Forecast. The last number is its separate
// Ryzen 7 5700X ceiling at 1080p, used as a cap for both resolutions.
export const games = [
  {id:'cs2',name:'Counter-Strike 2',group:'competitive',values:[240,180,270],gpu:{rtx5050:[190, 145],rtx5060:[255, 195],rtx5060ti16:[290, 220],rtx5060ti8:[290, 220],rx9060xt:[275, 210]}},
  {id:'valorant',name:'VALORANT',group:'competitive',values:[430,320,365],gpu:{rtx5050:[355, 265],rtx5060:[455, 345],rtx5060ti16:[505, 380],rtx5060ti8:[500, 380],rx9060xt:[480, 365]}},
  {id:'siege',name:'Rainbow Six Siege X',group:'competitive',values:[295,210,280],gpu:{rtx5050:[240, 175],rtx5060:[315, 230],rtx5060ti16:[350, 255],rtx5060ti8:[350, 255],rx9060xt:[335, 245]}},
  {id:'apex',name:'Apex Legends',group:'competitive',values:[170,120,155],gpu:{rtx5050:[135, 98],rtx5060:[180, 130],rtx5060ti16:[205, 150],rtx5060ti8:[200, 150],rx9060xt:[195, 140]}},
  {id:'overwatch',name:'Overwatch 2',group:'competitive',values:[240,170,255],gpu:{rtx5050:[190, 135],rtx5060:[255, 185],rtx5060ti16:[290, 205],rtx5060ti8:[290, 205],rx9060xt:[275, 195]}},
  {id:'fortnite',name:'Fortnite',group:'popular',values:[115,81,170],gpu:{rtx5050:[90, 64],rtx5060:[125, 88],rtx5060ti16:[140, 100],rtx5060ti8:[140, 100],rx9060xt:[135, 96]}},
  {id:'warzone',name:'Call of Duty: Warzone / BO6',group:'popular',values:[100,74,140],gpu:{rtx5050:[79, 59],rtx5060:[110, 82],rtx5060ti16:[125, 94],rtx5060ti8:[125, 93],rx9060xt:[120, 89]}},
  {id:'lol',name:'League of Legends',group:'popular',values:[360,300,280],gpu:{rtx5050:[305, 255],rtx5060:[380, 320],rtx5060ti16:[410, 350],rtx5060ti8:[410, 350],rx9060xt:[395, 340]}},
  {id:'forza',name:'Forza Horizon 5',group:'popular',values:[105,87,125],gpu:{rtx5050:[87, 72],rtx5060:[115, 95],rtx5060ti16:[130, 105],rtx5060ti8:[130, 105],rx9060xt:[120, 100]}},
  {id:'elden',name:'Elden Ring',group:'popular',values:[60,60,60],gpu:{rtx5050:[60, 60],rtx5060:[60, 60],rtx5060ti16:[60, 60],rtx5060ti8:[60, 60],rx9060xt:[60, 60]}},
  {id:'cyberpunk',name:'Cyberpunk 2077',group:'aaa',values:[80,53,105],gpu:{rtx5050:[63, 42],rtx5060:[86, 58],rtx5060ti16:[99, 66],rtx5060ti8:[98, 65],rx9060xt:[93, 62]}},
  {id:'rdr2',name:'Red Dead Redemption 2',group:'aaa',values:[79,61,100],gpu:{rtx5050:[65, 50],rtx5060:[84, 66],rtx5060ti16:[94, 73],rtx5060ti8:[94, 73],rx9060xt:[90, 70]}},
  {id:'battlefield',name:'Battlefield 6',group:'aaa',values:[91,68,120],gpu:{rtx5050:[71, 53],rtx5060:[99, 74],rtx5060ti16:[115, 85],rtx5060ti8:[115, 84],rx9060xt:[105, 81]}},
  {id:'wukong',name:'Black Myth: Wukong',group:'aaa',values:[55,37,90],gpu:{rtx5050:[43, 29],rtx5060:[59, 41],rtx5060ti16:[69, 47],rtx5060ti8:[68, 46],rx9060xt:[64, 44]}},
  {id:'hogwarts',name:'Hogwarts Legacy',group:'aaa',values:[86,64,84],gpu:{rtx5050:[68, 52],rtx5060:[92, 71],rtx5060ti16:[105, 80],rtx5060ti8:[105, 79],rx9060xt:[98, 76]}},
  {id:'ghost',name:'Ghost of Tsushima',group:'aaa',values:[89,67,110],gpu:{rtx5050:[70, 53],rtx5060:[96, 73],rtx5060ti16:[110, 83],rtx5060ti8:[110, 82],rx9060xt:[105, 79]}}
];

const heavyMemoryGames=new Set(['warzone','battlefield','hogwarts','cyberpunk','wukong','ghost']);

export function memoryProfile(settings=defaultMemory){
  const {ramModules,ramSize,ramSpeed,ramCL}={...defaultMemory,...settings};
  const total=ramModules*ramSize;
  const ns=2000*ramCL/ramSpeed;
  const channel=ramModules===1?'Simple':ramModules===3?'Asimétrico':'Doble';
  const channelFactor=ramModules===1?.82:ramModules===3?.96:1;
  const effectiveSpeed=Math.min(3800,ramSpeed);
  const speedFactor=Math.max(.83,Math.min(1.13,1+.30*(effectiveSpeed/3200-1)+.08*(10/ns-1)));
  return {total,ns,channel,cpuFactor:speedFactor*channelFactor};
}

export function gameFps(game,gpuId=defaultGpu,memory=defaultMemory){
  const [ref1080,ref1440,cpu]=game.values;
  const [gpu1080,gpu1440]=game.gpu[gpuId]??[ref1080,ref1440];
  const ram=memoryProfile(memory);
  const cpuCeiling=game.id==='elden'?cpu:Math.round(cpu*ram.cpuFactor);
  const heavy=heavyMemoryGames.has(game.id);
  const ramFactor=ram.total<8?.60:heavy&&ram.total<16?.87:1;
  const fps1080=Math.round(Math.min(gpu1080,cpuCeiling)*ramFactor);
  const fps1440=Math.round(Math.min(gpu1440,cpuCeiling)*ramFactor);
  return {fps1080,fps1440,delta:fps1440-fps1080,
    limitedMemory:ram.total<16&&heavy,limitedVram:getGpu(gpuId).vram<=8&&heavy};
}

export function thermalImpact(result) {
  const {gpuProfile,hotspot,gpuRange}=result;
  const reading=gpuProfile.limitSensor==='hotspot'?hotspot.expected:result.gpu;
  const upper=gpuProfile.limitSensor==='hotspot'?hotspot.high:gpuRange.high;
  const limit=result.cpuProfile?.limit??cpuThermalLimit;
  if(result.cpu>=limit||reading>=gpuProfile.limit) return 'limit';
  if(result.cpu>=limit-3||upper>=gpuProfile.limit) return 'near';
  return 'clear';
}
