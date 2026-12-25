uniform sampler2D mark;
uniform vec3 pigment;
uniform int shot;
uniform float time;

const float PI = 3.14159265;
const float eps = .00055;
const float floorY = -1.14;
const vec3 paper = vec3(.99,.966,.939);
float turn, lift, tip, tilt, stream, bead, sweep;
vec3 eye, target, pivot, brush;
float lens;
float coverage;

mat2 rot(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }
float ramp(float a,float b) { return smoothstep(a,b,time); }
float sq(float x) { return x*x; }
float soft(float x,float y,float k){
    float h=max(k-abs(x-y),0.)/k;
    return min(x,y)-h*h*k*.25;
}
float box(vec3 p,vec3 size,float r){
    vec3 q=abs(p)-size+r;
    return min(max(q.x,max(q.y,q.z)),0.)+length(max(q,0.))-r;
}
float cyl(vec2 p,float width,float height,float r){
    vec2 d=abs(p)-vec2(width,height)+r;
    return min(max(d.x,d.y),0.)+length(max(d,0.))-r;
}
vec2 closer(vec2 a,vec2 b){return a.x<b.x?a:b;}
float noise(vec2 p){
    vec3 h=fract(p.xyx*vec3(.1031,.1030,.0973));
    h+=dot(h,h.yzx+33.33);
    return fract((h.x+h.y)*h.z);
}

// Locations are in bottle half-widths. A cut to a macro lens keeps the
// neck and brush in frame when the wand clears the mouth of the bottle.
void setup(){
    float t=time;
    turn=shot==-2?time:.08; lift=0.; tilt=0.; tip=0.; pivot=vec3(0.);
    stream=0.; bead=0.; sweep=0.; brush=vec3(0.);
    eye=vec3(0.,2.65,11.);
    target=vec3(0.,1.04,0.);
    lens=2.06;
    if(shot==0){
        turn=-.31+.46*ramp(-.25,.84);
        lift=.20*ramp(.04,.39)+1.97*ramp(.36,.93);
        tip=3.0*PI*ramp(.02,.45)+.2*ramp(.45,1.);
        lens-=.02*t;
        if(t>.42){
            eye=vec3(.4-.85*t,3.8,6.);
            target=vec3(0.,1.38+.39*ramp(.45,1.),0.);
            lens=2.28+.5*t;
        }
    }
    if(shot==1 || shot==4){
        sweep=-1.24+2.65*ramp(.15,.83);
        float contact=.5*(1.-ramp(.01,.21))+2.62*ramp(.779,1.);
        if(shot==1){
            float h=.31-.055*sq(sweep);
            brush=vec3(2.49*ramp(.815,1.),floorY+h+contact,sweep+.48*ramp(.83,1.));
            eye=vec3(2.1-.65*t,5.1,3.65);
            target=vec3(0.,-.58+ramp(.0,.45)*.08,.05);
            lens=2.44+.09*t;
        }else{
            brush=vec3(sweep+.52*ramp(.86,1.),floorY+contact,.12*cos(sweep*2.7));
            eye=vec3(1.3,3.8,3.4-.55*t);
            target=vec3(0.,-.79,0.);
            lens=1.61;
        }
    }
    if(shot==2){
        tilt=-1.38-.71*ramp(-.08,.41)+.04*ramp(.8,1.);
        turn=-.31+.53*t;
        pivot=vec3(.1,.76,0.);
        stream=ramp(.22,.51);
        eye=vec3(3.2-1.6*t,1.78,6.6);
        target=vec3(-.5+.34*t,.34-.30*t,0.);
        lens=1.72+.10*t;
    }
    if(shot==3){
        bead=ramp(.03,.52);
        brush=vec3(0.,.39+.29*ramp(.27,.96),0.);
        eye=vec3(.17,1.25,5.65);
        target=vec3(0.,-.01-.38*ramp(.4,1.),0.);
        lens=2.12-.17*t;
    }
    if(shot==5){
        turn=-1.6+.34*t+1.6*ramp(-.09,.93);
        eye=vec3(0.,.68+2.3*t,11.);
        lens=4.75-2.72*ramp(.02,.9);
        target=vec3(0.,.06+1.03*ramp(.22,.89),0.);
    }
}
vec3 local(vec3 p){
    p-=pivot;
    p.xy=rot(-tilt)*p.xy;
    if(shot==2)p.y+=1.59;
    p.xz=rot(turn)*p.xz;
    return p;
}
vec3 twist(vec3 p){
    p.xz=rot(.29*p.y)*p.xz;
    return p;
}
// Mouth, continuous screw thread and collar. Negative space inside the
// glass is a second boundary, filled by the lacquer below the shoulder.
vec2 bottle(vec3 p){
    vec3 q=twist(p);
    float shape=box(q,vec3(1.,1.14,.86),.155);
    float inner=box(q-vec3(0.,.075,0.),vec3(.872,.958,.738),.227);
    float r=length(p.xz);
    float neck=cyl(vec2(r,p.y-1.327),.34,.265,.027);
    float helix=fract(p.y*9.5+atan(p.z,p.x)/(2.*PI));
    float screw=length(vec2(r-.343,(helix-.5)/9.5))-.025;
    neck=min(neck,max(screw,abs(p.y-1.362)-.15));
    float bore=cyl(vec2(r,p.y-1.35),.269,.48,.035);
    float shell=max(soft(shape,neck,.042),-bore);
    float liquid=min(inner,cyl(vec2(r,p.y-1.26),.268,shot==2?.35:.202,.025));
    vec2 result=vec2(abs(shell),1.);
    result=closer(result,vec2(liquid,2.));
    if(shot==2)return result;
    p.y-=lift;
    if(shot==0)p.xy=rot(.14*ramp(.86,1.))*(p.xy+vec2(.0,.049))-vec2(.0,.049);
    r=length(p.xz);
    p.xz=rot(tip)*p.xz;
    float height=p.y-2.198;
    float cap=cyl(vec2(length(p.xz),height),.54+.014*height,1.036,.032);
    cap=max(cap,-cyl(vec2(r,p.y-1.17),.426,.53,.018));
    result=closer(result,vec2(cap,3.));
    float stem=cyl(vec2(r,p.y-.84),.071,.55,.01);
    float fibre = .002*sin(p.x*298.)+.001*sin(p.x*466.);
    float tuft=cyl(vec2(length(p.xz*vec2(.64,1.38)),p.y-.19),.08+fibre,.238,.052);
    float wand=soft(stem,tuft,.023);
    float thread=length(p.xz)-.048*(1.-ramp(.776,.858));
    thread=max(thread,abs(p.y+lift-(1.4+lift)*.5)-max(0.,(lift-1.4)*.5));
    if(shot==0 && time<.858 && lift>1.4)wand=soft(wand,thread,.045);
    float drip=length(vec3(p.x,p.y*.6+.033,p.z))-.072;
    if(lift>1.42)wand=soft(wand,drip,.04);
    return closer(result,vec2(wand,4.));
}
// A curved nail tip, a lacquer swatch on porcelain, and a suspended bead.
float nailTop(vec2 xz){return floorY+.31-.54*sq(xz.x)-.055*sq(xz.y);}
vec2 macro(vec3 p){
    vec3 v=p-brush;
    float w=shot==1?.635:.516;
    if(shot==4)v.xz=rot(-PI*.5)*v.xz;
    float press=ramp(.04,.22)*(1.-ramp(.79,.96));
    v.z+=v.y*.38;
    float u=clamp(v.y/1.26,0.,1.);
    float width=mix(w*.77,.163,u)+.17*press*sq(1.-u);
    v.x*=1.+.11*u;
    float fibre=v.x/(width+.04);
    float strand=sin(fibre*99.)*.38+sin(62.*fibre)*.35+sin(fibre*256.)*.24;
    float hairs=strand*.002+.017*sin(6.*fibre)*sin(2.2*v.y);
    float end=v.y+.065*press+.01*strand-.041*sq(fibre);
    if(shot==1)end+=.51*press*sq(v.x);
    v.z+=.105*press*smoothstep(.0,.39,v.y);
    float tuft=cyl(vec2(v.x,v.z),width,.073+.026*u+hairs,.051);
    tuft=-soft(-tuft,min(end,1.30-v.y),.042);
    tuft=soft(tuft,box(v-vec3(0.,3.25,0.),vec3(.153,2.,.108),.09),.025);
    if(shot==3){
        v=p-brush;
        v.xz=rot(-.35)*v.xz;
        float fall=1.81*sq(max(time-.47,0.)/.31);
        float b=.052+.116*bead;
        float drop=length(vec3(v.x,(v.y+.02+.42*bead+fall)*.83,v.z))-b;
        float neck=length(v.xz)-max(.001,.083*(1.-ramp(.2,.508)));
        neck=max(neck,abs(v.y+.21*bead)-.21*bead);
        if(time<.508)drop=soft(drop,neck,.123);
        float bristles=box(v-vec3(0.,.78,0.),vec3(.226-.05*u,.78,.109+hairs),.082);
        float wand=soft(bristles,drop,.12);
        float impact=ramp(.723,.761);
        float radius=.14+.74*ramp(.723,.92)+.062*sin(21.*(time-.72));
        float d=length(p.xz);
        float ripple=.052*sin(d*14.-(time-.69)*34.)*(1.-ramp(.74,1.))+.043*sq(d);
        float pool=cyl(vec2(d,p.y-floorY+.06+ripple),radius,.136,.092);
        if(impact>.0)wand=soft(wand,pool+.13*(1.-impact),.11);
        return vec2(wand,4.);
    }
    if(shot==1){
        float shape=cyl(vec2(p.x,p.z),.638-.049*p.z,1.174,.496);
        float nail=max(-soft(-shape,nailTop(p.xz)-p.y,.046),floorY+.04-p.y);
        float paint=max(nail-.015-.0004*strand*(1.-ramp(.65,.97)),p.z-sweep+.115*sq(p.x));
        if(time<.17)paint=10.;
        vec2 top=vec2(soft(tuft,paint,.051),4.);
        return closer(top,vec2(nail,5.));
    }
    float z=p.z-.12*cos(p.x*2.7);
    float edge=.489+.002*sin(83.*p.x)+.004*sin(24.*p.x)+.023*sin(4.*p.x);
    float ridges=(.0015*sin(118.*z+sin(71.*z))+.0015*sin(43.*z)+.0027*sin(61.*z))*(1.-ramp(.8,1.)*.6);
    ridges+=.004*sin(24.*z+p.x*2.)+.032*cos(z*4.);
    float stroke=max(abs(z)-edge,max(-p.x-1.23+.82*sq(z),p.x-sweep+.23*sq(z)));
    float pool=-soft(-stroke,floorY+.036+ridges+.023*exp(-abs(stroke)*26.)-p.y,.035);
    if(time<.16)pool=10.;
    return vec2(soft(tuft,pool,.069),4.);
}
vec2 surface(vec3 p){
    if(shot==1 || shot==3 || shot==4)return macro(p);
    vec2 obj=bottle(local(p));
    if(shot!=2 || time<.14)return obj;
    float r=length(p.xz-vec2(.154,0.));
    float poolR=.92*pow(ramp(.47,1.0),.55);
    float pool=cyl(vec2(r,p.y-floorY+.04+.034*sq(r)),poolR,.157,.088);
    float blend=clamp((pivot.y-p.y)/1.9,0.,1.);
    float radius=.073+.044*ramp(.36,.72)+.089*exp(-blend*9.);
    float ribbon=length(p.xz-vec2(.154-.08*exp(-blend*18.),0.))-radius;
    ribbon=-soft(-ribbon,min(.80-p.y,p.y-.73+stream*1.93),.074);
    float front=length(p-vec3(.15,.80-stream*1.93,0.))-.123;
    ribbon=soft(front,ribbon,.065);
    if(time<.47)pool=5.;
    return closer(obj,vec2(soft(ribbon,pool,.15),4.));
}
vec3 normal(vec3 p){
    vec2 e=vec2(eps*.43,0.);
    return normalize(vec3(
        surface(p+e.xyy).x-surface(p-e.xyy).x,
        surface(p+e.yxy).x-surface(p-e.yxy).x,
        surface(p+e.yyx).x-surface(p-e.yyx).x));
}

float panel(vec2 p,vec2 size,float blur){
    vec2 q=abs(p)-size;
    return 1.-smoothstep(-blur,blur,max(q.x,q.y));
}
// Reflections from four studio softboxes, a backlit sweep and two black flags.
vec3 light(vec3 p,vec3 r,float blur){
    float angle=atan(r.x,r.z)+p.x*.12;
    if(shot==5)angle+=.76*(1.-time);
    vec2 a=vec2(angle,r.y+p.y*.09);
    float strip=panel(a-vec2(-1.12,.34),vec2(.23,.48),blur);
    float kick=panel(a-vec2(1.54,.22),vec2(.078,.68),blur*.66);
    float fill=panel(a-vec2(1.03,.21),vec2(.3,.49),blur);
    float rim=panel(a-vec2(-2.28,.25),vec2(.071,.72),blur);
    vec3 env=vec3(.018)+paper*(smoothstep(1.77,2.38,abs(angle))*1.28+.58*smoothstep(.72,.93,r.y));
    env+=paper*(strip*6.8+kick*9.+rim*8.+fill*.91);
    env+=paper*9.*smoothstep(.947,.988,r.y);
    return mix(env,paper*.71,smoothstep(.36,.87,-r.y));
}
vec3 backdrop(vec3 p){
    float r=length(p.xz);
    float key=clamp(.38-.11*p.x-.085*p.z,0.,1.);
    float sh=0.;
    if(shot==2){
        sh=.22*exp(-.39*sq(r))+.08*stream*exp(-3.*sq(r));
        sh+=.22*ramp(.47,.65)*(1.-smoothstep(0.,.12,abs(length(p.xz-vec2(.154,0.))-.92*pow(ramp(.47,1.),.55))));
    }else if(shot==1){
        sh=.62*exp(-1.37*sq(length(p.xz*vec2(1.25,.67))));
        sh+=.23*exp(-1.1*sq(length(p.xz-brush.xz-vec2(.33,-.07))));
    }else if(shot==3 || shot==4){
        sh=.24*exp(-1.82*sq(length(p.xz-brush.xz-vec2(.25,-.11))));
        if(shot==3)sh+=.27*ramp(.64,.8)*exp(-1.65*sq(r));
    }else{
        vec3 q=twist(local(vec3(p.x,-1.,p.z)));
        float base=box(q+vec3(0.,1.,0.),vec3(.92,.9,.796),.12);
        sh=.48*exp(-4.*max(base,0.))+.18*exp(-.5*r*r);
        sh+=.33*exp(-.85*sq((p.x+p.z*.8)*.77)-.053*r*r)*smoothstep(-1.,1.,p.x);
    }
    vec3 c=paper*mix(.48,.97,key);
    float band=dot(p.xz,vec2(.69,-.61));
    c*=1.-.21*smoothstep(1.1,3.2,band)+.09*smoothstep(-1.,1.,-p.x);
    return c*(1.-clamp(sh,.0,.93))+.048*sh*pigment;
}
vec3 lacquer(vec3 p,vec3 n,vec3 d,float id){
    vec3 r=reflect(d,n);
    float ndv=clamp(dot(n,-d),0.,1.);
    float fresnel=.038+.962*pow(1.-ndv,5.);
    float key=dot(n,normalize(vec3(-3.,4.,2.)));
    float fill=dot(n,normalize(vec3(3.,.4,1.)));
    float diffuse=.28+.73*max(.0,key)+.24*max(0.,fill);
    vec3 base=pigment*diffuse;
    float blur=.023;
    if(id==3.){
        base=paper*(.33+.71*max(0.,key)+.27*max(0.,fill));
        vec3 q=local(p);
        q.xz=rot(tip)*q.xz;
        float line=abs(q.y-lift-1.248);
        if(line<.016)base*=vec3(.31,.22,.14);
        if(abs(q.x)<.009 && q.z>.4 && abs(q.y-lift-2.175)<.61)base*=.36;
        base*=.77+.23*smoothstep(1.15,1.45,q.y);
        blur=.105;
        fresnel*=.49;
    }
    if(shot==1 && p.y<-.8 && id==4.){
        fresnel*=1.6;
        r.x-=.33*ramp(.52,1.);
    }
    if(id==5.)base=vec3(.88,.552,.438)*diffuse;
    if(id==2.)fresnel*=.19;
    if(id==4. && shot==0){
        float h=local(p).y-lift;
        base*=.69-.35*smoothstep(.04,.31,h)*(1.-smoothstep(.31,.41,h));
    }
    if(id==4. && (shot==1 || shot==4)){
        float h=p.y-brush.y;
        if(h>.04)base*=mix(1.,.26,smoothstep(.05,1.29,h));
        if(h<.1)base*=1.-.32*exp(-4.*length(p-brush));
        if(shot==4 && p.y<floorY+.14)
          base+=pigment*.46*exp(-7.*abs(p.x+.1-p.z));
    }
    if(id==2.)base*=.88+.12*smoothstep(-1.,.2,local(p).y);
    return mix(base,light(p,r,blur),fresnel);
}
vec3 trace(vec3 o,vec3 d){
    float weight=1.;
    vec3 outLight=vec3(0.);
    bool glass=false;
    for(int bounce=0;bounce<5;bounce++){
        float limit=d.y<-.001 ? (floorY-o.y)/d.y : 80.;
        float dist=bounce==0 ? max(0.,length(o-target)-4.) : .0;
        vec2 hit=vec2(1.);
        for(int i=0;i<130;i++){
            hit=surface(o+d*dist);
            if(hit.x<eps || dist>min(21.,limit))break;
            dist+=hit.x*.76;
        }
        vec3 p=o+d*dist;
        if(hit.x>=eps || dist>limit){
            if(shot==-2 && bounce==0){coverage-=.25;return vec3(0.);}
            vec3 c=bounce==0 || limit<8.?backdrop(o+d*min(40.,limit)):light(p,d,.03);
            return outLight+weight*c;
        }
        vec3 n=normal(p);
        if(dot(n,d)>0.)n=-n;
        if(hit.y!=1.)return outLight+weight*lacquer(p,n,d,hit.y);
        vec3 q=twist(local(p));
        if(!glass && q.z>.80){
            vec2 uv=vec2(q.x+.12*q.y,q.y)*.482+.5;
            float ink=textureLod(mark,uv,0.).a;
            if(ink>.0){
                outLight+=weight*ink*paper*(.7+.3*n.z);
                weight*=1.-ink;
            }
        }
        vec3 through=refract(d,n,glass?1.49:1./1.49);
        float f=.042+.958*pow(1.-clamp(dot(n,-d),0.,1.),5.);
        vec3 reflected=reflect(d,n);
        if(length(through)<.1){
            o=p+n*.002;
            d=reflected;
            weight*=.94;
        }else{
            outLight+=weight*f*light(p,reflected,.019);
            weight*=1.-f;
            o=p-n*.002;
            d=through;
            glass=!glass;
        }
    }
    return outLight+weight*light(o,d,.026)*.31;
}
void main(){
    setup();
    coverage=1.;
    vec2 uv=gl_FragCoord.xy/1080.-.5;
    vec3 view=normalize(target-eye);
    vec3 right=normalize(cross(view,vec3(0,1,0)));
    vec3 up=cross(right,view);
    vec3 c=vec3(0.);
    for(int i=0;i<4;i++){
        vec2 shift=rot(float(i)*PI*.5)*vec2(.125,.375);
        vec2 sampleUV=uv+shift/1080.;
        vec3 d=normalize(view*lens+right*sampleUV.x+up*sampleUV.y);
        c+=min(trace(eye,d),vec3(2.))*.25;
    }
    if(shot==-2)c/=max(.25,coverage);
    c*=1.08-.32*dot(uv,uv);
    c=pow(max(vec3(.0),c),vec3(.4545));
    c+=(noise(gl_FragCoord.xy)-.5)*.006;
    gl_FragColor=vec4(c*coverage,coverage);
}
