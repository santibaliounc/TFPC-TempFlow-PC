import {sample,clamp,W} from './model.mjs';

const colors=[[82,208,255],[62,221,183],[246,197,100],[251,129,105]];
export function color(x,alpha=1){
  const p=clamp(x,0,1)*3,i=Math.min(2,Math.floor(p));
  const rgb=colors[i].map((v,j)=>Math.round(v+(colors[i+1][j]-v)*(p-i)));
  return `rgba(${rgb.join(',')},${alpha})`;
}

export function mountPoint(mount,layout){
  const {edge,at}=mount;
  if(edge==='front') return [1,at,-1,0];
  if(edge==='rear') return [0,at,1,0];
  if(edge==='side')return [(.5+Math.floor(W*.77))/W,at,-1,0];
  if(edge==='top') return [at,0,0,1];
  return [at,layout.paths.lower==='floor'?layout.floorV:layout.shroudV,0,-1];
}

export function traceFlow(r){
  const paths=[], starts=[];
  for(const mount of r.caseFans){
    const q=r.fanFlow[mount.i];
    if(q<.12) continue;
    const [u,v,dx,dy]=mountPoint(mount,r.layout);
    const density=Math.min(3,Math.ceil(q/3));
    for(let j=-density;j<=density;j++){
      const offset=j*mount.span/4;
      starts.push([u+dx*.011+dy*offset,v+dy*.011+dx*offset,true]);
    }
  }
  if(r.layout.paths.front==='aquarium'&&!r.caseFans.some(mount=>mount.edge==='side'&&r.fanFlow[mount.i]>.12)){
    for(const inlet of r.sideInlets){
      if(inlet.cfm>.09)starts.push([(.5+Math.floor(W*.77))/W-.011,inlet.v,true]);
    }
  }
  for(let x=1;x<=12;x++) for(let y=1;y<=11;y++){
    starts.push([(x+Math.sin(x*y*34)*.3)/13,(y+Math.cos(x*y*19)*.3)/12,false]);
  }
  for(const [su,sv,long] of starts){
    let u=su,v=sv,travelTime=0;
    const nodes=[];
    for(let i=0;i<(long?185:29);i++){
      if(u<0||v<0||u>1||v>1||r.layout.solid(u,v)) break;
      const a=sample(r.vx,u,v), b=sample(r.vy,u,v), speed=Math.hypot(a,b);
      if(speed<.038) break;
      nodes.push([u,v,sample(r.t,u,v),travelTime]);
      travelTime+=clamp(27/Math.sqrt(speed),7,135);
      u+=.008*a/speed;
      v+=.008*b/speed;
    }
    if(nodes.length>3) paths.push({nodes,long,duration:nodes.at(-1)[3]});
  }
  return paths;
}

export function tracePosition(path,now){
  const {nodes,duration}=path;
  const phase=now%duration;
  let start=0,end=nodes.length-1;
  while(end-start>1){
    const mid=Math.floor((start+end)/2);
    if(nodes[mid][3]<=phase) start=mid;
    else end=mid;
  }
  const a=nodes[start],b=nodes[end];
  const f=(phase-a[3])/(b[3]-a[3]);
  return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f,start];
}
