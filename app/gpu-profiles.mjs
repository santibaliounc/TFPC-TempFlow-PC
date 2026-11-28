export const defaultGpu='rx6700xt';
const zotac={brand:'ZOTAC',pcie8:1,depth:220.5,width:120.25,height:41.6,example:'ZOTAC Twin Edge · referencia visual'};
const tiReview=['Prueba de laboratorio · ≈63 °C en juegos','https://www.igorslab.de/en/nvidia-geforce-rtx-5060-ti-16-gb-in-test-economical-consumption-surprisingly-fast-but-not-with-8gb/12/'];
const tiForum=['Reddit · PNY: 80 °C, caso individual con duda sobre el sensor hotspot','https://www.reddit.com/r/techsupport/comments/1wdahv2/pny_rtx_5060_ti_hitting_2880_mhz_1075v_80c_core/'];
export const gpuProfiles={
  rx6700xt:{
    brand:'MSI',pcie8:2,source:'https://www.msi.com/Graphics-Card/Radeon-RX-6700-XT-MECH-2X-12G-OC/Specification',minPsu:650,name:'RX 6700 XT',vram:12,power:230,gameWatts:210,depth:247,width:131,height:51,example:'MSI MECH 2X · referencia visual',
    generalAtRated:73,spread:8,hotspotDelta:21,hotspotSpread:6,limit:110,limitSensor:'hotspot',fpsSlug:'rx-6700-xt',
    evidence:[
      ['ComputerBase · MSI Gaming X 73 °C general / 98 °C hotspot','https://www.computerbase.de/artikel/grafikkarten/asus-msi-powercolor-sapphire-xfx-radeon-rx-6700-xt-test.75958/seite-2'],
      ['Notebookcheck · referencia y límite de hotspot','https://www.notebookcheck.net/The-new-mid-range-The-AMD-Radeon-RX-6700-XT-Desktop-GPU-is-equipped-with-12-GB-of-VRAM.528182.0.html']
    ]
  },
  rtx5050:{
    ...zotac,source:'https://www.zotac.com/download/mediadrivers/External/GraphicsCard/5050/Brochure/ZT-B50500E-10M-brochure.pdf',minPsu:550,name:'RTX 5050',vram:8,power:130,gameWatts:118,generalAtRated:69,spread:7,limit:87,limitSensor:'general',fpsSlug:'rtx-5050',
    evidence:[
      ['TechSpot · MSI Shadow: pico de 73 °C, un loop de F1 25 de una hora','https://www.techspot.com/review/3011-nvidia-geforce-rtx-5050/'],
      ['PC Gamer · Palit Dual: 67 °C promedio','https://www.pcgamer.com/hardware/graphics-cards/nvidia-rtx-5050-review-palit-dual-edition/']
    ]
  },
  rtx5060:{
    ...zotac,source:'https://www.zotacstore.com/us/graphics-cards/geforce-rtx-5060-twin-edge',minPsu:550,name:'RTX 5060',vram:8,power:145,gameWatts:132,generalAtRated:67,spread:9,limit:89,limitSensor:'general',fpsSlug:'rtx-5060',
    evidence:[
      ['PC Gamer · RTX 5060: 62 °C promedio en la comparativa','https://www.pcgamer.com/hardware/graphics-cards/nvidia-rtx-5050-review-palit-dual-edition/'],
      ['Reddit · ZOTAC Twin Edge OC: 75–80 °C bajo carga, reporte individual','https://www.reddit.com/r/buildapc/comments/1peuccn/zotac_rtx_5060_temps/'],
      ['Foro de ZOTAC en Reddit · cerca de 70 °C bajo carga','https://www.reddit.com/r/ZOTAC/comments/1paifww/zotac_5060_oc_gaming_temperature/']
    ]
  },
  rtx5060ti8:{
    ...zotac,minPsu:600,name:'RTX 5060 Ti',vram:8,power:180,gameWatts:162,generalAtRated:65,spread:9,limit:87,limitSensor:'general',fpsSlug:'rtx-5060-ti-8gb',
    evidence:[['Igor’sLAB · prueba de 16 GB usada como referencia aproximada de esta variante','https://www.igorslab.de/en/nvidia-geforce-rtx-5060-ti-16-gb-in-test-economical-consumption-surprisingly-fast-but-not-with-8gb/12/'],tiForum]
  },
  rtx5060ti16:{
    ...zotac,minPsu:600,name:'RTX 5060 Ti',vram:16,power:180,gameWatts:162,generalAtRated:65,spread:9,limit:87,limitSensor:'general',fpsSlug:'rtx-5060-ti-16gb',evidence:[tiReview,tiForum]
  },
  rx9060xt:{
    brand:'Sapphire',pcie8:1,source:'https://www.sapphiretech.com/en/consumer/pulse-radeon-rx-9060-xt-16g-gddr6',minPsu:450,name:'RX 9060 XT',vram:16,power:160,gameWatts:150,depth:240,width:111.25,height:46.08,example:'Sapphire PULSE · referencia visual',
    generalAtRated:62,spread:8,hotspotDelta:21,hotspotSpread:8,limit:110,limitSensor:'hotspot',fpsSlug:'rx-9060-xt-16gb',
    evidence:[
      ['HWCooling · Sapphire PULSE: 61 °C promedio / hotspot máximo de 81 °C en F1 24','https://www.hwcooling.net/en/test-of-the-sapphire-pulse-amd-radeon-rx-9060-xt-16-gb-affordable-and-capable/15/'],
      ['Foro ComputerBase · Sapphire PULSE: diferencia reportada de ~24 °C','https://www.computerbase.de/forum/threads/temperaturen-der-sapphire-pulse-rx-9060-xt-16-gb.2253801/'],
      ['ArgenGaming · ASUS Prime OC: 52–55 °C general y 81–84 °C hotspot, reporte individual','https://www.reddit.com/r/ArgenGaming/comments/1t3kbq6/estos_valores_est%C3%A1n_bien_para_mi_rx_9060_xt_16gb/'],
      ['Uniko’s Hardware · límite de referencia inferido para ASUS TUF','https://unikoshardware.com/2025/06/tuf-gaming-rx-9060-xt-oc-review.html']
    ]
  },
  rtx5070:{
    brand:'ZOTAC',name:'RTX 5070 Twin Edge OC',pcie8:2,pcie16:300,minPsu:650,vram:12,power:250,gameWatts:225,
    depth:241.5,width:120.1,height:40.6,example:'ZOTAC Twin Edge OC',generalAtRated:70,spread:12,limit:85,limitSensor:'general',
    source:'https://www.zotac.com/pr/product/graphics_card/zotac-gaming-geforce-rtx-5070-twin-edge-oc',
    evidence:[['ZOTAC · dimensiones y potencia; temperatura de modelo genérica','https://www.zotac.com/pr/product/graphics_card/zotac-gaming-geforce-rtx-5070-twin-edge-oc'],
      ['NVIDIA · límite y potencia de sistema','https://www.nvidia.com/en-gb/geforce/graphics-cards/50-series/rtx-5070-family/']]
  },
  rx9070xt:{
    brand:'Sapphire',name:'RX 9070 XT PULSE',pcie8:2,minPsu:750,vram:16,power:304,gameWatts:277,
    depth:320,width:120.25,height:61.6,example:'Sapphire PULSE',generalAtRated:69,spread:12,hotspotDelta:20,hotspotSpread:11,limit:110,limitSensor:'hotspot',
    source:'https://www.sapphiretech.com/en/consumer/pulse-radeon-rx-9070-xt-16g-gddr6',
    evidence:[['Sapphire · dimensiones y potencia; temperatura de modelo genérica','https://www.sapphiretech.com/en/consumer/pulse-radeon-rx-9070-xt-16g-gddr6']]
  }
};
export function getGpu(id){return Object.hasOwn(gpuProfiles,id)?gpuProfiles[id]:gpuProfiles[defaultGpu];}

export function estimateGpu(profile,air,watts,speed,type,hotspotDelta,coreOffset=0){
  const fraction=watts/profile.power;
  const fanFactor=(.155+.25*(1-speed/100)**1.4)/(.155+.25*.35**1.4);
  const general=Math.max(air,air+fraction*((profile.generalAtRated-24)*fanFactor+coreOffset)+(type==='blower'?watts*.043:0));
  const generalError=profile.spread*Math.min(1.5,fraction);
  const delta=hotspotDelta??profile.hotspotDelta;
  const hotspotError=(profile.hotspotSpread??7)*Math.min(1.5,fraction);
  return {
    general,low:Math.max(air,general-generalError),high:general+generalError,
    hotspot:Number.isFinite(delta)?{
      expected:general+fraction*delta,
      low:Math.max(general-generalError,general+fraction*delta-generalError-hotspotError),
      high:general+fraction*delta+generalError+hotspotError
    }:null
  };
}
