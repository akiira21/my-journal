// Sakura fragment shader, ported from the kawaii-pomodoro project.
// The scene is 180 pixels tall; its width follows the banner.
export const SCENE_HEIGHT = 180;
const H = SCENE_HEIGHT;

const c3 = (hex: string) => {
  const n = parseInt(hex.slice(1), 16), f = (v: number) => (v / 255).toFixed(4);
  return `vec3(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

const HEAD = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform float u_t;          // seconds
uniform sampler2D u_back;   // static scenery
uniform sampler2D u_sway;   // foliage that bends in the wind
uniform float W;              // banner width in scene pixels
const float H = ${H}.0;
`;

const COMMON = `
// ---------- hashing / noise ----------
float h11(float n){ return fract(sin(n*127.1+311.7)*43758.5453); }
float h21(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float vn(vec2 p){
  vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(h21(i),h21(i+vec2(1.0,0.0)),f.x), mix(h21(i+vec2(0.0,1.0)),h21(i+vec2(1.0,1.0)),f.x), f.y);
}
// Same ground profile as the CPU scenery, so blades/flowers stand exactly on it.
float ridge(float i,float b,float a,float f,float p){ return b+sin((i+p)*f)*a+sin((i+p)*f*2.3)*a*0.4; }

// ---------- 4x4 ordered dithering (classic Bayer matrix) ----------
float bayer(vec2 p){
  vec2 q=mod(floor(p),4.0);
  float x0=mod(q.x,2.0), x1=floor(q.x*0.5), y0=mod(q.y,2.0), y1=floor(q.y*0.5);
  float v=8.0*abs(x0-y0)+4.0*y0+2.0*abs(x1-y1)+y1;
  return (v+0.5)/16.0;
}

// ---------- pixel helpers (p is always an integer pixel, y grows downwards) ----------
float rect(vec2 p,vec2 o,vec2 s){ vec2 d=p-o; return step(0.0,d.x)*step(0.0,d.y)*step(d.x,s.x-1.0)*step(d.y,s.y-1.0); }
float px(vec2 d,float x,float y){ vec2 e=abs(d-vec2(x,y)); return step(e.x+e.y,0.1); }
vec4 tex(sampler2D s,vec2 p){
  if(p.x<0.0||p.x>=W||p.y<0.0||p.y>=H) return vec4(0.0);
  return texture2D(s,(p+0.5)/vec2(W,H));
}

// ---------- global wind ----------
// Gust that travels left->right across the screen (so grass bends in a rolling wave).
float windAt(float x,float t){
  return clamp(0.55+0.30*sin(t*0.8-x*0.022)+0.18*sin(t*0.33-x*0.009+1.7),0.05,1.3);
}
// Global wind speed (for particles) and its integral (their travelled distance).
float gustSpeed(float t){ return 0.95+0.5*sin(t*0.6)+0.25*sin(t*0.23+1.0); }
float gustInt(float t){ return 0.95*t-(0.5/0.6)*cos(t*0.6)-(0.25/0.23)*cos(t*0.23+1.0); }

// ---------- palettes / gradients ----------
vec3 pick6(float i,vec3 a,vec3 b,vec3 c,vec3 d,vec3 e,vec3 f){
  vec3 r=a; r=mix(r,b,step(0.5,i)); r=mix(r,c,step(1.5,i)); r=mix(r,d,step(2.5,i)); r=mix(r,e,step(3.5,i)); r=mix(r,f,step(4.5,i)); return r;
}
// Six colour bands from y0 to y1, blended between bands with a dither (no smooth gradients in pixel art).
vec3 sky6(vec2 p,float y0,float y1,vec3 c0,vec3 c1,vec3 c2,vec3 c3,vec3 c4,vec3 c5){
  float g=clamp((p.y-y0)/(y1-y0),0.0,0.9999)*6.0;
  float i=floor(g), fr=fract(g);
  float up=step(bayer(p),clamp((fr-0.5)*2.0,0.0,1.0));
  return mix(pick6(i,c0,c1,c2,c3,c4,c5),pick6(min(i+1.0,5.0),c0,c1,c2,c3,c4,c5),up);
}

// ---------- sky pieces ----------
// Pixel clouds drifting with the sky.
vec3 clouds(vec3 col,vec2 p,float t,float n,vec3 bodyC,vec3 underC){
  for(int i=0;i<6;i++){
    float fi=float(i); if(fi>=n) break;
    float w=20.0+mod(fi,3.0)*8.0;
    float sp=(0.05+mod(fi,3.0)*0.03)*60.0;
    float x=floor(mod(fi*(W/n)+sp*t,W+60.0))-40.0;
    float y=10.0+mod(fi*29.0,50.0);
    float body=max(max(rect(p,vec2(x,y+6.0),vec2(w,6.0)),rect(p,vec2(x+4.0,y+2.0),vec2(w-10.0,5.0))),rect(p,vec2(x+8.0,y-1.0),vec2(10.0,4.0)));
    float under=rect(p,vec2(x,y+11.0),vec2(w,2.0));
    col=mix(col,bodyC,body);
    col=mix(col,underC,under);
  }
  return col;
}
// Sun / moon with a pulsing dithered halo and slowly turning rays.
vec3 sun(vec3 col,vec2 p,vec2 c,float r,vec3 core,vec3 inner,vec3 glow,float t,float rays){
  vec2 q=p+0.5-c;
  float d=length(q);
  float pulse=0.5+0.5*sin(t*0.9);
  float a=clamp(1.0-(d-r)/(24.0+6.0*pulse),0.0,1.0);
  float halo=step(bayer(p),a*a*0.95)*step(r,d);
  float ang=atan(q.y,q.x);
  float ray=0.5+0.5*sin(ang*9.0+t*0.22+sin(t*0.11)*2.0);
  float ro=step(bayer(p+vec2(1.0,2.0)),ray*ray*clamp(1.0-(d-r)/95.0,0.0,1.0)*0.6)*step(r,d)*rays;
  col=mix(col,glow,halo*0.55);
  col=mix(col,glow,ro*0.28);
  col=mix(col,core,step(d,r));
  col=mix(col,inner,step(d,r*0.72));
  return col;
}

// ---------- wind streaks: wavy dashes that follow the gusts ----------
vec4 windStreaks(vec2 p,float t,float act,vec3 tailC,vec3 headC){
  for(int k=-1;k<=1;k++){
    float lane=floor(p.y/6.0)+float(k);
    float hh=h11(lane*5.17+3.0);
    if(hh>act) continue;
    for(int j=0;j<2;j++){
      float fj=float(j);
      float len=12.0+h11(lane*1.9+fj*7.0)*28.0;
      float spd=0.8+0.5*h11(lane*3.3+fj*2.0);
      float per=W+110.0;
      float x=mod(h11(lane*2.7+fj*5.0)*per+gustInt(t)*38.0*spd,per)-55.0;
      float dx=x-p.x;
      if(dx<0.0||dx>len) continue;
      float wob=sin(p.x*0.11+t*2.0+hh*20.0)*1.4+sin(p.x*0.047-t*0.9+hh*9.0)*1.8;
      float yy=floor(lane*6.0+3.0+(h11(lane+31.0+fj)-0.5)*2.0+wob+0.5);
      if(abs(p.y-yy)>0.5) continue;
      float fade=1.0-dx/len;
      if(fade<bayer(p)*0.85) continue;
      return vec4(dx<2.5?headC:tailC,0.9);
    }
  }
  return vec4(0.0);
}

// ---------- grass: 1px blades that bend with the travelling gust ----------
// Ground at column x is ridge(x,rb,ra,rf,rp)+yo, or the screen bottom when flatB>0.5.
vec4 grassLayer(vec2 p,float t,float amp,float rb,float ra,float rf,float rp,float yo,float hmin,float hr,float stp,float flatB,vec3 c0,vec3 c1,vec3 c2){
  for(int k=-3;k<=3;k++){
    float xb=p.x-float(k);
    if(mod(xb,stp)>0.5) continue;
    float gy=flatB>0.5?H:floor(ridge(xb,rb,ra,rf,rp)+yo+0.5);
    float hg=hmin+floor(h11(xb)*hr);
    float above=gy-p.y;
    if(above<-1.0||above>hg) continue;
    float u=clamp(above/hg,0.0,1.0);
    float w=windAt(xb,t);
    float lean=(w*2.6+sin(t*2.6+xb*0.31+h11(xb+5.0)*6.0)*0.9*w)*u*u*amp;
    if(floor(lean+0.5)!=float(k)) continue;
    float ci=h11(xb+9.0);
    vec3 c=ci<0.34?c0:(ci<0.67?c1:c2);
    c=mix(c,vec3(1.0),step(hg-1.0,above)*0.22);   // lit tip
    return vec4(c,1.0);
  }
  return vec4(0.0);
}

// ---------- foliage bending ----------
// Samples the sway layer shifted sideways by the wind. hf = 0 at the roots, 1 at the tips.
vec4 swaySample(vec2 p,float t,float hf,float amp){
  float w=windAt(p.x,t);
  float s=(w*1.2+sin(t*1.4+p.y*0.09+p.x*0.03)*w*0.9)*amp*hf;
  return tex(u_sway,p-vec2(floor(s+0.5),0.0));
}

// ---------- scrolling cell field: endless pop-free particles ----------
// style 0: tumbling petal (2x2)   style 1: twinkling pollen sparkle
vec4 motes(vec2 p,float t,float cs,vec2 vel,float dens,float style,float seed){
  const float N=48.0;
  vec2 drift=vec2(vel.x*gustInt(t),vel.y*t);
  drift=mod(drift,cs*N);
  vec2 q=p-drift;
  vec2 cell=floor(q/cs);
  for(int j=-1;j<=1;j++){
    for(int i=-1;i<=1;i++){
      vec2 c=cell+vec2(float(i),float(j));
      vec2 cm=mod(c,N);
      float hh=h21(cm+seed);
      if(hh>dens) continue;
      vec2 o=vec2(h21(cm+seed+1.1),h21(cm+seed+2.2));
      vec2 pos=(c+o)*cs+drift;
      float ph=h21(cm+seed+3.3)*6.283;
      pos+=vec2(sin(t*1.3+ph)*4.0,cos(t*1.7+ph*1.3)*3.0);
      vec2 d=p-floor(pos);
      if(style<0.5){
        if(d.x<0.0||d.x>2.0||d.y<0.0||d.y>2.0) continue;
        float fl=mod(floor(t*3.0+ph),2.0);
        float m=rect(d,vec2(0.0),mix(vec2(2.0,2.0),vec2(2.0,1.0),fl));
        if(m<0.5) continue;
        return vec4(mix(vec3(1.0,0.76,0.86),vec3(1.0),step(0.5,px(d,0.0,0.0)+fl)*0.6),1.0);
      } else {
        float tw=0.5+0.5*sin(t*(2.0+hh*3.0)+ph);
        float core=px(d,0.0,0.0)*step(0.25,tw);
        float cross=step(0.88,tw)*(px(d,1.0,0.0)+px(d,-1.0,0.0)+px(d,0.0,1.0)+px(d,0.0,-1.0));
        if(core+cross<0.5) continue;
        return vec4(mix(vec3(1.0,0.93,0.55),vec3(1.0),step(0.88,tw)),0.95);
      }
    }
  }
  return vec4(0.0);
}
`;

const MAIN = `
void main(){
  vec2 fc=floor(gl_FragCoord.xy);
  vec2 p=vec2(fc.x,H-1.0-fc.y);     // top-left origin, integer pixel
  gl_FragColor=vec4(scene(p),1.0);
}
`;

// ============================================================================================
// SAKURA - wind through a cherry tree: canopy ripples, petals are emitted from it and blown
// across the screen, tumble, land in the grass and skate away.
// ============================================================================================
const SAKURA = () => `
float petalShape(vec2 d,float f,float big){
  float r=0.0;
  if(big<0.5){
    if(f<0.5){ r=rect(d,vec2(0.0),vec2(3.0,2.0)); if(r>0.5){ r=1.0; if(px(d,0.0,0.0)+px(d,1.0,0.0)>0.5) r=2.0; if(px(d,2.0,1.0)>0.5) r=3.0; } }
    else if(f<1.5){ r=rect(d,vec2(0.0),vec2(2.0,3.0)); if(r>0.5){ r=1.0; if(px(d,0.0,0.0)>0.5) r=2.0; if(px(d,1.0,2.0)>0.5) r=3.0; } }
    else { r=rect(d,vec2(0.0),vec2(3.0,1.0)); if(r>0.5){ r=1.0; if(px(d,0.0,0.0)>0.5) r=2.0; if(px(d,2.0,0.0)>0.5) r=3.0; } }
  } else {
    if(f<0.5){ r=rect(d,vec2(0.0),vec2(4.0,3.0))*(1.0-px(d,0.0,2.0))*(1.0-px(d,3.0,0.0)); if(r>0.5){ r=1.0; if(px(d,1.0,0.0)+px(d,0.0,1.0)>0.5) r=2.0; if(px(d,3.0,1.0)+px(d,2.0,2.0)>0.5) r=3.0; } }
    else if(f<1.5){ r=rect(d,vec2(0.0),vec2(3.0,4.0))*(1.0-px(d,0.0,3.0))*(1.0-px(d,2.0,0.0)); if(r>0.5){ r=1.0; if(px(d,1.0,0.0)+px(d,0.0,1.0)>0.5) r=2.0; if(px(d,2.0,2.0)+px(d,1.0,3.0)>0.5) r=3.0; } }
    else { r=rect(d,vec2(0.0),vec2(4.0,2.0))*(1.0-px(d,0.0,1.0))*(1.0-px(d,3.0,0.0)); if(r>0.5){ r=1.0; if(px(d,1.0,0.0)>0.5) r=2.0; if(px(d,3.0,1.0)>0.5) r=3.0; } }
  }
  return r;
}
vec3 petalCol(float i){
  vec3 c=${c3('#ffc2dc')};
  c=mix(c,${c3('#ffd6e8')},step(0.5,i)); c=mix(c,${c3('#ff9fc6')},step(1.5,i)); c=mix(c,${c3('#ffb3d1')},step(2.5,i));
  return c;
}
// Emitter particle system. Each of the 46 particles lives 12-21 s, then is respawned
// (new random seed) either inside the canopy or at the left edge. x follows the global wind.
void petals(vec2 p,float t,inout vec4 behind,inout vec4 front){
  float gi=gustInt(t);
  for(int i=0;i<60;i++){
    float fi=float(i);
    float life=12.0+h11(fi*3.1+0.5)*9.0;
    float ph=t/life+h11(fi*7.7+1.3);
    float cyc=floor(ph), age=fract(ph);
    float sd=fi*13.37+cyc*71.3;
    float cls=h11(sd+9.0);
    float big=step(0.80,cls);
    float far=1.0-step(0.22,cls);
    float a=smoothstep(0.0,0.05,age)*(1.0-smoothstep(0.80,1.0,age));
    if(a<bayer(p)) continue;
    vec2 st; float vx;
    if(h11(sd+1.0)<0.62){
      float an=h11(sd+2.0)*6.2832, dd=sqrt(h11(sd+3.0));
      st=vec2(92.0+cos(an)*dd*68.0,62.0+sin(an)*dd*36.0); vx=15.0+13.0*h11(sd+5.0);
    } else {
      st=vec2(h11(sd+2.0)*W-8.0,6.0+h11(sd+4.0)*135.0); vx=26.0+16.0*h11(sd+5.0);
    }
    float el=age*life;
    float vy=(5.0+8.0*h11(sd+6.0))*(1.0+big*0.3-far*0.3);
    float x=st.x+vx*(1.0+big*0.4)*(gi-gustInt(t-el));
    float yRaw=st.y+vy*el;
    float gy=158.0+h11(sd+8.0)*18.0;
    float landed=step(gy,yRaw);
    float y=mix(yRaw+sin(t*1.9+sd)*3.0+sin(t*0.8+sd*2.0)*2.0,gy,landed);
    x+=sin(t*1.3+sd*1.7)*3.0*(1.0-landed);
    vec2 d=p-floor(vec2(x,y));
    if(d.x<-1.0||d.x>4.0||d.y<-1.0||d.y>4.0) continue;
    float fs=mod(floor(t*(4.0+h11(sd+10.0)*3.0)+h11(sd+11.0)*4.0),4.0);
    float f=fs>2.5?1.0:fs;
    float s=far>0.5?rect(d,vec2(0.0),vec2(2.0,1.0)):petalShape(d,f,big);
    if(s<0.5) continue;
    vec3 base=petalCol(floor(h11(sd+12.0)*4.0));
    vec3 pc=s>2.5?base*0.86:(s>1.5?mix(base,vec3(1.0),0.55):base);
    vec4 o=vec4(pc,far>0.5?0.7:1.0);
    if(big>0.5) front=o; else behind=o;
  }
}

vec3 scene(vec2 p){
  float t=u_t;
  float wind=windAt(p.x,t);
  vec3 col=sky6(p,0.0,180.0,${c3('#ffd9ec')},${c3('#ffe3f1')},${c3('#ffeef6')},${c3('#fff5ef')},${c3('#eaf7ff')},${c3('#d6f0ff')});
  col=sun(col,p,vec2(W-65.0,48.0),10.0,${c3('#fff6dc')},${c3('#fffbe8')},${c3('#fff0c8')},t,1.0);
  col=clouds(col,p,t,4.0,vec3(1.0),${c3('#ffd0e4')});
  vec4 b=tex(u_back,p); col=mix(col,b.rgb,b.a);

  // canopy: bends in the wind, glints when a gust sweeps through it
  vec4 cn=swaySample(p,t,clamp((125.0-p.y)/60.0,0.25,1.0),1.6);
  float glint=step(0.965,h21(floor(p*0.5)+floor(t*2.5)))+step(0.93,sin(p.x*0.05-t*1.7+p.y*0.02))*step(0.55,h21(p+floor(t*4.0)));
  col=mix(col,cn.rgb,cn.a);
  col=mix(col,${c3('#fff7fb')},cn.a*clamp(glint,0.0,1.0)*0.85);

  vec4 ws=windStreaks(p,t,0.62,${c3('#f7b5d2')},${c3('#fff7fb')}); col=mix(col,ws.rgb,ws.a);
  vec4 g1=grassLayer(p,t,1.4,152.0,3.0,0.03,0.0,3.0,3.0,5.0,2.0,0.0,${c3('#7fd49c')},${c3('#5cc183')},${c3('#a6e8b8')}); col=mix(col,g1.rgb,g1.a);
  vec4 pb=vec4(0.0), pf=vec4(0.0);
  petals(p,t,pb,pf);
  col=mix(col,pb.rgb,pb.a);
  vec4 g2=grassLayer(p,t,1.8,0.0,0.0,0.0,0.0,0.0,5.0,6.0,3.0,1.0,${c3('#5cc183')},${c3('#4aa872')},${c3('#7fd49c')}); col=mix(col,g2.rgb,g2.a);
  col=mix(col,pf.rgb,pf.a);       // big near petals pass in front of everything
  return col;
}
`;

export const fragmentShader = HEAD + COMMON + SAKURA() + MAIN;
