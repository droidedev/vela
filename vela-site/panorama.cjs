// Render original day and night panoramas on integer grids. Run with Node + sharp.
const sharp = require('sharp');
const path = require('node:path');
const asset = file => path.join(__dirname, 'dist', 'assets', file);
const clamp = t => Math.max(0, Math.min(1, t));
const mix = (a,b,f) => {
  f=clamp(f);
  const channel = n => Math.round(((a>>n)&255)*(1-f) + ((b>>n)&255)*f) << n;
  return channel(0)|channel(8)|channel(16);
};
const round = Math.round;
const parse = str => str.split(' ').map(hex => parseInt(hex,16));
async function paint(w,h,mode,night) {
  const mobile = mode === 'portrait';
  const narrow = mode === 'square';
  let seed = 203005;
  const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223)>>>0) / 4294967296);
  const int = n => Math.floor(rand()*n);
  const between = (lo,hi) => lo + int(hi-lo+1);
  const canvas = new Uint32Array(w*h);
  const px = (x,y,c) => {if(x>=0&&y>=0&&x<w&&y<h) canvas[y*w+x]=c};
  const line = (x,y,length,c) => {for(let j=0;j<length;j++)px(x+j,y,c)};
  const palette = (day,dark) => parse(night?dark:day);
  const [zenith,sky,mist,cream,sun,cloud,lit,shade,wing] = palette(
    '89cafa b9e5ff e9f9ff fff6d8 fff8be fffff9 f6fdff c8e7fd 29587b',
    '0e1c49 293c79 635bb1 fa9d98 fff7cc 846ab4 625aa4 4b4d91 1b2660');
  const sea = round(h*(mobile?.795:narrow?.737:.708));
  const sx=round(w*(mobile?.847:narrow?.884:.835)), sy=round(h*(mobile?.637:narrow?.421:.405));
  const radius=mobile?13:narrow?16:18;
  // Sky, sunlight and lunar halo.
  for(let y=0;y<sea+1;y++) {
    const t=y/sea;
    const c=t<.51?mix(zenith,sky,t/.51):t<.84?mix(sky,mist,(t-.51)/.33):mix(mist,cream,(t-.84)/.16);
    for(let x=0;x<w;x++){
      const d=Math.hypot(x-sx,y-sy)/radius;
      let v=mix(c,sun,Math.max(0,1-d/4)**2*(night?.4:.85));
      if(d<1.46) v=mix(v,sun,.18);
      if(d<1.2) v=mix(v,sun,.22);
      if(d<1&&(!night||Math.hypot(x-sx-radius*.38,y-sy+radius*.26)>radius*.88))v=sun;
      px(x,y,v);
    }
  }
  for(let i=0;i<200;i++){
    const x=int(w),y=int(sea-10),a=int(5),big=!int(10);
    if(!night || (mobile ? x>w*.06&&x<w*.94 : x>w*.20&&x<w*.80)&&y<sy*1.4 || Math.hypot(x-sx,y-sy)<radius*1.55)continue;
    px(x,y,mix(cream,sky,a/5));
    if(big) {line(x-1,y,3,cream);px(x,y-1,cream);px(x,y+1,cream)}
  }
  // Sunlit billowing cumuli made of overlapping lobes.
  function puff(cx,base,width,height) {
    const top=new Uint16Array(width);
    for(let i=0;i<23;i++){
      const pos=rand(),r=(.042+rand()*.16)*width;
      const ht=height*(.26+rand()*.74)*Math.sin(Math.PI*pos)**.54;
      for(let j=0;j<width;j++) {
        const d=(j-pos*width)/r;
        if(Math.abs(d)<1)top[j]=Math.max(top[j],round(ht*Math.sqrt(1-d*d)));
      }
    }
    const start=round(cx-width/2);
    for(let j=0;j<width;j++) {
      const t=top[j];
      for(let k=0;k<t;k++){
        const depth=t-k;
        const under=k<Math.sin(j*.2)*1.5+height*.18 && depth>3;
        const c=depth<=Math.max(2,height*.13)?cloud:under?shade:lit;
        px(start+j,base-k,c);
      }
    }
    const first=start-between(2,7);
    line(first,base,width+8,lit);
    line(first-5,base+2,int(width/3)+3,cloud);
    line(start+width-7,base-1,between(6,13),cloud);
    line(first-12,base,4,lit);
  }
  const cl=(x,y,b,d)=>puff(round(x*w),round(y*h),round(b*w),round(d*h));
  if(!mobile){
    cl(-.012,.272,.32,.118);cl(.116,.32,.09,.019);
    cl(.975,.23,.293,.109);cl(.83,.265,.083,.018);
    cl(.055,.524,.255,.102);cl(.205,.546,.125,.043);
    cl(.91,.524,.218,.088);cl(.785,.505,.104,.019);
    cl(.74,.595,.16,.052);cl(.27,.615,.15,.046);
  } else {
    cl(-.077,.213,.228,.043);cl(1.084,.178,.255,.047);
    cl(.01,.58,.205,.047);cl(.996,.565,.24,.046);
    cl(.735,.681,.32,.020);cl(.124,.718,.38,.046);
  }
  const bird = (x,y,size=1) => {
    x=round(w*x);y=round(h*y);
    for (let k=0;k<size+1;k++) {
      line(x-1-k*2,y-k,2,wing);line(x+k*2,y-k,2,wing);
    }
  };
  if(mobile){bird(.208,.661);bird(.28,.632);bird(.353,.655)}
  else{bird(.121,.406);bird(.142,.375,2);bird(.173,.402);bird(.153,.425);bird(.905,.313);bird(.932,.296)}
  // Linear profiles with fractal detail at four spatial scales.
  function profile(points,amp) {
    const out=[];
    const detail = Array.from({length:5},(_,k)=>{
      const step=1<<k;
      return Array.from({length:Math.ceil(w/step)+1},()=>rand()-.5);
    });
    let i=1;
    for(let x=0;x<w;x++) {
      const u=x/w;
      while(points[i][0]<u)i++;
      const [x0,y0]=points[i-1],[x1,y1]=points[i];
      let y=y0+(y1-y0)*(u-x0)/(x1-x0);
      for(let k=0;k<detail.length;k++){
        const a=x/(1<<k),b=Math.floor(a);
        y+=amp*(1+k*.5)*(detail[k][b]*(1-a+b)+detail[k][b+1]*(a-b));
      }
      out.push(round(y));
    }
    return out;
  }
  const hillH=mobile?.51:narrow?.79:1;
  const mount=(points,colors,cut,amp)=>{
    const top=profile(points.map(([x,offset])=>[x,sea-offset*hillH]),amp);
    const [deep,base,light,snow,ice]=colors;
    for(let x=0;x<w;x++){
      const peak=top[x];
      for(let y=peak;y<=sea;y++) {
        const h0=y-peak;
        const ridge=Math.max(0,Math.min(w-1,round(x + (x<sx?-1:1)*h0*.55 + Math.sin(y*.34+x*.11)*2)));
        const slope=top[Math.min(w-1,ridge+2)]-top[Math.max(0,ridge-2)];
        const face=(x<sx?1:-1)*slope;
        const f=face+.45*Math.sin(x*.32+y*.18) + rand()*.6;
        let c=f>1.25?light:f<-.45?deep:base;
        const band=sea-peak;
        if (cut && band>cut*hillH && h0<1+rand()*2+(band-cut*hillH)*(.14+rand()*.3+Math.max(0,f)*.08)){
          c=f>.45?snow:ice;
        }
        px(x,y,mix(c,mist,clamp((y-sea+55)/55)*.32));
      }
    }
    return top;
  };
  mount([[0,54],[.13,42],[.187,56],[.24,39],[.28,30],[.315,32],[.36,20],[.402,22],
    [.46,12],[.517,13],[.55,7],[.593,17],[.63,13],[.703,32],[.753,30],[.8,46],[.92,53],[1,56]],
    palette('8ab8eb a8cef4 cceafa f8fcff dff2ff','554d97 7062a8 9473b1 ebaccd ac89c0'),46,1.05);
  mount([[0,45],[.038,53],[.065,67],[.088,64],[.119,58],[.167,38],[.208,41],[.26,30],
    [.294,20],[.328,24],[.381,14],[.462,7],[.51,0],[.57,6],[.655,16],[.73,27],[.78,22],[.814,34],
    [.853,53],[.871,50],[.906,63],[.944,47],[1,64]],
    palette('659de0 7fafe6 a5d2f6 f8feff c9e5fe','3f4486 564996 7361aa ffb6cc 9879bb'),39,1.13);
  mount([[0,52],[.04,40],[.115,34],[.185,20],[.27,26],[.328,14],[.391,10],[.436,2],[.54,-2],
    [.63,8],[.72,12],[.775,20],[.81,15],[.843,22],[.916,29],[.977,48],[1,44]],
    palette('4683c9 5695d5 79afea','343776 434482 535897'),0,.96);
  const [far,middle,light,glass,bright,warm] = palette(
    '8ed9f3 51bdec 40c8d7 45a6d9 e6ffff fff3bb','b394cc 5261b0 3151a1 374782 9cbafa ffae90');
  for(let y=sea;y<h;y++) {
    const d=(y-sea)/(h-sea);
    for(let x=0;x<w;x++){
      let color=d<.33?mix(far,middle,d*3):mix(middle,light,(d-.33)*1.5);
      const shine=clamp(1-Math.abs(x-sx)/(.08*w+.25*(y-sea)));
      px(x,y,mix(color,warm,shine*shine*(.82-.54*d)));
    }
    for(let n=0;n<w/14;n++){
      const x=int(w),len=between(1,10);
      const c=Math.abs(x-sx)<w*.045&&int(2)?warm:!int(4)?bright:!int(3)?far:glass;
      line(x,y,len,mix(canvas[y*w+x],c,rand()*.82));
    }
    if(!int(2))line(sx+between(-16,10),y,int(10)+1,warm);
  }
  function pine(x,base,height,a,b,c) {
    const wide=int(3)+(height>29?5:3);
    for(let j=0;j<height;j++) {
      const cy=base-height+j;
      const phase=(j%(Math.max(3,round(height/7))))/Math.max(3,round(height/7));
      const radius=round(j*.041*wide*(.49+.58*phase)+rand()*.5);
      for(let dx=-radius;dx<=radius;dx++){
        if(Math.abs(dx)===radius&&dx&&!int(3))continue;
        let color=dx>0?b:a;
        if(dx>radius*.23&&int(7)<3)color=c;
        if(phase>.74&&int(3))color=a;
        px(x+dx,cy,color);
      }
    }
  }
  // Wooded peninsulas and broken reflections.
  function bank(points,colors,scale,water,side) {
    const [a,b,c,edge]=colors;
    const tops=profile(points.map(([x,dy])=>[x,sea-dy*hillH]),.43);
    for(let x=0;x<w;x++){
      const top=tops[x];
      const y=sea+water+round((side?x/w:1-x/w)*water*.4);
      if(top>=y)continue;
      if(int(4))pine(x,top+1,1+int(scale),a,b,c);
      for(let k=top;k<=y;k++)px(x,k,int(3)?b:a);
      px(x,y,edge);
      for(let k=1;k<y-top+3;k++) {
        const xt=x+between(-2,2);
        if(xt<0||xt>=w||k+y>=h) continue;
        const base=canvas[(k+y)*w+xt];
        px(xt,y+k,mix(base,k===1?bright:b,.54*clamp(1-k/(y-top+3))));
      }
    }
  }
  bank([[0,26],[.13,21],[.24,13],[.35,7],[.46,-2],[.55,-4],[.63,1],[.71,6],[.80,9],[1,25]],
    palette('4a92be 529ccb 62adcd 79bed8','3e4881 515997 6f68a0 9184c1'),4,1,false);
  bank([[0,38],[.09,26],[.19,16],[.30,6],[.35,0],[.412,-9],[.465,-22],[1,-28]],
    palette('287d9f 338ead 4dabbc 86c8bc','262f67 354379 4c568b 636fa9'),6,6,false);
  bank([[0,-32],[.536,-32],[.65,-8],[.695,-1],[.786,9],[.843,12],[.94,28],[1,42]],
    palette('256b94 3284a8 4d9bb5 75cad0','252d62 373d72 425787 5a65a7'),7,6,true);
  bank([[0,-45],[.61,-45],[.71,-18],[.763,-8],[.84,0],[.9,14],[.977,27],[1,35]],
    palette('175c7b 1c7391 2b8a9b 4cb0b9','15254b 243464 2b4277 40558d'),12,13,true);

  const [darkPine,spruce,teal,green,soft,grass,glow,rock,rockLite,stone] = palette(
    '0c3a53 115668 11787a 249874 57b477 a4d968 d6ed78 295275 477ca0 83a5bf',
    '0d1434 111e49 203269 31477d 4c5c94 7976be ac91c2 151c43 273b6b 41578b');
  function bluff(left) {
    const limit=round(w*(left?(mobile?.338:.29):.20));
    const base=sea+round((h-sea)*(left?.315:.43));
    const point=base-(mobile?14:23);
    for(let i=0;i<=limit;i++){
      const u=i/limit;
      const x=left?i:w-1-i;
      const top=point+round(Math.pow(u,6)*(base-point)-Math.max(.4-u,0)*42)+int(2);
      const shore=base-round((1-u)*7)+int(2);
      const face=Math.sin(i*.72+Math.sin(i*.15));
      for(let y=top;y<=shore;y++) {
        const z=face+Math.sin(i*.34+y*.45)*.7+rand()*.75;
        let color=z>1.55?stone:z>1?rockLite:z>-.4?rock:darkPine;
        if(y-top<1)color=grass;
        else if(y-top<3+int(3))color=int(4)?soft:green;
        else if(y-top<6+int(3))color=teal;
        px(x,y,color);
      }
      if(u<(left?.35:.98)&&int(2)){
        const high=left?32:47;
        pine(x,top+2,round((.24+rand()*.86)*high*(1.12-u)),spruce,teal,green);
      }
      for(let j=0;j<12;j++){
        const X=x+between(-4,4);
        if(X>=0&&X<w&&shore+j<h)px(X,shore+j,mix(middle,spruce,.8-j*.055));
      }
      if(!int(3))line(x,shore+1,1+int(5),bright);
    }
    return point;
  }
  const lt=bluff(true);
  bluff(false);
  const size=mobile?22:narrow?32:39;
  const lx=round(w*(mobile?.199:.159))-round(.72*size);
  const ly=lt-size+2;
  const lamp=await sharp(asset('lighthouse.png')).resize(size,size,{kernel:'nearest',fit:'fill'}).ensureAlpha().raw().toBuffer();
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const k=4*(i+j*size);
    if(!lamp[k+3])continue;
    const color=lamp.readUIntBE(k,3);
    px(lx+i,ly+j,night&&color!==0xffcd5b?mix(color,0x151b58,.38):color);
  }
  for(let n=0;n<36;n++){
    const x=lx-6+int(size+18);
    const y=lt+1+int(3);
    line(x,y,int(4),int(2)?soft:grass);
  }
  // Near shore, bold foreground firs, wild flowers and rocks.
  for(let side=0;side<2;side++) {
    const X=i=>side?w-i-1:i;
    const extent=w*(side?.265:.314);
    const bottom=i=>round(h-(side?42:36)*Math.pow(1-i/extent,1.3));
    for(let i=0;i<extent;i++){
      const x=X(i),y=bottom(i)+int(3);
      for(let j=y;j<h;j++){
        const r=j-y;
        const color=r<2?grass:r<4?soft:r<9?green:r<16?teal:spruce;
        px(x,j,color);
      }
      if(!int(4))line(x,y-1,between(1,4),glow);
    }
    for(const [p,ph] of (side?[[.002,.38],[.044,.284],[.077,.198],[.11,.134],[.138,.102],[.168,.068]]:[[.002,.363],[.041,.234],[.069,.16],[.094,.12],[.12,.074]])){
      const i=round(w*p),base=bottom(i)+6;
      pine(X(i),base,round(h*ph*(mobile?.53:1)),darkPine,spruce,teal);
    }
    for(let i=0;i<extent;i++){
      const x=X(i),y=bottom(i);
      if(!int(2)){
        const r=int(6)+1;
        for(let j=0;j<r;j++)line(x,y+8-j,int(4)+1,int(2)?teal:green);
      }
      if(!int(4)){
        const color=night?int(2)?0xffc7ba:0xaebcee:int(2)?0xffdc62:int(2)?0xfff9d7:0xff8760;
        const j=y+int(11)+2;
        line(x,j,1+int(2),color);
        px(x,j-1,color);
      }
    }
    for(let n=0;n<15;n++){
      const x=X(int(extent*.75)),y=h-int(6);
      const r=between(3,9);
      for(let j=-r;j<=r;j++){
        const top=round(Math.sqrt(r*r-j*j)*.72);
        for(let v=0;v<=top;v++)px(x+j,y-v,v===top?teal:v>top*.72?spruce:darkPine);
      }
    }
  }
  for(let i=0;i<38;i++){
    const x=round(w*.517)+between(-21,21);
    line(x,round(h*.89)+int(7),int(11)+1,int(2)?bright:glass);
  }
  const raw=Buffer.alloc(w*h*3);
  canvas.forEach((value,i)=>raw.writeUIntBE(value,i*3,3));
  // A sunset edition for the voluntary support page.
  if (!night) {
    const dusk=Buffer.alloc(raw.length);
    for(let i=0;i<canvas.length;i++){
      const color=canvas[i];
      const v=Math.floor(i/w)/sea;
      const l=((color>>16)*.24+((color>>8)&255)*.57+(color&255)*.19)/255;
      const low=mix(0x171d50,0x8069ad,l*1.75);
      const high=mix(mix(0xa197db,0xffac91,clamp((v-.12)*1.5)),0xffefb5,clamp((l-.77)/.24));
      const tone=l<.55?low:mix(low,high,clamp((l-.55)*3.1));
      const result=mix(color,tone,v>1?.50:.65);
      dusk.writeUIntBE(result,i*3,3);
    }
    await sharp(dusk,{raw:{width:w,height:h,channels:3}})
      .png({palette:true,colours:248,dither:0}).toFile(asset(mode+'-dusk.png'));
  }
  return sharp(raw,{raw:{width:w,height:h,channels:3}})
    .png({palette:true,colours:248,dither:0}).toFile(asset(mode+(night?'-night':'')+'.png'));
}
async function run(){
  for(const [w,h,mode] of [[480,270,'lake'],[350,310,'square'],[196,366,'portrait'],[650,270,'wide']]){
    for (const night of [false,true]) await paint(w,h,mode,night);
  }
}
run();
