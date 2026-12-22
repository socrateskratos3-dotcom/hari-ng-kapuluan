/** WebGL 1 shaders for the living scenes. Pictures carry a depth map, so one flat painting can turn, breathe and catch light. */
const HEAD = `precision highp float;
uniform float time; uniform vec2 tilt;
float hash(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return noise(p)*.55+noise(p*2.1+3.7)*.3+noise(p*4.3+9.1)*.15;}
float flicker(float s){return .82+.18*noise(vec2(time*5.5,s))+.08*sin(time*13.+s*9.);}
`;
export const QUAD = `attribute vec2 at; uniform vec4 box; varying vec2 uv; varying vec2 scr;
void main(){uv=vec2(at.x,1.-at.y);vec2 p=box.xy+at*box.zw;scr=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;

/** The scene behind: parallax by depth, shimmering water, breathing firelight, drifting cloud shadows, rays, vignette. */
export const BACK = `${HEAD}varying vec2 uv; varying vec2 scr;
uniform sampler2D pic,map; uniform vec4 crop; uniform float relief,blur,water,fire,clouds,rays,dim; uniform vec3 aura;
float deep(vec2 p){return texture2D(map,p).r;}
vec3 pick(vec2 p){
  if(blur<.0001)return texture2D(pic,p).rgb;
  vec3 c=vec3(0.);for(int i=0;i<12;i++){float a=float(i)*2.4;c+=texture2D(pic,p+vec2(cos(a),sin(a)*.67)*blur*sqrt(float(i)/12.)).rgb;}return c/12.;}
void main(){
  vec2 q=crop.xy+uv*crop.zw,p=q;
  for(int i=0;i<3;i++)p=q+tilt*relief*(deep(p)-.45);
  vec3 c=pick(p);
  if(water>0.){
    float w=smoothstep(.03,.2,min(c.g,c.b)-c.r)*water*smoothstep(.08,.24,deep(p));
    p+=w*vec2(sin(time*1.9+p.y*150.),cos(time*1.4+p.x*110.))*.0022;c=mix(c,pick(p),w);
    float g=noise(p*vec2(150.,260.)+vec2(time*1.1,-time*.7))*noise(p*vec2(90.,170.)-vec2(time*.8,time*.5));
    c+=w*smoothstep(.42,.72,g)*vec3(.75,.9,1.)*.5;
  }
  if(fire>0.){
    float f=smoothstep(.6,.98,c.r)*smoothstep(.18,.55,c.r-c.b);
    c*=1.+f*fire*(flicker(floor(p.x*7.))-.62)*1.5;
    c+=vec3(1.,.42,.1)*fire*.10*flicker(2.)*(smoothstep(.55,0.,distance(scr,vec2(.02,.36)))+smoothstep(.55,0.,distance(scr,vec2(.98,.36))));
  }
  if(clouds>0.){float s=fbm(p*vec2(2.2,1.6)+vec2(time*.018,time*.006));c*=1.-clouds*smoothstep(.45,.72,s);c+=clouds*.12*smoothstep(.5,.2,s)*vec3(1.,.86,.6)*c;}
  if(rays>0.){
    vec2 r=scr-vec2(.12,1.12);float a=atan(r.x,-r.y);
    float b=noise(vec2(a*9.,time*.16))*noise(vec2(a*21.+4.,time*.1));
    c+=vec3(1.,.78,.45)*rays*smoothstep(.12,.55,b)*smoothstep(1.35,.1,length(r))*.55;
  }
  if(aura.r+aura.g+aura.b>0.){
    vec2 r=(scr-vec2(.5,.6))*vec2(1.,1.35);float a=atan(r.y,r.x),l=length(r);
    float b=.55+.45*sin(a*14.+time*.35)*sin(a*9.-time*.22);
    c+=aura*(smoothstep(.75,.05,l)*.55+b*smoothstep(.85,.15,l)*.42);
  }
  c*=dim;c*=mix(1.,smoothstep(1.05,.35,length((scr-.5)*vec2(.95,.8))),.55);
  gl_FragColor=vec4(c,1.);}`;

/** A character: breathes, sways, turns with the tilt, and is lit from their own relief. The map holds the outline above and the depth below. */
export const FIGURE = `${HEAD}varying vec2 uv; varying vec2 scr;
uniform sampler2D pic,map; uniform float seed,alive,glow; uniform vec3 rim;
float edge(vec2 p){return p.x<0.||p.x>1.||p.y<0.||p.y>1.?0.:texture2D(map,vec2(p.x,min(p.y*.5,.4985))).r;}
float deep(vec2 p){return texture2D(map,vec2(clamp(p.x,0.,1.),.5015+clamp(p.y,0.,1.)*.497)).r;}
void main(){
  float up=1.-uv.y,b=sin(time*1.35+seed)*alive;vec2 q=uv;
  q.y+=b*.0042*smoothstep(.12,.62,up);
  q.x+=(uv.x-.5)*b*-.012*exp(-pow((uv.y-.42)/.13,2.));
  q.x+=(sin(time*.62+seed*1.7)*.0075+sin(time*.27+seed)*.004)*up*up*alive;
  q.y+=sin(time*.47+seed*2.3)*.0022*smoothstep(.62,.9,up)*alive;
  float loose=smoothstep(.6,1.,uv.y)+.6*(1.-smoothstep(.02,.35,deep(q)));
  q.x+=loose*sin(time*2.1+uv.y*17.+seed)*.0026*alive;
  vec2 p=q;for(int i=0;i<3;i++)p=q+tilt*(deep(p)-.62)*.075;
  float a=smoothstep(.55,.92,edge(p));if(a<.004)discard;
  vec3 c=texture2D(pic,clamp(p,.002,.998)).rgb;
  float e=.012;vec3 n=normalize(vec3(deep(p-vec2(e,0.))-deep(p+vec2(e,0.)),deep(p+vec2(0.,e))-deep(p-vec2(0.,e)),.16));
  vec3 l=normalize(vec3(-.45+tilt.x*9.,.5+tilt.y*7.,.75));
  c*=.80+.36*max(0.,dot(n,l));
  float r1=max(0.,edge(p)-edge(p+vec2(-.008,-.004))),r2=max(0.,edge(p)-edge(p+vec2(.008,-.003)));
  c+=rim*(r1*.75+r2*.55)*flicker(seed)*glow;
  c+=rim*.05*flicker(seed+3.)*glow;
  c*=mix(1.,.28,smoothstep(.80,1.,uv.y));
  gl_FragColor=vec4(c*a,a);}`;

/** Sparks, dust, petals and spray. Each point works out its own path from a seed, so nothing is stored or updated. */
export const DOTS = `precision highp float;attribute vec4 seed;uniform float time,kind,size;uniform vec2 tilt;varying float a;varying float k;
void main(){float life=mix(7.,15.,seed.z),t=fract(time/life+seed.w),x=seed.x,y;k=seed.y;
  if(kind<.5){y=-.05+t*1.1;x+=sin(time*.9*(1.+k)+seed.w*40.)*.05*t+.06*t*(k-.4);a=smoothstep(0.,.1,t)*smoothstep(1.,.45,t)*(.55+.45*sin(time*7.*k+seed.w*50.));}
  else if(kind<1.5){y=seed.y+sin(time*.21+seed.w*20.)*.05;x+=t*.12;a=smoothstep(0.,.3,t)*smoothstep(1.,.7,t)*.42;}
  else{y=1.08-t*1.2;x+=sin(time*.7+seed.w*30.)*.07-.18*t;a=smoothstep(0.,.1,t)*smoothstep(1.,.85,t)*.9;}
  vec2 p=vec2(x,y)+tilt*(.6+seed.z)*vec2(-1.2,.8);gl_Position=vec4(p*2.-1.,0.,1.);gl_PointSize=size*mix(.35,1.25,seed.z*seed.z);}`;
export const DOT = `precision highp float;varying float a;varying float k;uniform vec3 one,two;uniform float kind;
void main(){vec2 p=gl_PointCoord*2.-1.;if(kind>1.5)p.y*=1.9;float d=dot(p,p);float s=smoothstep(1.,0.,d);
  gl_FragColor=kind>1.5?vec4(mix(one,two,k)*a*step(d,.8),a*step(d,.8)):vec4(mix(one,two,k)*(s*s*a),0.);}`;
