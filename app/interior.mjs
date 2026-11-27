import {chassis} from './catalog.mjs';

export const shroudHeight=351;
export const floorHeight=448;
export const psu={height:86,width:150,fan:120,depth:140,source:'https://www.coolermaster.com/es-global/products/elite-gold-750.html'};
export const gpu={x:37,y:264,depth:247,height:51,width:131};
export const cage={x:219,depth:77,height:66,width:105};

export function interior(s){
  const depth=s.psuDepth??psu.depth;
  const top=floorHeight-psu.height;
  return {
    depth,top,orient:s.psuOrient??'down',speed:s.psuSpeed??55,cage:!!s.hddCage,
    shroudV:shroudHeight/chassis.height,floorV:floorHeight/chassis.height,
    solid(u,v){
      const y=v*chassis.height;
      return y>=floorHeight||(u*chassis.depth<depth&&y>=top);
    }
  };
}

export function psuPath(r){
  const {layout}=r;
  const mid=layout.depth/2;
  return [[mid,layout.orient==='down'?chassis.height+20:shroudHeight-30],
    [mid,layout.orient==='down'?floorHeight:layout.top],[mid,layout.top+43],[-37,layout.top+43]];
}
