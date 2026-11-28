import {memoryFor} from './hardware.mjs';
import {clamp,sample} from './model.mjs';
import {color,mountPoint,tracePosition} from './flow.mjs';
import {psu,psuPath} from './interior.mjs';


export function create3D(canvas){
  const c=canvas.getContext('2d');
  let D=371,H=460,Z=210;
  let yaw=.57,pitch=.39,zoom=1,drag=null;
  let realistic=false,panels=true,showAir=true;
  let visible=false,paused=false,layer='both',s,r,span=20,paths=[],raf=0,clock=0;
  function project(x,y,z){
    const dx=x-D/2,dy=y-H/2,dz=z-Z/2;
    const sideways=dx*Math.cos(yaw)-dz*Math.sin(yaw);
    const depth=dx*Math.sin(yaw)+dz*Math.cos(yaw);
    const vertical=dy*Math.cos(pitch)+depth*Math.sin(pitch);
    const distance=depth*Math.cos(pitch)-dy*Math.sin(pitch);
    const scale=zoom*(realistic?.92:1.02)*950/(950-distance);
    return [canvas.width/2+sideways*scale,canvas.height/2+vertical*scale-7,distance];
  }
  function line3(points,stroke,width=1){
    c.beginPath();points.forEach((pt,i)=>{
      const [x,y]=project(...pt);
      if(i) c.lineTo(x,y);
      else c.moveTo(x,y);
    });
    c.lineWidth=width;c.strokeStyle=stroke;c.stroke();
  }
  function face(projected,fill,stroke){
    c.beginPath();projected.forEach(([x,y],i)=>{
      if(i)c.lineTo(x,y);else c.moveTo(x,y);
    });c.closePath();
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.lineWidth=1;c.strokeStyle=stroke;c.stroke();}
  }
  function label(value,pt,fg){
    const [x,y]=project(...pt);
    c.font='650 13px system-ui';c.textAlign='center';c.textBaseline='middle';
    const w=c.measureText(value).width+14;
    c.fillStyle='#0b1422ec';c.fillRect(x-w/2,y-10,w,20);
    c.fillStyle=fg;c.fillText(value,x,y);
  }
  function vertices(x,y,z,w,h,d){
    return [[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z],[x,y,z+d],[x+w,y,z+d],[x+w,y+h,z+d],[x,y+h,z+d]];
  }
  const sides=[[0,1,2,3],[4,5,6,7],[0,4,7,3],[1,5,6,2],[0,1,5,4],[3,2,6,7]];
  const edges=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
  const look={
    shell:['#15191e','#21262d','#282e37','#242a30','#333940','#171c22'],
    floor:['#24272c','#282b31','#1a1e24','#23272b','#2d3238','#161a21'],
    board:['#1b2020','#252a28','#343b3c'],
    psu:['#181a20','#232529','#24282d','#303137','#252a33','#171a20'],
    gpu:['#252932','#343943','#464e53','#34383e','#30343c','#393f49'],
    rim:['#292c30','#34383e','#45494e','#3a3e46','#484d56','#25282e'],
    ram:['#33363b','#3b4147','#53575e','#252a31','#666b73','#424750'],
    cooler:['#292e33','#252a30','#353b41','#414752','#4a505a','#23282e'],
    motor:['#1d2226','#22272d','#292e33','#2d3339','#3b4049','#21242a']
  };
  function solid(faces,x,y,z,w,h,d,colors,part){
    const palette=realistic?(look[part]??colors):colors;
    const points=vertices(x,y,z,w,h,d).map(pt=>project(...pt));
    sides.forEach((side,i)=>{
      const polygon=side.map(j=>points[j]);
      faces.push({polygon,fill:palette[i%palette.length],depth:polygon.reduce((n,p)=>n+p[2],0)/4});
    });
  }
  function outline(points,color,width){
    for(const [i,j] of edges) line3([points[i],points[j]],color,width);
  }
  function rotor(center,axis,size,accent,rotation,spec){
    const disk=(x,y)=>{
      const [a,b,d]=center;
      if(axis==='x')return [a,b+y,d+x];
      if(axis==='y')return [a+x,b,d+y];
      return [a+x,b+y,d];
    };
    const radius=size*.435;
    const ring=Array.from({length:41},(_,i)=>disk(Math.cos(i*Math.PI/20)*radius,Math.sin(i*Math.PI/20)*radius));
    const half=size/2;
    if(realistic){
      const beige=spec?.brand==='Noctua';
      const tint=beige?'#c4ab8a':'#353b44';
      const blade=beige?'#775047':'#525c6a';
      const quad=[disk(-half,-half),disk(half,-half),disk(half,half),disk(-half,half)].map(pt=>project(...pt));
      face(quad,'#1b1f27',tint);
      for(let i=0;i<7;i++){
        const a=i*Math.PI*2/7+rotation;
        const pts=[[.17,0],[.76,.30],[.97,.60],[.89,.79],[.47,.59],[.23,.26]].map(([rr,offset])=>
          disk(radius*rr*Math.cos(a+offset),radius*rr*Math.sin(a+offset)));
        face(pts.map(pt=>project(...pt)),blade,'#81878c3b');
      }
      line3(ring,spec?.name?.includes('ARGB')?'#83dfddc7':tint,1.2);
      const hub=Array.from({length:21},(_,i)=>disk(Math.cos(i*Math.PI/10)*radius*.24,Math.sin(i*Math.PI/10)*radius*.24));
      face(hub.map(pt=>project(...pt)),'#25282f','#73798568');
      return;
    }
    face([disk(-half,-half),disk(half,-half),disk(half,half),disk(-half,half)].map(pt=>project(...pt)),null,accent+'72');
    line3(ring,accent+'bd',1.2);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3+rotation;
      const pts=[[.14,0],[.82,.42],[.97,.68],[.34,.44]].map(([rr,offset])=>
        disk(radius*rr*Math.cos(a+offset),radius*rr*Math.sin(a+offset)));
      face(pts.map(pt=>project(...pt)),accent+'59',null);
    }
  }
  function spark(points,ratio,tint){
    const scaled=ratio*(points.length-1),i=Math.min(points.length-2,Math.floor(scaled));
    const f=scaled-i;
    const [x,y]=project(...points[i].map((value,j)=>value+(points[i+1][j]-value)*f));
    c.beginPath();c.arc(x,y,2.4,0,Math.PI*2);c.fillStyle=tint;c.fill();
  }
  function draw(now){
    if(!visible||!r)return;
    const w=canvas.width,h=canvas.height;
    if(realistic){
      const studio=c.createRadialGradient(w*.48,h*.41,18,w*.48,h*.41,w*.61);
      studio.addColorStop(0,'#315152');studio.addColorStop(.52,'#212531');studio.addColorStop(1,'#0b1012');
      c.fillStyle=studio;c.fillRect(0,0,w,h);
      const shadow=c.createRadialGradient(w/2,h*.89,35,w/2,h*.89,226*zoom);
      shadow.addColorStop(0,'#07090dd2');shadow.addColorStop(1,'#07090d00');
      c.save();c.translate(0,h*.89*.76);c.scale(1,.24);
      c.fillStyle=shadow;c.fillRect(0,0,w,h*5);c.restore();
    } else{
      c.fillStyle='#091315';c.fillRect(0,0,w,h);
      c.fillStyle='#233737';
      for(let x=15;x<w;x+=19)for(let y=13;y<h;y+=19)c.fillRect(x,y,1,1);
    }
    const shell=vertices(0,0,0,D,H,Z);
    const faces=[];
    const {layout,cpuSetup}=r;
    const {floor:floorHeight,shroud:shroudHeight,paths:air,cageShape:cage,driveShape:drive,board}=layout;
    solid(faces,0,0,0,D,H,3,['#11202f','#122431','#1a2d3c'],'shell');
    solid(faces,0,floorHeight,0,D,4,Z,['#172636','#25364a','#293d4e'],'floor');
    for(const x of [20,D-54])for(const z of [17,Z-50])solid(faces,x,H-9,z,34,9,33,['#222d3b','#1a2836'],'shell');
    solid(faces,18,52,10,board.width,board.height,5,['#15303a','#234752','#294d56'],'board');
    solid(faces,0,layout.top,air.secondChamber?-psu.width:29,layout.depth,psu.height,psu.width,['#202d3b','#303c4b','#263749'],'psu');
    if(drive)solid(faces,drive.x,drive.y,drive.z,drive.depth,drive.kind==='NVMe M.2'?drive.width:drive.thickness,drive.kind==='NVMe M.2'?drive.thickness:drive.width,['#24463d','#2e5a4d','#406351'],'board');
    if(layout.cage) solid(faces,cage.x,floorHeight-cage.height,54,cage.depth,cage.height,cage.width,['#25384d','#3a5064','#2d4057'],'rim');
    const gpu=r.gpuShape;
    const {x:xGpu,y:yGpu}=gpu;
    solid(faces,xGpu,yGpu,17,gpu.depth,gpu.height,gpu.width,['#3a2937','#4d3540','#5b4b54'],'gpu');
    if(!realistic)solid(faces,xGpu,yGpu,17,gpu.depth,5,gpu.width,['#714c53','#69464f']);
    for(let i=0;i<s.ramModules;i++) solid(faces,175+8*i,81,15,5,137,memoryFor(s).height||34,['#2e3457','#4a496e','#3e4368'],'ram');
    const center=cpuSetup.center*D,yCPU=.35*H;
    let cpuRotors=[];
    if(r.radiator){
      const {edge,physicalLength:length,size,thickness}=r.radiator;
      const positions=r.caseFans.filter(mount=>mount.onRadiator);
      const at=(positions[0].at+positions.at(-1).at)/2;
      const palette=['#2a2336','#3b2e4d','#514266'];
      const horizontal=edge==='top';
      const x=horizontal?at*D-length/2:edge==='front'?D-39:15;
      const y=horizontal?19:at*H-length/2;
      solid(faces,x,y,(Z-size)/2,horizontal?length:thickness,horizontal?thickness:length,size,palette,'cooler');
      solid(faces,center-23,yCPU-23,23,46,46,29,palette,'motor');
    } else {
      const [main,second]=cpuSetup.fans;
      const size=cpuSetup.cooler.width;
      const coolerDepth=cpuSetup.cooler.height-33;
      const double=cpuSetup.cooler.towers===2;
      const gap=double?(s.cpuSecond?second.spec.thickness:main.spec.thickness):0;
      const fin=cpuSetup.finDepth/(double?2:1);
      for(const x of double?[center-fin-gap/2,center+gap/2]:[center-fin/2]){
        solid(faces,x,yCPU-size/2,28,fin,size,coolerDepth,['#37405a','#44496a','#56587d','#4b4264','#66628a'],'cooler');
      }
      const direction=s.cpuDir==='rear'?-1:1;
      const outer=(cpuSetup.finDepth+gap)/2;
      const xMain=center-direction*(outer+main.spec.thickness/2);
      const xSecond=double?center:center+direction*(outer+second.spec.thickness/2);
      const colors=['#282640','#373450','#514975'];
      solid(faces,xMain-main.spec.thickness/2,yCPU-size/2,28,main.spec.thickness,size,coolerDepth,colors,'motor');
      if(s.cpuSecond) solid(faces,xSecond-second.spec.thickness/2,yCPU-size/2,28,second.spec.thickness,size,coolerDepth,colors,'motor');
      cpuRotors=[[xMain,main]];
      if(s.cpuSecond)cpuRotors.push([xSecond,second]);
    }
    if(realistic){
      for(const x of [2,D-9])for(const z of [3,Z-10])solid(faces,x,8,z,7,H-26,7,[],'rim');
      for(const y of [5,floorHeight-7])for(const z of [3,Z-10])solid(faces,7,y,z,D-14,7,7,[],'rim');
      if(air.lower!=='floor')solid(faces,0,shroudHeight+1,8,D-14,3,Z-15,[],'floor');
      if(panels){
        if(air.front==='mesh')solid(faces,D-5,5,3,5,H-18,Z-6,[],'rim');
        if(air.lower!=='floor')solid(faces,6,shroudHeight+6,Z-10,D-16,floorHeight-shroudHeight-9,4,[],'shell');
      }
    }
    faces.sort((a,b)=>a.depth-b.depth).forEach(f=>{
      face(f.polygon,f.fill,realistic?'#858d9939':'#46566c8c');
    });
    if(realistic){
      const gpuEdge=17+gpu.width+.8;
      for(let x=xGpu+7;x<xGpu+gpu.depth-7;x+=4){
        line3([[x,yGpu+12,gpuEdge],[x,yGpu+gpu.height-9,gpuEdge]],'#9ca5ac80',1);
      }
      for(let i=0;i<5;i++){
        const dx=i*2.4;
        const cable=[[xGpu+gpu.depth-32+dx,yGpu+3,129],[xGpu+gpu.depth-26+dx,yGpu-19,144],[xGpu+gpu.depth-13+dx,yGpu-30,151],[xGpu+gpu.depth+10+dx,yGpu-21,147],[xGpu+gpu.depth+17+dx,yGpu+15,122],[xGpu+gpu.depth+19+dx,shroudHeight,91]];
        line3(cable,'#0f151db0',3.5);
        line3(cable,'#6d778444',1);
      }
      const light=project(xGpu+gpu.depth*.52,yGpu+7,gpuEdge);
      c.font='700 10px system-ui';c.textAlign='center';c.fillStyle='#c9cbd0';c.fillText(r.gpuProfile.name,light[0],light[1]);
    }
    for(let x=6;x<D-4;x+=12){
      line3([[x,5,15],[x,5,Z-13]],'#7695af39');
      if(air.lower!=='floor')line3([[x,shroudHeight,3],[x,shroudHeight,Z-13]],'#607f975e');
    }
    if(air.front==='mesh'){
      for(let y=10;y<H-14;y+=9)line3([[D,y,6],[D,y,Z-6]],'#68809743');
    }else{
      const glass=[[D,9,5],[D,H-13,5],[D,H-13,Z-5],[D,9,Z-5]];
      if(!realistic||panels)face(glass.map(pt=>project(...pt)),'#a7b4cf32','#a7c7d798');
      if(air.front==='slotted'){
        for(const z of [6,Z-6])line3([[D+2,37,z],[D+2,H-31,z]],'#6fd4d596',2);
      }
    }
    if(air.front==='aquarium'){
      const x=D*.77;
      for(let y=25;y<H*.84;y+=10)line3([[x-54,y,2],[x+54,y,2]],'#6fd4d570');
    }
    if(air.lower!=='floor')line3([[5,shroudHeight,5],[D-3,shroudHeight,5],[D-3,shroudHeight,Z-7],[5,shroudHeight,Z-7],[5,shroudHeight,5]],'#648197b5');
    line3([[0,8,Z],[D,8,Z],[D,H-13,Z],[0,H-13,Z],[0,8,Z]],'#5c789647');
    for(const mount of r.caseFans){
      if(!mount.visible||mount.dir==='off')continue;
      const [u,v,dx,dy]=mountPoint(mount,layout);
      const lateral=mount.edge==='side';
      const x=u*D+(lateral?0:dx*mount.spec.thickness/2),y=v*H+dy*mount.spec.thickness/2;
      const z=lateral?mount.spec.thickness/2:Z/2;
      const axis=lateral?'z':dx?'x':'y';
      const accent=r.fanFlow[mount.i]>=0?'#69e6e7':'#ffb184';
      const q=now*.004*mount.fraction*(mount.spec.reverse?-1:1);
      if(!realistic||!panels||mount.edge!=='front')rotor([x,y,z],axis,mount.spec.size,accent,q,mount.spec);
      if(showAir&&layer!=='heat'&&Math.abs(r.fanFlow[mount.i])>.12){
        const sign=Math.sign(r.fanFlow[mount.i]);
        const n=mount.edge==='bottom'?20:30;
        let path=[[x-dx*n*sign,y-dy*n*sign,z],[x+dx*n*sign,y+dy*n*sign,z]];
        if(lateral)path=[[x,y,-n],[x,y,z],[x-24,y,z+n]];
        if(mount.edge==='front'&&air.front==='slotted')path=[[D+9,y,Z+17],[D+5,y,Z-8],[D-8,y,Z/2],[x-n,y,Z/2]];
        if(sign<0&&(lateral||mount.edge==='front'&&air.front==='slotted'))path.reverse();
        line3(path,accent+'8c',1.4);
        spark(path,(now*(.0007+Math.abs(r.fanFlow[mount.i])*.00006)+mount.i*.31)%1,accent);
      }
    }
    if(r.radiator){
      const {edge}=r.radiator;
      const positions=r.caseFans.filter(mount=>mount.onRadiator);
      const at=(positions[0].at+positions.at(-1).at)/2;
      const end=edge==='top'?[at*D,41,Z/2]:[edge==='front'?D-39:37,at*H,Z/2];
      for(const offset of [-6,6]){
        line3([[center+offset,yCPU,53],[center+31+offset,yCPU-17,79],
          [end[0]+offset,end[1]+24,Z/2],end],'#a68ac7',2.6);
      }
    }
    for(const [x,fan] of cpuRotors){
      rotor([x,yCPU,28+(cpuSetup.cooler.height-33)/2],'x',fan.spec.size,'#c4abff',now*.004*fan.fraction,fan.spec);
    }
    for(const at of s.gpuType==='blower'?[.72]:[.25,.74])rotor([xGpu+gpu.depth*at,yGpu+gpu.height,17+gpu.width/2],'y',83,'#f2a28d',now*.004*s.gpuSpeed/100);
    rotor([layout.depth/2,layout.orient==='down'?floorHeight:layout.top,air.secondChamber?-75:104],'y',psu.fan,'#84b6d5',now*.004*layout.speed/100);
    if(realistic&&panels){
      const glass=[[5,9,Z-1],[D-7,9,Z-1],[D-7,shroudHeight+5,Z-1],[5,shroudHeight+5,Z-1]];
      face(glass.map(pt=>project(...pt)),'#adbde013','#a0afc34f');
      face([[8,12,Z],[77,12,Z],[D-15,shroudHeight-25,Z],[D-15,shroudHeight+1,Z]].map(pt=>project(...pt)),'#c1d2ea0b',null);
    }
    if(showAir&&layer!=='flow'){
      for(let u=.12;u<=.92;u+=.093)for(let v=.08;v<=.92;v+=.09){
        if(layout.solid(u,v))continue;
        const heat=sample(r.t,u,v)/span;
        if(heat<.18)continue;
        const [x,y]=project(u*D,v*H,Z*.64);
        const radius=18*zoom;
        const glow=c.createRadialGradient(x,y,0,x,y,radius);
        glow.addColorStop(0,color(heat,Math.min(.38,heat*.29)));
        glow.addColorStop(1,color(heat,0));
        c.fillStyle=glow;c.fillRect(x-radius,y-radius,radius*2,radius*2);
      }
    }
    if(showAir&&layer!=='heat'){
      paths.forEach((path,i)=>{
        const z=Z*(.24+(i%7)*.086);
        const point=(u,v)=>[u*D,v*H,z+Math.sin(u*4+i)*9];
        for(let j=3;j<path.nodes.length;j+=3){
          const [a,b]=path.nodes[j-3], [u,v,temp]=path.nodes[j];
          line3([point(a,b),point(u,v)],color(temp/span,path.long?.31:.18),1.1);
        }
        const [u,v,temp,j]=tracePosition(path,now+i*179);
        const pt=point(u,v),[x,y]=project(...pt);
        line3([point(...path.nodes[Math.max(0,j-4)]),pt],color(temp/span,.75),path.long?2:1.4);
        c.beginPath();c.arc(x,y,path.long?2.2:1.35,0,Math.PI*2);c.fillStyle=color(temp/span,.94);c.fill();
      });
      if(r.psuFlow>.05){
        const points=psuPath(r).map(([x,y])=>[x,y,air.secondChamber?-75:104]);
        line3(points,'#93cff6a3',1.9);
        const phase=(now*(.0003+r.psuFlow*.00004))%1;
        spark(points,phase,phase>.68?'#ffb184':'#82e8f4');
      }
    }
    outline(shell,realistic?'#bac3cd4e':'#82a3bf9c',realistic?1:1.4);
    if(showAir){
    label(`CPU  ${Math.round(r.cpu)} °C`,[center,79,151],'#d1bdff');
    const hotspot=r.hotspot?` · Hotspot ${Math.round(r.hotspot.expected)} °C`:'';
    label(`GPU ${Math.round(r.gpu)} °C${hotspot}`,[xGpu+gpu.depth*.5,yGpu-8,153],'#ffbb9e');
    label('FUENTE', [layout.depth/2,H-45,air.secondChamber?-75:183],'#acd5ee');
    }
    if(!realistic)label('FRENTE',[D,32,130],'#a8c5d8');
    c.font='600 13px system-ui';c.textAlign='left';c.fillStyle='#a7bbcf';
    c.fillText(`${H} × ${Z} × ${D} mm`,23,h-25);
  }
  const animating=()=>visible&&!paused&&!document.hidden&&layer!=='heat';
  function tick(now){
    raf=0;
    if(!animating())return;
    if(now-clock>=32){clock=now;draw(now);}
    raf=requestAnimationFrame(tick);
  }
  function update(){
    draw(clock);
    if(!raf&&animating())raf=requestAnimationFrame(tick);
  }
  function reset(){yaw=.57;pitch=.39;zoom=1;update();}
  function resizeZoom(amount){zoom=clamp(zoom*amount,.55,1.85);update();}
  canvas.addEventListener('pointerdown',event=>{
    drag={id:event.pointerId,x:event.clientX,y:event.clientY};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event=>{
    if(!drag||event.pointerId!==drag.id)return;
    yaw+=(event.clientX-drag.x)*.011;
    pitch=clamp(pitch-(event.clientY-drag.y)*.009,-1.2,1.2);
    drag.x=event.clientX;drag.y=event.clientY;
    update();
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null;});
  canvas.addEventListener('wheel',event=>{event.preventDefault();resizeZoom(event.deltaY>0?.92:1.08);},{passive:false});
  canvas.addEventListener('keydown',event=>{
    const angles={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]};
    if(event.key==='+'||event.key==='='){event.preventDefault();resizeZoom(1.1);return;}
    if(event.key==='-'){event.preventDefault();resizeZoom(.91);return;}
    if(event.key==='Home'){event.preventDefault();reset();return;}
    const angle=angles[event.key];
    if(!angle)return;
    event.preventDefault();yaw+=angle[0];pitch=clamp(pitch+angle[1],-1.2,1.2);update();
  });
  document.addEventListener('visibilitychange',update);
  return {
    visible(value){visible=value;update();},
    style(value){realistic=value==='real';if(!realistic)showAir=true;update();},
    panels(value){panels=value;update();},
    airflow(value){showAir=realistic?value:true;update();},
    data(state,result,range,traces){s=state;r=result;span=range;paths=traces;
      ({depth:D,height:H,width:Z}=r.layout.chassis);
      update();},
    layer(value){layer=value;update();},paused(value){paused=value;update();},reset,resizeZoom
  };
}
