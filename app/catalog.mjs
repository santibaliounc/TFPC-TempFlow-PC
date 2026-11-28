export const chassis = Object.freeze({
  height:460, width:210, depth:371, maxCpuCoolerHeight:166,
  source:'https://webapi3.adata.com/storage/downloadfile/xpg_valor_mesh_datasheet.pdf'
});

function fan(brand,name,size,thickness,minRpm,rpm,cfm,pressure,source,reverse=false) {
  return Object.freeze({brand,name,size,thickness,minRpm,rpm,cfm,pressure,source,reverse});
}

export const catalog = Object.freeze({
  aspect120:fan('Fractal Design','Aspect 120',120,25,null,1200,32,.89,'https://www.fractal-design.com/products/fans/aspect/aspect-12/black/'),
  montech120:fan('Montech','120 mm incluido (perfil estimado)',120,25,null,1200,40,.8,'https://www.montechpc.com/air-100-lite'),
  corsairStock:fan('Corsair','AirGuide 120 (incluido)',120,25,null,1200,43,1,'https://www.corsair.com/us/en/p/pc-cases/cc-9011200-ww/4000d-airflow-tempered-glass-mid-tower-atx-case-black-cc-9011200-ww'),
  vento:fan('XPG','VENTO 120',120,25,null,1200,45.3,.68,'https://www.xpg.com/us/xpg/671?tab=spec'),
  ventoArgb:fan('XPG','VENTO 120 ARGB PWM',120,25,300,1850,50,1.5,'https://www.xpg.com/es/xpg/pc-component-vento-120-argb-pwm?tab=spec'),
  hurricane120:fan('XPG','HURRICANE 120 ARGB PWM',120,25,600,2000,61.5,1.42,'https://www.xpg.com/en/xpg/pc-component-fan-hurricane-120-argb-pwm?tab=spec'),
  hurricane140:fan('XPG','HURRICANE 140 ARGB PWM',140,25,700,1800,91,2.2,'https://www.xpg.com/cr/xpg/pc-component-fan-hurricane-140-argb-pwm?tab=spec'),
  p12:fan('Arctic','P12 PWM PST',120,25,200,1800,56.3,2.2,'https://www.arctic.de/media/42/84/78/1693306001/Spec_Sheet_P12_PWM_PST_EN.pdf'),
  p12Pro:fan('Arctic','P12 Pro',120,25,600,3000,77,6.9,'https://www.arctic.de/media/f4/9f/31/1750412251/Spec_Sheet_P12_Pro_EN.pdf'),
  p14:fan('Arctic','P14 PWM PST',140,27,200,1700,72.8,2.4,'https://www.arctic.de/en/P14-PWM-PST/'),
  p14Pro:fan('Arctic','P14 Pro PST',140,27,400,2500,110,5.2,'https://www.arctic.de/en/P14-Pro-PST/P14-Pro-PST'),
  a12:fan('Noctua','NF-A12x25 PWM',120,25,0,2000,60.09,2.34,'https://www.noctua.at/en/products/nf-a12x25-pwm/specifications'),
  a12g2:fan('Noctua','NF-A12x25 G2 PWM',120,25,0,1800,63.15,3.14,'https://www.noctua.at/en/products/nf-a12x25-g2-pwm/specifications'),
  a14g2:fan('Noctua','NF-A14x25 G2 PWM',140,25,0,1500,91.58,2.56,'https://www.noctua.at/en/products/nf-a14x25-g2-pwm/specifications'),
  fc120:fan('DeepCool','FC120',120,25,500,1800,61.91,1.83,'https://es.deepcool.com/products/Cooling/fans/FC120-Daisy-Chain-Performance-ARGB-Fan/2021/13614.shtml'),
  fk120:fan('DeepCool','FK120',120,25,500,1850,68.99,2.19,'https://es.deepcool.com/products/Cooling/fans/FK120-Performance-Fan/2022/15450.shtml'),
  fd12:fan('DeepCool','FD12 ARGB',120,25,400,2050,63.6,2.56,'https://www.deepcool.com/products/Cooling/fans/FD12-ARGB-120mm-Fan/2024/19214.shtml'),
  fl12r:fan('DeepCool','FL12R',120,25,500,2150,55,2.59,'https://www.deepcool.com/products/Cooling/fans/FL12R-Unique-ARGB-Fans/2024/19856.shtml',true),
  ft14:fan('DeepCool','FT14',140,25,500,1650,78.83,3.6,'https://deepcool.com/products/Cooling/fans/FT14-140mm-Performance-Fan/2024/19008.shtml'),
  af125:fan('ID-Cooling','AF-125-K',120,25,500,2000,78.25,2.68,'https://www.idcooling.com/product/detail?id=368&name=AF-125-K'),
  af127:fan('ID-Cooling','AF-127-ARGB-K',120,27,500,2000,78,2.68,'https://www.idcooling.com/product/detail?id=378&name=AF-127-ARGB-K'),
  wf140:fan('ID-Cooling','WF-14025-XT BLACK',140,25,800,1600,76.8,2.14,'https://www.idcooling.com/product/detail?id=247'),
  tf120Reverse:fan('ID-Cooling','TF-12025-ARGB',120,25,500,1500,68.2,1.87,'https://www.idcooling.com/product/detail?id=350&name=TF-12025-ARGB+REVERSE',true),
  tf120ProReverse:fan('ID-Cooling','TF-12025-PRO-ARGB',120,25,500,1800,82.5,2.55,'https://www.idcooling.com/product/detail?id=469',true)
});

const bundledFans = Object.freeze({
  ak400Stock:fan('DeepCool','AK400 incluido',120,25,500,1850,66.47,2.04,'https://global.deepcool.com/products/Cooling/cpuaircoolers/AK400-Performance-CPU-Cooler-1851-1700-AM5/2024/15222.shtml'),
  reduxStock:fan('Noctua','NF-P12 redux-1700 PWM',120,25,450,1700,70.75,2.83,'https://www.noctua.at/en/products/nf-p12-redux-1700-pwm/specifications'),
  se224Stock:fan('ID-Cooling','Original SE-224-XTS',120,25,600,1500,70,2.15,'https://www.idcooling.com/product/detail?id=319'),
  a720Stock:fan('ID-Cooling','Original FROZN A720',140,25,500,1800,98.6,2.26,'https://idcooling.com/product/detail?id=441&name=FROZN+A720+BLACK')
});

export const defaultCooler='a410dk';
export const cpuCoolers=Object.freeze({
  ak400:{brand:'DeepCool',sockets:['AM4','AM5','LGA1700','LGA1851'],name:'AK400',width:127,depth:97,height:155,towers:1,pipes:4,fans:1,fan:'ak400Stock',fanWatts:1.56,source:'https://global.deepcool.com/products/Cooling/cpuaircoolers/AK400-Performance-CPU-Cooler-1851-1700-AM5/2024/15222.shtml'},
  noctuaRedux:{brand:'Noctua',sockets:['AM4','AM5','LGA1700','LGA1851'],name:'NH-U12S redux',width:125,depth:71,height:158,towers:1,pipes:4,fans:1,fan:'reduxStock',source:'https://cdn.noctua.at/media/noctua_nh_u12s_redux_infosheet_en_web.pdf'},
  a410dk:{brand:'ID-Cooling',sockets:['AM4','AM5','LGA1700'],name:'FROZN A410 DK',width:120,depth:98,height:152,towers:1,pipes:4,fans:2,fan:'af125',source:'https://idcooling.com/product/detail?id=445&name=FROZN+A410+DK'},
  a410:{brand:'ID-Cooling',sockets:['AM4','AM5','LGA1700'],name:'FROZN A410 BLACK',width:120,depth:73,height:152,towers:1,pipes:4,fans:1,fan:'af125',source:'https://www.idcooling.com/product/detail?id=411'},
  se224:{brand:'ID-Cooling',sockets:['AM4','AM5','LGA1700'],name:'SE-224-XTS BLACK',width:120,depth:75,height:151,towers:1,pipes:4,fans:1,fan:'se224Stock',source:'https://www.idcooling.com/product/detail?id=319'},
  a610:{brand:'ID-Cooling',sockets:['AM4','AM5','LGA1700'],name:'FROZN A610 BLACK',width:120,depth:92,height:155,towers:1,pipes:6,fans:1,fan:'af125',source:'https://www.idcooling.com/product/detail?id=412'},
  a620:{brand:'ID-Cooling',sockets:['AM4','AM5','LGA1700'],name:'FROZN A620 BLACK',width:120,depth:140,height:154,towers:2,pipes:6,fans:2,fan:'af125',source:'https://www.idcooling.com/product/detail?id=410'},
  a620Argb:{brand:'ID-Cooling',sockets:['AM4','AM5','LGA1700'],name:'FROZN A620 ARGB',width:120,depth:142,height:154,towers:2,pipes:6,fans:2,fan:'af127',source:'https://www.idcooling.com/product/detail?id=415'},
  a720:{brand:'ID-Cooling',sockets:['AM4','AM5','LGA1700'],name:'FROZN A720 BLACK',width:140,depth:153,height:163,towers:2,pipes:7,fans:2,fan:'a720Stock',source:'https://idcooling.com/product/detail?id=441&name=FROZN+A720+BLACK'}
});

export function getCooler(id) {
  return Object.hasOwn(cpuCoolers,id)?cpuCoolers[id]:cpuCoolers[defaultCooler];
}

export function getFan(id) {
  if(Object.hasOwn(catalog,id)) return catalog[id];
  return Object.hasOwn(bundledFans,id)?bundledFans[id]:undefined;
}

export function fanFraction(spec,speed) {
  if(speed===0) return 0;
  return Math.max(speed/100,(spec.minRpm??0)/spec.rpm);
}
