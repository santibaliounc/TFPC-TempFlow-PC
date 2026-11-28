import {caseFor,supplyFor,boardFor,driveFor} from './hardware.mjs';

export const psu={height:86,width:150,fan:120,depth:140};
export const gpu={x:37,y:264,depth:247,height:51,width:131};
export const cage={x:219,depth:77,height:66,width:105};

export function interior(s){
  const chassis=caseFor(s), supply=supplyFor(s),board=boardFor(s),drive=driveFor(s);
  const depth=s.psuDepth??supply.depth;
  const floor=chassis.height-12;
  const shroud=floor-97;
  const top=floor-psu.height;
  const cageShape={...cage,x:Math.round(chassis.depth*.59)};
  const driveShape=drive.kind==='NVMe M.2'
    ?{...drive,x:39,y:224,z:18,thickness:drive.height,depth:drive.length}
    :drive.kind==='none'?null:{...drive,x:chassis.depth-126,y:floor-24,z:56,thickness:drive.height,depth:drive.length};
  return {
    chassis,supply,board,drive,driveShape,cageShape,depth,top,shroud,floor,
    orient:s.psuOrient??'down',speed:s.psuSpeed??55,cage:!!s.hddCage,
    shroudV:shroud/chassis.height,floorV:floor/chassis.height,
    solid(u,v){
      const y=v*chassis.height;
      return y>=floor||(u*chassis.depth<depth&&y>=top);
    }
  };
}

export function psuPath(r){
  const {layout}=r;
  const mid=layout.depth/2;
  return [[mid,layout.orient==='down'?layout.chassis.height+20:layout.shroud-30],
    [mid,layout.orient==='down'?layout.floor:layout.top],[mid,layout.top+43],[-37,layout.top+43]];
}
