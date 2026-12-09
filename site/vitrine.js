"use strict";var vitrine=(()=>{var Ce=Object.defineProperty;var bt=Object.getOwnPropertyDescriptor;var xt=Object.getOwnPropertyNames;var vt=Object.prototype.hasOwnProperty;var yt=(e,r)=>{for(var t in r)Ce(e,t,{get:r[t],enumerable:!0})},wt=(e,r,t,a)=>{if(r&&typeof r=="object"||typeof r=="function")for(let n of xt(r))!vt.call(e,n)&&n!==t&&Ce(e,n,{get:()=>r[n],enumerable:!(a=bt(r,n))||a.enumerable});return e};var kt=e=>wt(Ce({},"__esModule",{value:!0}),e);var cr={};yt(cr,{MOODS:()=>je,PROVIDERS:()=>st,PROVIDER_INFO:()=>Pe,PolishError:()=>Q,TEMPLATES:()=>pe,TEMPLATE_IDS:()=>nt,TONE_STOPS:()=>q,apcaContrast:()=>ue,buildGrid:()=>ct,buildMessages:()=>Ne,buildPalette:()=>le,buildRamp:()=>ie,buildSite:()=>be,buildSpacingScale:()=>rt,buildTypeScale:()=>ce,contrastRatio:()=>$,extractJson:()=>He,formatHex:()=>L,formatOklch:()=>se,getTemplate:()=>ot,parseColor:()=>S,polish:()=>it,rgbToOklch:()=>E,sanitisePatch:()=>Ge,serialise:()=>dt});var C=(e,r,t)=>Math.min(t,Math.max(r,e)),x=(e,r=4)=>{let t=10**r;return Math.round((e+Number.EPSILON)*t)/t},ne=e=>e<=.04045?e/12.92:((e+.055)/1.055)**2.4,Ae=e=>e<=.0031308?e*12.92:1.055*e**.4166666666666667-.055,Ke={transparent:"#00000000",black:"#000000",white:"#ffffff",silver:"#c0c0c0",gray:"#808080",grey:"#808080",red:"#ff0000",maroon:"#800000",orange:"#ffa500",gold:"#ffd700",yellow:"#ffff00",olive:"#808000",lime:"#00ff00",green:"#008000",teal:"#008080",aqua:"#00ffff",cyan:"#00ffff",blue:"#0000ff",navy:"#000080",purple:"#800080",magenta:"#ff00ff",fuchsia:"#ff00ff",pink:"#ffc0cb",brown:"#a52a2a",rebeccapurple:"#663399",slateblue:"#6a5acd",tomato:"#ff6347",indigo:"#4b0082",violet:"#ee82ee",crimson:"#dc143c",coral:"#ff7f50",salmon:"#fa8072",khaki:"#f0e68c",beige:"#f5f5dc",ivory:"#fffff0",lavender:"#e6e6fa",turquoise:"#40e0d0",skyblue:"#87ceeb",steelblue:"#4682b4",charcoal:"#36454f"},ze=e=>{let r=e.replace(/^#/,"");if((r.length===3||r.length===4)&&(r=r.split("").map(n=>n+n).join("")),!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(r))throw new Error(`Invalid hex colour: "${e}"`);let t=n=>parseInt(r.slice(n,n+2),16)/255,a={r:t(0),g:t(2),b:t(4)};return r.length===8&&(a.a=t(6)),a},ae=(e,r=1)=>{let t=e.trim();return t.endsWith("%")?parseFloat(t)/100*r:t.endsWith("deg")?parseFloat(t):parseFloat(t)*1};function S(e){let r=e.trim().toLowerCase();if(!r)throw new Error("Empty colour");if(r.startsWith("#"))return ze(r);if(Ke[r])return ze(Ke[r]);let t=r.match(/^([a-z]+)\(([^)]+)\)$/);if(!t){if(/^[0-9a-f]{3,8}$/i.test(r))return ze(r);throw new Error(`Cannot parse colour: "${e}"`)}let a=t[1],s=t[2].replace(/\//g," ").replace(/,/g," ").replace(/\s+/g," ").trim().split(" ").filter(Boolean);if(a==="rgb"||a==="rgba"){let[i,l,o,d]=s;if(i===void 0||l===void 0||o===void 0)throw new Error(`Invalid rgb() colour: "${e}"`);let c=b=>b.endsWith("%")?parseFloat(b)/100:parseFloat(b)/255,m={r:c(i),g:c(l),b:c(o)};return d!==void 0&&(m.a=ae(d)),m}if(a==="hsl"||a==="hsla"){let[i,l,o,d]=s;if(i===void 0||l===void 0||o===void 0)throw new Error(`Invalid hsl() colour: "${e}"`);let c=$t(parseFloat(i),parseFloat(l)/100,parseFloat(o)/100);return d!==void 0&&(c.a=ae(d)),c}if(a==="oklch"){let[i,l,o,d]=s;if(i===void 0||l===void 0||o===void 0)throw new Error(`Invalid oklch() colour: "${e}"`);let c={l:ae(i),c:parseFloat(l),h:parseFloat(o)},m=oe(c);return d!==void 0&&(m.a=ae(d)),m}if(a==="oklab"){let[i,l,o,d]=s;if(i===void 0||l===void 0||o===void 0)throw new Error(`Invalid oklab() colour: "${e}"`);let c=Be({l:ae(i),a:parseFloat(l),b:parseFloat(o)});return d!==void 0&&(c.a=ae(d)),c}throw new Error(`Unsupported colour function: "${a}"`)}function $t(e,r,t){let a=(e%360+360)%360/360;if(r===0)return{r:t,g:t,b:t};let n=t<.5?t*(1+r):t+r-t*r,s=2*t-n,i=l=>{let o=l;return o<0&&(o+=1),o>1&&(o-=1),o<1/6?s+(n-s)*6*o:o<1/2?n:o<2/3?s+(n-s)*(2/3-o)*6:s};return{r:i(a+1/3),g:i(a),b:i(a-1/3)}}function Oe(e){let r=ne(C(e.r,0,1)),t=ne(C(e.g,0,1)),a=ne(C(e.b,0,1)),n=Math.cbrt(.4122214708*r+.5363325363*t+.0514459929*a),s=Math.cbrt(.2119034982*r+.6806995451*t+.1073969566*a),i=Math.cbrt(.0883024619*r+.2817188376*t+.6299787005*a);return{l:.2104542553*n+.793617785*s-.0040720468*i,a:1.9779984951*n-2.428592205*s+.4505937099*i,b:.0259040371*n+.7827717662*s-.808675766*i}}function Be(e){let r=(e.l+.3963377774*e.a+.2158037573*e.b)**3,t=(e.l-.1055613458*e.a-.0638541728*e.b)**3,a=(e.l-.0894841775*e.a-1.291485548*e.b)**3,n={r:4.0767416621*r-3.3077115913*t+.2309699292*a,g:-1.2684380046*r+2.6097574011*t-.3413193965*a,b:-.0041960863*r-.7034186147*t+1.707614701*a};return{r:Ae(n.r),g:Ae(n.g),b:Ae(n.b)}}function E(e){let r=Oe(e),t=Math.sqrt(r.a**2+r.b**2),a=Math.atan2(r.b,r.a)*180/Math.PI;a<0&&(a+=360);let n={l:r.l,c:t,h:a};return e.a!==void 0&&(n.a=e.a),n}function Ue(e){let r=e.h*Math.PI/180;return{l:e.l,a:e.c*Math.cos(r),b:e.c*Math.sin(r)}}function oe(e){let r=Be(Ue(e)),t={r:C(r.r,0,1),g:C(r.g,0,1),b:C(r.b,0,1)};return e.a!==void 0&&(t.a=e.a),t}function Ye(e,r=5e-4){let t=Be(Ue(e)),a=r;return[t.r,t.g,t.b].every(n=>n>=-a&&n<=1+a)}function Ie(e){let r={l:C(e.l,0,1),c:Math.max(0,e.c),h:(e.h%360+360)%360};if(e.a!==void 0&&(r.a=e.a),Ye(r))return{color:r,clipped:!1};let t=0,a=r.c;for(let n=0;n<28;n+=1){let s=(t+a)/2;Ye({...r,c:s})?t=s:a=s}return{color:{...r,c:t},clipped:!0}}var ge=e=>Math.round(C(e,0,1)*255).toString(16).padStart(2,"0");function L(e){let r=`#${ge(e.r)}${ge(e.g)}${ge(e.b)}`;return e.a!==void 0&&e.a<1?`${r}${ge(e.a)}`:r}function se(e){let r=x(e.l*100,1),t=x(e.c,4),a=x(e.h,1);return`oklch(${r}% ${t} ${a})`}function _e(e){let r=ne(C(e.r,0,1)),t=ne(C(e.g,0,1)),a=ne(C(e.b,0,1));return .2126*r+.7152*t+.0722*a}function $(e,r){let t=_e(e),a=_e(r),[n,s]=t>=a?[t,a]:[a,t];return(n+.05)/(s+.05)}function Je(e){let r=.2126729*C(e.r,0,1)**2.4+.7151522*C(e.g,0,1)**2.4+.072175*C(e.b,0,1)**2.4;return r<.022?r+(.022-r)**1.414:r}function ue(e,r){let t=Je(e),a=Je(r);if(Math.abs(a-t)<5e-4)return 0;let n;if(a>t){let s=(a**.56-t**.57)*1.14;n=s<.1?0:s-.027}else{let s=(a**.65-t**.62)*1.14;n=s>-.1?0:s+.027}return x(n*100,1)}function Ze(e){let r=x(e,2),t={normal:{aa:r>=4.5,aaa:r>=7},large:{aa:r>=3,aaa:r>=4.5},nonText:r>=3},a="fail";return t.normal.aaa?a="AAA":t.normal.aa?a="AA":t.large.aa&&(a="AA-large"),{ratio:r,...t,best:a}}function Xe(e,r){let t=Oe(e),a=Oe(r);return x(Math.sqrt((t.l-a.l)**2+(t.a-a.a)**2+(t.b-a.b)**2)*100,2)}function Qe(e,r,t=4.5){let a=E(e),n=$(e,r);if(n>=t)return{color:e,lch:a,ratio:x(n,2),deltaE:0,direction:"none"};let s=d=>Ie({l:d,c:a.c,h:a.h}).color,i=.002;for(let d=1;d<=500;d+=1)for(let c of["darker","lighter"]){let m=c==="darker"?a.l-d*i:a.l+d*i;if(m<0||m>1)continue;let b=s(m),h=oe(b),v=$(h,r);if(v>=t)return{color:h,lch:b,ratio:x(v,2),deltaE:Xe(e,h),direction:c}}let l=[s(0),s(1)].map(d=>{let c=oe(d);return{lch:d,rgb:c,ratio:$(c,r)}}),o=l[0].ratio>=l[1].ratio?l[0]:l[1];return{color:o.rgb,lch:o.lch,ratio:x(o.ratio,2),deltaE:Xe(e,o.rgb),direction:o.lch.l<a.l?"darker":"lighter"}}var q=[50,100,200,300,400,500,600,700,800,900,950],St={50:.9715,100:.9445,200:.8855,300:.8125,400:.7265,500:.6385,600:.5545,700:.4745,800:.3975,900:.3245,950:.2465},Tt={50:.16,100:.27,200:.45,300:.67,400:.86,500:1,600:.97,700:.88,800:.76,900:.63,950:.5};function ie(e,r={}){let t=E(S(e)),a=r.chroma??Math.max(t.c,.012),n=t.h+(r.hueShift??0),s=r.hueDrift??0,i={};for(let l of q){let o=St[l],d={l:o,c:Math.max(0,a*Tt[l]),h:((n+s*(.62-o)*10)%360+360)%360},c=Ie(d).color,m=oe(c);i[l]={stop:l,hex:L(m),oklch:se(c),lch:c,rgb:m,onWhite:x($(m,{r:1,g:1,b:1}),2),onBlack:x($(m,{r:0,g:0,b:0}),2)}}return i}var Mt={monochrome:[0],analogous:[-30,0,30],complementary:[0,180],"split-complementary":[0,150,210],triadic:[0,120,240],tetradic:[0,90,180,270]},Ee=4.5,Le=7;function Rt(e,r,t,a,n){if($(e[r].rgb,t)>=a)return r;let s=q.slice(),i=s.indexOf(r),l=n==="darker"?s.slice(i+1):s.slice(0,i).reverse();for(let o of l)if($(e[o].rgb,t)>=a)return o;return n==="darker"?950:50}function le(e){let r=e.scheme??"analogous",t=e.mode??"light",a=e.enforce??"AA",n=a==="AAA"?Le:a==="AA"?Ee:0,s=e.saturation??1,i=[],l=E(S(e.seed)),o=Math.max(l.c*s,.004),d=Mt[r],c={};c.brand=ie(e.seed,{chroma:o,hueDrift:.6});let m=["accent","accent-2","accent-3"];d.filter(f=>f!==0).forEach((f,k)=>{let I=m[k]??`hue-${k}`;c[I]=ie(e.seed,{chroma:o,hueShift:f,hueDrift:.6})});let b=Math.max(.004,Math.min(o*.12,.02)*s),h=e.neutralSeed??L(oe({l:l.l,c:Math.max(b,.008),h:l.h}));c.neutral=ie(h,{chroma:b});for(let[f,k]of Object.entries(e.extraSeeds??{})){let I=E(S(k));c[f]=ie(k,{chroma:Math.max(I.c*s,.004),hueDrift:.3})}let v=c.brand,y=c.neutral,F=t==="light"?50:950,O=y[F].rgb,de=t==="light"?100:900,N=(f,k,I,A=n)=>{if(a==="none"||A===0)return k;let G=Rt(f,k,O,A,I);return $(f[G].rgb,O)<A&&i.push(`${f[k].hex} cannot reach ${A}:1 against ${L(O)} without leaving the ramp`),G},g=t==="light"?"darker":"lighter",w=N(y,t==="light"?900:50,g),B=N(y,t==="light"?600:400,g),ee=N(y,500,g,3),ve=N(y,t==="light"?400:600,g,3),X=[],mt=(f,k,I)=>{let A=S(I);X.push({role:f,name:k,hex:L(A),oklch:se(E(A)),source:"literal"})},j=(f,k,I,A,G=`${I}-${A}`)=>{let re=c[I][A];X.push({role:f,name:k,hex:re.hex,oklch:re.oklch,source:G})};j("bg","--color-bg","neutral",F),j("bg-subtle","--color-bg-subtle","neutral",t==="light"?100:900),t==="light"?mt("surface","--color-surface","#ffffff"):j("surface","--color-surface","neutral",900),j("border","--color-border","neutral",t==="light"?200:700),j("border-strong","--color-border-strong","neutral",ve),j("text","--color-text","neutral",w),j("text-muted","--color-text-muted","neutral",B),j("text-subtle","--color-text-subtle","neutral",ee);let ye=a==="AAA"?Le:a==="AA"?Ee:4.5,we={r:1,g:1,b:1},ke=y[t==="light"?950:50].rgb,qe=f=>Math.max($(we,f),$(ke,f)),te=t==="light"?600:400,gt=t==="light"?[700,800,900,950]:[300,200,100,50];if(a!=="none"&&qe(c.brand[te].rgb)<ye){for(let f of gt)if(qe(c.brand[f].rgb)>=ye){te=f;break}}let ut=t==="light"?q[q.indexOf(te)+1]??950:q[q.indexOf(te)-1]??50;j("primary","--color-primary","brand",te),j("primary-hover","--color-primary-hover","brand",ut);for(let[f,k]of Object.entries(c))f==="brand"||f==="neutral"||j(f,`--color-${f}`,f,t==="light"?600:400);let $e=c.brand[te].rgb,ft=$(we,$e)>=$(ke,$e)?we:ke,Se=Qe(ft,$e,ye);X.push({role:"on-primary",name:"--color-on-primary",hex:L(Se.color),oklch:se(Se.lch),source:Se.direction==="none"?`brand-${t==="light"?600:400}`:"contrast-adjusted"});let De=Object.fromEntries(X.map(f=>[f.role,f])),Te=[],U=(f,k,I,A)=>{let G=De[k],re=De[I];if(!G||!re)return;let Ve=S(G.hex),We=S(re.hex),Re=x($(Ve,We),2),ht=Ze(Re);Te.push({pair:f,foreground:G.hex,background:re.hex,ratio:Re,apca:ue(Ve,We),best:ht.best,target:`${A}:1`,pass:Re>=A})},Me=a==="AAA"?Le:Ee;U("text on bg","text","bg",Me),U("muted text on bg","text-muted","bg",Me),U("subtle text on bg (tertiary)","text-subtle","bg",3),U("text on surface","text","surface",Me),U("primary on bg","primary","bg",3),U("on-primary on primary","on-primary","primary",4.5),U("border on bg","border-strong","bg",3);for(let f of Te)f.pass||(f.note=f.pair.startsWith("border")||f.pair==="primary on bg"?"Non-text contrast needs 3:1; consider a darker border tone.":"Text contrast below target; darken/lighten the role or raise `enforce`.");return{ramps:c,scheme:r,mode:t,semantic:X,audit:Te,warnings:i}}var Ct={"minor-second":1.067,"major-second":1.125,"minor-third":1.2,"major-third":1.25,"perfect-fourth":1.333,"augmented-fourth":1.414,"perfect-fifth":1.5,"golden-ratio":1.618},At={linear:1,"minor-third":1.2,"major-third":1.25,"perfect-fourth":1.333,"perfect-fifth":1.5,"golden-ratio":1.618},tt=e=>x(e,2),fe=e=>x(e/16,4),et=["xs","sm"],zt=["lg","xl","2xl","3xl","4xl","5xl","6xl","7xl"];function Ot(e){return e===0?"base":e<0?et[et.length+e]??`xs${Math.abs(e)}`:zt[e-1]??`xl${e}`}function Bt(e){return e>=40?"display":e>=28?"heading":e>=20?"subheading":e>=17?"body-large":e>=14.5?"body":e>=12.5?"caption":"legal"}function It(e){let r=[[12,1.6],[14,1.6],[16,1.55],[18,1.5],[20,1.45],[24,1.35],[30,1.28],[36,1.2],[48,1.15],[64,1.1],[999,1.05]];for(let[t,a]of r)if(e<=t)return x(a,3);return 1.05}function Et(e){return e>=64?"-0.024em":e>=48?"-0.02em":e>=36?"-0.016em":e>=28?"-0.012em":e>=22?"-0.008em":e>=18?"-0.004em":e>=15?"0":"0.008em"}function Lt(e,r,t,a){let n=(r-e)/(a-t),s=e-n*t,i=x(n*100,4),l=x(s/16,4),o=x(e/16,4),d=x(r/16,4);return`clamp(${o}rem, ${l}rem + ${i}vw, ${d}rem)`}function ce(e={}){let r=e.baseSize??16,t=e.ratio??"major-third",a=typeof t=="number"?t:Ct[t],n=Math.max(0,e.below??2),s=Math.max(0,e.above??5),i=e.fluid??!0,l=e.minViewport??360,o=e.maxViewport??1280,d=e.fluidFloor??.8,c=e.prefix??"font-size",m=[];for(let h=-n;h<=s;h+=1){let v=tt(r*a**h),y=Ot(h),F=i?Lt(v*d,v,l,o):void 0,O={step:h,token:y,role:Bt(v),px:v,rem:fe(v),lineHeight:It(v),letterSpacing:Et(v),css:`--${c}-${y}`};F?(O.fluid=F,O.css=`--${c}-${y}: ${F};`):O.css=`--${c}-${y}: ${fe(v)}rem;`,m.push(O)}let b=[":root {",...m.map(h=>`  ${h.css}`),...m.map(h=>`  --line-height-${h.token}: ${h.lineHeight};`),...m.map(h=>`  --tracking-${h.token}: ${h.letterSpacing};`),"}"].join(`
`);return{baseSize:r,ratio:x(a,4),ratioName:typeof t=="string"?t:"custom",steps:m,css:b,minViewport:l,maxViewport:o}}function rt(e={}){let r=e.base??4,t=e.ratio??"perfect-fourth",a=typeof t=="number"?t:At[t],n=Math.max(1,e.steps??10),s=e.snap??0,i=e.prefix??"space",l=[0];for(let m=0;m<n;m+=1)l.push(r*a**m);let o=l;s>0&&(o=l.map((m,b)=>b===0?0:Math.max(s,Math.round(m/s)*s)));for(let m=1;m<o.length;m+=1){let b=o[m-1];o[m]<=b&&m>1&&(o[m]=x(b+(s>0?s:1),2))}let d=o.map((m,b)=>({step:b,token:String(b),px:tt(m),rem:fe(m),css:`--${i}-${b}: ${fe(m)}rem;`})),c=[":root {",...d.map(m=>`  ${m.css}`),"}"].join(`
`);return{base:r,ratio:x(a,4),ratioName:typeof t=="string"?t:"custom",snap:s,steps:d,css:c}}var M=e=>e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");function jt(e){switch(e){case"dawn":return{glowA:"34%",glowB:"78%",glowC:"56%",veil:"0.62",grain:.05,tilt:6};case"studio":return{glowA:"18%",glowB:"62%",glowC:"40%",veil:"0.8",grain:.04,tilt:4};case"mineral":return{glowA:"46%",glowB:"88%",glowC:"22%",veil:"0.9",grain:.06,tilt:3};case"noir":return{glowA:"12%",glowB:"36%",glowC:"18%",veil:"0.97",grain:.08,tilt:8};default:return{glowA:"22%",glowB:"58%",glowC:"34%",veil:"0.86",grain:.05,tilt:7}}}var he={underline:'<svg class="scrawl scrawl-underline" viewBox="0 0 220 18" fill="none" aria-hidden="true"><path d="M3 12.5c34-6.2 68-8.4 103-7.4 34 .9 71 4.6 111 9.1" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>',circle:'<svg class="scrawl scrawl-circle" viewBox="0 0 240 120" fill="none" aria-hidden="true"><path d="M118 8c46-2 108 16 114 48 6 33-46 56-104 56S8 92 10 62C12 33 68 10 122 9c18 0 34 2 48 5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',arrow:'<svg class="scrawl scrawl-arrow" viewBox="0 0 120 90" fill="none" aria-hidden="true"><path d="M8 12c26 4 52 18 70 40 6 8 11 17 14 27" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M78 66c6 6 12 11 19 15 3-9 5-17 5-26" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',star:'<svg class="scrawl scrawl-star" viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M20 3v34M5 12l30 16M35 12L5 28" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'};function Pt(e,r,t){let a=t[r%t.length],n=t[(r+2)%t.length],s=t[(r+4)%t.length];return`<div class="tile" data-tilt>
      <div class="tile-art" style="--h:${(e+r*26)%360}deg;--a:${a};--b:${n};--c:${s}">
        <span class="tile-blob"></span>
        <span class="tile-blob b2"></span>
        <span class="tile-sheen"></span>
      </div>
      <div class="tile-meta"><span>Case study</span><strong>${String(r+1).padStart(2,"0")}</strong></div>
    </div>`}function be(e){let r=e.mood??"dusk",t=jt(r),a=e.scribbles??!0,n={work:!0,story:!0,quote:!0,cta:!0,...e.sections},s=le({seed:e.seed,scheme:"analogous",mode:"dark",enforce:"AA"}),i=ce({baseSize:17,ratio:"perfect-fourth",below:1,above:4,fluid:!0}),l=w=>s.semantic.find(B=>B.role===w)?.hex??"#ffffff",o=s.ramps.brand,d=Math.round(E(S(e.seed)).h),c=[o[500].hex,o[300].hex,o[700].hex,s.ramps.accent?.[400].hex??o[400].hex,o[200].hex,o[600].hex],m=S(l("bg")),b=L(m),h=Object.fromEntries(i.steps.map(w=>[w.token,w.fluid??`${w.rem}rem`])),v=`<header class="nav">
    <div class="nav-inner glass">
      <a class="brand" href="#top"><span class="brand-mark" aria-hidden="true"></span>${M(e.brand)}</a>
      <nav class="nav-links" aria-label="Sections">
        ${n.work?'<a href="#work">Work</a>':""}
        ${n.story?'<a href="#story">Studio</a>':""}
        <a href="#contact">Contact</a>
      </nav>
      <a class="btn btn-small" href="#contact">${M(e.ctaLabel??"Start a project")}</a>
    </div>
  </header>`,y=`<section class="hero" id="top">
      <div class="hero-copy">
        <p class="eyebrow reveal">
          <span class="eyebrow-dot"></span>${M(r)} edition \xB7 est. 2026
        </p>
        <h1 class="reveal" style="--d:60ms">
          <span class="ink">${M(e.brand)}</span>
          <span class="script">${M(e.tagline)}<span class="underline-wrap">${a?he.underline:""}</span></span>
        </h1>
        <p class="lede reveal" style="--d:140ms">
          A small studio working in glass, light and slow motion. We build brand worlds that feel
          handmade \u2014 then make them fast, accessible and unmistakably yours.
        </p>
        <div class="cta-row reveal" style="--d:220ms">
          <a class="btn" href="#contact">${M(e.ctaLabel??"Start a project")}<span class="btn-shine" aria-hidden="true"></span></a>
          <a class="btn btn-ghost" href="#work">See the work${a?he.arrow:""}</a>
        </div>
        <dl class="stats reveal" style="--d:300ms">
          <div><dt>Projects</dt><dd>48</dd></div>
          <div><dt>Studios</dt><dd>3</dd></div>
          <div><dt>Since</dt><dd>2019</dd></div>
        </dl>
      </div>

      <div class="hero-art reveal" style="--d:180ms" aria-hidden="true">
        <div class="pane pane-1 glass" data-tilt>
          <div class="pane-glow"></div>
          <div class="pane-lines"></div>
          <span class="pane-label">frost / 01</span>
        </div>
        <div class="pane pane-2 glass" data-tilt>
          <div class="pane-blob"></div>
          <span class="pane-label">bloom / 02</span>
        </div>
        <div class="pane pane-3 glass" data-tilt>
          <div class="pane-ring"></div>
          <span class="pane-label">curve / 03</span>
        </div>
        <span class="float-chip glass">obj. 07 \u2014 etched</span>
      </div>
    </section>`,F=`<div class="marquee" aria-hidden="true">
      <div class="marquee-track">
        ${Array.from({length:2}).map(()=>"<span>art direction</span><em>\u2726</em><span>glass interfaces</span><em>\u2726</em><span>brand systems</span><em>\u2726</em><span>motion</span><em>\u2726</em><span>type design</span><em>\u2726</em>").join("")}
      </div>
    </div>`,O=n.work?`<section class="section" id="work">
      <div class="section-head">
        <p class="eyebrow reveal"><span class="eyebrow-dot"></span>Selected work</p>
        <h2 class="reveal" style="--d:60ms">Objects, interfaces, and the light between them</h2>
      </div>
      <div class="work-grid">
        ${c.slice(0,4).map((w,B)=>Pt(d,B,c)).join(`
`)}
      </div>
    </section>`:"",de=n.story?`<section class="section split" id="story">
      <div class="story-copy">
        <p class="eyebrow reveal"><span class="eyebrow-dot"></span>The studio</p>
        <h2 class="reveal" style="--d:60ms">Made by hand, tuned by measurement</h2>
        <p class="reveal" style="--d:120ms">
          Every surface here is mixed from one seed colour \u2014 the ramp, the type scale and the
          contrast ratios all come from the same system, so a new hue re-tunes the whole site
          instead of breaking it.
        </p>
        <ul class="marks reveal" style="--d:180ms">
          <li><span class="mark" aria-hidden="true"></span>Perceptually even colour, gamut-safe</li>
          <li><span class="mark" aria-hidden="true"></span>Contrast enforced at build time</li>
          <li><span class="mark" aria-hidden="true"></span>Motion that yields to reduced-motion</li>
        </ul>
      </div>
      <div class="story-art glass reveal" style="--d:140ms" data-tilt>
        <div class="orb"></div>
        <div class="orb orb-2"></div>
        <div class="story-grid"></div>
        ${a?'<span class="story-note">hand-finished<svg viewBox="0 0 120 60" fill="none" aria-hidden="true"><path d="M4 40c18-16 38-24 62-25 8 0 14 1 20 3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span>':""}
      </div>
    </section>`:"",N=n.quote?`<section class="section quote-section">
      <blockquote class="quote glass reveal">
        <p>\u201CThey gave us a system, not a skin. Two years on we're still shipping from it.\u201D</p>
        <footer><span class="avatar" aria-hidden="true"></span><span><strong>Ada Marlowe</strong><small>Founder, Ninefold</small></span></footer>
        ${a?he.circle:""}
      </blockquote>
    </section>`:"",g=n.cta?`<section class="section cta-section" id="contact">
      <div class="cta-panel glass reveal">
        <div class="cta-glow" aria-hidden="true"></div>
        <h2>Let's make something worth keeping</h2>
        <p>Tell us what you're building. We reply within two working days.</p>
        <form class="cta-form" onsubmit="event.preventDefault();this.classList.add('sent');this.querySelector('button').textContent='Thank you';">
          <label class="visually-hidden" for="email">Email</label>
          <input id="email" type="email" placeholder="you@studio.com" required>
          <button type="submit" class="btn">${M(e.ctaLabel??"Start a project")}</button>
        </form>
        <p class="cta-small">${M(e.email??"hello@"+e.brand.toLowerCase().replace(/[^a-z0-9]+/g,"")+".studio")}</p>
        ${a?he.star:""}
      </div>
    </section>`:"";return`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="vitrine">
<title>${M(e.brand)} \u2014 ${M(e.tagline)}</title>
<meta name="description" content="${M(e.tagline)}. ${M(e.brand)} is a design studio working in glass, light and slow motion.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
<style>
  *, *::before, *::after { box-sizing: border-box; }
  :root {
    --bg: ${b};
    --ink: ${l("text")};
    --muted: ${l("text-muted")};
    --primary: ${l("primary")};
    --accent: ${s.ramps.accent?.[400].hex??l("primary")};
    --glass-tint: color-mix(in oklab, ${o[200].hex} 22%, transparent);
    --glass-line: color-mix(in oklab, ${o[100].hex} 34%, transparent);
    --hair: color-mix(in oklab, ${l("text")} 14%, transparent);
    --grain: ${t.grain};
    --veil: ${t.veil};
    --r-lg: 36px;
    --r-md: 26px;
    --r-sm: 16px;
    --serif: "Instrument Serif", "Playfair Display", ui-serif, Georgia, serif;
    --sans: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
    --ease: cubic-bezier(.2,.7,.2,1);
  }
  html { scroll-behavior: smooth; -webkit-text-size-adjust: 100%; }
  body {
    margin: 0; background: var(--bg); color: var(--ink); font-family: var(--sans);
    font-size: clamp(15.5px, 1.05vw, 17px); line-height: 1.65; font-weight: 300;
    -webkit-font-smoothing: antialiased; overflow-x: hidden;
  }
  a { color: inherit; text-decoration: none; }
  h1, h2, blockquote p { font-family: var(--serif); font-weight: 400; letter-spacing: -0.02em; }
  .visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }

  /* ---------- atmosphere: shades, grain, drifting light ---------- */
  .atmosphere { position: fixed; inset: 0; z-index: -2; overflow: hidden; pointer-events: none; }
  .atmosphere::before {
    content: ""; position: absolute; inset: -20%;
    background:
      radial-gradient(38% 34% at ${t.glowA} 14%, color-mix(in oklab, ${o[400].hex} 46%, transparent), transparent 64%),
      radial-gradient(32% 38% at ${t.glowB} 74%, color-mix(in oklab, ${o[600].hex} 38%, transparent), transparent 66%),
      radial-gradient(26% 24% at ${t.glowC} 94%, color-mix(in oklab, ${s.ramps.accent?.[300].hex??o[300].hex} 30%, transparent), transparent 68%),
      radial-gradient(120% 90% at 50% 0%, transparent 38%, rgb(0 0 0 / calc(var(--veil) * 0.92)) 100%);
    filter: blur(34px) saturate(120%);
    animation: drift 34s var(--ease) infinite alternate;
  }
  .atmosphere::after {
    content: ""; position: absolute; inset: 0;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E");
    opacity: var(--grain); mix-blend-mode: overlay;
  }
  @keyframes drift {
    0%   { transform: translate3d(-2%, -1%, 0) scale(1.02) rotate(0.4deg); }
    50%  { transform: translate3d(2%, 2%, 0) scale(1.08) rotate(-0.6deg); }
    100% { transform: translate3d(-1%, 3%, 0) scale(1.04) rotate(0.2deg); }
  }

  .shell { width: min(1220px, 100% - clamp(24px, 5vw, 72px)); margin-inline: auto; }

  /* ---------- glass ---------- */
  .glass {
    position: relative;
    background:
      linear-gradient(152deg, rgb(255 255 255 / 0.13), rgb(255 255 255 / 0.03) 46%, rgb(255 255 255 / 0.07));
    backdrop-filter: blur(26px) saturate(150%);
    -webkit-backdrop-filter: blur(26px) saturate(150%);
    border: 1px solid var(--glass-line);
    border-radius: var(--r-lg);
    box-shadow:
      0 40px 90px -50px rgb(0 0 0 / 0.9),
      0 2px 12px -6px rgb(0 0 0 / 0.5),
      inset 0 1px 0 rgb(255 255 255 / 0.24),
      inset 0 -1px 0 rgb(255 255 255 / 0.06);
  }
  .glass::after {
    content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
    background: linear-gradient(115deg, rgb(255 255 255 / 0.18), transparent 32%, transparent 68%, rgb(255 255 255 / 0.08));
    mix-blend-mode: screen; opacity: .8;
  }

  /* ---------- nav ---------- */
  .nav { position: sticky; top: 0; z-index: 40; padding: 18px 0; }
  .nav-inner {
    width: min(1220px, 100% - clamp(24px, 5vw, 72px)); margin-inline: auto;
    display: flex; align-items: center; gap: 22px; padding: 10px 12px 10px 20px;
    border-radius: 999px;
  }
  .brand { display: flex; align-items: center; gap: 10px; font-family: var(--serif); font-size: 1.24rem; letter-spacing: -0.01em; }
  .brand-mark {
    width: 26px; height: 26px; border-radius: 50%;
    background: conic-gradient(from 210deg, ${o[300].hex}, ${o[500].hex}, ${o[200].hex}, ${o[300].hex});
    box-shadow: inset 0 1px 2px rgb(255 255 255 / .5), 0 4px 14px -4px ${o[500].hex};
    animation: spin 14s linear infinite;
  }
  @keyframes spin { to { transform: rotate(1turn); } }
  .nav-links { display: flex; gap: 24px; margin-left: auto; font-size: .9rem; color: var(--muted); }
  .nav-links a { position: relative; padding: 4px 0; }
  .nav-links a::after {
    content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 1px;
    background: currentColor; transform: scaleX(0); transform-origin: left;
    transition: transform .45s var(--ease);
  }
  .nav-links a:hover { color: var(--ink); }
  .nav-links a:hover::after { transform: scaleX(1); }

  /* ---------- buttons ---------- */
  .btn {
    position: relative; display: inline-flex; align-items: center; gap: 10px;
    padding: 14px 24px; border-radius: 999px; border: 1px solid transparent;
    background: linear-gradient(160deg, rgb(255 255 255 / .95), rgb(255 255 255 / .78));
    color: ${b}; font: inherit; font-weight: 500; font-size: .95rem; cursor: pointer;
    overflow: hidden; isolation: isolate;
    box-shadow: 0 18px 40px -22px rgb(255 255 255 / .6), inset 0 1px 0 rgb(255 255 255 / .9);
    transition: transform .5s var(--ease), box-shadow .5s var(--ease);
  }
  .btn:hover { transform: translateY(-2px); box-shadow: 0 26px 50px -24px ${o[200].hex}; }
  .btn::after {
    content: ""; position: absolute; inset: 0; z-index: -1;
    background: linear-gradient(120deg, transparent 30%, rgb(255 255 255 / .9) 50%, transparent 66%);
    transform: translateX(-120%);
  }
  .btn:hover::after { animation: sheen 1.1s var(--ease); }
  @keyframes sheen { to { transform: translateX(120%); } }
  .btn-small { padding: 9px 18px; font-size: .85rem; }
  .btn-ghost {
    background: rgb(255 255 255 / .06); color: var(--ink);
    border-color: var(--glass-line); box-shadow: inset 0 1px 0 rgb(255 255 255 / .16);
  }
  .btn-ghost:hover { box-shadow: inset 0 1px 0 rgb(255 255 255 / .24), 0 18px 40px -26px ${o[300].hex}; }
  .btn-shine { display: none; }

  /* ---------- hero ---------- */
  .hero {
    display: grid; grid-template-columns: 1.05fr .95fr; gap: clamp(24px, 5vw, 64px);
    align-items: center; padding: clamp(40px, 7vw, 96px) 0 clamp(48px, 8vw, 104px);
    width: min(1220px, 100% - clamp(24px, 5vw, 72px)); margin-inline: auto;
  }
  .eyebrow {
    display: inline-flex; align-items: center; gap: 9px; font-size: .72rem; letter-spacing: .18em;
    text-transform: uppercase; color: var(--muted); margin: 0 0 22px;
  }
  .eyebrow-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 4px color-mix(in oklab, var(--accent) 22%, transparent); animation: pulse 3.4s ease-in-out infinite; }
  @keyframes pulse { 50% { box-shadow: 0 0 0 9px color-mix(in oklab, var(--accent) 4%, transparent); } }
  h1 { font-size: clamp(2.9rem, 7.4vw, 5.6rem); line-height: .94; margin: 0 0 26px; }
  .ink { display: block; background: linear-gradient(96deg, var(--ink) 12%, color-mix(in oklab, ${o[100].hex} 78%, var(--ink)) 52%, ${o[200].hex} 96%); -webkit-background-clip: text; background-clip: text; color: transparent; }
  .script { display: block; font-style: italic; font-size: .74em; color: color-mix(in oklab, ${o[200].hex} 82%, var(--ink)); position: relative; }
  .underline-wrap { position: absolute; left: 0; right: 8%; bottom: -14px; color: ${o[300].hex}; }
  .scrawl { overflow: visible; display: block; }
  .scrawl-underline { width: 100%; height: 18px; }
  .scrawl-underline path { stroke-dasharray: 340; stroke-dashoffset: 340; animation: draw 1.5s var(--ease) .55s forwards; }
  @keyframes draw { to { stroke-dashoffset: 0; } }
  .lede { color: var(--muted); max-width: 46ch; margin: 0 0 32px; font-size: 1.02rem; }
  .cta-row { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
  .cta-row .scrawl-arrow { width: 46px; height: 34px; color: ${o[300].hex}; margin-left: 2px; animation: nudge 4s ease-in-out infinite; }
  @keyframes nudge { 50% { transform: translate(3px, -3px); } }
  .stats { display: flex; gap: 34px; margin: 44px 0 0; padding: 0; }
  .stats div { display: flex; flex-direction: column-reverse; gap: 2px; }
  .stats dt { font-size: .72rem; letter-spacing: .14em; text-transform: uppercase; color: var(--muted); }
  .stats dd { margin: 0; font-family: var(--serif); font-size: 1.9rem; }

  /* hero art: stacked glass panes */
  .hero-art { position: relative; aspect-ratio: 1/1.02; }
  .pane {
    position: absolute; overflow: hidden;
    transition: transform .7s var(--ease);
    will-change: transform;
  }
  .pane-1 { inset: 4% 12% 26% 0; transform: rotate(-5deg); }
  .pane-2 { inset: 22% 0 12% 26%; transform: rotate(6deg); }
  .pane-3 { inset: 52% 30% 2% 4%; transform: rotate(-2deg); }
  .pane-label {
    position: absolute; bottom: 12px; left: 16px; font-size: .66rem; letter-spacing: .16em;
    text-transform: uppercase; color: color-mix(in oklab, var(--ink) 62%, transparent);
  }
  .pane-glow {
    position: absolute; inset: -30%;
    background: radial-gradient(circle at 40% 40%, ${o[300].hex}, transparent 62%);
    filter: blur(18px); animation: breathe 9s ease-in-out infinite;
  }
  @keyframes breathe { 50% { transform: scale(1.16) translate(4%, -3%); opacity: .85; } }
  .pane-lines {
    position: absolute; inset: 0;
    background: repeating-linear-gradient(72deg, rgb(255 255 255 / .14) 0 1px, transparent 1px 13px);
    opacity: .5;
  }
  .pane-blob {
    position: absolute; inset: 8% 14% 18% 10%; border-radius: 62% 38% 44% 56% / 48% 52% 48% 52%;
    background: linear-gradient(140deg, ${o[200].hex}, ${o[600].hex});
    filter: blur(.5px); opacity: .85; animation: morph 16s ease-in-out infinite;
  }
  @keyframes morph {
    0%, 100% { border-radius: 62% 38% 44% 56% / 48% 52% 48% 52%; transform: rotate(0) scale(1); }
    50% { border-radius: 42% 58% 63% 37% / 55% 44% 56% 45%; transform: rotate(8deg) scale(1.05); }
  }
  .pane-ring {
    position: absolute; inset: 14%; border-radius: 50%;
    background: conic-gradient(from 120deg, transparent, ${o[100].hex}, transparent 62%);
    mask: radial-gradient(closest-side, transparent 62%, #000 63%);
    -webkit-mask: radial-gradient(closest-side, transparent 62%, #000 63%);
    animation: spin 22s linear infinite;
  }
  .float-chip {
    position: absolute; right: 6%; bottom: 30%; padding: 9px 14px; border-radius: 999px;
    font-size: .68rem; letter-spacing: .12em; text-transform: uppercase; color: var(--muted);
    animation: bob 7s ease-in-out infinite;
  }
  @keyframes bob { 50% { transform: translateY(-9px); } }

  /* ---------- marquee ---------- */
  .marquee { border-top: 1px solid var(--hair); border-bottom: 1px solid var(--hair); padding: 16px 0; overflow: hidden; margin-top: 8px; }
  .marquee-track { display: flex; gap: 28px; width: max-content; animation: slide 34s linear infinite; }
  .marquee span { font-family: var(--serif); font-size: clamp(1.1rem, 2.2vw, 1.6rem); color: color-mix(in oklab, var(--ink) 74%, transparent); }
  .marquee em { color: var(--accent); font-style: normal; align-self: center; }
  @keyframes slide { to { transform: translateX(-50%); } }
  .marquee:hover .marquee-track { animation-play-state: paused; }

  /* ---------- sections ---------- */
  .section { padding: clamp(56px, 8vw, 110px) 0; width: min(1220px, 100% - clamp(24px, 5vw, 72px)); margin-inline: auto; }
  .section-head { max-width: 62ch; margin-bottom: clamp(28px, 4vw, 52px); }
  h2 { font-size: clamp(1.9rem, 4.2vw, 3.05rem); line-height: 1.04; margin: 0; }
  .section-head .reveal:last-child { margin: 0; }

  /* work tiles */
  .work-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: clamp(14px, 2.2vw, 24px); }
  .tile {
    border-radius: var(--r-lg); overflow: hidden; border: 1px solid var(--glass-line);
    background: rgb(255 255 255 / .04); transition: transform .7s var(--ease), box-shadow .7s var(--ease);
    will-change: transform;
  }
  .tile:hover { box-shadow: 0 40px 80px -50px var(--primary); }
  .tile-art { position: relative; aspect-ratio: 4/3; overflow: hidden; background: radial-gradient(120% 120% at 20% 15%, var(--c), var(--a) 46%, var(--b)); }
  .tile-blob {
    position: absolute; inset: 14%; border-radius: 46% 54% 60% 40% / 52% 44% 56% 48%;
    background: linear-gradient(150deg, var(--b), var(--c)); filter: blur(2px) saturate(120%);
    mix-blend-mode: screen; opacity: .7; animation: morph 18s ease-in-out infinite;
  }
  .tile-blob.b2 { inset: 26% 8% 12% 34%; mix-blend-mode: overlay; animation-duration: 24s; animation-direction: reverse; }
  .tile-sheen {
    position: absolute; inset: 0;
    background: linear-gradient(118deg, rgb(255 255 255 / .34), transparent 34%, transparent 62%, rgb(255 255 255 / .16));
  }
  .tile-meta { display: flex; justify-content: space-between; align-items: center; padding: 14px 18px; font-size: .74rem; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); }
  .tile-meta strong { font-family: var(--serif); font-size: 1rem; color: var(--ink); letter-spacing: 0; }

  /* story */
  .split { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(24px, 4vw, 56px); align-items: center; }
  .story-copy p { color: var(--muted); max-width: 44ch; }
  .marks { list-style: none; padding: 0; margin: 28px 0 0; display: grid; gap: 12px; font-size: .95rem; }
  .marks li { display: flex; align-items: center; gap: 12px; }
  .mark { width: 20px; height: 20px; border-radius: 50%; flex: none; background: color-mix(in oklab, var(--accent) 26%, transparent); box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--accent) 60%, transparent); position: relative; }
  .mark::after { content: ""; position: absolute; left: 6px; top: 6px; width: 8px; height: 8px; border-radius: 50%; background: var(--accent); }
  .story-art { aspect-ratio: 1/1.06; position: relative; overflow: hidden; }
  .orb { position: absolute; width: 58%; aspect-ratio: 1; left: 8%; top: 12%; border-radius: 50%; background: radial-gradient(circle at 34% 30%, rgb(255 255 255 / .8), ${o[300].hex} 42%, ${o[700].hex}); filter: blur(.4px); box-shadow: 0 30px 70px -30px ${o[500].hex}; animation: bob 9s ease-in-out infinite; }
  .orb-2 { width: 34%; left: 54%; top: 46%; background: radial-gradient(circle at 30% 30%, rgb(255 255 255 / .9), ${s.ramps.accent?.[300].hex??o[200].hex} 46%, ${o[600].hex}); animation-duration: 12s; animation-direction: reverse; }
  .story-grid { position: absolute; inset: 0; background: repeating-linear-gradient(0deg, rgb(255 255 255 / .07) 0 1px, transparent 1px 34px), repeating-linear-gradient(90deg, rgb(255 255 255 / .07) 0 1px, transparent 1px 34px); mask: radial-gradient(circle at 50% 50%, #000 30%, transparent 74%); -webkit-mask: radial-gradient(circle at 50% 50%, #000 30%, transparent 74%); }
  .story-note { position: absolute; right: 22px; bottom: 18px; font-family: var(--serif); font-style: italic; font-size: 1rem; color: var(--muted); }
  .story-note svg { display: block; width: 92px; height: 44px; color: ${o[300].hex}; }

  /* quote */
  .quote-section { padding-top: 0; }
  .quote { margin: 0; padding: clamp(28px, 5vw, 62px); position: relative; overflow: hidden; }
  .quote p { font-family: var(--serif); font-size: clamp(1.5rem, 3.4vw, 2.5rem); line-height: 1.15; margin: 0 0 26px; max-width: 26ch; }
  .quote footer { display: flex; align-items: center; gap: 12px; font-size: .88rem; }
  .quote footer small { display: block; color: var(--muted); font-size: .78rem; }
  .avatar { width: 38px; height: 38px; border-radius: 50%; background: conic-gradient(from 40deg, ${o[200].hex}, ${o[500].hex}, ${o[100].hex}); box-shadow: inset 0 1px 2px rgb(255 255 255 / .6); }
  .scrawl-circle { position: absolute; right: -4%; top: 12%; width: 42%; color: color-mix(in oklab, ${o[300].hex} 70%, transparent); opacity: .55; }
  .scrawl-circle path { stroke-dasharray: 700; stroke-dashoffset: 700; animation: draw 2.4s var(--ease) forwards; animation-timeline: view(); animation-range: entry 20% cover 40%; }

  /* cta */
  .cta-section { padding-bottom: clamp(64px, 9vw, 120px); }
  .cta-panel { padding: clamp(32px, 6vw, 70px); text-align: center; position: relative; overflow: hidden; }
  .cta-panel h2 { margin-bottom: 12px; }
  .cta-panel p { color: var(--muted); margin: 0 auto 28px; max-width: 44ch; }
  .cta-glow { position: absolute; inset: -40% -10%; background: radial-gradient(circle at 50% 40%, color-mix(in oklab, ${o[400].hex} 62%, transparent), transparent 62%); filter: blur(30px); z-index: -1; animation: breathe 11s ease-in-out infinite; }
  .cta-form { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; margin-bottom: 16px; }
  .cta-form input {
    font: inherit; color: var(--ink); padding: 13px 20px; border-radius: 999px; min-width: min(320px, 100%);
    background: rgb(255 255 255 / .07); border: 1px solid var(--glass-line); outline: none;
    transition: border-color .3s var(--ease), background .3s var(--ease);
  }
  .cta-form input::placeholder { color: color-mix(in oklab, var(--muted) 90%, transparent); }
  .cta-form input:focus { border-color: color-mix(in oklab, ${o[200].hex} 70%, transparent); background: rgb(255 255 255 / .12); }
  .cta-form.sent input { opacity: .5; }
  .cta-small { font-size: .8rem; color: var(--muted); margin: 0; }
  .scrawl-star { width: 30px; height: 30px; color: ${o[300].hex}; position: absolute; right: 8%; top: 12%; animation: spin 26s linear infinite; }

  /* reveal */
  .reveal { opacity: 0; transform: translateY(18px); transition: opacity .9s var(--ease), transform .9s var(--ease); transition-delay: var(--d, 0ms); }
  .reveal.in { opacity: 1; transform: none; }

  footer.site-footer { border-top: 1px solid var(--hair); padding: 32px 0 48px; }
  .footer-inner { display: flex; flex-wrap: wrap; gap: 14px; justify-content: space-between; align-items: center; font-size: .84rem; color: var(--muted); }

  @media (max-width: 900px) {
    .hero { grid-template-columns: 1fr; }
    .hero-art { aspect-ratio: 1/.8; order: -1; }
    .split { grid-template-columns: 1fr; }
    .work-grid { grid-template-columns: 1fr; }
    .nav-links { display: none; }
    .stats { gap: 24px; }
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation-duration: .001ms !important; animation-iteration-count: 1 !important; transition-duration: .001ms !important; }
    .reveal { opacity: 1; transform: none; }
    html { scroll-behavior: auto; }
  }
</style>
</head>
<body data-mood="${M(r)}">
<div class="atmosphere" aria-hidden="true"></div>

${v}

<main>
  ${y}
  ${F}
  ${O}
  ${de}
  ${N}
  ${g}
</main>

<footer class="site-footer">
  <div class="shell footer-inner">
    <span>\xA9 ${new Date().getFullYear()} ${M(e.brand)} \u2014 ${M(r)} edition</span>
    <span><a href="#top">Back to top</a></span>
  </div>
</footer>

<script>
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    }
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
  for (const el of document.querySelectorAll('.reveal')) io.observe(el);

  if (reduce) return;

  for (const el of document.querySelectorAll('[data-tilt]')) {
    const strength = ${t.tilt};
    el.addEventListener('pointermove', (event) => {
      const r = el.getBoundingClientRect();
      const px = (event.clientX - r.left) / r.width - 0.5;
      const py = (event.clientY - r.top) / r.height - 0.5;
      el.style.transform = 'perspective(900px) rotateY(' + (px * strength) + 'deg) rotateX(' + (-py * strength) + 'deg) translateZ(14px)';
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  }

  const parallax = document.querySelector('.hero-art');
  if (parallax) {
    addEventListener('scroll', () => {
      const y = Math.min(scrollY, 700);
      parallax.style.translate = '0 ' + (y * -0.05).toFixed(2) + 'px';
    }, { passive: true });
  }
})();
<\/script>
</body>
</html>
`}var je=["dusk","dawn","studio","mineral","noir"],p=e=>e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");function u(e,r,t){let a=e.fields.find(s=>s.key===t),n=r.values[t];return typeof n=="string"&&n.length>0?n:typeof n=="boolean"?n?"true":"false":typeof a?.default=="boolean"?String(a.default):String(a?.default??"")}function Ft(e,r,t){return u(e,r,t).split(/\r?\n/).map(n=>n.trim()).filter(Boolean).slice(0,12)}function D(e,r){return(e.brand??"").trim()||r}function Nt(e,r){let t=(e.seed??"").trim()||r;try{return S(t),t}catch{return r}}function Ht(e,r){let t=e.mood;return t&&je.includes(t)?t:r}function Gt(e){switch(e){case"dawn":return{glowA:"34%",glowB:"78%",glowC:"56%",veil:.62,grain:.05,tilt:6};case"studio":return{glowA:"18%",glowB:"62%",glowC:"40%",veil:.8,grain:.04,tilt:4};case"mineral":return{glowA:"46%",glowB:"88%",glowC:"22%",veil:.9,grain:.06,tilt:3};case"noir":return{glowA:"12%",glowB:"36%",glowC:"18%",veil:.97,grain:.08,tilt:8};default:return{glowA:"22%",glowB:"58%",glowC:"34%",veil:.86,grain:.05,tilt:7}}}var qt=e=>`${Math.round(e*1e4)/1e4}rem`;function V(e,r){let t=Nt(e,r.seed),a=Ht(e,r.mood),n=Gt(a),s=le({seed:t,scheme:"analogous",mode:"dark",enforce:"AA"}),i=ce({baseSize:17,ratio:"perfect-fourth",below:1,above:4,fluid:!0}),l=h=>s.semantic.find(v=>v.role===h)?.hex??"#ffffff",o=s.ramps.brand,d=L(S(l("bg"))),c=Math.round(E(S(t)).h),m=Object.fromEntries(i.steps.map(h=>[h.token,h.fluid??qt(h.rem)])),b=`
  :root {
    --bg: ${d};
    --ink: ${l("text")};
    --muted: ${l("text-muted")};
    --faint: ${o[300].hex};
    --primary: ${l("primary")};
    --accent: ${s.ramps.accent?.[400].hex??l("primary")};
    --glow: ${o[400].hex};
    --glow-2: ${o[600].hex};
    --edge: color-mix(in oklab, ${o[100].hex} 34%, transparent);
    --panel: rgb(255 255 255 / 0.055);
    --hair: rgb(255 255 255 / 0.11);
    --grain: ${n.grain};
    --veil: ${n.veil};
    --r-xl: 44px;
    --r-lg: 30px;
    --r-md: 20px;
    --serif: "Instrument Serif", "Playfair Display", ui-serif, Georgia, serif;
    --sans: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
    --ease: cubic-bezier(.2,.7,.2,1);
    --shell: min(1200px, 100% - clamp(24px, 5vw, 72px));
  }`;return{palette:s,ramp:o,hue:c,veil:d,spec:n,css:b,size:m}}function Dt(e){return`${e.css}
  *, *::before, *::after { box-sizing: border-box; }
  html { scroll-behavior: smooth; scroll-padding-top: 96px; -webkit-text-size-adjust: 100%; }
  body {
    margin: 0; background: var(--bg); color: var(--ink); font-family: var(--sans);
    font-size: clamp(15.5px, 1vw, 17px); font-weight: 300; line-height: 1.62;
    -webkit-font-smoothing: antialiased; overflow-x: hidden;
  }
  h1, h2, h3, .serif, blockquote p { font-family: var(--serif); font-weight: 400; letter-spacing: -.015em; line-height: 1.02; }
  a { color: inherit; text-decoration: none; }
  img { max-width: 100%; display: block; }
  .shell { width: var(--shell); margin-inline: auto; }
  .eyebrow {
    display: inline-flex; align-items: center; gap: 9px; font-size: .7rem; letter-spacing: .2em;
    text-transform: uppercase; color: var(--faint); margin: 0 0 18px; font-weight: 500;
  }
  .eyebrow i { width: 7px; height: 7px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 4px color-mix(in oklab, var(--accent) 20%, transparent); }

  /* atmosphere */
  .atmosphere { position: fixed; inset: 0; z-index: -1; overflow: hidden; pointer-events: none; }
  .atmosphere::before {
    content: ""; position: absolute; inset: -25%;
    background:
      radial-gradient(38% 34% at ${e.spec.glowA} 14%, color-mix(in oklab, var(--glow) 46%, transparent), transparent 64%),
      radial-gradient(32% 38% at ${e.spec.glowB} 74%, color-mix(in oklab, var(--glow-2) 38%, transparent), transparent 66%),
      radial-gradient(26% 24% at ${e.spec.glowC} 94%, color-mix(in oklab, var(--accent) 30%, transparent), transparent 68%),
      radial-gradient(120% 90% at 50% 0%, transparent 38%, rgb(0 0 0 / calc(var(--veil) * 0.92)) 100%);
    filter: blur(34px) saturate(130%);
    animation: drift 42s var(--ease) infinite alternate;
  }
  .atmosphere::after {
    content: ""; position: absolute; inset: 0; opacity: var(--grain); mix-blend-mode: overlay;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E");
  }
  @keyframes drift { 50% { transform: translate3d(2%, 1.6%, 0) scale(1.07) rotate(.8deg); } }

  /* glass */
  .glass {
    position: relative;
    background: linear-gradient(152deg, rgb(255 255 255 / 0.12), rgb(255 255 255 / 0.028) 48%, rgb(255 255 255 / 0.07));
    backdrop-filter: blur(26px) saturate(150%);
    -webkit-backdrop-filter: blur(26px) saturate(150%);
    border: 1px solid var(--edge);
    box-shadow: 0 40px 100px -60px rgb(0 0 0 / .9), inset 0 1px 0 rgb(255 255 255 / .22);
  }
  .glass::after {
    content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
    background: linear-gradient(115deg, rgb(255 255 255 / .16), transparent 34%, transparent 68%, rgb(255 255 255 / .07));
    mix-blend-mode: screen; opacity: .75;
  }

  /* buttons */
  .btn {
    position: relative; display: inline-flex; align-items: center; gap: 9px; padding: 13px 22px;
    border-radius: 999px; border: 1px solid transparent; cursor: pointer; font: inherit; font-size: .92rem;
    font-weight: 500; color: ${e.veil}; overflow: hidden; isolation: isolate;
    background: linear-gradient(160deg, rgb(255 255 255 / .96), rgb(255 255 255 / .8));
    box-shadow: 0 18px 40px -22px rgb(255 255 255 / .55), inset 0 1px 0 rgb(255 255 255 / .9);
    transition: transform .5s var(--ease), box-shadow .5s var(--ease);
  }
  .btn:hover { transform: translateY(-2px); }
  .btn::after {
    content: ""; position: absolute; inset: 0; z-index: -1;
    background: linear-gradient(120deg, transparent 30%, rgb(255 255 255 / .85) 50%, transparent 66%);
    transform: translateX(-120%);
  }
  .btn:hover::after { animation: sheen 1.1s var(--ease); }
  @keyframes sheen { to { transform: translateX(120%); } }
  .btn-ghost {
    background: rgb(255 255 255 / .06); color: var(--ink); border-color: var(--edge);
    box-shadow: inset 0 1px 0 rgb(255 255 255 / .16);
  }

  /* top bar */
  header.site { position: sticky; top: 0; z-index: 40; padding: 16px 0; }
  .bar {
    display: flex; align-items: center; gap: 20px; padding: 9px 10px 9px 18px;
    border-radius: 999px;
  }
  .bar .mark { display: flex; align-items: center; gap: 10px; font-family: var(--serif); font-size: 1.2rem; }
  .orb {
    width: 24px; height: 24px; border-radius: 50%; flex: none;
    background: conic-gradient(from 200deg, var(--glow), var(--glow-2), var(--accent), var(--glow));
    box-shadow: inset 0 1px 2px rgb(255 255 255 / .5), 0 0 22px -8px var(--glow);
    animation: spin 18s linear infinite;
  }
  @keyframes spin { to { transform: rotate(1turn); } }
  .bar nav { display: flex; gap: 22px; margin-left: auto; font-size: .86rem; color: var(--muted); }
  .bar nav a { position: relative; padding: 3px 0; }
  .bar nav a::after { content: ""; position: absolute; inset: auto 0 0; height: 1px; background: currentColor; transform: scaleX(0); transform-origin: left; transition: transform .45s var(--ease); }
  .bar nav a:hover { color: var(--ink); }
  .bar nav a:hover::after { transform: scaleX(1); }
  .bar .cta { padding: 8px 15px; font-size: .82rem; }

  /* motion + reveal */
  .reveal { opacity: 1; }
  .js .reveal { opacity: 0; transform: translateY(18px); transition: opacity .9s var(--ease), transform .9s var(--ease); transition-delay: var(--d, 0ms); }
  .js .reveal.in { opacity: 1; transform: none; }
  .scrawl { overflow: visible; display: block; }
  .scrawl path { stroke-dasharray: 420; stroke-dashoffset: 420; }
  .js .scrawl path { animation: draw 1.6s var(--ease) .4s forwards; }
  @keyframes draw { to { stroke-dashoffset: 0; } }

  footer.site { border-top: 1px solid var(--hair); padding: 28px 0 46px; margin-top: clamp(48px, 8vw, 96px); }
  footer.site .row { display: flex; flex-wrap: wrap; gap: 14px; justify-content: space-between; align-items: center; font-size: .82rem; color: var(--muted); }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation-duration: .001ms !important; animation-iteration-count: 1 !important; transition-duration: .001ms !important; }
    .js .reveal { opacity: 1; transform: none; }
    html { scroll-behavior: auto; }
  }`}var H={underline:'<svg class="scrawl" viewBox="0 0 220 18" fill="none" aria-hidden="true"><path d="M3 12.5c34-6.2 68-8.4 103-7.4 34 .9 71 4.6 111 9.1" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>',circle:'<svg class="scrawl" viewBox="0 0 240 120" fill="none" aria-hidden="true"><path d="M118 8c46-2 108 16 114 48 6 33-46 56-104 56S8 92 10 62C12 33 68 10 122 9c18 0 34 2 48 5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',arrow:'<svg class="scrawl" viewBox="0 0 120 90" fill="none" aria-hidden="true"><path d="M8 12c26 4 52 18 70 40 6 8 11 17 14 27M78 66c6 6 12 11 19 15 3-9 5-17 5-26" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',star:'<svg class="scrawl" viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M20 3v34M5 12l30 16M35 12L5 28" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',rule:'<svg class="scrawl" viewBox="0 0 300 12" fill="none" aria-hidden="true"><path d="M2 8c60-5 120-6 180-4 40 1 78 3 116 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'};function W(e){return`<!doctype html>
<html lang="${e.lang??"en"}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="vitrine">
<title>${p(e.title)}</title>
<meta name="description" content="${p(e.description)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
<script>document.documentElement.className += " js";<\/script>
<style>${Dt(e.theme)}${e.extraCss?`
${e.extraCss}`:""}</style>
</head>`}function K(e){return`<header class="site">
  <div class="shell">
    <div class="glass bar">
      <a class="mark" href="#top"><span class="orb" aria-hidden="true"></span>${p(e.brand)}</a>
      <nav aria-label="Sections">${e.links.map(r=>`<a href="${p(r.href)}">${p(r.label)}</a>`).join("")}</nav>
      ${e.cta?`<a class="btn cta" href="${p(e.cta.href)}">${p(e.cta.label)}</a>`:""}
    </div>
  </div>
</header>`}function Y(e){return`<footer class="site">
  <div class="shell row">
    <span>\xA9 ${new Date().getFullYear()} ${p(e.brand)}${e.note?` \u2014 ${p(e.note)}`:""}</span>
    <span>${p(e.right??"made with vitrine")}</span>
  </div>
</footer>`}function _(e){return`<script>
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
    }
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.06 });
  for (const el of document.querySelectorAll('.reveal')) io.observe(el);
  if (reduce) return;
  for (const el of document.querySelectorAll('[data-tilt]')) {
    el.addEventListener('pointermove', (event) => {
      const r = el.getBoundingClientRect();
      const px = (event.clientX - r.left) / r.width - 0.5;
      const py = (event.clientY - r.top) / r.height - 0.5;
      el.style.transform = 'perspective(900px) rotateY(' + (px * ${e.tilt}).toFixed(2) + 'deg) rotateX(' + (-py * ${e.tilt}).toFixed(2) + 'deg) translateZ(12px)';
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  }
  const parallax = document.querySelector('${e.parallaxSelector??"[data-parallax]"}');
  if (parallax) {
    addEventListener('scroll', () => {
      parallax.style.translate = '0 ' + Math.min(scrollY, 800) * -0.05 + 'px';
    }, { passive: true });
  }
})();
<\/script>`}function J(e,r,t,a){return Ft(e,r,t).map(n=>n.split("|").map(s=>s.trim())).map(n=>Array.from({length:a},(s,i)=>n[i]??"")).filter(n=>n.some(Boolean))}function Z(e,r){let t=[50,100,200,300,400,500,600,700,800,900,950],a=t[Math.max(0,Math.min(t.length-1,Math.round(r)))];return e[a]}var at={id:"atelier",name:"Atelier",blurb:"A studio site: stacked glass panes, a work grid, a story and a contact panel.",accent:"#c2703f",seed:"#c2703f",mood:"dusk",fields:[{key:"tagline",label:"Tagline",type:"text",default:"glass, light and slow motion"},{key:"intro",label:"Intro paragraph",type:"longtext",default:"A small studio working in glass, light and slow motion. We build brand worlds that feel handmade \u2014 then make them fast, accessible and unmistakably yours.",maxLength:320,polishHint:"one warm sentence about the studio, 25\u201340 words, no buzzwords"},{key:"email",label:"Contact email",type:"text",default:""},{key:"cta",label:"Button label",type:"text",default:"Start a project",maxLength:28},{key:"work",label:"Work section",type:"toggle",default:!0},{key:"story",label:"Studio story",type:"toggle",default:!0},{key:"quote",label:"Testimonial",type:"toggle",default:!0}],build(e){let r=e.values.tagline||"glass, light and slow motion",t=e.values.email||"",a=e.values.cta||"Start a project",n=e.values,s=be({brand:e.brand||"Atelier",tagline:r,seed:e.seed||"#c2703f",mood:e.mood??"dusk",...t?{email:t}:{},ctaLabel:a,scribbles:n.scribbles!==!1,sections:{work:n.work!==!1,story:n.story!==!1,quote:n.quote!==!1,cta:!0}}),i=e.values.intro||"";return i?s.replace(/(<p class="lede reveal"[^>]*>)([\s\S]*?)(<\/p>)/,(l,o,d,c)=>`${o}${Vt(i)}${c}`):s}},Vt=e=>e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");var Wt=`
  .masthead { padding: clamp(28px, 5vw, 64px) 0 clamp(20px, 3vw, 36px); }
  .masthead .name {
    font-size: clamp(3rem, 11vw, 8rem); line-height: .84; margin: 0;
    background: linear-gradient(96deg, #fff 8%, color-mix(in oklab, var(--glow) 70%, #fff) 62%, var(--accent) 96%);
    -webkit-background-clip: text; background-clip: text; color: transparent;
  }
  .masthead .meta {
    display: flex; flex-wrap: wrap; gap: 10px 26px; align-items: baseline;
    justify-content: space-between; margin-top: 18px; font-size: .78rem;
    letter-spacing: .12em; text-transform: uppercase; color: var(--faint);
  }
  .masthead .rule { color: var(--accent); opacity: .7; margin-top: 6px; }
  .masthead .rule svg { width: 100%; height: 12px; }

  .lead { display: grid; grid-template-columns: 1.35fr .65fr; gap: clamp(20px, 4vw, 44px); padding: clamp(20px, 4vw, 48px) 0; }
  .lead h1 { font-size: clamp(2rem, 4.6vw, 3.5rem); margin: 0 0 18px; }
  .lead .standfirst { color: var(--muted); font-size: 1.06rem; max-width: 46ch; margin: 0 0 22px; }
  .lead .byline { font-size: .78rem; letter-spacing: .1em; text-transform: uppercase; color: var(--faint); display: flex; gap: 14px; align-items: center; }
  .lead .byline span { width: 34px; height: 1px; background: var(--hair); }
  .notes { padding: 22px; border-radius: var(--r-lg); align-self: start; }
  .notes h2 { font-family: var(--sans); font-size: .68rem; letter-spacing: .18em; text-transform: uppercase; color: var(--faint); margin: 0 0 14px; font-weight: 600; }
  .notes ol { list-style: none; counter-reset: n; margin: 0; padding: 0; display: grid; gap: 12px; }
  .notes li { counter-increment: n; display: grid; grid-template-columns: 24px 1fr; gap: 10px; font-size: .9rem; color: var(--muted); }
  .notes li::before { content: counter(n, decimal-leading-zero); font-family: var(--serif); color: var(--faint); font-size: .95rem; }

  .index { padding: clamp(20px, 4vw, 44px) 0; }
  .index h2 { font-family: var(--sans); font-size: .68rem; letter-spacing: .18em; text-transform: uppercase; color: var(--faint); margin: 0 0 8px; font-weight: 600; }
  .index ul { list-style: none; margin: 0; padding: 0; }
  .index li { border-top: 1px solid var(--hair); }
  .index a { display: grid; grid-template-columns: 56px 1fr auto; gap: 16px; align-items: baseline; padding: 16px 4px; transition: color .3s var(--ease), padding-left .4s var(--ease); }
  .index a:hover { color: var(--accent); padding-left: 10px; }
  .index .n { font-family: var(--serif); color: var(--faint); font-size: 1.05rem; }
  .index .t { font-family: var(--serif); font-size: clamp(1.1rem, 2.1vw, 1.5rem); }
  .index .k { font-size: .72rem; letter-spacing: .12em; text-transform: uppercase; color: var(--faint); }

  .subscribe { margin: clamp(24px, 5vw, 56px) 0 clamp(48px, 8vw, 96px); padding: clamp(24px, 4vw, 44px); border-radius: var(--r-xl); display: grid; gap: 14px; position: relative; overflow: hidden; }
  .subscribe h2 { font-size: clamp(1.5rem, 3vw, 2.2rem); margin: 0; }
  .subscribe p { margin: 0; color: var(--muted); font-size: .92rem; max-width: 42ch; }
  .subscribe form { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 6px; }
  .subscribe input {
    font: inherit; font-size: .9rem; color: var(--ink); padding: 12px 16px; border-radius: 999px;
    background: rgb(255 255 255 / .06); border: 1px solid var(--edge); min-width: min(280px, 100%); outline: none;
  }
  .subscribe input:focus { border-color: color-mix(in oklab, var(--accent) 60%, transparent); }
  .subscribe .glow { position: absolute; inset: -50% -10%; z-index: -1; background: radial-gradient(circle at 30% 40%, color-mix(in oklab, var(--glow) 55%, transparent), transparent 62%); filter: blur(30px); animation: breathe 12s ease-in-out infinite; }
  @keyframes breathe { 50% { transform: scale(1.12); opacity: .85; } }

  @media (max-width: 820px) { .lead { grid-template-columns: 1fr; } .index a { grid-template-columns: 40px 1fr; } .index .k { display: none; } }
`,z={id:"ledger",name:"Ledger",blurb:"An editorial page: masthead, lead story, numbered index, subscribe panel.",accent:"#4f6df5",seed:"#4f6df5",mood:"dawn",fields:[{key:"tagline",label:"Tagline",type:"text",default:"notes on craft and material"},{key:"issue",label:"Issue line",type:"text",default:"Issue 04 \xB7 Winter",maxLength:40},{key:"leadTitle",label:"Lead headline",type:"text",default:"What a surface owes the light",maxLength:90,polishHint:"a headline with a concrete noun and a claim, 4\u20138 words"},{key:"leadExcerpt",label:"Lead standfirst",type:"longtext",default:"On glass as a material rather than an effect: how a hundred years of shopfronts taught us to read transparency, and what that still asks of an interface.",maxLength:300,polishHint:"a standfirst of 25\u201345 words that promises the argument without giving it away"},{key:"articles",label:"Index (one per line: Title | Section)",type:"lines",default:`The weight of a border | Craft
Colour that survives the print proof | Colour
Notes on drawing by hand, badly | Process
A short defence of the fold | Interface`,polishHint:"four to six titles with short section labels, same format"},{key:"subscribeTitle",label:"Subscribe headline",type:"text",default:"Four issues a year, no filler",maxLength:60},{key:"email",label:"Contact email",type:"text",default:""}],build(e){let r=V(e,z),t=D(e,"Ledger"),a=J(z,e,"articles",2),n=a.length?a:[["The weight of a border","Craft"],["Colour that survives the print proof","Colour"]],s=`<main id="top">
  <section class="shell masthead">
    <p class="eyebrow"><i aria-hidden="true"></i>${p(u(z,e,"issue"))}</p>
    <h1 class="name">${p(t)}</h1>
    <div class="rule">${H.rule}</div>
    <div class="meta">
      <span>${p(u(z,e,"tagline"))}</span>
      <span>${n.length} pieces \xB7 quarterly</span>
    </div>
  </section>

  <section class="shell lead">
    <article class="reveal">
      <h1>${p(u(z,e,"leadTitle"))}</h1>
      <p class="standfirst">${p(u(z,e,"leadExcerpt"))}</p>
      <p class="byline"><span aria-hidden="true"></span>Words by the editors</p>
    </article>
    <aside class="glass notes reveal" style="--d:120ms">
      <h2>In this issue</h2>
      <ol>${n.slice(1).map(([,i,l])=>`<li>${p(i||l||"Notes")}</li>`).join("")}</ol>
    </aside>
  </section>

  <section class="shell index">
    <h2>Index</h2>
    <ul>
      ${n.map(([i,l],o)=>`<li class="reveal" style="--d:${o*60}ms"><a href="#top"><span class="n">${String(o+1).padStart(2,"0")}</span><span class="t">${p(i??"Untitled")}</span><span class="k">${p(l??"")}</span></a></li>`).join("")}
    </ul>
  </section>

  <section class="shell">
    <div class="glass subscribe reveal">
      <div class="glow" aria-hidden="true"></div>
      <h2>${p(u(z,e,"subscribeTitle"))}</h2>
      <p>One email when an issue lands. No tracking pixels, no forwarding.</p>
      <form onsubmit="event.preventDefault();this.querySelector('button').textContent='Subscribed';">
        <input type="email" placeholder="you@studio.com" aria-label="Email" required>
        <button class="btn" type="submit">Subscribe</button>
      </form>
    </div>
  </section>
</main>`;return`${W({title:`${t} \u2014 ${u(z,e,"tagline")}`,description:u(z,e,"leadExcerpt"),theme:r,extraCss:Wt})}
<body data-mood="${p(e.mood??z.mood)}">
<div class="atmosphere" aria-hidden="true"></div>
${K({brand:t,links:[{href:"#top",label:"Issue"},{href:"#top",label:"Archive"},{href:"#top",label:"About"}],cta:{href:"#top",label:"Subscribe"}})}
${s}
${Y({brand:t,note:`${r.palette.mode} \xB7 ${e.mood??z.mood}`})}
${_({tilt:r.spec.tilt})}
</body>
</html>`}};var Kt=`
  .hero { display: grid; grid-template-columns: 1.05fr .95fr; gap: clamp(22px, 4vw, 52px); align-items: center; padding: clamp(28px, 5vw, 72px) 0 clamp(28px, 4vw, 56px); }
  .hero h1 { font-size: clamp(2.6rem, 6.4vw, 4.6rem); margin: 0 0 18px; }
  .hero h1 em { font-style: italic; color: color-mix(in oklab, var(--glow) 74%, #fff); }
  .hero .lede { color: var(--muted); max-width: 44ch; margin: 0 0 26px; }
  .price-row { display: flex; gap: 16px; align-items: baseline; margin: 0 0 22px; }
  .price { font-family: var(--serif); font-size: 1.9rem; }
  .price small { font-family: var(--sans); font-size: .74rem; letter-spacing: .1em; text-transform: uppercase; color: var(--faint); margin-left: 6px; }

  .shot { position: relative; aspect-ratio: 1/.94; border-radius: var(--r-xl); overflow: hidden; }
  .shot-art { position: absolute; inset: 0; background: radial-gradient(120% 110% at 24% 18%, var(--accent), var(--glow-2) 52%, var(--glow) 100%); }
  .shot-art::before { content: ""; position: absolute; inset: 16% 18% 20% 14%; border-radius: 58% 42% 46% 54% / 50% 48% 52% 50%; background: linear-gradient(150deg, rgb(255 255 255 / .5), transparent 62%); filter: blur(2px); animation: morph 18s ease-in-out infinite; }
  .shot-art::after { content: ""; position: absolute; inset: 0; background: repeating-linear-gradient(72deg, rgb(255 255 255 / .12) 0 1px, transparent 1px 16px); opacity: .5; }
  @keyframes morph { 50% { border-radius: 44% 56% 60% 40% / 56% 44% 56% 44%; transform: rotate(6deg); } }
  .shot-tag { position: absolute; left: 16px; bottom: 14px; font-size: .64rem; letter-spacing: .16em; text-transform: uppercase; padding: 5px 11px; border-radius: 99px; background: rgb(0 0 0 / .34); border: 1px solid rgb(255 255 255 / .18); backdrop-filter: blur(8px); }

  .filters { display: flex; gap: 8px; flex-wrap: wrap; margin: 0 0 20px; }
  .filter { font-size: .78rem; padding: 7px 13px; border-radius: 99px; border: 1px solid var(--edge); color: var(--muted); background: rgb(255 255 255 / .04); cursor: pointer; }
  .filter[aria-pressed="true"] { color: var(--ink); border-color: color-mix(in oklab, var(--accent) 60%, transparent); background: rgb(255 255 255 / .09); }

  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: clamp(12px, 2vw, 22px); padding-bottom: clamp(28px, 5vw, 64px); }
  .card { border-radius: var(--r-lg); overflow: hidden; transition: transform .6s var(--ease), box-shadow .6s var(--ease); }
  .card:hover { transform: translateY(-6px); box-shadow: 0 46px 90px -60px var(--glow); }
  .card-art { position: relative; aspect-ratio: 1/1; }
  .card-art span { position: absolute; inset: 12%; border-radius: 52% 48% 56% 44% / 52% 44% 56% 48%; background: linear-gradient(150deg, var(--b), var(--a)); filter: blur(1px); }
  .card-art .sheen { position: absolute; inset: 0; border-radius: 0; background: linear-gradient(118deg, rgb(255 255 255 / .3), transparent 40%, transparent 66%, rgb(255 255 255 / .12)); filter: none; }
  .card-body { display: grid; gap: 4px; padding: 14px 16px 16px; border-top: 1px solid var(--hair); }
  .card-body .row { display: flex; justify-content: space-between; gap: 10px; align-items: baseline; }
  .card-body b { font-weight: 500; font-size: .95rem; }
  .card-body .p { font-family: var(--serif); font-size: 1.02rem; }
  .card-body small { color: var(--faint); font-size: .76rem; }

  .strip { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; padding-bottom: clamp(28px, 5vw, 68px); }
  .strip div { padding: 16px 18px; border-radius: var(--r-md); border: 1px solid var(--hair); background: rgb(255 255 255 / .03); font-size: .86rem; color: var(--muted); }
  .strip b { display: block; color: var(--ink); font-weight: 500; margin-bottom: 3px; font-size: .9rem; }

  .closing { padding: clamp(28px, 5vw, 56px); border-radius: var(--r-xl); text-align: center; position: relative; overflow: hidden; margin-bottom: clamp(40px, 7vw, 88px); }
  .closing h2 { font-size: clamp(1.7rem, 3.6vw, 2.8rem); margin: 0 0 10px; }
  .closing p { color: var(--muted); margin: 0 auto 22px; max-width: 40ch; }
  .closing .scribble { position: absolute; right: 6%; top: 10%; width: 34px; color: var(--accent); opacity: .8; }

  @media (max-width: 900px) { .hero { grid-template-columns: 1fr; } .shot { order: -1; } .grid, .strip { grid-template-columns: 1fr; } .grid { grid-template-columns: repeat(2, 1fr); } }
  @media (max-width: 560px) { .grid { grid-template-columns: 1fr; } }
`,R={id:"kiosk",name:"Kiosk",blurb:"A shop page: hero product, priced grid, shipping strip, closing panel.",accent:"#0f766e",seed:"#0f766e",mood:"studio",fields:[{key:"tagline",label:"Tagline",type:"text",default:"objects for the table, made in small runs"},{key:"intro",label:"Intro",type:"longtext",default:"Six pieces a season, thrown and glazed by hand. Everything ships from the workshop within a week.",maxLength:240,polishHint:"two short sentences about what is sold and how it is made"},{key:"products",label:"Products (one per line: Name | Price | Note)",type:"lines",default:`Ridge carafe | 96 | stoneware, ash glaze
Coupe plate | 42 | set of two
Tall tumbler | 34 | smoke glass
Low bowl | 58 | unglazed foot
Pitcher | 78 | speckled clay
Vessel 07 | 120 | one of nine`,polishHint:"five or six products with prices and a three-word material note"},{key:"currency",label:"Currency symbol",type:"text",default:"$",maxLength:3},{key:"shipping",label:"Shipping note",type:"text",default:"Ships in 5 working days \xB7 free over 150",maxLength:60},{key:"returns",label:"Returns note",type:"text",default:"30 days, no questions",maxLength:40},{key:"cta",label:"Button label",type:"text",default:"Shop the season",maxLength:24}],build(e){let r=V(e,R),t=D(e,"Kiosk"),a=u(R,e,"currency")||"$",n=J(R,e,"products",3),s=n.length?n:[["Ridge carafe","96","stoneware"]],[i]=s,l=(d,c)=>{let[m,b,h]=d,v=Z(r.ramp,4+c%3),y=Z(r.ramp,8);return`<article class="glass card reveal" style="--d:${c*70}ms;--a:${v.hex};--b:${y.hex}">
        <div class="card-art"><span></span><span class="sheen"></span></div>
        <div class="card-body">
          <div class="row"><b>${p(m??"Piece")}</b><span class="p">${p(a)}${p(b??"\u2014")}</span></div>
          <small>${p(h??"")}</small>
        </div>
      </article>`},o=`<main id="top">
  <section class="shell hero">
    <div>
      <p class="eyebrow"><i aria-hidden="true"></i>this season</p>
      <h1>${p(u(R,e,"tagline"))}</h1>
      <p class="lede">${p(u(R,e,"intro"))}</p>
      <div class="price-row">
        <span class="price">${p(a)}${p(i?.[1]??"\u2014")}</span>
        <small>${p(i?.[0]??"")} \u2014 ${p(i?.[2]??"")}</small>
      </div>
      <a class="btn" href="#shop">${p(u(R,e,"cta"))}</a>
    </div>
    <div class="glass shot reveal" style="--d:120ms" data-tilt>
      <div class="shot-art"></div>
      <span class="shot-tag">${p(i?.[0]??"first edition")}</span>
    </div>
  </section>

  <section class="shell" id="shop">
    <div class="filters" aria-hidden="true">
      <span class="filter" aria-pressed="true">All</span>
      <span class="filter" aria-pressed="false">Table</span>
      <span class="filter" aria-pressed="false">Glass</span>
      <span class="filter" aria-pressed="false">One of nine</span>
    </div>
    <div class="grid">${s.slice(0,6).map(l).join("")}</div>
    <div class="strip">
      <div><b>Shipping</b>${p(u(R,e,"shipping"))}</div>
      <div><b>Returns</b>${p(u(R,e,"returns"))}</div>
      <div><b>Making</b>Small runs, fired in the workshop kiln</div>
    </div>
  </section>

  <section class="shell">
    <div class="glass closing reveal">
      <span class="scribble">${H.star}</span>
      <h2>The next firing is in two weeks</h2>
      <p>Join the list and you'll see the pieces before they go public.</p>
      <a class="btn" href="#top">${p(u(R,e,"cta"))}</a>
    </div>
  </section>
</main>`;return`${W({title:`${t} \u2014 ${u(R,e,"tagline")}`,description:u(R,e,"intro"),theme:r,extraCss:Kt})}
<body data-mood="${p(e.mood??R.mood)}">
<div class="atmosphere" aria-hidden="true"></div>
${K({brand:t,links:[{href:"#shop",label:"Shop"},{href:"#top",label:"Making"},{href:"#top",label:"Stockists"}],cta:{href:"#shop",label:"Basket"}})}
${o}
${Y({brand:t,right:u(R,e,"shipping")})}
${_({tilt:r.spec.tilt})}
</body>
</html>`}};var Yt=`
  .wall { padding: clamp(32px, 6vw, 88px) 0 clamp(24px, 4vw, 48px); display: grid; grid-template-columns: 1.25fr .75fr; gap: clamp(20px, 4vw, 56px); align-items: end; }
  .wall h1 { font-size: clamp(3.2rem, 10vw, 7rem); line-height: .86; margin: 0; }
  .wall h1 span { display: block; }
  .wall h1 .thin { font-style: italic; font-size: .58em; color: color-mix(in oklab, var(--glow) 68%, #fff); }
  .wall .side { display: grid; gap: 14px; align-content: end; }
  .wall .side p { margin: 0; color: var(--muted); font-size: .92rem; max-width: 34ch; }
  .wall .disciplines { display: flex; flex-wrap: wrap; gap: 6px; }
  .wall .disciplines span { font-size: .72rem; letter-spacing: .1em; text-transform: uppercase; color: var(--faint); border: 1px solid var(--hair); border-radius: 99px; padding: 5px 11px; }

  .cases { display: grid; gap: clamp(14px, 2.4vw, 26px); padding-bottom: clamp(40px, 7vw, 90px); }
  .case { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(16px, 3vw, 40px); align-items: center; padding: clamp(16px, 2.4vw, 28px); border-radius: var(--r-xl); }
  .case:nth-child(even) .case-art { order: 2; }
  .case-art { position: relative; aspect-ratio: 4/3; border-radius: var(--r-lg); overflow: hidden; }
  .case-art .field { position: absolute; inset: 0; background: radial-gradient(120% 120% at 22% 16%, var(--c), var(--a) 48%, var(--b)); }
  .case-art .blob { position: absolute; inset: 18% 14% 16% 20%; border-radius: 56% 44% 48% 52% / 50% 52% 48% 50%; background: linear-gradient(150deg, rgb(255 255 255 / .46), transparent 60%); mix-blend-mode: screen; animation: morph 22s ease-in-out infinite; }
  .case-art .grid-lines { position: absolute; inset: 0; background: repeating-linear-gradient(0deg, rgb(255 255 255 / .08) 0 1px, transparent 1px 30px); mask: radial-gradient(circle at 50% 50%, #000 20%, transparent 78%); -webkit-mask: radial-gradient(circle at 50% 50%, #000 20%, transparent 78%); }
  @keyframes morph { 50% { border-radius: 44% 56% 60% 40% / 56% 44% 56% 44%; transform: rotate(5deg) scale(1.04); } }
  .case-copy { display: grid; gap: 8px; }
  .case-copy .idx { font-family: var(--serif); font-size: .95rem; color: var(--faint); letter-spacing: .08em; }
  .case-copy h2 { font-size: clamp(1.5rem, 3.2vw, 2.4rem); margin: 0; }
  .case-copy p { margin: 0; color: var(--muted); font-size: .92rem; max-width: 40ch; }
  .case-copy .year { font-size: .72rem; letter-spacing: .14em; text-transform: uppercase; color: var(--faint); }

  .contact { padding: clamp(30px, 5vw, 70px) 0 clamp(40px, 7vw, 96px); }
  .contact .big { display: block; font-family: var(--serif); font-size: clamp(1.8rem, 6vw, 4rem); line-height: 1.02; letter-spacing: -.02em; }
  .contact .big:hover { color: var(--accent); }
  .contact .row { display: flex; flex-wrap: wrap; gap: 14px 28px; justify-content: space-between; align-items: baseline; margin-top: 22px; font-size: .8rem; color: var(--faint); letter-spacing: .1em; text-transform: uppercase; }
  .contact .scrawl { width: 26px; color: var(--accent); margin-left: 10px; }

  @media (max-width: 860px) { .wall { grid-template-columns: 1fr; } .case { grid-template-columns: 1fr; } .case:nth-child(even) .case-art { order: 0; } }
`,P={id:"folio",name:"Folio",blurb:"A portfolio: oversized name, alternating case studies, a signature contact strip.",accent:"#b0176b",seed:"#b0176b",mood:"noir",fields:[{key:"tagline",label:"Tagline",type:"text",default:"design for objects that outlive trends"},{key:"intro",label:"Intro",type:"longtext",default:"Independent practice since 2016. Identity, packaging and interface work for makers who care how a thing feels in the hand.",maxLength:260,polishHint:"a first-person intro of 20\u201335 words naming the kind of client"},{key:"disciplines",label:"Disciplines (one per line)",type:"lines",default:`Identity
Packaging
Interface
Art direction`},{key:"projects",label:"Projects (one per line: Title | Year | Description)",type:"lines",default:`Ninefold Glassworks | 2025 | A tonal identity for a hand-blown lighting studio
Aurelia Press | 2024 | Editorial system for a quarterly journal
Meridian Ceramics | 2023 | Packaging and a shop that behaves like a vitrine`,polishHint:"three projects, each with a year and a 10\u201316 word description"},{key:"email",label:"Contact email",type:"text",default:"studio@folio.design"}],build(e){let r=V(e,P),t=D(e,"Folio"),a=J(P,e,"projects",3),n=a.length?a:[["Project","2025","A case study"]],s=u(P,e,"disciplines").split(/\r?\n/).map(o=>o.trim()).filter(Boolean),i=u(P,e,"email")||"hello@example.com",l=`<main id="top">
  <section class="shell wall">
    <h1 class="reveal"><span>${p(t)}</span><span class="thin">${p(u(P,e,"tagline"))}</span></h1>
    <div class="side reveal" style="--d:120ms">
      <p>${p(u(P,e,"intro"))}</p>
      <div class="disciplines">${s.map(o=>`<span>${p(o)}</span>`).join("")}</div>
    </div>
  </section>

  <section class="shell cases">
    ${n.slice(0,4).map((o,d)=>{let[c,m,b]=o,h=Z(r.ramp,4+d%3),v=Z(r.ramp,8),y=Z(r.ramp,2);return`<article class="glass case reveal" style="--d:${d*80}ms">
      <div class="case-art" data-tilt>
        <div class="field" style="--a:${h.hex};--b:${v.hex};--c:${y.hex}"></div>
        <div class="blob"></div>
        <div class="grid-lines"></div>
      </div>
      <div class="case-copy">
        <span class="idx">${String(d+1).padStart(2,"0")}</span>
        <h2>${p(c??"Untitled")}</h2>
        <p>${p(b??"")}</p>
        <span class="year">${p(m??"")}</span>
      </div>
    </article>`}).join("")}
  </section>

  <section class="shell contact">
    <p class="eyebrow"><i aria-hidden="true"></i>commissions open</p>
    <a class="big" href="mailto:${p(i)}">${p(i)}${H.arrow}</a>
    <div class="row">
      <span>Studio visits by appointment</span>
      <span>Selected work \xB7 ${n.length} projects</span>
    </div>
  </section>
</main>`;return`${W({title:`${t} \u2014 ${u(P,e,"tagline")}`,description:u(P,e,"intro"),theme:r,extraCss:Yt})}
<body data-mood="${p(e.mood??P.mood)}">
<div class="atmosphere" aria-hidden="true"></div>
${K({brand:t,links:[{href:"#top",label:"Work"},{href:"#top",label:"Practice"}],cta:{href:`mailto:${i}`,label:"Enquire"}})}
${l}
${Y({brand:t,right:"selected work"})}
${_({tilt:r.spec.tilt})}
</body>
</html>`}};var _t=`
  .bill { display: grid; grid-template-columns: 1.1fr .9fr; gap: clamp(20px, 4vw, 52px); align-items: center; padding: clamp(30px, 5vw, 76px) 0 clamp(26px, 4vw, 48px); }
  .bill h1 { font-size: clamp(2.6rem, 6.6vw, 4.8rem); margin: 0 0 16px; }
  .bill h1 em { font-style: italic; color: color-mix(in oklab, var(--glow) 72%, #fff); }
  .bill p { color: var(--muted); max-width: 40ch; margin: 0 0 24px; }
  .venue { padding: 22px; border-radius: var(--r-lg); display: grid; gap: 10px; }
  .venue .k { font-size: .66rem; letter-spacing: .16em; text-transform: uppercase; color: var(--faint); }
  .venue .v { font-family: var(--serif); font-size: 1.06rem; }
  .venue .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--accent); display: inline-block; margin-right: 8px; box-shadow: 0 0 0 4px color-mix(in oklab, var(--accent) 18%, transparent); }

  .season { padding-bottom: clamp(28px, 5vw, 64px); }
  .season-head { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; margin-bottom: 10px; }
  .season-head h2 { font-size: clamp(1.3rem, 2.6vw, 1.9rem); margin: 0; }
  .season-head span { font-size: .72rem; letter-spacing: .14em; text-transform: uppercase; color: var(--faint); }
  .rows { list-style: none; margin: 0; padding: 0; }
  .rows li { border-top: 1px solid var(--hair); }
  .rows li:last-child { border-bottom: 1px solid var(--hair); }
  .rows a { display: grid; grid-template-columns: 110px 1fr 90px 32px; gap: 14px; align-items: center; padding: 18px 6px; transition: padding-left .45s var(--ease), color .3s var(--ease); }
  .rows a:hover { padding-left: 14px; color: var(--accent); }
  .rows .when { font-size: .74rem; letter-spacing: .1em; text-transform: uppercase; color: var(--faint); }
  .rows .what { font-family: var(--serif); font-size: clamp(1.05rem, 2vw, 1.35rem); }
  .rows .time { font-size: .8rem; color: var(--muted); text-align: right; }
  .rows .go { justify-self: end; color: var(--faint); }
  .rows a:hover .go { color: var(--accent); transform: translateX(3px); }
  .rows .go { transition: transform .4s var(--ease), color .3s var(--ease); }

  .book { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(16px, 3vw, 36px); padding: clamp(24px, 4vw, 46px); border-radius: var(--r-xl); margin-bottom: clamp(40px, 7vw, 90px); position: relative; overflow: hidden; }
  .book h2 { font-size: clamp(1.5rem, 3vw, 2.2rem); margin: 0 0 8px; }
  .book p { color: var(--muted); margin: 0 0 18px; font-size: .92rem; }
  .book form { display: grid; gap: 10px; align-content: start; }
  .book label { display: grid; gap: 5px; font-size: .68rem; letter-spacing: .12em; text-transform: uppercase; color: var(--faint); }
  .book input, .book select {
    font: inherit; font-size: .9rem; color: var(--ink); padding: 11px 14px; border-radius: 12px;
    background: rgb(255 255 255 / .06); border: 1px solid var(--edge); outline: none; width: 100%;
  }
  .book input:focus, .book select:focus { border-color: color-mix(in oklab, var(--accent) 60%, transparent); }
  .book select option { background: #141215; }
  .book .fine { font-size: .74rem; color: var(--faint); margin: 4px 0 0; }
  .book .scribble { position: absolute; right: 4%; top: 8%; width: 90px; color: var(--accent); opacity: .55; }

  .details { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; padding-bottom: clamp(30px, 5vw, 70px); }
  .details div { padding: 16px 18px; border-radius: var(--r-md); border: 1px solid var(--hair); background: rgb(255 255 255 / .03); font-size: .86rem; color: var(--muted); }
  .details b { display: block; color: var(--ink); font-weight: 500; margin-bottom: 4px; font-size: .88rem; }

  @media (max-width: 900px) { .bill, .book { grid-template-columns: 1fr; } .rows a { grid-template-columns: 90px 1fr; } .rows .time, .rows .go { display: none; } .details { grid-template-columns: 1fr; } }
`,T={id:"salon",name:"Salon",blurb:"An events programme: a season of dated rows, booking panel, practical details.",accent:"#8b5cf6",seed:"#8b5cf6",mood:"mineral",fields:[{key:"tagline",label:"Tagline",type:"text",default:"a season of small evenings"},{key:"intro",label:"Intro",type:"longtext",default:"Four evenings a season: a maker, a table, and one long conversation. Twenty seats, no stage.",maxLength:240,polishHint:"one or two sentences describing the format and the mood"},{key:"venue",label:"Venue name",type:"text",default:"The Glass Room",maxLength:40},{key:"address",label:"Address",type:"text",default:"14 Rivington Street, London",maxLength:70},{key:"events",label:"Events (one per line: Date | Title | Time)",type:"lines",default:`14 Feb | Glass, and why it breaks | 19:00
28 Feb | The long table | 18:30
13 Mar | Colour under a lamp | 19:00
27 Mar | Closing the season | 17:00`,polishHint:"three or four dated events with a title and a start time"},{key:"cta",label:"Button label",type:"text",default:"Reserve a seat",maxLength:24},{key:"note",label:"Fine print",type:"text",default:"Twenty seats \xB7 tickets release two weeks before",maxLength:80}],build(e){let r=V(e,T),t=D(e,"Salon"),a=J(T,e,"events",3),n=a.length?a:[["Date","An evening","19:00"]],s=u(T,e,"cta"),i=`<main id="top">
  <section class="shell bill">
    <div>
      <p class="eyebrow"><i aria-hidden="true"></i>the season</p>
      <h1>${p(u(T,e,"tagline"))} <em>at ${p(u(T,e,"venue"))}</em></h1>
      <p>${p(u(T,e,"intro"))}</p>
      <a class="btn" href="#book">${p(s)}</a>
    </div>
    <div class="glass venue reveal" style="--d:120ms" data-tilt>
      <div><span class="k">Venue</span><div class="v"><span class="dot" aria-hidden="true"></span>${p(u(T,e,"venue"))}</div></div>
      <div><span class="k">Address</span><div class="v">${p(u(T,e,"address"))}</div></div>
      <div><span class="k">Diary</span><div class="v">${n.length} evenings \xB7 doors 30 minutes early</div></div>
    </div>
  </section>

  <section class="shell season">
    <div class="season-head">
      <h2>What's on</h2>
      <span>${p(u(T,e,"note"))}</span>
    </div>
    <ul class="rows">
      ${n.slice(0,8).map(([l,o,d],c)=>`<li class="reveal" style="--d:${c*60}ms"><a href="#book"><span class="when">${p(l??"")}</span><span class="what">${p(o??"Untitled evening")}</span><span class="time">${p(d??"")}</span><span class="go" aria-hidden="true">${H.arrow}</span></a></li>`).join("")}
    </ul>
  </section>

  <section class="shell" id="book">
    <div class="glass book reveal">
      <div>
        <h2>Reserve a seat</h2>
        <p>Tell us which evening and we'll hold a place for 48 hours.</p>
        <p class="fine">${p(u(T,e,"note"))}</p>
      </div>
      <form onsubmit="event.preventDefault();this.querySelector('button').textContent='Seat held';">
        <label>Name<input type="text" placeholder="Your name" required></label>
        <label>Email<input type="email" placeholder="you@studio.com" required></label>
        <label>Evening
          <select>${n.map(([l,o])=>`<option>${p(l??"")} \u2014 ${p(o??"")}</option>`).join("")}</select>
        </label>
        <button class="btn" type="submit" style="margin-top:6px">${p(s)}</button>
      </form>
      <span class="scribble">${H.circle}</span>
    </div>
  </section>

  <section class="shell details">
    <div><b>Doors</b>Open thirty minutes before, drinks in the courtyard</div>
    <div><b>Travel</b>Two minutes from the station, step-free entrance</div>
    <div><b>Cancel</b>Any time before the evening, seats go back to the list</div>
  </section>
</main>`;return`${W({title:`${t} \u2014 ${u(T,e,"tagline")}`,description:u(T,e,"intro"),theme:r,extraCss:_t})}
<body data-mood="${p(e.mood??T.mood)}">
<div class="atmosphere" aria-hidden="true"></div>
${K({brand:t,links:[{href:"#top",label:"What's on"},{href:"#book",label:"Visit"}],cta:{href:"#book",label:"Book"}})}
${i}
${Y({brand:t,right:u(T,e,"address")})}
${_({tilt:r.spec.tilt})}
</body>
</html>`}};var pe=[at,z,R,P,T],nt=pe.map(e=>e.id);function ot(e){return e?pe.find(r=>r.id===e)??pe[0]:pe[0]}var st=["pollinations","zen","offline"],Pe={pollinations:{id:"pollinations",name:"Pollinations \xB7 free, no key",needsKey:!1,model:"openai",note:"Anonymous and keyless. Works from a browser."},zen:{id:"zen",name:"OpenCode Zen",needsKey:!0,model:"deepseek-v4.1-flash-free",note:"Free Zen models refuse traffic from other apps (429 FreeUsageLimitError); paste a Console key to use it."},offline:{id:"offline",name:"No model (tidy only)",needsKey:!1,model:"none",note:"No network: only fixes whitespace and stray punctuation."}},Q=class extends Error{constructor(t,a,n){super(t);this.provider=a;this.status=n;this.name="PolishError"}provider;status};function Fe(e){return e.fields.filter(r=>r.type==="text"||r.type==="longtext"||r.type==="lines")}function Ne(e){let{template:r}=e,t=Fe(r).map(s=>({key:s.key,label:s.label,type:s.type,hint:s.polishHint??"",current:u(r,e,s.key),maxLength:s.maxLength??400})),a="You are a senior copywriter working inside a website builder. You rewrite a template's copy for one specific business. You never invent prices, dates, addresses or claims that the brief does not support. You answer with JSON and nothing else.",n=[`Business: ${e.brand||"(unnamed)"}`,`One-line description: ${e.tagline||"(none yet)"}`,`Template: ${r.id} \u2014 ${r.blurb}`,"","Rewrite the fields below so they read like they were written for this business, not for a demo.","Rules:",'- Return ONLY a JSON object of the shape {"fields": {"<key>": "<text>"}}.',"- Use only these keys: "+t.map(s=>s.key).join(", ")+".","- Plain prose: no markdown, no HTML, no emoji, no surrounding quotes inside values.","- For `lines` fields keep one entry per line inside the string, same `|` separators as now.","- Respect each maxLength. Keep the same tone family as the template; British spelling.","- Do not invent facts. If a field needs a fact you do not have, leave it out of the JSON.","","Fields:",JSON.stringify(t,null,2)].join(`
`);return{system:a,user:n}}function He(e){let t=(e.match(/```(?:json)?\s*([\s\S]*?)```/)?.[1]??e).trim(),a=t.indexOf("{");if(a<0)return null;let n=0,s=!1,i=!1;for(let l=a;l<t.length;l+=1){let o=t[l];if(s){i?i=!1:o==="\\"?i=!0:o==='"'&&(s=!1);continue}if(o==='"')s=!0;else if(o==="{")n+=1;else if(o==="}"&&(n-=1,n===0))try{return JSON.parse(t.slice(a,l+1))}catch{return null}}return null}var Jt=e=>e.replace(/<[^>]*>/g,"").replace(/[*_`#>]+/g,"").replace(/[ \t]+/g," ").replace(/\n{3,}/g,`

`).trim();function Ge(e,r,t){let a={},n=[];if(!t||typeof t!="object")return{values:a,changes:n};let s=t.fields??t;if(!s||typeof s!="object")return{values:a,changes:n};for(let i of Fe(e)){let l=s[i.key];if(typeof l!="string")continue;let o=Jt(l);if(!o||(i.type==="lines"?o=o.split(/\r?\n/).map(c=>c.replace(/\s*\|\s*/g," | ").trim()).filter(Boolean).slice(0,8).map(c=>c.slice(0,140)).join(`
`):(o=o.replace(/\s*\n+\s*/g," "),o=o.slice(0,i.maxLength??400)),i.type==="text"&&o.length>(i.maxLength??120)*1.5))continue;let d=u(e,r,i.key);o!==d&&(a[i.key]=o,n.push({key:i.key,label:i.label,from:d,to:o}))}return{values:a,changes:n}}var Xt="https://text.pollinations.ai/openai",Ut="https://opencode.ai/zen/v1/chat/completions";async function Zt(e,r,t,a){let n=await t(Xt,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({model:r,messages:[{role:"system",content:e.system},{role:"user",content:e.user}],temperature:.8}),...a?{signal:a}:{}});if(!n.ok)throw new Q(`Pollinations returned ${n.status} ${n.statusText}`.trim(),"pollinations",n.status);return(await n.json()).choices?.[0]?.message?.content??""}async function Qt(e,r,t,a,n){let s=await a(Ut,{method:"POST",headers:{"content-type":"application/json",authorization:`Bearer ${t&&t.trim()?t.trim():"public"}`},body:JSON.stringify({model:r,messages:[{role:"system",content:e.system},{role:"user",content:e.user}],max_tokens:900}),...n?{signal:n}:{}}),i=await s.text();if(!s.ok){let l=i.slice(0,200);try{let d=JSON.parse(i);l=d.error?.message??d.message??l}catch{}let o=s.status===429||/FreeUsageLimit|FreeTier/i.test(l)?" \u2014 Zen free models only run inside the OpenCode client, so this needs a Console key.":"";throw new Q(`OpenCode Zen returned ${s.status}: ${l}${o}`,"zen",s.status)}try{return JSON.parse(i).choices?.[0]?.message?.content??""}catch{return""}}function er(e,r){let t={},a=[];for(let n of Fe(e)){let s=r.values[n.key],i=typeof s=="string"?s:"";if(!i.trim())continue;let l=i.replace(/[ \t]+/g," ").trim();if(n.type==="lines"){let o=new Set;l=l.split(/\r?\n/).map(d=>d.replace(/\s*\|\s*/g," | ").trim()).filter(d=>!d||o.has(d)?!1:(o.add(d),!0)).join(`
`)}else l=l.replace(/\s*\n\s*/g," ").replace(/\s*([,;:])\s*/g,"$1 ").replace(/\s+([.!?])/g,"$1").replace(/\.{2,}/g,"."),n.type==="text"&&(l=l.replace(/[.;]+$/,"")),l=l.slice(0,n.maxLength??400).trim();l!==i&&(t[n.key]=l,a.push({key:n.key,label:n.label,from:i,to:l}))}return{values:t,changes:a}}async function it(e){let r=Date.now(),t=e.provider,a=e.model||Pe[t].model;if(t==="offline"){let m=er(e.template,e);return{values:{...e.values,...m.values},changes:m.changes,provider:t,model:"none",note:m.changes.length?`Tidied ${m.changes.length} field${m.changes.length===1?"":"s"} \u2014 no model used`:"Already tidy \u2014 nothing to change without a model",ms:Date.now()-r}}let n=e.fetchImpl??fetch,s=Ne(e),i=t==="zen"?await Qt(s,a,e.apiKey,n,e.signal):await Zt(s,a,n,e.signal),l=He(i);if(!l)throw new Q(`The model replied without usable JSON (${i.slice(0,120).replace(/\s+/g," ")}\u2026)`,t);let o={values:e.values,brand:e.brand,tagline:e.tagline,seed:e.seed,mood:e.mood},{values:d,changes:c}=Ge(e.template,o,l);return{values:{...e.values,...d},changes:c,provider:t,model:a,note:c.length?`${c.length} field${c.length===1?"":"s"} rewritten`:"The model had nothing better to offer",ms:Date.now()-r}}var tr={sm:640,md:768,lg:1024,xl:1280},rr={base:4,sm:8,md:8,lg:12,xl:12};function lt(e,r,t,a){let n=(r-e)/(a-t);return x(e-n*t,2)}function ct(e={}){let r=e.columns??12,t=e.maxWidth??1280,a=e.gutter??24,n=e.margin??24,s=e.minViewport??360,i=e.maxViewport??1280,l=e.breakpoints??tr,o=e.responsive??rr,d=Object.entries(l).sort((w,B)=>w[1]-B[1]),c=Math.max(8,Math.round(a*.5)),m=Math.max(12,Math.round(n*.75)),b=lt(c,a,s,i),h=lt(m,n,s,i),v=x((a-c)/(i-s)*100,3),y=x((n-m)/(i-s)*100,3),F=e.flush?`${a}px`:`clamp(${c}px, ${b}px + ${v}vw, ${a}px)`,O=e.flush?"0px":`clamp(${m}px, ${h}px + ${y}vw, ${n}px)`,de=(w,B,ee)=>{let ve=Math.min(t,Math.max(B,s))-2*n,X=ee>0?(ve-(ee-1)*a)/ee:0;return{name:w,minWidth:B,columns:ee,gutter:a,margin:n,containerMax:t,columnWidth:x(X,2)}},N=[de("base",0,o.base??4),...d.map(([w,B])=>de(w,B,o[w]??r))],g=[];g.push(":root {"),g.push(`  --grid-columns: ${o.base??4};`),g.push(`  --grid-gutter: ${F};`),g.push(`  --grid-margin: ${O};`),g.push(`  --container-max: ${t}px;`),g.push("}"),g.push(""),g.push(".container {"),g.push("  width: 100%;"),g.push("  margin-inline: auto;"),g.push("  max-width: min(var(--container-max), 100%);"),g.push("  padding-inline: var(--grid-margin);"),g.push("}"),g.push(""),g.push(".grid {"),g.push("  display: grid;"),g.push("  grid-template-columns: repeat(var(--grid-columns), minmax(0, 1fr));"),g.push("  gap: var(--grid-gutter);"),g.push("}"),g.push(""),g.push(".grid-auto {"),g.push("  display: grid;"),g.push("  grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr));"),g.push("  gap: var(--grid-gutter);"),g.push("}"),g.push(""),g.push(".span-full { grid-column: 1 / -1; }"),g.push(".span-half { grid-column: span calc(var(--grid-columns) / 2); }"),g.push(".span-two-thirds { grid-column: span calc(var(--grid-columns) * 2 / 3); }"),g.push(".span-third { grid-column: span calc(var(--grid-columns) / 3); }");for(let w of N.slice(1))g.push(""),g.push(`@media (min-width: ${w.minWidth}px) {`),g.push(`  :root { --grid-columns: ${w.columns}; }`),g.push("}");return{columns:r,maxWidth:t,breakpoints:N,css:g.join(`
`)}}var xe=e=>e.replace(/^--/,"");function pt(e,r,t="  "){return`${e} {
${r.map(a=>t+a).join(`
`)}
}`}function ar(e){let{colors:r,type:t,space:a,darkColors:n,gridCss:s}=e,i=["color-scheme: light dark;"];for(let o of r)i.push(`${o.name}: ${o.hex}; /* ${o.oklch} */`);if(t)for(let o of t.steps)i.push(`--font-size-${o.token}: ${o.fluid??`${o.rem}rem`};`),i.push(`--line-height-${o.token}: ${o.lineHeight};`),i.push(`--tracking-${o.token}: ${o.letterSpacing};`);if(a)for(let o of a.steps)i.push(`--space-${o.token}: ${o.rem}rem;`);let l=[pt(":root",i)];return n?.length&&l.push(["@media (prefers-color-scheme: dark) {",pt(":root",n.map(o=>`${o.name}: ${o.hex}; /* ${o.oklch} */`),"    "),"}"].join(`
`)),s&&l.push(s),l.join(`

`).trimEnd()+`
`}function nr(e){let r=["// generated by designkit-mcp"];for(let t of e.colors)r.push(`$color-${xe(t.name).replace(/^color-/,"")}: ${t.hex};`);if(e.type)for(let t of e.type.steps)r.push(`$font-size-${t.token}: ${t.rem}rem;`),r.push(`$line-height-${t.token}: ${t.lineHeight};`);if(e.space)for(let t of e.space.steps)r.push(`$space-${t.token}: ${t.rem}rem;`);return r.join(`
`)+`
`}function me(e,r,t,a){let n=e;for(let i of r.slice(0,-1))(typeof n[i]!="object"||n[i]===null)&&(n[i]={}),n=n[i];let s=r[r.length-1];n[s]={$value:t,$type:a}}function or(e){let r={};for(let t of e.colors){let a=xe(t.name).replace(/^color-/,"").split("-");me(r,a,{colorSpace:"srgb",components:sr(t.hex),alpha:1},"color")}if(e.type)for(let t of e.type.steps)me(r,["font","size",t.token],{value:t.rem,unit:"rem"},"dimension"),me(r,["font","lineHeight",t.token],t.lineHeight,"number"),me(r,["font","letterSpacing",t.token],parseFloat(t.letterSpacing),"dimension");if(e.space)for(let t of e.space.steps)me(r,["space",t.token],{value:t.rem,unit:"rem"},"dimension");return r.$description="Generated by designkit-mcp",JSON.stringify(r,null,2)+`
`}function sr(e){let r=e.replace("#","").slice(0,6);return[0,2,4].map(t=>Math.round(parseInt(r.slice(t,t+2),16)/255*1e3)/1e3)}function ir(e){let r=e.colors.map(n=>`  --color-${xe(n.name).replace(/^color-/,"")}: ${n.hex};`),t=[];if(e.type)for(let n of e.type.steps)t.push(`  --text-${n.token}: ${n.fluid??`${n.rem}rem`};`),t.push(`  --text-${n.token}--line-height: ${n.lineHeight};`),t.push(`  --text-${n.token}--letter-spacing: ${n.letterSpacing};`);let a=e.space?e.space.steps.map(n=>`  --spacing-${n.token}: ${n.rem}rem;`):[];return['/* Tailwind CSS v4 \u2014 drop into your stylesheet after @import "tailwindcss"; */',"@theme {",...r,...t.length?[""]:[],...t,...a.length?[""]:[],...a,"}",""].join(`
`)}function lr(e){let r={color:Object.fromEntries(e.colors.map(t=>[xe(t.name).replace(/^color-/,""),t.hex]))};return e.type&&(r.fontSize=Object.fromEntries(e.type.steps.map(t=>[t.token,{size:t.fluid??`${t.rem}rem`,lineHeight:t.lineHeight,letterSpacing:t.letterSpacing}]))),e.space&&(r.space=Object.fromEntries(e.space.steps.map(t=>[t.token,`${t.rem}rem`]))),`export const tokens = ${JSON.stringify(r,null,2)};

export default tokens;
`}function dt(e,r){let t={},a=n=>e==="all"||e===n;return a("css")&&(t.css=ar(r)),a("scss")&&(t.scss=nr(r)),a("dtcg")&&(t.dtcg=or(r)),a("tailwind")&&(t.tailwind=ir(r)),a("js")&&(t.js=lr(r)),t}return kt(cr);})();
