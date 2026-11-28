import { getFan } from './catalog.mjs';
import { W,H,clamp } from './model.mjs';

import {color,mountPoint,tracePosition} from './flow.mjs';
import {psu,psuPath} from './interior.mjs';

export function createRenderer(canvas) {
  const ctx=canvas.getContext('2d');
  let scale=1.04, chassis;
  const mm=n=>n*scale;
  const box={x:103,y:58,w:0,h:0};
  const front={x:626,y:box.y,w:0,h:0};
  const screen=(u,v)=>[box.x+u*box.w,box.y+v*box.h];
  const heat=document.createElement('canvas');
  heat.width=W; heat.height=H;
  const hc=heat.getContext('2d');
  let s,r,span,layer='both',paused=false,visible=true,point=null,paths=[];
  const line=(pts,stroke,width=1)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();};
  function rect(x,y,w,h,fill,stroke,rad=5) {
    ctx.beginPath();ctx.roundRect(x,y,w,h,rad);ctx.fillStyle=fill;ctx.fill();
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}
  }
  function polygon(pts,fill,stroke) {
    ctx.beginPath();pts.forEach(([x,y],i)=>i ? ctx.lineTo(x,y) :ctx.moveTo(x,y));ctx.closePath();
    ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();
  }
  function text(value,x,y,fill='#a8bed0',size=13,align='left',weight=500) {
    ctx.font=`${weight} ${size}px system-ui`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=fill;ctx.fillText(value,x,y);
  }
  function arrow(x,y,dx,dy,c,mag=19) {
    const px=-dy,py=dx;
    line([[x-dx*mag,y-dy*mag],[x,y]],c,2);
    line([[x-dx*7+px*5,y-dy*7+py*5],[x,y],[x-dx*7-px*5,y-dy*7-py*5]],c,2);
  }
  function fan(x,y,rotation,active,c,t,size=120,thickness=25) {
    ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.scale(mm(thickness)/26,mm(size)/74);
    rect(-13,-37,26,74,'#101c28',active?c:'#394859',5);
    ctx.beginPath();ctx.ellipse(0,0,9,29,0,0,2*Math.PI);ctx.strokeStyle=active?c:'#344354';ctx.stroke();
    ctx.save();ctx.scale(.32,1);
    for(let blade=0;blade<5;blade++){
      ctx.save();ctx.rotate((blade/5*2*Math.PI)+t);
      ctx.beginPath();ctx.moveTo(1,-5);ctx.quadraticCurveTo(23,-13,21,-21);ctx.quadraticCurveTo(5,-28,-4,-14);ctx.closePath();
      ctx.fillStyle=active?c+'82':'#384959';ctx.fill();ctx.restore();
    }
    ctx.restore();
    ctx.beginPath();ctx.ellipse(0,0,3,5,0,0,2*Math.PI);ctx.fillStyle=active?c:'#59697b';ctx.fill();
    ctx.restore();
  }
  function chip(x,y,w,label,val,accent) {
    rect(x,y,w,28,'#101c2bea',accent+'85',5);
    text(label,x+8,y+14,accent,12,'left',730);
    text(val,x+w-8,y+14,'#e9f1f9',12,'right',650);
  }

  function dimension(x,y,length,label,vertical=false){
    ctx.save();ctx.translate(x,y);
    if(vertical) ctx.rotate(-Math.PI/2);
    line([[0,0],[length,0]],'#51657a');
    for(const end of [0,length]) line([[end,-4],[end,4]],'#71869b');
    rect(length/2-37,-9,74,18,'#091315',null,0);
    text(label,length/2,0,'#adbfd1',13,'center',700);
    ctx.restore();
  }

  function skeleton() {
    const {x,y,w,h}=box;
    rect(0,0,canvas.width,canvas.height,'#091315',null,0);
    for(let xx=20;xx<canvas.width;xx+=18) for(let yy=14;yy<canvas.height;yy+=18) {
      ctx.fillStyle=(xx-20)%90===0&&(yy-14)%90===0?'#264055':'#1a2b3b';
      ctx.fillRect(xx,yy,1,1);
    }
    for(const view of [box,front]){
      rect(view.x,view.y,view.w,view.h,'#101a28','#60758d',7);
      rect(view.x+3,view.y+3,view.w-6,view.h-22,'#0b1523','#2f4459',4);
      for(const offset of [14,view.w-48]) rect(view.x+offset,view.y+view.h-12,34,11,'#1a2a38','#35495d',2);
    }
    for(let yy=y+12;yy<y+h-22;yy+=7) line([[front.x+7,yy],[front.x+front.w-7,yy]],'#35485b67');
    text('TRASERA',x,37,'#93a9be',13,'left',700);
    text('FRENTE',x+w,37,'#93a9be',13,'right',700);
    text('VISTA FRONTAL',front.x+front.w/2,37,'#93a9be',13,'center',700);
    dimension(x,y+h+23,w,`${chassis.depth} mm`);
    dimension(front.x,y+h+23,front.w,`${chassis.width} mm`);
    dimension(26,y+h,h,`${chassis.height} mm`,true);
  }

  function frontalFan(mount,active,color,t){
    const size=mm(mount.spec.size), x=front.x+front.w/2, y=front.y+mount.at*front.h;
    rect(x-size/2,y-size/2,size,size,active?'#142632':'#101b28',color,6);
    ctx.beginPath();ctx.arc(x,y,size*.445,0,2*Math.PI);ctx.strokeStyle=color;ctx.stroke();
    if(mount.dir!=='off'){
      for(let blade=0;blade<7;blade++){
        ctx.save();ctx.translate(x,y);
        ctx.rotate(blade*2*Math.PI/7+t*mount.fraction*(mount.spec.reverse?-1:1));
        polygon([[size*.035,-size*.10],[size*.19,-size*.37],[size*.34,-size*.23],[size*.14,-size*.05]],color+'54',color+'12');
        ctx.restore();
      }
      ctx.beginPath();ctx.arc(x,y,size*.11,0,2*Math.PI);ctx.fillStyle=color;ctx.fill();
    }
    text(`${mount.spec.size} mm`,x,y+size*.32,'#dce9f7',12,'center',700);
  }

  function hardware(t) {
    const [mx,my]=screen(.061,.092);
    const {board,driveShape}=r.layout;
    rect(mx,my,mm(board.width),mm(board.height),'#123a3988','#376270',5);
    for(let i=0;i<11;i++){
      line([[mx+5,my+20+i*19],[mx+28+i*3,my+20+i*19],[mx+49+i*4,my+32+i*19],[mx+72+i*3,my+32+i*19]],'#3d64766c');
    }
    for(let i=0;i<s.ramModules;i++) rect(mx+mm(169)+i*12,my+17,7,131,'#253448','#516981',2);
    for(let i=0;i<3;i++) rect(mx+12,my+202+i*14,115+i*21,6,'#203842','#45717b',2);
    const {cooler,fans:[main,second],finDepth,center}=r.cpuSetup;
    const [cx,cy]=screen(center,.35);
    if(r.radiator){
      const {edge,physicalLength:length,thickness}=r.radiator;
      const positions=r.caseFans.filter(mount=>mount.onRadiator);
      const center=(positions[0].at+positions.at(-1).at)/2;
      const horizontal=edge==='top';
      const [x,y]=horizontal?screen(center,.07):screen(edge==='front'?.92:.08,center);
      const [width,height]=horizontal?[mm(length),mm(thickness)]:[mm(thickness),mm(length)];
      line([[cx,cy],[cx,y],[x,y]],'#8f77b7',3);
      rect(x-width/2,y-height/2,width,height,'#292239','#a990d3',4);
      rect(cx-19,cy-19,38,38,'#292239','#c4abff',8);
      text('AIO',cx,cy+4,'#d7c1ff',11,'center',700);
      chip(cx-54,cy+25,108,'CPU · AIO',`${Math.round(r.cpu)} °C`,'#c4b4ff');
    } else {
      const stackHeight=mm(cooler.width);
      const span=mm(finDepth/cooler.towers);
      const gap=cooler.towers===2?mm(s.cpuSecond?second.spec.thickness:getFan(cooler.fan).thickness):0;
      const stack=left=>{
        rect(left,cy-stackHeight/2,span,stackHeight,'#212739','#9a89d7',5);
        for(let xx=left+5;xx<left+span-3;xx+=4) line([[xx,cy-stackHeight/2+7],[xx,cy+stackHeight/2-7]],'#65718b');
      };
      if(cooler.towers===2){
        stack(cx-gap/2-span);
        stack(cx+gap/2);
      } else stack(cx-span/2);
      const direction=s.cpuDir==='rear'?-1:1;
      const outer=mm(finDepth)/2+gap/2;
      const upstream=cx-direction*(outer+mm(main.spec.thickness)/2);
      const downstream=cx+direction*outer;
      const secondX=cooler.towers===2?cx:downstream+direction*mm(second.spec.thickness)/2;
      fan(upstream,cy,0,main.fraction>0,'#b5a4ff',t*main.fraction,main.spec.size,main.spec.thickness);
      if(s.cpuSecond) fan(secondX,cy,0,second.fraction>0,'#b5a4ff',t*second.fraction,second.spec.size,second.spec.thickness);
      if(main.fraction>0||second.fraction>0){
        const extra=s.cpuSecond&&cooler.towers===1?mm(second.spec.thickness):0;
        arrow(downstream+direction*(16+extra),cy,direction,0,'#c4b4ff',13);
        if(s.cpuSecond) arrow(upstream-direction*21,cy,direction,0,'#c4b4ff',13);
      }
      chip(cx-74,cy-stackHeight/2-32,148,s.cpuSecond?'CPU · 2 VENT.':'CPU',`${Math.round(r.cpu)} °C`,'#c4b4ff');
    }
    const gpuShape=r.gpuShape;
    const [gx,gy]=screen(gpuShape.x/chassis.depth,gpuShape.y/chassis.height);
    const gpuWidth=mm(gpuShape.depth), gpuHeight=mm(gpuShape.height);
    rect(gx-4,gy-7,gpuWidth,gpuHeight,'#252736','#c98576',5);
    for(let i=0;i<Math.floor(gpuWidth/7.3)-1;i++) line([[gx+5+i*7.3,gy+12],[gx+5+i*7.3,gy+35]],'#685264');
    rect(gx-4,gy-6,gpuWidth,16,'#352e3c','#a9706e',4);
    text(r.gpuProfile.name,gx+10,gy+2,'#ffbda2',11,'left',750);
    if(s.gpuType==='axial'){
      for(const dx of [gpuWidth*.26,gpuWidth*.73]){
        fan(gx+dx,gy+gpuHeight-10,Math.PI/2,s.gpuSpeed>0,'#f5a58d',t*s.gpuSpeed/100,82,12);
        if(s.gpuSpeed>0) arrow(gx+dx,gy+gpuHeight+11,0,-1,'#f5a58d',16);
      }
    } else {
      fan(gx+gpuWidth*.75,gy+gpuHeight-10,Math.PI/2,s.gpuSpeed>0,'#f5a58d',t*s.gpuSpeed/100,82,12);
      if(s.gpuSpeed>0) arrow(gx-20,gy+9,-1,0,'#f5a58d',20);
    }
    const hotspot=r.hotspot?` · Hotspot ${Math.round(r.hotspot.expected)} °C`:'';
    if(driveShape){
      const [dx,dy]=screen(driveShape.x/chassis.depth,driveShape.y/chassis.height);
      rect(dx,dy,mm(driveShape.length),Math.max(6,mm(driveShape.thickness)),'#27354b','#88c6ba',2);
      text(driveShape.kind==='NVMe M.2'?'M.2':'SSD SATA',dx+mm(driveShape.length)/2,dy-5,'#bdeae0',10,'center',700);
    }
    chip(gx+gpuWidth-210,gy-40,206,'GPU',`${Math.round(r.gpu)} °C${hotspot}`,'#ffb594');

  }

  function lowerHardware(){
    const {layout}=r;
    const cage=layout.cageShape;
    const [left,cover]=screen(0,layout.shroudV);
    const [,floor]=screen(0,layout.floorV);
    const [,top]=screen(0,layout.top/chassis.height);
    if(layout.paths.lower!=='floor'){
      rect(left,cover,box.w,floor-cover,'#12202c38',null,0);
      line([[left,cover],[left+box.w,cover]],'#7890a1',2);
      if(layout.paths.lower==='shroud'){
        for(let x=left+6;x<left+box.w-7;x+=11.4)rect(x,cover-4,7,8,'#45596b94',null,2);
      }
    }
    const width=mm(layout.depth);
    if(!layout.paths.secondChamber){
      rect(left+2,top,width-2,mm(psu.height),'#202a38','#697f93',5);
      text(`FUENTE ${layout.supply.watts} W`,left+width/2,top+mm(43),'#d3dfed',14,'center',740);
      text(`${layout.depth} × 150 × 86 mm`,left+width/2,top+mm(59),'#9bb0c3',11,'center');
    }
    if(layout.cage){
      const x=left+mm(cage.x),y=floor-mm(cage.height);
      rect(x,y,mm(cage.depth),mm(cage.height),'#243242','#718598',3);
      for(let j=1;j<=3;j++) line([[x+5,y+j*14],[x+mm(cage.depth)-5,y+j*14]],'#8495a47c');
      text('JAULA HDD',x+mm(cage.depth)/2,floor-10,'#cfdae3',11,'center',700);
    }
    const lowerLabel={shroud:'CUBIERTA PERFORADA',solid:'CUBIERTA CERRADA',floor:'ENTRADA POR PISO'};
    text(lowerLabel[layout.paths.lower],left+box.w-24,layout.paths.lower==='floor'?floor-12:cover+25,'#9badbc',10,'right',700);
    if(layout.paths.secondChamber)text('FUENTE EN SEGUNDA CÁMARA',left+9,floor-12,'#a8bccf',10,'left',700);
  }

  function frontPanel(){
    const type=r.layout.paths.front;
    if(type==='mesh')return;
    const {x,y,w,h}=front;
    rect(x+7,y+9,w-14,h-29,'#121d29','#526577',5);
    line([[x+w*.18,y+33],[x+w*.64,y+11]],'#a5bfd442',2);
    text('PANEL FRONTAL',x+w/2,y+25,'#cae0ec',11,'center',700);
    text(type==='slotted'?'Ranuras en los bordes':'Sin entrada directa',x+w/2,y+45,'#9db5c8',12,'center');
    if(type==='slotted'){
      for(const edge of [x+10,x+w-14])rect(edge,y+62,4,h-108,'#60d9dfb0',null,2);
    }
    if(type==='aquarium'){
      const [sideX]=screen(.77,.1);
      text('REJILLA LATERAL',sideX-9,box.y+20,'#77e4dd',10,'right',700);
    }
  }

  function psuStream(now){
    if(r.layout.paths.secondChamber||r.psuFlow<.05||layer==='heat') return;
    const route=psuPath(r).map(([x,y])=>screen(x/chassis.depth,y/chassis.height));
    line(route,'#94c9eb62',1.75);
    const last=route.at(-1);
    arrow(last[0],last[1],-1,0,'#ffad80',15);
    const phase=(now/Math.max(22,1000/r.psuFlow))%36/12;
    const index=Math.min(2,Math.floor(phase));
    const f=phase-index;
    const a=route[index],b=route[index+1];
    ctx.beginPath();ctx.arc(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,3,0,2*Math.PI);
    ctx.fillStyle=index===2?'#ffad80':'#76d9ec';ctx.fill();
  }

  const bg=document.createElement('canvas'); bg.width=canvas.width;bg.height=canvas.height;
  function resizeCase(next){
    chassis=next;
    scale=Math.min(1.04,478/chassis.height,476/chassis.depth,248/chassis.width);
    Object.assign(box,{w:mm(chassis.depth),h:mm(chassis.height)});
    Object.assign(front,{w:mm(chassis.width),h:box.h});
    skeleton();
    bg.getContext('2d').drawImage(canvas,0,0);
  }
  function draw(now) {
    if(!r) return;
    const t=now/220;
    ctx.drawImage(bg,0,0);
    const {x,y,w,h}=box;
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
    if(layer!=='flow'){ctx.globalCompositeOperation='screen';ctx.drawImage(heat,x,y,w,h);ctx.globalCompositeOperation='source-over';}
    for(let i=1;i<16;i++) line([[x+w*i/16,y],[x+w*i/16,y+h]],'#5678921c');
    for(let j=1;j<10;j++) line([[x,y+h*j/10],[x+w,y+h*j/10]],'#5678921c');
    if(layer!=='heat'){
      paths.forEach((path,i)=>{
        const {nodes,long}=path;
        for(let j=2;j<nodes.length;j+=2){
          line([screen(...nodes[j-2]),screen(...nodes[j])],color(nodes[j][2]/span,long?.28:.19),long?1.25:1);
        }
        const [u,v,temp,j]=tracePosition(path,now+i*179);
        const xy=screen(u,v);
        line([xy,screen(...nodes[Math.max(0,j-3)])],color(temp/span,.70),long?2.4:1.6);
        ctx.beginPath();ctx.arc(...xy,long?2:1.35,0,Math.PI*2);ctx.fillStyle=color(temp/span,.93);ctx.fill();
      });
    }
    lowerHardware();
    hardware(t);
    ctx.restore();
    psuStream(now);
    frontPanel();
    for(const mount of r.caseFans){
      if(!mount.visible) continue;
      const [u,v,dx,dy]=mountPoint(mount,r.layout), [px,py]=screen(u,v);
      const rot=dx?0:Math.PI/2;
      const flow=r.fanFlow[mount.i], into=flow>=0;
      const installed=mount.dir!=='off';
      const active=installed&&Math.abs(flow)>.05;
      const c=active?(into?'#67e5e7':'#ffad80'):'#62788b';
      const thickness=mount.spec.thickness;
      const x=px+dx*mm(thickness)/2, y=py+dy*mm(thickness)/2;
      if(installed){
        fan(x,y,rot,active,c,t*mount.fraction,mount.spec.size,thickness);
      } else {
        ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.setLineDash([3,4]);
        rect(-mm(thickness)/2,-mm(mount.spec.size)/2,mm(thickness),mm(mount.spec.size),'#0c15265a','#4b5e6f');
        ctx.restore();
      }
      if(mount.edge==='front'&&r.layout.paths.front==='mesh') frontalFan(mount,active,c,t);
      if(active){
        const sense=into?1:-1;
        const arrowOffset=mount.edge==='bottom'?9:23;
        if(mount.edge==='front'&&r.layout.paths.front==='slotted'){
          line([[px+19,py-20],[px+19,py],[px+5,py]],c,1.6);
          arrow(px+7,py,dx*sense,0,c,13);
        }else arrow(px-dx*arrowOffset,py-dy*arrowOffset,dx*sense,dy*sense,c,16);
        const label=mount.edge==='bottom'?Math.abs(flow).toFixed(1).replace('.',','):`${Math.round(Math.abs(flow))}`;
        if(dx) text(label,px-dx*48,py,c,14,'center',700);
        if(!dx) text(label,px+13,py-dy*arrowOffset,c,13,'left',700);
      }
    }
    text('CFM POR VENTILADOR',box.x,590,'#a2b4c7',12,'left',700);
    text('● Entrada',box.x+210,590,'#69e4e6',14,'left',650);
    text('● Salida',box.x+310,590,'#ffb285',14,'left',650);
    text('Misma escala en ambas vistas',front.x+front.w/2,590,'#a2b4c7',12,'center',650);
    if(point){
      const [px,py]=screen(...point);
      ctx.beginPath();ctx.arc(px,py,7,0,2*Math.PI);ctx.lineWidth=1.3;ctx.strokeStyle='#dffcff';ctx.stroke();
      line([[px-10,py],[px+10,py]],'#dffcff',1);
      line([[px,py-10],[px,py+10]],'#dffcff',1);
    }
  }
  let raf=0,last=0;
  const animating=()=>visible&&!paused&&!document.hidden&&layer!=='heat';
  function tick(now){
    raf=0;
    if(!animating()) return;
    if(now-last>=32){last=now;draw(now);}
    raf=requestAnimationFrame(tick);
  }
  function update() {if(!visible) return;draw(last);if(!raf&&animating()) raf=requestAnimationFrame(tick);}
  document.addEventListener('visibilitychange',update);
  return {
    data(state,result,range,traces) {
      s=state;r=result;span=range;paths=traces;
      if(chassis!==r.layout.chassis)resizeCase(r.layout.chassis);
      hc.clearRect(0,0,W,H);
      for(let i=0;i<W*H;i++){
        if(r.solids[i]) continue;
        const value=r.t[i]/span;
        hc.fillStyle=color(value,.105+clamp(value,0,1)*.48);
        hc.fillRect(i%W,Math.floor(i/W),1,1);
      }
      update();
    },
    visible(value){visible=value;update();},
    layer(value){layer=value;update();},
    paused(value){paused=value;update();},
    coords(x,y){
      const u=(x-box.x)/box.w,v=(y-box.y)/box.h;
      return u>=0&&u<=1&&v>=0&&v<=1?[u,v]:null;
    },
    point(value){point=value;update();},
    screen
  };
}
