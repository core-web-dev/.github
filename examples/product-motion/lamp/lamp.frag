#version 300 es
precision highp float;
uniform vec3 enamel;
uniform bool wood;
uniform vec2 size;
out vec4 color;

float cylinder(vec3 p,float r,float h,float edge) {
 vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h)+edge;
 return min(max(d.x,d.y),0.)+length(max(d,0.))-edge;
}
vec2 closest(vec2 a,float d,float id){return d<a.x?vec2(d,id):a;}
vec2 scene(vec3 p) {
 vec3 base=p-vec3(-.63,0,0);
 vec2 hit=vec2(p.y,0.);
 hit=closest(hit,cylinder(base-vec3(0,.04,0),.55,.04,.018),1.);
 hit=closest(hit,cylinder(base-vec3(0,.15,0),.61,.11,.045),2.);
 hit=closest(hit,cylinder(base-vec3(0,.275,0),.137,.035,.01),3.);
 hit=closest(hit,cylinder(base-vec3(0,.36,0),.083,.07,.009),1.);
 hit=closest(hit,cylinder(base-vec3(0,1.31,0),.042,1.,.004),3.);
 vec3 bend=p-vec3(-.025,2.30,0.);
 float pipe=length(vec2(length(bend.xy)-.605,bend.z))-.042;
 hit=closest(hit,max(pipe,-bend.y),3.);
 vec3 cap=p-vec3(.58,0.,0.);
 hit=closest(hit,cylinder(cap-vec3(0,2.255,0),.042,.059,.003),3.);
 hit=closest(hit,cylinder(cap-vec3(0,2.154,0),.115,.09,.015),1.);
 hit=closest(hit,cylinder(cap-vec3(0,2.099,0),.145,.021,.006),3.);
 vec3 dome=cap-vec3(0,1.32,0);
 float bowl=max(length(dome)-.78,-dome.y);
 hit=closest(hit,bowl,4.);
 hit=closest(hit,cylinder(dome-vec3(0,.017,0),.783,.029,.012),4.);
 hit=closest(hit,cylinder(dome-vec3(0,-.013,0),.75,.008,.003),3.);
 hit=closest(hit,length(vec3(dome.x,dome.y*4.,dome.z))*.25-.16,5.);
 vec3 knob=base-vec3(.25,.287,.28);
 hit=closest(hit,cylinder(knob,.067,.039,.008),3.);
 hit=closest(hit,cylinder(knob-vec3(0,.04,0),.052,.008,.005),1.);
 return hit;
}
vec3 normal(vec3 p) {
 vec2 e=vec2(.0004,0.);
 return normalize(vec3(scene(p+e.xyy).x-scene(p-e.xyy).x,scene(p+e.yxy).x-scene(p-e.yxy).x,scene(p+e.yyx).x-scene(p-e.yyx).x));
}
float shadow(vec3 p,vec3 l) {
 float vis=1.,d=.016;
 for(int i=0;i<36;i++){
  float h=scene(p+l*d).x;
  vis=min(vis,7.*h/d);
  if(vis<.01||d>4.)break;
  d+=clamp(h,.008,.29);
 }
 return clamp(vis,0.,1.);
}
float occlusion(vec3 p,vec3 n) {
 float a=0.;
 for(int i=1;i<=5;i++){
  float h=.052*float(i);
  a+=(h-scene(p+n*h).x)/float(i);
 }
 return clamp(1.-1.9*a,.27,1.);
}
float streak(vec3 r,float x,float y,float power) {
 return pow(max(0.,dot(r,normalize(vec3(x,y,.76)))),power);
}
vec3 shade(vec3 p,vec3 n,vec3 v,float id) {
 vec3 l=normalize(vec3(-.7,1.,.43));
 float occ=occlusion(p,n);
 float lit=shadow(p+n*.004,l)*max(dot(n,l),0.);
 vec3 r=reflect(-v,n);
 float edge=pow(1.-max(0.,dot(n,v)),4.);
 float key=streak(r,-.8,.85,9.)+.36*streak(r,-.82,.81,64.);
 float fill=streak(r,.9,.29,13.);
 vec3 albedo=enamel;
 float gloss=.13;
 if(id<.5){
  vec3 wall=mix(vec3(.58,.50,.42),vec3(.88,.82,.73),smoothstep(-2.,2.,-p.x));
  float pool=exp(-1.3*dot(p.xz-vec2(.58,0.),p.xz-vec2(.58,0.)));
  float foot=max(length(p.xz-vec2(-.63,0.))-.54,0.);
  vec3 floorLight=wall*(.65+.43*lit)*occ*(1.-.39*exp(-foot*4.))+vec3(.75,.53,.27)*pool*occ;
  return mix(floorLight,vec3(.71,.64,.56),smoothstep(2.,11.,-p.z));
 }
 if(id<1.5)albedo=vec3(.024,.022,.021);
 else if(id<2.5) {
  vec3 b=p+vec3(.63,0.,0.);
  if(wood) {
   float g=sin(96.*(b.z+.06*sin(b.x*2.)+.025*sin(b.x*5.)+.52*b.y)+1.2*sin(b.z*54.));
   albedo=mix(vec3(.22,.072,.022),vec3(.42,.18,.072),.5+.32*g+.13*sin(278.*(b.z+.12*b.x)));
  }else{
   float marble=sin(8.*b.x+11.*b.z+5.*b.y+sin(11.*b.y+5.*b.x)+.22*sin(29.*b.z+14.*b.x));
   albedo=vec3(.78,.735,.64)*(.98-.26*pow(max(0.,marble),20.));
  }
 }else if(id<3.5) {
  vec3 gold=vec3(.78,.52,.24);
  float reflection=.11+.42*pow(abs(r.x),3.)+.96*pow(max(0.,sin(6.*r.x+1.6*r.y)),8.);
  return gold*(.18+.36*lit+reflection+.46*key)*occ+vec3(.32,.23,.17)*edge;
 }else if(id<4.5)gloss=.23;
 else return vec3(1.,.87,.63);
 float hemi=.26+.26*n.y;
 float glow=.24*max(0.,-n.y)*exp(-1.2*length(p-vec3(.58,1.3,0.)));
 return (albedo*(hemi+.64*lit+.08)+vec3(1.,.95,.89)*(key+.68*fill)*gloss+edge*.075+glow*vec3(1.,.65,.32))*occ;
}
vec3 trace(vec2 uv) {
 vec3 origin=vec3(3.4,2.93,7.85);
 vec3 forward=normalize(vec3(.04,1.47,0.)-origin);
 vec3 right=normalize(cross(forward,vec3(0,1,0)));
 vec3 up=cross(right,forward);
 vec3 d=normalize(2.19*forward+uv.x*right+uv.y*up);
 float t=5.5;
 for(int i=0;i<125;i++){
  vec3 p=origin+t*d;
  vec2 hit=scene(p);
  if(hit.x<.0005)return shade(p,normal(p),-d,hit.y);
  t+=hit.x;
  if(t>28.)break;
 }
 return vec3(.71,.64,.56);
}
void main() {
 vec3 c=vec3(0.);
 for(int x=0;x<2;x++)for(int y=0;y<2;y++){
  vec2 uv=(gl_FragCoord.xy+(vec2(x,y)-.5)*.5-.5*size)/size.y;
  c+=trace(uv)*.25;
 }
 color=vec4(pow(clamp(c,0.,1.),vec3(.4545)),1.);
}
