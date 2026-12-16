/* 含 three.js r187（MIT）与 Lenis 1.3.28（MIT），许可见 /assets/LICENSES.txt */
import{A as $t,B as It,C as Bt,D as Zt,E as Jt,F as _t,G as Qt,I as ut,K as te,N as ee,b as qt,c as Nt,n as xt,q as Y,r as Kt,s as J,u as zt,w as At,x as wt,y as jt,z as Xt}from"./chunk-HD5SUWAP.js";import"./chunk-KY3ENSDN.js";var K=[{key:"knowledge",label:"\u77E5\u8BC6\u5E93"},{key:"agent",label:"Agent"},{key:"workflow",label:"\u5DE5\u4F5C\u6D41"},{key:"mcp",label:"MCP"},{key:"skill",label:"Skill"}];var Se={n:6,R:10.6,cloud:4.4,stations:[{name:"Claude Code",deg:36,form:0},{name:"Codex",deg:156,form:4},{name:"OpenCode",deg:276,form:2}]},ke={n:5,R:6.6,cloud:2.5,stations:[{name:"Claude Code",deg:52,form:0},{name:"Codex",deg:180,form:4},{name:"OpenCode",deg:308,form:2}]},Dt=.82,Mt=1.05,Ft=.62,Et=.6,oe=.78,ae=.5,ne=2;function Re(a){let c=a>>>0;return()=>{c|=0,c=c+1831565813|0;let i=Math.imul(c^c>>>15,1|c);return i=i+Math.imul(i^i>>>7,61|i)^i,((i^i>>>14)>>>0)/4294967296}}function re(a){let c=a?ke:Se,i=Re(20261124),{n:b,R:A}=c,U=c.stations.length,x=b*Dt/2+.12,s=Ft+(K.length-1)*Mt+.5,ft=Math.ceil(b*b*ne/U)+1,Q=Math.ceil(Math.sqrt(ft)),W=Q*Et/2+.35,at=c.stations.map(r=>{let n=r.deg*Math.PI/180;return{...r,theta:n,x:Math.sin(n)*A,z:Math.cos(n)*A}}),S=x+.55,T=A-W-.75,w=ae+(K.length-1)*oe+.4,d=K.map((r,n)=>{let l=[],M=[],et=[],k=[],X=[],rt=at.map(()=>0),ot=()=>{let p=Math.floor(i()*U),g=at[p];if(i()<.24){let L=3+i()*(A+4),_=i()*Math.PI*2;return[p,Math.sin(_)*L,.9+i()*7.5,Math.cos(_)*L]}let f=i()*2-1,h=i()*Math.PI*2,C=c.cloud*Math.cbrt(i()),G=Math.sqrt(1-f*f);return[p,g.x*.94+G*Math.cos(h)*C,Math.max(.7,3.1+f*C*.78),g.z*.94+G*Math.sin(h)*C]},lt=(p,g,f,h,C,G,L)=>{let[_,$,vt,F]=ot();l.push($,vt,F),M.push(...p),et.push(...g),k.push(i(),f,at[_].form,h),X.push(n/4*.55+i()*.45,C,G,L)};for(let p=0;p<b*b;p++){let g=p%b,f=Math.floor(p/b),h=[(g-(b-1)/2)*Dt,Ft+n*Mt,(f-(b-1)/2)*Dt];lt(h,h,0,0,0,0,0);for(let C=1;C<=ne;C++){let G=(p+C*2+n)%U,L=at[G],_=rt[G]++,$=_%Q,vt=Math.floor(_/Q),F=[L.x+($-(Q-1)/2)*Et,ae+n*oe,L.z+(vt-(Q-1)/2)*Et];lt(h,F,1,L.form,G/U*.3+(1-n/4)*.25+i()*.45,L.theta,0)}}let y=a?1:2;for(let p=0;p<y;p++){let g=n*y+p,f=K.length*y,h=[(g-(f-1)/2)*.78,.36,x+2.1];lt(h,h,0,0,0,0,1)}return{...r,count:l.length/3,C0:l,Slot:M,Dst:et,A:k,B:X}}),j=[],ht=[],mt=(r,n,l)=>{j.push(...r,...n),ht.push(l,l)},q=(r,n)=>{for(let l=0;l<r.length;l++)mt(r[l],r[(l+1)%r.length],n)},nt=(r,n,l,M)=>[[r-l,M,n-l],[r+l,M,n-l],[r+l,M,n+l],[r-l,M,n+l]];for(let[r,n]of[[-1,-1],[1,-1],[1,1],[-1,1]])mt([r*x,0,n*x],[r*x,s,n*x],1);for(let r=0;r<=K.length;r++)q(nt(0,0,x,r===K.length?s:Ft+r*Mt-.46),1);q(nt(0,0,x+.9,.01),0);let tt=K.length*(a?1:2)*.39+.3,B=x+2.1;q([[-tt,.01,B-.5],[tt,.01,B-.5],[tt,.01,B+.5],[-tt,.01,B+.5]],3);for(let r of at){q(nt(r.x,r.z,W,.01),0);let n=W+.28,l=.34;for(let[f,h]of[[-1,-1],[1,-1],[1,1],[-1,1]])mt([r.x+f*n,.01,r.z+h*n],[r.x+f*(n-l),.01,r.z+h*n],0),mt([r.x+f*n,.01,r.z+h*n],[r.x+f*n,.01,r.z+h*(n-l)],0);let M=[Math.sin(r.theta),0,Math.cos(r.theta)],et=[Math.cos(r.theta),0,-Math.sin(r.theta)],k=[M[0]*T,.7,M[2]*T],X={0:[6,Math.PI/6,1,1],1:[4,Math.PI/4,1,1],2:[28,0,1,1],3:[4,0,1,1],4:[4,Math.PI/4,1.5,.55]}[r.form],[rt,ot,lt,y]=X,p=.78,g=[];for(let f=0;f<rt;f++){let h=ot+f/rt*Math.PI*2,C=Math.cos(h)*p*lt,G=Math.sin(h)*p*y;g.push([k[0]+et[0]*C,k[1]+G,k[2]+et[2]*C])}q(g,2)}return{mobile:a,n:b,R:A,S:U,stations:at,types:d,towerHalf:x,towerTop:s,padHalf:W,stationTop:w,rHub:S,rGate:T,railY:.7,arc:a?1.1:1.5,lines:new Float32Array(j),lineKinds:new Float32Array(ht),quarantine:[0,1,B]}}var le=`
  #define PI 3.14159265
  uniform float uTime;
  uniform float uRHub;   // \u5149\u8F68\u5728\u5E93\u8FD9\u4E00\u7AEF\u7684\u534A\u5F84
  uniform float uRGate;  // \u5149\u8F68\u5728\u5DE5\u4F4D\u8FD9\u4E00\u7AEF\uFF08\u9002\u914D\u95E8\uFF09\u7684\u534A\u5F84
  uniform float uArc;    // \u5149\u8F68\u62F1\u8D77\u7684\u9AD8\u5EA6
  uniform float uRailY;

  // \u7B2C theta \u65B9\u5411\u90A3\u6761\u5149\u8F68\u4E0A\u3001\u53C2\u6570 b\uFF080 \u5E93 \u2192 1 \u5DE5\u4F4D\uFF09\u5904\u7684\u70B9
  vec3 railPoint(float theta, float b) {
    vec3 dir = vec3(sin(theta), 0.0, cos(theta));
    return dir * mix(uRHub, uRGate, b) + vec3(0.0, uRailY + sin(PI * b) * uArc, 0.0);
  }
`,se=`
  ${le}
  uniform float uGather, uShip, uReturn;
  uniform float uScanY, uScanOn;
  uniform float uSize;
  uniform float uType;       // 2 = \u5DE5\u4F5C\u6D41\uFF1A\u5728\u4E0D\u652F\u6301\u659C\u6760\u547D\u4EE4\u7684\u5DE5\u5177\u91CC\u964D\u7EA7\u6210 Skill \u7684\u5F62\u6001
  attribute vec3 aC0;        // \u6563\u4E71\u65F6\u7684\u4F4D\u7F6E
  attribute vec3 aSlot;      // \u5E93\u91CC\u7684\u8D27\u4F4D
  attribute vec3 aDst;       // \u5DE5\u4F4D\u4E0A\u7684\u843D\u70B9
  attribute vec4 aA;         // x \u968F\u673A\u79CD\u5B50  y \u662F\u5426\u4E0B\u53D1  z \u6563\u4E71\u65F6\u7684\u5F62\u6001  w \u5230\u5DE5\u4F4D\u540E\u7684\u5F62\u6001
  attribute vec4 aB;         // x \u5165\u5E93\u5EF6\u8FDF  y \u4E0B\u53D1\u5EF6\u8FDF  z \u5DE5\u4F4D\u65B9\u5411\u89D2    w \u662F\u5426\u88AB\u5165\u5E93\u68C0\u67E5\u62E6\u4E0B
  varying vec3 vView;
  varying float vGlow;
  varying float vFlag;
  varying float vDepth;
  varying float vLive;

  mat3 rotAxis(vec3 a, float t) {
    float s = sin(t), c = cos(t), o = 1.0 - c;
    return mat3(
      o * a.x * a.x + c,       o * a.x * a.y + a.z * s, o * a.z * a.x - a.y * s,
      o * a.x * a.y - a.z * s, o * a.y * a.y + c,       o * a.y * a.z + a.x * s,
      o * a.z * a.x + a.y * s, o * a.y * a.z - a.x * s, o * a.z * a.z + c);
  }
  // \u540C\u4E00\u4E2A\u6A21\u5757\u5728\u4E0D\u540C\u5DE5\u5177\u91CC\u7684\u5F62\u6001\uFF1A\u539F\u6837 / \u65B9\uFF08L\u221E\uFF09/ \u5706\uFF08L2\uFF09/ \u83F1\uFF08L1\uFF09/ \u7247
  vec3 reshape(vec3 p, float form) {
    if (form < 0.5) return p;
    if (form < 1.5) { float m = max(abs(p.x), max(abs(p.y), abs(p.z))); return p / max(m, 1e-4) * 0.4; }
    if (form < 2.5) return normalize(p) * 0.48;
    if (form < 3.5) { float m = abs(p.x) + abs(p.y) + abs(p.z); return p / max(m, 1e-4) * 0.62; }
    if (uType > 1.5 && uType < 2.5) { float m = max(abs(p.x), max(abs(p.y), abs(p.z))); return p / max(m, 1e-4) * 0.4; }
    return vec3(p.x * 1.12, sign(p.y) * min(abs(p.y), 0.5) * 0.34, p.z * 1.12);
  }
  float stag(float u, float d, float spread) { return clamp(u * (1.0 + spread) - d * spread, 0.0, 1.0); }
  float ease(float x) { return x * x * x * (x * (x * 6.0 - 15.0) + 10.0); }

  void main() {
    float seed = aA.x;
    float g = ease(stag(uGather, aB.x, 1.5));
    float s = aA.y * stag(uShip, aB.y, 1.7);

    // \u6563\u4E71\uFF1A\u6162\u6162\u6F02\u3001\u5404\u81EA\u7FFB\u6EDA
    vec3 c = aC0 + vec3(sin(uTime * 0.21 + seed * 17.0), sin(uTime * 0.17 + seed * 31.0) * 0.8, cos(uTime * 0.19 + seed * 23.0)) * 0.6;
    // \u5165\u5E93\uFF1A\u7ED5\u7740\u5E93\u5377\u8FDB\u53BB\uFF0C\u843D\u5230\u8D27\u4F4D
    float sw = sin(g * PI);
    vec3 p = mix(c, aSlot, g);
    float ang = sw * 0.85;
    p.xz = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * p.xz;
    p.y += sw * (0.6 + seed * 1.4);

    // \u4E0B\u53D1\uFF1A\u8D27\u4F4D \u2192 \u5E93\u53E3 \u2192 \u6CBF\u5149\u8F68 \u2192 \u8FC7\u9002\u914D\u95E8 \u2192 \u5DE5\u4F4D\u843D\u70B9
    float a = smoothstep(0.0, 0.2, s), b = ease(smoothstep(0.14, 0.82, s)), d = smoothstep(0.78, 1.0, s);
    vec3 H = railPoint(aB.z, 0.0), G = railPoint(aB.z, 1.0);
    p += (H - aSlot) * a + (railPoint(aB.z, b) - H) + (aDst - G) * d;

    // \u5F62\u6001\uFF1A\u6563\u4E71\u65F6\u662F\u5404\u5BB6\u5DE5\u5177\u7684\u683C\u5F0F\uFF0C\u5165\u5E93\u540E\u5F52\u4E00\u6210\u4E00\u4EFD\uFF0C\u8FC7\u95E8\u65F6\u7FFB\u8BD1\u6210\u76EE\u6807\u5DE5\u5177\u7684\u683C\u5F0F
    vec3 local = position;
    local = mix(local, reshape(position, aA.z), (1.0 - g) * step(0.5, aA.z));
    float morph = smoothstep(0.7, 0.86, s);
    local = mix(local, reshape(position, aA.w), morph);

    float scale = uSize * mix(0.72 + seed * 0.62, 1.0, g);
    scale *= 1.0 - 0.38 * sin(PI * b);
    scale *= mix(1.0, 0.8, d);
    float spin = (uTime * (0.18 + seed * 0.5) + seed * 40.0) * (1.0 - g);
    vec3 axis = normalize(vec3(sin(seed * 91.0), cos(seed * 57.0), sin(seed * 33.0 + 1.0)));
    local = rotAxis(axis, spin) * (local * scale);

    vec4 world = vec4(p + local, 1.0);
    vec4 mv = viewMatrix * world;
    vView = mv.xyz;
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;

    // \u626B\u63CF\u5149\u7ECF\u8FC7\u65F6\u63D0\u4EAE\uFF1B\u56DE\u6D41\u65F6\u5DE5\u4F4D\u4E0A\u7684\u6A21\u5757\u5076\u5C14\u95EA\u4E00\u4E0B\uFF0C\u5E93\u91CC\u4ECE\u4E0B\u5F80\u4E0A\u8FC7\u4E00\u9053\u6CE2
    float settled = g * (1.0 - step(0.001, s));
    float glow = uScanOn * settled * (1.0 - aB.w) * exp(-pow((world.y - uScanY) * 3.2, 2.0)) * 0.42;
    glow += uReturn * step(0.999, s) * pow(max(0.0, sin(uTime * 1.7 + seed * 60.0)), 28.0) * 0.5;
    glow += uReturn * settled * pow(max(0.0, sin(uTime * 2.4 - aSlot.y * 1.25)), 10.0) * 0.16;
    vGlow = glow;
    vFlag = aB.w * smoothstep(0.92, 1.0, g);
    vLive = g;
  }
`,ie=`
  uniform vec3 uColor, uBad, uBg;
  uniform float uLight;      // 0 \u6697\u8272 / 1 \u4EAE\u8272
  uniform float uFogNear, uFogFar;
  varying vec3 vView;
  varying float vGlow;
  varying float vFlag;
  varying float vDepth;
  varying float vLive;

  void main() {
    vec3 N = normalize(cross(dFdx(vView), dFdy(vView)));
    vec3 V = normalize(-vView);
    // \u5149\u4ECE\u4E16\u754C\u5750\u6807\u7684\u53F3\u4E0A\u524D\u65B9\u6765\uFF1A\u9876\u9762\u6700\u4EAE\uFF0C\u4E24\u4E2A\u4FA7\u9762\u5404\u6697\u4E00\u6863\uFF0C\u8BFB\u5F97\u51FA\u662F\u5B9E\u5FC3\u7684\u5757
    vec3 L = normalize((viewMatrix * vec4(0.38, 0.86, 0.34, 0.0)).xyz);
    float ndl = dot(N, L) * 0.5 + 0.5;
    float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    vec3 base = mix(uColor, uBad, vFlag);

    // \u6697\u8272\uFF1A\u6709\u4F53\u79EF\u7684\u8272\u5757\uFF0C\u53EA\u6709\u300C\u4E8B\u4EF6\u300D\uFF08\u626B\u63CF\u3001\u56DE\u6D41\u7684\u95EA\u70C1\uFF09\u624D\u8FC7\u66DD\u3001\u4EA4\u7ED9\u6CDB\u5149\uFF1B\u4EAE\u8272\uFF1A\u54D1\u5149\u5B9E\u4F53\u6A21\u578B
    vec3 dark = base * mix(0.16, 1.0, pow(ndl, 1.8)) + base * fres * 0.22 + (base * 0.82 + 0.18) * vGlow * 2.0;   // \u63D0\u4EAE\u65F6\u4FDD\u4F4F\u7C7B\u578B\u8272\uFF0C\u4E0D\u6D17\u6210\u767D
    vec3 light = base * (0.62 + 0.5 * ndl);
    light = mix(light, vec3(1.0), 0.1 * ndl * ndl);
    light *= 1.0 - 0.22 * fres;
    light = mix(light, vec3(1.0), clamp(vGlow, 0.0, 1.0) * 0.55);
    vec3 col = mix(dark, light, uLight);

    float fog = smoothstep(uFogNear, uFogFar, vDepth);
    col = mix(col, uBg, fog * mix(0.9, 0.8, uLight));
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`,ue=`
  attribute float aKind;     // 0 \u4E00\u76F4\u5728  1 \u968F\u5165\u5E93\u51FA\u73B0  2 \u968F\u5149\u8F68\u51FA\u73B0  3 \u9694\u79BB\u533A
  uniform float uGather, uRail;
  varying float vAlpha;
  varying float vDepth;
  void main() {
    float a = 1.0;
    if (aKind > 0.5 && aKind < 1.5) a = smoothstep(0.05, 0.6, uGather);
    else if (aKind > 1.5 && aKind < 2.5) a = uRail;
    else if (aKind > 2.5) a = smoothstep(0.85, 1.0, uGather);
    vAlpha = a;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`,ce=`
  uniform vec3 uColor;
  uniform float uOpacity, uFogNear, uFogFar;
  varying float vAlpha;
  varying float vDepth;
  void main() {
    float fog = 1.0 - smoothstep(uFogNear, uFogFar, vDepth) * 0.85;
    gl_FragColor = vec4(uColor, uOpacity * vAlpha * fog);
    #include <colorspace_fragment>
  }
`,fe=`
  attribute float aU;        // \u6CBF\u8F68\u9053 0 \u2192 1
  attribute float aPhase;
  varying float vU;
  varying float vPhase;
  varying float vDepth;
  void main() {
    vU = aU; vPhase = aPhase;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`,he=`
  uniform float uTime, uRail, uFlow, uReturn, uLight, uFogNear, uFogFar;
  uniform vec3 uColor, uColorHot;
  varying float vU;
  varying float vPhase;
  varying float vDepth;
  void main() {
    if (vU > uRail) discard;
    float tip = smoothstep(0.08, 0.0, uRail - vU) * step(uRail, 0.995);
    float outward = uFlow * smoothstep(0.7, 1.0, fract(vU * 5.0 - uTime * 0.9 + vPhase));
    float inward = uReturn * smoothstep(0.82, 1.0, fract(vU * 4.0 + uTime * 0.55 + vPhase * 1.7)) * 0.7;
    float k = 0.42 + tip * 1.6 + outward * 1.7 + inward;
    vec3 col = mix(uColor, uColorHot, clamp(tip + outward + inward, 0.0, 1.0));
    float fog = 1.0 - smoothstep(uFogNear, uFogFar, vDepth) * 0.8;
    float alpha = mix(clamp(k, 0.0, 1.6), clamp(0.35 + k * 0.5, 0.0, 1.0), uLight) * fog;
    gl_FragColor = vec4(col * mix(k, 1.0, uLight), alpha);
    #include <colorspace_fragment>
  }
`,me=`
  ${le}
  attribute vec4 aP;         // x \u5DE5\u4F4D\u65B9\u5411\u89D2  y \u76F8\u4F4D  z \u901F\u5EA6  w \u62D6\u5C3E\u5E8F\u53F7\uFF080 \u662F\u5934\uFF09
  attribute vec3 aCol;
  uniform float uReturn, uPx;
  varying vec3 vCol;
  varying float vAlpha;
  void main() {
    float u = fract(uTime * aP.z + aP.y) - aP.w * 0.014;
    float b = 1.0 - clamp(u, 0.0, 1.0);          // \u5DE5\u4F4D \u2192 \u5E93
    vec3 p = railPoint(aP.x, b);
    vec4 mv = viewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float tail = 1.0 - aP.w * 0.2;
    float ends = smoothstep(0.0, 0.08, u) * smoothstep(1.0, 0.9, u);
    gl_PointSize = uPx * (0.2 * tail) / -mv.z;
    vCol = aCol;
    vAlpha = uReturn * ends * tail * tail;
  }
`,ve=`
  uniform float uLight;
  varying vec3 vCol;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float core = smoothstep(1.0, 0.0, d);
    float a = mix(core * core * 1.6, smoothstep(1.0, 0.55, d), uLight) * vAlpha;
    gl_FragColor = vec4(vCol * mix(1.6, 1.0, uLight), a);
    #include <colorspace_fragment>
  }
`,pe=`
  uniform float uScanY;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position; p.y += uScanY;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`,de=`
  uniform float uScanOn, uTime, uLight;
  uniform vec3 uColor;
  varying vec2 vUv;
  void main() {
    vec2 e = min(vUv, 1.0 - vUv);
    float edge = smoothstep(0.014, 0.0, min(e.x, e.y));
    float hatch = smoothstep(0.92, 1.0, fract((vUv.x + vUv.y) * 22.0 - uTime * 0.6));
    float a = (edge * 0.85 + 0.022 + hatch * 0.035) * uScanOn;
    gl_FragColor = vec4(uColor * mix(1.25, 1.0, uLight), a * mix(1.0, 0.7, uLight));
    #include <colorspace_fragment>
  }
`,ge=`
  varying vec3 vWorld;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`,xe=`
  uniform vec3 uColor;
  uniform float uOpacity, uRing, uFade, uPool;
  varying vec3 vWorld;
  void main() {
    vec2 q = vWorld.xz;
    float r = length(q);
    vec2 cell = abs(fract(q - 0.5) - 0.5);
    float w = fwidth(q.x) * 1.2;
    float dots = 1.0 - smoothstep(0.045, 0.045 + w, length(cell));
    float ring = 1.0 - smoothstep(0.0, fwidth(r) * 1.5, abs(r - uRing));
    float fade = 1.0 - smoothstep(uFade * 0.35, uFade, r);
    // \u5E93\u5E95\u4E0B\u4E00\u644A\u5F88\u6DE1\u7684\u5149\uFF08\u4EAE\u8272\u4E3B\u9898\u91CC\u662F\u4E00\u644A\u6DE1\u5F71\uFF09\uFF0C\u8BA9\u4E1C\u897F\u843D\u5728\u5730\u4E0A\u800C\u4E0D\u662F\u98D8\u5728\u7A7A\u91CC
    float pool = exp(-r * r / (uRing * uRing * 0.42)) * uPool;
    float a = (dots * 0.55 + ring * 0.5) * fade * uOpacity + pool;
    if (a < 0.003) discard;
    gl_FragColor = vec4(uColor, a);
    #include <colorspace_fragment>
  }
`;var Ge={dark:{bg:"#0e1014",knowledge:"#4cc38a",agent:"#eea544",workflow:"#b89cff",mcp:"#5cc8d6",skill:"#a2b9ff",bad:"#f2788c",line:"#d9dbe2",lineOpacity:.26,rail:"#8a8e97",railHot:"#ff7a47",scan:"#dfe6f5",floor:"#a9adb8",floorOpacity:.5},light:{bg:"#f6f4ee",knowledge:"#18794b",agent:"#b35a0a",workflow:"#7048d4",mcp:"#0e7490",skill:"#3a5bd9",bad:"#c4253f",line:"#14161a",lineOpacity:.34,rail:"#4a4f59",railHot:"#ef4a12",scan:"#14161a",floor:"#14161a",floorOpacity:.3}},we={desktop:{fov:30,keys:a=>[{t:[0,3,0],az:24,pol:80,r:47,ox:.25,oy:-.02},{t:[a.stations[0].x*.62,2.7,a.stations[0].z*.62],az:22,pol:81,r:19.5,ox:.2,oy:0},{t:[0,2.9,0],az:30,pol:68,r:22,ox:.19,oy:0},{t:[0,1.2,0],az:-20,pol:44,r:52,ox:.17,oy:0},{t:[0,3.1,0],az:-6,pol:75,r:23.5,ox:.2,oy:.08}]},mobile:{fov:44,keys:a=>[{t:[0,2.6,0],az:-12,pol:75,r:32,ox:0,oy:.31},{t:[a.stations[0].x*.6,2.6,a.stations[0].z*.6],az:30,pol:80,r:16,ox:0,oy:-.13},{t:[0,2.9,0],az:34,pol:68,r:23.5,ox:.03,oy:-.15},{t:[0,.8,0],az:10,pol:40,r:43,ox:0,oy:-.16},{t:[0,3.2,0],az:0,pol:76,r:27,ox:0,oy:-.07}]}},Le=6,St=[0,1,2.1,3.1,4.05],Oe=.2,ye=[0,1,2.32,3.3,4.3],ct=(a,c=0,i=1)=>Math.min(i,Math.max(c,a)),Vt=(a,c,i)=>ct((i-a)/(c-a)),z=(a,c,i)=>{let b=Vt(a,c,i);return b*b*(3-2*b)},kt=(a,c,i)=>a+(c-a)*i;function He(a){return{gather:Vt(1.42,2.08,a),scanOn:z(1.95,2.1,a)*(1-z(2.5,2.7,a)),rail:z(2.45,2.8,a),ship:Vt(2.55,3.12,a),flow:z(2.5,2.7,a)*(1-z(3.2,3.5,a)),ret:z(3.5,3.95,a)}}function Ie(){let a=i=>(i.deleteAttribute("normal"),i.deleteAttribute("uv"),i),c=new Zt(.6,.95,4,2);return c.rotateY(Math.PI/4),{skill:a(new It(.8,.8,.8,2,2,2)),mcp:a(new Bt(.5,.5,.8,6,1)),workflow:a(new It(1.25,.36,.36,4,1,1)),agent:a(c),knowledge:a(new Bt(.52,.52,.3,20,1))}}function Ee(a){let{canvas:c,hud:i,readout:b,reduced:A=!1}=a,U=a.theme==="light"?"light":"dark",x=!!a.mobile,s=re(x),ft=x?we.mobile:we.desktop,Q=ft.keys(s),W=new ee({canvas:c,antialias:!0,alpha:!1,powerPreference:"high-performance",stencil:!1}),S=Math.min(window.devicePixelRatio||1,2);W.setPixelRatio(S);let T=new Kt,w=new te(ft.fov,1,.5,200),d={uTime:{value:0},uGather:{value:0},uShip:{value:0},uReturn:{value:0},uScanY:{value:0},uScanOn:{value:0},uRail:{value:0},uFlow:{value:0},uRHub:{value:s.rHub},uRGate:{value:s.rGate},uArc:{value:s.arc},uRailY:{value:s.railY},uLight:{value:0},uBg:{value:new Y},uBad:{value:new Y},uFogNear:{value:30},uFogFar:{value:80},uPx:{value:1}},j=[],ht=(t,e)=>(j.push((o,m)=>{t.blending=m?qt:Nt,e(o),t.needsUpdate=!0}),t),mt=Ie();for(let t=0;t<s.types.length;t++){let e=s.types[t],o=mt[e.key];o.setAttribute("aC0",new wt(new Float32Array(e.C0),3)),o.setAttribute("aSlot",new wt(new Float32Array(e.Slot),3)),o.setAttribute("aDst",new wt(new Float32Array(e.Dst),3)),o.setAttribute("aA",new wt(new Float32Array(e.A),4)),o.setAttribute("aB",new wt(new Float32Array(e.B),4));let m=new ut({vertexShader:se,fragmentShader:ie,uniforms:{...d,uColor:{value:new Y},uType:{value:t},uSize:{value:.62}}});j.push(v=>m.uniforms.uColor.value.set(v[e.key]));let P=new jt(o,m,e.count);P.frustumCulled=!1,T.add(P)}{let t=new zt;t.setAttribute("position",new J(s.lines,3)),t.setAttribute("aKind",new J(s.lineKinds,1));let e=new ut({vertexShader:ue,fragmentShader:ce,transparent:!0,depthWrite:!1,uniforms:{...d,uColor:{value:new Y},uOpacity:{value:.3}}});j.push(m=>{e.uniforms.uColor.value.set(m.line),e.uniforms.uOpacity.value=m.lineOpacity});let o=new Xt(t,e);o.frustumCulled=!1,T.add(o)}{let t=[],e=[],o=[],m=[];s.stations.forEach((D,st)=>{let I=[];for(let u=0;u<=24;u++){let O=u/24,V=kt(s.rHub,s.rGate,O);I.push(new xt(Math.sin(D.theta)*V,s.railY+Math.sin(Math.PI*O)*s.arc,Math.cos(D.theta)*V))}let E=new Qt(new Jt(I),56,.028,5,!1),it=t.length/3,Z=E.attributes.position,N=E.attributes.uv;for(let u=0;u<Z.count;u++)t.push(Z.getX(u),Z.getY(u),Z.getZ(u)),e.push(N.getX(u)),o.push(st*.37);for(let u=0;u<E.index.count;u++)m.push(it+E.index.getX(u));E.dispose()});let H=new zt;H.setAttribute("position",new J(new Float32Array(t),3)),H.setAttribute("aU",new J(new Float32Array(e),1)),H.setAttribute("aPhase",new J(new Float32Array(o),1)),H.setIndex(m);let R=ht(new ut({vertexShader:fe,fragmentShader:he,transparent:!0,depthWrite:!1,uniforms:{...d,uColor:{value:new Y},uColorHot:{value:new Y}}}),D=>{R.uniforms.uColor.value.set(D.rail),R.uniforms.uColorHot.value.set(D.railHot)}),dt=new At(H,R);dt.frustumCulled=!1,T.add(dt)}let q;{let t=x?6:9,e=4,o=[],m=s.S*t*e,P=7,v=()=>(P=P*16807%2147483647,P/2147483647),H=[];s.stations.forEach(st=>{for(let I=0;I<t;I++){let E=v(),it=.16+v()*.1,Z=v()<.12?"bad":K[Math.floor(v()*5)].key;for(let N=0;N<e;N++)o.push(st.theta,E,it,N),H.push(Z)}});let R=new zt;R.setAttribute("position",new J(new Float32Array(m*3),3)),R.setAttribute("aP",new J(new Float32Array(o),4)),q=new J(new Float32Array(m*3),3),R.setAttribute("aCol",q);let dt=ht(new ut({vertexShader:me,fragmentShader:ve,transparent:!0,depthWrite:!1,uniforms:d}),()=>{});j.push(st=>{let I=new Y;H.forEach((E,it)=>{I.set(st[E]),q.setXYZ(it,I.r,I.g,I.b)}),q.needsUpdate=!0});let D=new $t(R,dt);D.frustumCulled=!1,T.add(D)}{let t=new _t(s.towerHalf*2+1.1,s.towerHalf*2+1.1);t.rotateX(-Math.PI/2);let e=ht(new ut({vertexShader:pe,fragmentShader:de,transparent:!0,depthWrite:!1,side:2,uniforms:{...d,uColor:{value:new Y}}}),m=>e.uniforms.uColor.value.set(m.scan)),o=new At(t,e);o.frustumCulled=!1,o.renderOrder=2,T.add(o)}{let t=new _t(120,120);t.rotateX(-Math.PI/2);let e=new ut({vertexShader:ge,fragmentShader:xe,transparent:!0,depthWrite:!1,uniforms:{uColor:{value:new Y},uOpacity:{value:.5},uRing:{value:s.R},uFade:{value:s.R+16},uPool:{value:.05}}});j.push((m,P)=>{e.uniforms.uColor.value.set(m.floor),e.uniforms.uOpacity.value=m.floorOpacity,e.uniforms.uPool.value=P?.045:.06});let o=new At(t,e);o.renderOrder=-1,T.add(o)}let nt=[],tt=(t,e,o,m,P)=>{let v=document.createElement("div");v.className="hl "+t,v.innerHTML=`<span>${e}</span>`,i.appendChild(v),nt.push({el:v,anchor:o,vis:m,o:-1,hideBehindDepot:P,right:t==="hl-fl",station:t==="hl-st"})};s.stations.forEach(t=>{let e=s.R+s.padHalf+.7;tt("hl-st",t.name,()=>[Math.sin(t.theta)*e,0,Math.cos(t.theta)*e],()=>1,!0)});let B=new xt,r=a.labels||{};K.forEach((t,e)=>tt("hl-fl",`<i style="background:var(--k-${t.key})"></i>${(r.types||{})[t.key]||t.label}`,()=>[-B.x*(s.towerHalf*1.42+.2),Ft+e*Mt,-B.z*(s.towerHalf*1.42+.2)],o=>z(1.95,2.15,o)*(1-(x?z(2.6,2.85,o):z(3.45,3.75,o))))),tt("hl-q",r.quarantine||"\u5165\u5E93\u68C0\u67E5\u62E6\u4E0B",()=>s.quarantine,t=>z(1.98,2.1,t)*(1-z(2.6,2.8,t))),b&&nt.push({el:b,anchor:()=>[0,s.towerTop+(x?1.5:1.3),0],vis:t=>z(3.7,4,t),o:-1,noEdge:!0});let n=1,l=1,M=null,et=!1,k=!1,X=()=>{n=c.clientWidth||1,l=c.clientHeight||1,W.setPixelRatio(S),W.setSize(n,l,!1),w.aspect=n/l,d.uPx.value=l*S/(2*Math.tan(ft.fov*Math.PI/360)),M&&M.setSize(n,l,S),f=!0},rt=()=>{let t=Ge[U],e=U==="light";d.uLight.value=e?1:0,d.uBg.value.set(t.bg),d.uBad.value.set(t.bad),T.background=new Y(t.bg),j.forEach(o=>o(t,e)),k=!e&&!!M&&!ot,!e&&!M&&!et&&!ot&&lt(),f=!0},ot=!1,lt=()=>{et=!0,import("./chunk-2GZJPW72.js").then(t=>{M=t.createPost(W,T,w,n,l,S,x),k=U==="dark"&&!ot,h=0,f=!0}).catch(()=>{})},y=0,p=A?14.2:0,g=null,f=!0,h=0,C=0,G=0,L=0,_=0,$=new xt,vt=new xt,F=new xt,Rt={t:[0,0,0],az:0,pol:0,r:0,ox:0,oy:0},be=t=>{let e=0;for(;e<St.length-2&&t>=St[e+1];)e++;let o=Q[e],m=Q[e+1],P=z(St[e]+(e?Oe:.04),St[e+1],t);for(let v=0;v<3;v++)Rt.t[v]=kt(o.t[v],m.t[v],P);for(let v of["az","pol","r","ox","oy"])Rt[v]=kt(o[v],m[v],P);return Rt},Me=t=>{let e=He(y);d.uTime.value=p,d.uGather.value=e.gather,d.uShip.value=e.ship,d.uReturn.value=e.ret,d.uRail.value=e.rail,d.uFlow.value=e.flow,d.uScanOn.value=e.scanOn,d.uScanY.value=kt(-.2,s.towerTop+.3,A?.55:p/3.4%1);let o=be(y),m=x?ct(.5/w.aspect,1,1.25):ct(1.62/w.aspect,1,1.7),P=A?0:Math.sin(p*.11)*3.2;L+=(C-L)*Math.min(1,t*3),_+=(G-_)*Math.min(1,t*3);let v=(o.az+P+L*5)*Math.PI/180,H=ct(o.pol-_*2.5,8,88)*Math.PI/180,R=o.r*m;$.set(o.t[0],o.t[1],o.t[2]),vt.set($.x+Math.sin(v)*Math.sin(H)*R,$.y+Math.cos(H)*R,$.z+Math.cos(v)*Math.sin(H)*R),w.position.copy(vt),w.lookAt($),w.setViewOffset(n,l,-o.ox*n,-o.oy*l,n,l),w.updateMatrixWorld(),d.uFogNear.value=R*.8,d.uFogFar.value=R*1.9+8,B.setFromMatrixColumn(w.matrixWorld,0),B.y=0,B.normalize();let dt=l/(2*Math.tan(ft.fov*Math.PI/360)),D=w.position.length();F.set(0,0,0).project(w);let st=(F.x*.5+.5)*n,I=(-F.y*.5+.5)*l;F.set(0,s.towerTop,0).project(w);let E=(-F.y*.5+.5)*l,it=s.towerHalf*1.5*dt/D,Z=z(1.6,2,y),N=a.textBox&&y>.4?a.textBox(y):null;for(let u of nt){let O=u.vis(y),V=O<.01?null:u.anchor();if(V&&u.hideBehindDepot&&Z>0&&(F.set(V[0],V[1],V[2]),w.position.distanceTo(F)>D)){F.project(w);let yt=(F.x*.5+.5)*n,bt=(-F.y*.5+.5)*l;Math.abs(yt-st)<it+30&&bt>E-20&&bt<I+20&&(O*=1-Z)}let gt=0,Ct=0;if(V&&(F.set(V[0],V[1],V[2]).project(w),gt=(F.x*.5+.5)*n,Ct=(-F.y*.5+.5)*l,!u.noEdge&&O>.01)){let yt=u.w||(u.w=u.el.firstChild.offsetWidth),bt=u.right?gt-yt:gt-yt/2,Ae=u.right?gt:gt+yt/2;O*=ct((Math.min(bt,n-Ae)-Le)/16),u.station&&N&&Ct>N.top-12&&Ct<N.bottom+12&&(O*=1-z(.4,.8,y)*(1-ct((bt-N.right-12)/24)))}O!==u.o&&(u.el.style.opacity=O.toFixed(3),u.el.style.visibility=O<.01?"hidden":"visible",u.o=O),!(O<.01)&&(u.el.style.transform=`translate3d(${gt.toFixed(1)}px,${Ct.toFixed(1)}px,0)`)}},Fe=()=>{k?(h=Math.min(1,h+.04),M.render(h)):W.render(T,w)},pt={fps:0,dpr:S,bloom:!1,frames:0},Tt=0,Pt=0,Gt=0,Pe=t=>{if(Tt+=t,Pt++,Pt<45)return;let e=Tt/Pt;if(Tt=0,Pt=0,pt.fps=Math.round(1/e),pt.dpr=S,pt.bloom=k,e>1/45&&pt.frames>90){if(++Gt<2)return;Gt=0,S>1.5?(S=Math.max(1.5,S-.5),X()):k?(ot=!0,k=!1):S>1&&(S=1,X())}else Gt=0},Lt=0,Ot=0,Ht=!1,Yt=!0,Ut=t=>{Lt=requestAnimationFrame(Ut);let e=Math.min(.05,(t-Ot)/1e3||.016);Ot=t;let o=g?g.p:a.getProgress();A&&!g&&(o=ye[ct(Math.round(o),0,ye.length-1)]),g?(p=g.t,y=o):A?y!==o&&(y=o,f=!0):(p+=e,y+=(o-y)*(1-Math.exp(-e*10))),!((A||g)&&!f&&!(k&&h<1))&&(f=!1,Me(e),Fe(),pt.frames++,!A&&!g&&Pe(e),Yt&&(Yt=!1,a.onReady&&a.onReady()))},Ce=()=>{Ht||(Ht=!0,Ot=performance.now(),Lt=requestAnimationFrame(Ut))},Wt=()=>{Ht=!1,cancelAnimationFrame(Lt)},ze=t=>{C=t.clientX/innerWidth*2-1,G=t.clientY/innerHeight*2-1};return!A&&matchMedia("(hover: hover) and (pointer: fine)").matches&&addEventListener("pointermove",ze,{passive:!0}),c.addEventListener("webglcontextlost",t=>{t.preventDefault(),Wt(),a.onLost&&a.onLost()}),X(),rt(),{start:Ce,stop:Wt,stats:pt,layout:s,resize:X,setTheme(t){U=t==="light"?"light":"dark",rt()},freeze(t,e){g=t==null?null:{p:t,t:e??14.2},f=!0},isMobile:x}}export{Ee as createScene};
