"use strict";var vitrine=(()=>{var pe=Object.defineProperty;var De=Object.getOwnPropertyDescriptor;var _e=Object.getOwnPropertyNames;var Ye=Object.prototype.hasOwnProperty;var Xe=(e,r)=>{for(var t in r)pe(e,t,{get:r[t],enumerable:!0})},Ue=(e,r,t,n)=>{if(r&&typeof r=="object"||typeof r=="function")for(let o of _e(r))!Ye.call(e,o)&&o!==t&&pe(e,o,{get:()=>r[o],enumerable:!(n=De(r,o))||n.enumerable});return e};var Je=e=>Ue(pe({},"__esModule",{value:!0}),e);var kt={};Xe(kt,{HARMONY:()=>xe,MOODS:()=>Le,SCHEMES:()=>Be,TONE_STOPS:()=>L,apcaContrast:()=>X,buildGrid:()=>Ne,buildPalette:()=>U,buildRamp:()=>K,buildSite:()=>je,buildSpacingScale:()=>ze,buildTypeScale:()=>Z,contrastRatio:()=>k,formatHex:()=>E,formatOklch:()=>W,parseColor:()=>A,rgbToOklch:()=>B,serialise:()=>Ie});var $=(e,r,t)=>Math.min(t,Math.max(r,e)),g=(e,r=4)=>{let t=10**r;return Math.round((e+Number.EPSILON)*t)/t},F=e=>e<=.04045?e/12.92:((e+.055)/1.055)**2.4,de=e=>e<=.0031308?e*12.92:1.055*e**.4166666666666667-.055,$e={transparent:"#00000000",black:"#000000",white:"#ffffff",silver:"#c0c0c0",gray:"#808080",grey:"#808080",red:"#ff0000",maroon:"#800000",orange:"#ffa500",gold:"#ffd700",yellow:"#ffff00",olive:"#808000",lime:"#00ff00",green:"#008000",teal:"#008080",aqua:"#00ffff",cyan:"#00ffff",blue:"#0000ff",navy:"#000080",purple:"#800080",magenta:"#ff00ff",fuchsia:"#ff00ff",pink:"#ffc0cb",brown:"#a52a2a",rebeccapurple:"#663399",slateblue:"#6a5acd",tomato:"#ff6347",indigo:"#4b0082",violet:"#ee82ee",crimson:"#dc143c",coral:"#ff7f50",salmon:"#fa8072",khaki:"#f0e68c",beige:"#f5f5dc",ivory:"#fffff0",lavender:"#e6e6fa",turquoise:"#40e0d0",skyblue:"#87ceeb",steelblue:"#4682b4",charcoal:"#36454f"},me=e=>{let r=e.replace(/^#/,"");if((r.length===3||r.length===4)&&(r=r.split("").map(o=>o+o).join("")),!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(r))throw new Error(`Invalid hex colour: "${e}"`);let t=o=>parseInt(r.slice(o,o+2),16)/255,n={r:t(0),g:t(2),b:t(4)};return r.length===8&&(n.a=t(6)),n},P=(e,r=1)=>{let t=e.trim();return t.endsWith("%")?parseFloat(t)/100*r:t.endsWith("deg")?parseFloat(t):parseFloat(t)*1};function A(e){let r=e.trim().toLowerCase();if(!r)throw new Error("Empty colour");if(r.startsWith("#"))return me(r);if($e[r])return me($e[r]);let t=r.match(/^([a-z]+)\(([^)]+)\)$/);if(!t){if(/^[0-9a-f]{3,8}$/i.test(r))return me(r);throw new Error(`Cannot parse colour: "${e}"`)}let n=t[1],s=t[2].replace(/\//g," ").replace(/,/g," ").replace(/\s+/g," ").trim().split(" ").filter(Boolean);if(n==="rgb"||n==="rgba"){let[i,l,a,m]=s;if(i===void 0||l===void 0||a===void 0)throw new Error(`Invalid rgb() colour: "${e}"`);let c=f=>f.endsWith("%")?parseFloat(f)/100:parseFloat(f)/255,p={r:c(i),g:c(l),b:c(a)};return m!==void 0&&(p.a=P(m)),p}if(n==="hsl"||n==="hsla"){let[i,l,a,m]=s;if(i===void 0||l===void 0||a===void 0)throw new Error(`Invalid hsl() colour: "${e}"`);let c=Ze(parseFloat(i),parseFloat(l)/100,parseFloat(a)/100);return m!==void 0&&(c.a=P(m)),c}if(n==="oklch"){let[i,l,a,m]=s;if(i===void 0||l===void 0||a===void 0)throw new Error(`Invalid oklch() colour: "${e}"`);let c={l:P(i),c:parseFloat(l),h:parseFloat(a)},p=V(c);return m!==void 0&&(p.a=P(m)),p}if(n==="oklab"){let[i,l,a,m]=s;if(i===void 0||l===void 0||a===void 0)throw new Error(`Invalid oklab() colour: "${e}"`);let c=ge({l:P(i),a:parseFloat(l),b:parseFloat(a)});return m!==void 0&&(c.a=P(m)),c}throw new Error(`Unsupported colour function: "${n}"`)}function Ze(e,r,t){let n=(e%360+360)%360/360;if(r===0)return{r:t,g:t,b:t};let o=t<.5?t*(1+r):t+r-t*r,s=2*t-o,i=l=>{let a=l;return a<0&&(a+=1),a>1&&(a-=1),a<1/6?s+(o-s)*6*a:a<1/2?o:a<2/3?s+(o-s)*(2/3-a)*6:s};return{r:i(n+1/3),g:i(n),b:i(n-1/3)}}function ue(e){let r=F($(e.r,0,1)),t=F($(e.g,0,1)),n=F($(e.b,0,1)),o=Math.cbrt(.4122214708*r+.5363325363*t+.0514459929*n),s=Math.cbrt(.2119034982*r+.6806995451*t+.1073969566*n),i=Math.cbrt(.0883024619*r+.2817188376*t+.6299787005*n);return{l:.2104542553*o+.793617785*s-.0040720468*i,a:1.9779984951*o-2.428592205*s+.4505937099*i,b:.0259040371*o+.7827717662*s-.808675766*i}}function ge(e){let r=(e.l+.3963377774*e.a+.2158037573*e.b)**3,t=(e.l-.1055613458*e.a-.0638541728*e.b)**3,n=(e.l-.0894841775*e.a-1.291485548*e.b)**3,o={r:4.0767416621*r-3.3077115913*t+.2309699292*n,g:-1.2684380046*r+2.6097574011*t-.3413193965*n,b:-.0041960863*r-.7034186147*t+1.707614701*n};return{r:de(o.r),g:de(o.g),b:de(o.b)}}function B(e){let r=ue(e),t=Math.sqrt(r.a**2+r.b**2),n=Math.atan2(r.b,r.a)*180/Math.PI;n<0&&(n+=360);let o={l:r.l,c:t,h:n};return e.a!==void 0&&(o.a=e.a),o}function Ae(e){let r=e.h*Math.PI/180;return{l:e.l,a:e.c*Math.cos(r),b:e.c*Math.sin(r)}}function V(e){let r=ge(Ae(e)),t={r:$(r.r,0,1),g:$(r.g,0,1),b:$(r.b,0,1)};return e.a!==void 0&&(t.a=e.a),t}function Se(e,r=5e-4){let t=ge(Ae(e)),n=r;return[t.r,t.g,t.b].every(o=>o>=-n&&o<=1+n)}function fe(e){let r={l:$(e.l,0,1),c:Math.max(0,e.c),h:(e.h%360+360)%360};if(e.a!==void 0&&(r.a=e.a),Se(r))return{color:r,clipped:!1};let t=0,n=r.c;for(let o=0;o<28;o+=1){let s=(t+n)/2;Se({...r,c:s})?t=s:n=s}return{color:{...r,c:t},clipped:!0}}var Y=e=>Math.round($(e,0,1)*255).toString(16).padStart(2,"0");function E(e){let r=`#${Y(e.r)}${Y(e.g)}${Y(e.b)}`;return e.a!==void 0&&e.a<1?`${r}${Y(e.a)}`:r}function W(e){let r=g(e.l*100,1),t=g(e.c,4),n=g(e.h,1);return`oklch(${r}% ${t} ${n})`}function Te(e){let r=F($(e.r,0,1)),t=F($(e.g,0,1)),n=F($(e.b,0,1));return .2126*r+.7152*t+.0722*n}function k(e,r){let t=Te(e),n=Te(r),[o,s]=t>=n?[t,n]:[n,t];return(o+.05)/(s+.05)}function Re(e){let r=.2126729*$(e.r,0,1)**2.4+.7151522*$(e.g,0,1)**2.4+.072175*$(e.b,0,1)**2.4;return r<.022?r+(.022-r)**1.414:r}function X(e,r){let t=Re(e),n=Re(r);if(Math.abs(n-t)<5e-4)return 0;let o;if(n>t){let s=(n**.56-t**.57)*1.14;o=s<.1?0:s-.027}else{let s=(n**.65-t**.62)*1.14;o=s>-.1?0:s+.027}return g(o*100,1)}function Me(e){let r=g(e,2),t={normal:{aa:r>=4.5,aaa:r>=7},large:{aa:r>=3,aaa:r>=4.5},nonText:r>=3},n="fail";return t.normal.aaa?n="AAA":t.normal.aa?n="AA":t.large.aa&&(n="AA-large"),{ratio:r,...t,best:n}}function Oe(e,r){let t=ue(e),n=ue(r);return g(Math.sqrt((t.l-n.l)**2+(t.a-n.a)**2+(t.b-n.b)**2)*100,2)}function Ce(e,r,t=4.5){let n=B(e),o=k(e,r);if(o>=t)return{color:e,lch:n,ratio:g(o,2),deltaE:0,direction:"none"};let s=m=>fe({l:m,c:n.c,h:n.h}).color,i=.002;for(let m=1;m<=500;m+=1)for(let c of["darker","lighter"]){let p=c==="darker"?n.l-m*i:n.l+m*i;if(p<0||p>1)continue;let f=s(p),h=V(f),x=k(h,r);if(x>=t)return{color:h,lch:f,ratio:g(x,2),deltaE:Oe(e,h),direction:c}}let l=[s(0),s(1)].map(m=>{let c=V(m);return{lch:m,rgb:c,ratio:k(c,r)}}),a=l[0].ratio>=l[1].ratio?l[0]:l[1];return{color:a.rgb,lch:a.lch,ratio:g(a.ratio,2),deltaE:Oe(e,a.rgb),direction:a.lch.l<n.l?"darker":"lighter"}}var L=[50,100,200,300,400,500,600,700,800,900,950],Qe={50:.9715,100:.9445,200:.8855,300:.8125,400:.7265,500:.6385,600:.5545,700:.4745,800:.3975,900:.3245,950:.2465},et={50:.16,100:.27,200:.45,300:.67,400:.86,500:1,600:.97,700:.88,800:.76,900:.63,950:.5};function K(e,r={}){let t=B(A(e)),n=r.chroma??Math.max(t.c,.012),o=t.h+(r.hueShift??0),s=r.hueDrift??0,i={};for(let l of L){let a=Qe[l],m={l:a,c:Math.max(0,n*et[l]),h:((o+s*(.62-a)*10)%360+360)%360},c=fe(m).color,p=V(c);i[l]={stop:l,hex:E(p),oklch:W(c),lch:c,rgb:p,onWhite:g(k(p,{r:1,g:1,b:1}),2),onBlack:g(k(p,{r:0,g:0,b:0}),2)}}return i}var Be=["monochrome","analogous","complementary","split-complementary","triadic","tetradic"],xe={monochrome:[0],analogous:[-30,0,30],complementary:[0,180],"split-complementary":[0,150,210],triadic:[0,120,240],tetradic:[0,90,180,270]},he=4.5,be=7;function tt(e,r,t,n,o){if(k(e[r].rgb,t)>=n)return r;let s=L.slice(),i=s.indexOf(r),l=o==="darker"?s.slice(i+1):s.slice(0,i).reverse();for(let a of l)if(k(e[a].rgb,t)>=n)return a;return o==="darker"?950:50}function U(e){let r=e.scheme??"analogous",t=e.mode??"light",n=e.enforce??"AA",o=n==="AAA"?be:n==="AA"?he:0,s=e.saturation??1,i=[],l=B(A(e.seed)),a=Math.max(l.c*s,.004),m=xe[r],c={};c.brand=K(e.seed,{chroma:a,hueDrift:.6});let p=["accent","accent-2","accent-3"];m.filter(u=>u!==0).forEach((u,v)=>{let O=p[v]??`hue-${v}`;c[O]=K(e.seed,{chroma:a,hueShift:u,hueDrift:.6})});let f=Math.max(.004,Math.min(a*.12,.02)*s),h=e.neutralSeed??E(V({l:l.l,c:Math.max(f,.008),h:l.h}));c.neutral=K(h,{chroma:f});for(let[u,v]of Object.entries(e.extraSeeds??{})){let O=B(A(v));c[u]=K(v,{chroma:Math.max(O.c*s,.004),hueDrift:.3})}let x=c.brand,w=c.neutral,C=t==="light"?50:950,T=w[C].rgb,D=t==="light"?100:900,G=(u,v,O,S=o)=>{if(n==="none"||S===0)return v;let z=tt(u,v,T,S,O);return k(u[z].rgb,T)<S&&i.push(`${u[v].hex} cannot reach ${S}:1 against ${E(T)} without leaving the ramp`),z},d=t==="light"?"darker":"lighter",b=G(w,t==="light"?900:50,d),R=G(w,t==="light"?600:400,d),N=G(w,500,d,3),te=G(w,t==="light"?400:600,d,3),j=[],Pe=(u,v,O)=>{let S=A(O);j.push({role:u,name:v,hex:E(S),oklch:W(B(S)),source:"literal"})},M=(u,v,O,S,z=`${O}-${S}`)=>{let I=c[O][S];j.push({role:u,name:v,hex:I.hex,oklch:I.oklch,source:z})};M("bg","--color-bg","neutral",C),M("bg-subtle","--color-bg-subtle","neutral",t==="light"?100:900),t==="light"?Pe("surface","--color-surface","#ffffff"):M("surface","--color-surface","neutral",900),M("border","--color-border","neutral",t==="light"?200:700),M("border-strong","--color-border-strong","neutral",te),M("text","--color-text","neutral",b),M("text-muted","--color-text-muted","neutral",R),M("text-subtle","--color-text-subtle","neutral",N);let re=n==="AAA"?be:n==="AA"?he:4.5,ne={r:1,g:1,b:1},ae=w[t==="light"?950:50].rgb,ve=u=>Math.max(k(ne,u),k(ae,u)),q=t==="light"?600:400,Fe=t==="light"?[700,800,900,950]:[300,200,100,50];if(n!=="none"&&ve(c.brand[q].rgb)<re){for(let u of Fe)if(ve(c.brand[u].rgb)>=re){q=u;break}}let Ve=t==="light"?L[L.indexOf(q)+1]??950:L[L.indexOf(q)-1]??50;M("primary","--color-primary","brand",q),M("primary-hover","--color-primary-hover","brand",Ve);for(let[u,v]of Object.entries(c))u==="brand"||u==="neutral"||M(u,`--color-${u}`,u,t==="light"?600:400);let oe=c.brand[q].rgb,We=k(ne,oe)>=k(ae,oe)?ne:ae,se=Ce(We,oe,re);j.push({role:"on-primary",name:"--color-on-primary",hex:E(se.color),oklch:W(se.lch),source:se.direction==="none"?`brand-${t==="light"?600:400}`:"contrast-adjusted"});let ke=Object.fromEntries(j.map(u=>[u.role,u])),ie=[],H=(u,v,O,S)=>{let z=ke[v],I=ke[O];if(!z||!I)return;let we=A(z.hex),ye=A(I.hex),ce=g(k(we,ye),2),Ke=Me(ce);ie.push({pair:u,foreground:z.hex,background:I.hex,ratio:ce,apca:X(we,ye),best:Ke.best,target:`${S}:1`,pass:ce>=S})},le=n==="AAA"?be:he;H("text on bg","text","bg",le),H("muted text on bg","text-muted","bg",le),H("subtle text on bg (tertiary)","text-subtle","bg",3),H("text on surface","text","surface",le),H("primary on bg","primary","bg",3),H("on-primary on primary","on-primary","primary",4.5),H("border on bg","border-strong","bg",3);for(let u of ie)u.pass||(u.note=u.pair.startsWith("border")||u.pair==="primary on bg"?"Non-text contrast needs 3:1; consider a darker border tone.":"Text contrast below target; darken/lighten the role or raise `enforce`.");return{ramps:c,scheme:r,mode:t,semantic:j,audit:ie,warnings:i}}var rt={"minor-second":1.067,"major-second":1.125,"minor-third":1.2,"major-third":1.25,"perfect-fourth":1.333,"augmented-fourth":1.414,"perfect-fifth":1.5,"golden-ratio":1.618},nt={linear:1,"minor-third":1.2,"major-third":1.25,"perfect-fourth":1.333,"perfect-fifth":1.5,"golden-ratio":1.618},Ge=e=>g(e,2),J=e=>g(e/16,4),Ee=["xs","sm"],at=["lg","xl","2xl","3xl","4xl","5xl","6xl","7xl"];function ot(e){return e===0?"base":e<0?Ee[Ee.length+e]??`xs${Math.abs(e)}`:at[e-1]??`xl${e}`}function st(e){return e>=40?"display":e>=28?"heading":e>=20?"subheading":e>=17?"body-large":e>=14.5?"body":e>=12.5?"caption":"legal"}function it(e){let r=[[12,1.6],[14,1.6],[16,1.55],[18,1.5],[20,1.45],[24,1.35],[30,1.28],[36,1.2],[48,1.15],[64,1.1],[999,1.05]];for(let[t,n]of r)if(e<=t)return g(n,3);return 1.05}function lt(e){return e>=64?"-0.024em":e>=48?"-0.02em":e>=36?"-0.016em":e>=28?"-0.012em":e>=22?"-0.008em":e>=18?"-0.004em":e>=15?"0":"0.008em"}function ct(e,r,t,n){let o=(r-e)/(n-t),s=e-o*t,i=g(o*100,4),l=g(s/16,4),a=g(e/16,4),m=g(r/16,4);return`clamp(${a}rem, ${l}rem + ${i}vw, ${m}rem)`}function Z(e={}){let r=e.baseSize??16,t=e.ratio??"major-third",n=typeof t=="number"?t:rt[t],o=Math.max(0,e.below??2),s=Math.max(0,e.above??5),i=e.fluid??!0,l=e.minViewport??360,a=e.maxViewport??1280,m=e.fluidFloor??.8,c=e.prefix??"font-size",p=[];for(let h=-o;h<=s;h+=1){let x=Ge(r*n**h),w=ot(h),C=i?ct(x*m,x,l,a):void 0,T={step:h,token:w,role:st(x),px:x,rem:J(x),lineHeight:it(x),letterSpacing:lt(x),css:`--${c}-${w}`};C?(T.fluid=C,T.css=`--${c}-${w}: ${C};`):T.css=`--${c}-${w}: ${J(x)}rem;`,p.push(T)}let f=[":root {",...p.map(h=>`  ${h.css}`),...p.map(h=>`  --line-height-${h.token}: ${h.lineHeight};`),...p.map(h=>`  --tracking-${h.token}: ${h.letterSpacing};`),"}"].join(`
`);return{baseSize:r,ratio:g(n,4),ratioName:typeof t=="string"?t:"custom",steps:p,css:f,minViewport:l,maxViewport:a}}function ze(e={}){let r=e.base??4,t=e.ratio??"perfect-fourth",n=typeof t=="number"?t:nt[t],o=Math.max(1,e.steps??10),s=e.snap??0,i=e.prefix??"space",l=[0];for(let p=0;p<o;p+=1)l.push(r*n**p);let a=l;s>0&&(a=l.map((p,f)=>f===0?0:Math.max(s,Math.round(p/s)*s)));for(let p=1;p<a.length;p+=1){let f=a[p-1];a[p]<=f&&p>1&&(a[p]=g(f+(s>0?s:1),2))}let m=a.map((p,f)=>({step:f,token:String(f),px:Ge(p),rem:J(p),css:`--${i}-${f}: ${J(p)}rem;`})),c=[":root {",...m.map(p=>`  ${p.css}`),"}"].join(`
`);return{base:r,ratio:g(n,4),ratioName:typeof t=="string"?t:"custom",snap:s,steps:m,css:c}}var Le=["dusk","dawn","studio","mineral","noir"],y=e=>e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");function pt(e){switch(e){case"dawn":return{glowA:"34%",glowB:"78%",glowC:"56%",veil:"0.62",grain:.05,tilt:6};case"studio":return{glowA:"18%",glowB:"62%",glowC:"40%",veil:"0.8",grain:.04,tilt:4};case"mineral":return{glowA:"46%",glowB:"88%",glowC:"22%",veil:"0.9",grain:.06,tilt:3};case"noir":return{glowA:"12%",glowB:"36%",glowC:"18%",veil:"0.97",grain:.08,tilt:8};default:return{glowA:"22%",glowB:"58%",glowC:"34%",veil:"0.86",grain:.05,tilt:7}}}var Q={underline:'<svg class="scrawl scrawl-underline" viewBox="0 0 220 18" fill="none" aria-hidden="true"><path d="M3 12.5c34-6.2 68-8.4 103-7.4 34 .9 71 4.6 111 9.1" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>',circle:'<svg class="scrawl scrawl-circle" viewBox="0 0 240 120" fill="none" aria-hidden="true"><path d="M118 8c46-2 108 16 114 48 6 33-46 56-104 56S8 92 10 62C12 33 68 10 122 9c18 0 34 2 48 5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',arrow:'<svg class="scrawl scrawl-arrow" viewBox="0 0 120 90" fill="none" aria-hidden="true"><path d="M8 12c26 4 52 18 70 40 6 8 11 17 14 27" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M78 66c6 6 12 11 19 15 3-9 5-17 5-26" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',star:'<svg class="scrawl scrawl-star" viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M20 3v34M5 12l30 16M35 12L5 28" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'};function dt(e,r,t){let n=t[r%t.length],o=t[(r+2)%t.length],s=t[(r+4)%t.length];return`<div class="tile" data-tilt>
      <div class="tile-art" style="--h:${(e+r*26)%360}deg;--a:${n};--b:${o};--c:${s}">
        <span class="tile-blob"></span>
        <span class="tile-blob b2"></span>
        <span class="tile-sheen"></span>
      </div>
      <div class="tile-meta"><span>Case study</span><strong>${String(r+1).padStart(2,"0")}</strong></div>
    </div>`}function je(e){let r=e.mood??"dusk",t=pt(r),n=e.scribbles??!0,o={work:!0,story:!0,quote:!0,cta:!0,...e.sections},s=U({seed:e.seed,scheme:"analogous",mode:"dark",enforce:"AA"}),i=Z({baseSize:17,ratio:"perfect-fourth",below:1,above:4,fluid:!0}),l=b=>s.semantic.find(R=>R.role===b)?.hex??"#ffffff",a=s.ramps.brand,m=Math.round(B(A(e.seed)).h),c=[a[500].hex,a[300].hex,a[700].hex,s.ramps.accent?.[400].hex??a[400].hex,a[200].hex,a[600].hex],p=A(l("bg")),f=E(p),h=Object.fromEntries(i.steps.map(b=>[b.token,b.fluid??`${b.rem}rem`])),x=`<header class="nav">
    <div class="nav-inner glass">
      <a class="brand" href="#top"><span class="brand-mark" aria-hidden="true"></span>${y(e.brand)}</a>
      <nav class="nav-links" aria-label="Sections">
        ${o.work?'<a href="#work">Work</a>':""}
        ${o.story?'<a href="#story">Studio</a>':""}
        <a href="#contact">Contact</a>
      </nav>
      <a class="btn btn-small" href="#contact">${y(e.ctaLabel??"Start a project")}</a>
    </div>
  </header>`,w=`<section class="hero" id="top">
      <div class="hero-copy">
        <p class="eyebrow reveal">
          <span class="eyebrow-dot"></span>${y(r)} edition \xB7 est. 2026
        </p>
        <h1 class="reveal" style="--d:60ms">
          <span class="ink">${y(e.brand)}</span>
          <span class="script">${y(e.tagline)}<span class="underline-wrap">${n?Q.underline:""}</span></span>
        </h1>
        <p class="lede reveal" style="--d:140ms">
          A small studio working in glass, light and slow motion. We build brand worlds that feel
          handmade \u2014 then make them fast, accessible and unmistakably yours.
        </p>
        <div class="cta-row reveal" style="--d:220ms">
          <a class="btn" href="#contact">${y(e.ctaLabel??"Start a project")}<span class="btn-shine" aria-hidden="true"></span></a>
          <a class="btn btn-ghost" href="#work">See the work${n?Q.arrow:""}</a>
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
    </section>`,C=`<div class="marquee" aria-hidden="true">
      <div class="marquee-track">
        ${Array.from({length:2}).map(()=>"<span>art direction</span><em>\u2726</em><span>glass interfaces</span><em>\u2726</em><span>brand systems</span><em>\u2726</em><span>motion</span><em>\u2726</em><span>type design</span><em>\u2726</em>").join("")}
      </div>
    </div>`,T=o.work?`<section class="section" id="work">
      <div class="section-head">
        <p class="eyebrow reveal"><span class="eyebrow-dot"></span>Selected work</p>
        <h2 class="reveal" style="--d:60ms">Objects, interfaces, and the light between them</h2>
      </div>
      <div class="work-grid">
        ${c.slice(0,4).map((b,R)=>dt(m,R,c)).join(`
`)}
      </div>
    </section>`:"",D=o.story?`<section class="section split" id="story">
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
        ${n?'<span class="story-note">hand-finished<svg viewBox="0 0 120 60" fill="none" aria-hidden="true"><path d="M4 40c18-16 38-24 62-25 8 0 14 1 20 3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span>':""}
      </div>
    </section>`:"",G=o.quote?`<section class="section quote-section">
      <blockquote class="quote glass reveal">
        <p>\u201CThey gave us a system, not a skin. Two years on we're still shipping from it.\u201D</p>
        <footer><span class="avatar" aria-hidden="true"></span><span><strong>Ada Marlowe</strong><small>Founder, Ninefold</small></span></footer>
        ${n?Q.circle:""}
      </blockquote>
    </section>`:"",d=o.cta?`<section class="section cta-section" id="contact">
      <div class="cta-panel glass reveal">
        <div class="cta-glow" aria-hidden="true"></div>
        <h2>Let's make something worth keeping</h2>
        <p>Tell us what you're building. We reply within two working days.</p>
        <form class="cta-form" onsubmit="event.preventDefault();this.classList.add('sent');this.querySelector('button').textContent='Thank you';">
          <label class="visually-hidden" for="email">Email</label>
          <input id="email" type="email" placeholder="you@studio.com" required>
          <button type="submit" class="btn">${y(e.ctaLabel??"Start a project")}</button>
        </form>
        <p class="cta-small">${y(e.email??"hello@"+e.brand.toLowerCase().replace(/[^a-z0-9]+/g,"")+".studio")}</p>
        ${n?Q.star:""}
      </div>
    </section>`:"";return`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="vitrine">
<title>${y(e.brand)} \u2014 ${y(e.tagline)}</title>
<meta name="description" content="${y(e.tagline)}. ${y(e.brand)} is a design studio working in glass, light and slow motion.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
<style>
  *, *::before, *::after { box-sizing: border-box; }
  :root {
    --bg: ${f};
    --ink: ${l("text")};
    --muted: ${l("text-muted")};
    --primary: ${l("primary")};
    --accent: ${s.ramps.accent?.[400].hex??l("primary")};
    --glass-tint: color-mix(in oklab, ${a[200].hex} 22%, transparent);
    --glass-line: color-mix(in oklab, ${a[100].hex} 34%, transparent);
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
      radial-gradient(38% 34% at ${t.glowA} 14%, color-mix(in oklab, ${a[400].hex} 46%, transparent), transparent 64%),
      radial-gradient(32% 38% at ${t.glowB} 74%, color-mix(in oklab, ${a[600].hex} 38%, transparent), transparent 66%),
      radial-gradient(26% 24% at ${t.glowC} 94%, color-mix(in oklab, ${s.ramps.accent?.[300].hex??a[300].hex} 30%, transparent), transparent 68%),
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
    background: conic-gradient(from 210deg, ${a[300].hex}, ${a[500].hex}, ${a[200].hex}, ${a[300].hex});
    box-shadow: inset 0 1px 2px rgb(255 255 255 / .5), 0 4px 14px -4px ${a[500].hex};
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
    color: ${f}; font: inherit; font-weight: 500; font-size: .95rem; cursor: pointer;
    overflow: hidden; isolation: isolate;
    box-shadow: 0 18px 40px -22px rgb(255 255 255 / .6), inset 0 1px 0 rgb(255 255 255 / .9);
    transition: transform .5s var(--ease), box-shadow .5s var(--ease);
  }
  .btn:hover { transform: translateY(-2px); box-shadow: 0 26px 50px -24px ${a[200].hex}; }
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
  .btn-ghost:hover { box-shadow: inset 0 1px 0 rgb(255 255 255 / .24), 0 18px 40px -26px ${a[300].hex}; }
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
  .ink { display: block; background: linear-gradient(96deg, var(--ink) 12%, color-mix(in oklab, ${a[100].hex} 78%, var(--ink)) 52%, ${a[200].hex} 96%); -webkit-background-clip: text; background-clip: text; color: transparent; }
  .script { display: block; font-style: italic; font-size: .74em; color: color-mix(in oklab, ${a[200].hex} 82%, var(--ink)); position: relative; }
  .underline-wrap { position: absolute; left: 0; right: 8%; bottom: -14px; color: ${a[300].hex}; }
  .scrawl { overflow: visible; display: block; }
  .scrawl-underline { width: 100%; height: 18px; }
  .scrawl-underline path { stroke-dasharray: 340; stroke-dashoffset: 340; animation: draw 1.5s var(--ease) .55s forwards; }
  @keyframes draw { to { stroke-dashoffset: 0; } }
  .lede { color: var(--muted); max-width: 46ch; margin: 0 0 32px; font-size: 1.02rem; }
  .cta-row { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
  .cta-row .scrawl-arrow { width: 46px; height: 34px; color: ${a[300].hex}; margin-left: 2px; animation: nudge 4s ease-in-out infinite; }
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
    background: radial-gradient(circle at 40% 40%, ${a[300].hex}, transparent 62%);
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
    background: linear-gradient(140deg, ${a[200].hex}, ${a[600].hex});
    filter: blur(.5px); opacity: .85; animation: morph 16s ease-in-out infinite;
  }
  @keyframes morph {
    0%, 100% { border-radius: 62% 38% 44% 56% / 48% 52% 48% 52%; transform: rotate(0) scale(1); }
    50% { border-radius: 42% 58% 63% 37% / 55% 44% 56% 45%; transform: rotate(8deg) scale(1.05); }
  }
  .pane-ring {
    position: absolute; inset: 14%; border-radius: 50%;
    background: conic-gradient(from 120deg, transparent, ${a[100].hex}, transparent 62%);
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
  .orb { position: absolute; width: 58%; aspect-ratio: 1; left: 8%; top: 12%; border-radius: 50%; background: radial-gradient(circle at 34% 30%, rgb(255 255 255 / .8), ${a[300].hex} 42%, ${a[700].hex}); filter: blur(.4px); box-shadow: 0 30px 70px -30px ${a[500].hex}; animation: bob 9s ease-in-out infinite; }
  .orb-2 { width: 34%; left: 54%; top: 46%; background: radial-gradient(circle at 30% 30%, rgb(255 255 255 / .9), ${s.ramps.accent?.[300].hex??a[200].hex} 46%, ${a[600].hex}); animation-duration: 12s; animation-direction: reverse; }
  .story-grid { position: absolute; inset: 0; background: repeating-linear-gradient(0deg, rgb(255 255 255 / .07) 0 1px, transparent 1px 34px), repeating-linear-gradient(90deg, rgb(255 255 255 / .07) 0 1px, transparent 1px 34px); mask: radial-gradient(circle at 50% 50%, #000 30%, transparent 74%); -webkit-mask: radial-gradient(circle at 50% 50%, #000 30%, transparent 74%); }
  .story-note { position: absolute; right: 22px; bottom: 18px; font-family: var(--serif); font-style: italic; font-size: 1rem; color: var(--muted); }
  .story-note svg { display: block; width: 92px; height: 44px; color: ${a[300].hex}; }

  /* quote */
  .quote-section { padding-top: 0; }
  .quote { margin: 0; padding: clamp(28px, 5vw, 62px); position: relative; overflow: hidden; }
  .quote p { font-family: var(--serif); font-size: clamp(1.5rem, 3.4vw, 2.5rem); line-height: 1.15; margin: 0 0 26px; max-width: 26ch; }
  .quote footer { display: flex; align-items: center; gap: 12px; font-size: .88rem; }
  .quote footer small { display: block; color: var(--muted); font-size: .78rem; }
  .avatar { width: 38px; height: 38px; border-radius: 50%; background: conic-gradient(from 40deg, ${a[200].hex}, ${a[500].hex}, ${a[100].hex}); box-shadow: inset 0 1px 2px rgb(255 255 255 / .6); }
  .scrawl-circle { position: absolute; right: -4%; top: 12%; width: 42%; color: color-mix(in oklab, ${a[300].hex} 70%, transparent); opacity: .55; }
  .scrawl-circle path { stroke-dasharray: 700; stroke-dashoffset: 700; animation: draw 2.4s var(--ease) forwards; animation-timeline: view(); animation-range: entry 20% cover 40%; }

  /* cta */
  .cta-section { padding-bottom: clamp(64px, 9vw, 120px); }
  .cta-panel { padding: clamp(32px, 6vw, 70px); text-align: center; position: relative; overflow: hidden; }
  .cta-panel h2 { margin-bottom: 12px; }
  .cta-panel p { color: var(--muted); margin: 0 auto 28px; max-width: 44ch; }
  .cta-glow { position: absolute; inset: -40% -10%; background: radial-gradient(circle at 50% 40%, color-mix(in oklab, ${a[400].hex} 62%, transparent), transparent 62%); filter: blur(30px); z-index: -1; animation: breathe 11s ease-in-out infinite; }
  .cta-form { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; margin-bottom: 16px; }
  .cta-form input {
    font: inherit; color: var(--ink); padding: 13px 20px; border-radius: 999px; min-width: min(320px, 100%);
    background: rgb(255 255 255 / .07); border: 1px solid var(--glass-line); outline: none;
    transition: border-color .3s var(--ease), background .3s var(--ease);
  }
  .cta-form input::placeholder { color: color-mix(in oklab, var(--muted) 90%, transparent); }
  .cta-form input:focus { border-color: color-mix(in oklab, ${a[200].hex} 70%, transparent); background: rgb(255 255 255 / .12); }
  .cta-form.sent input { opacity: .5; }
  .cta-small { font-size: .8rem; color: var(--muted); margin: 0; }
  .scrawl-star { width: 30px; height: 30px; color: ${a[300].hex}; position: absolute; right: 8%; top: 12%; animation: spin 26s linear infinite; }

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
<body data-mood="${y(r)}">
<div class="atmosphere" aria-hidden="true"></div>

${x}

<main>
  ${w}
  ${C}
  ${T}
  ${D}
  ${G}
  ${d}
</main>

<footer class="site-footer">
  <div class="shell footer-inner">
    <span>\xA9 ${new Date().getFullYear()} ${y(e.brand)} \u2014 ${y(r)} edition</span>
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
`}var mt={sm:640,md:768,lg:1024,xl:1280},ut={base:4,sm:8,md:8,lg:12,xl:12};function He(e,r,t,n){let o=(r-e)/(n-t);return g(e-o*t,2)}function Ne(e={}){let r=e.columns??12,t=e.maxWidth??1280,n=e.gutter??24,o=e.margin??24,s=e.minViewport??360,i=e.maxViewport??1280,l=e.breakpoints??mt,a=e.responsive??ut,m=Object.entries(l).sort((b,R)=>b[1]-R[1]),c=Math.max(8,Math.round(n*.5)),p=Math.max(12,Math.round(o*.75)),f=He(c,n,s,i),h=He(p,o,s,i),x=g((n-c)/(i-s)*100,3),w=g((o-p)/(i-s)*100,3),C=e.flush?`${n}px`:`clamp(${c}px, ${f}px + ${x}vw, ${n}px)`,T=e.flush?"0px":`clamp(${p}px, ${h}px + ${w}vw, ${o}px)`,D=(b,R,N)=>{let te=Math.min(t,Math.max(R,s))-2*o,j=N>0?(te-(N-1)*n)/N:0;return{name:b,minWidth:R,columns:N,gutter:n,margin:o,containerMax:t,columnWidth:g(j,2)}},G=[D("base",0,a.base??4),...m.map(([b,R])=>D(b,R,a[b]??r))],d=[];d.push(":root {"),d.push(`  --grid-columns: ${a.base??4};`),d.push(`  --grid-gutter: ${C};`),d.push(`  --grid-margin: ${T};`),d.push(`  --container-max: ${t}px;`),d.push("}"),d.push(""),d.push(".container {"),d.push("  width: 100%;"),d.push("  margin-inline: auto;"),d.push("  max-width: min(var(--container-max), 100%);"),d.push("  padding-inline: var(--grid-margin);"),d.push("}"),d.push(""),d.push(".grid {"),d.push("  display: grid;"),d.push("  grid-template-columns: repeat(var(--grid-columns), minmax(0, 1fr));"),d.push("  gap: var(--grid-gutter);"),d.push("}"),d.push(""),d.push(".grid-auto {"),d.push("  display: grid;"),d.push("  grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr));"),d.push("  gap: var(--grid-gutter);"),d.push("}"),d.push(""),d.push(".span-full { grid-column: 1 / -1; }"),d.push(".span-half { grid-column: span calc(var(--grid-columns) / 2); }"),d.push(".span-two-thirds { grid-column: span calc(var(--grid-columns) * 2 / 3); }"),d.push(".span-third { grid-column: span calc(var(--grid-columns) / 3); }");for(let b of G.slice(1))d.push(""),d.push(`@media (min-width: ${b.minWidth}px) {`),d.push(`  :root { --grid-columns: ${b.columns}; }`),d.push("}");return{columns:r,maxWidth:t,breakpoints:G,css:d.join(`
`)}}var ee=e=>e.replace(/^--/,"");function qe(e,r,t="  "){return`${e} {
${r.map(n=>t+n).join(`
`)}
}`}function gt(e){let{colors:r,type:t,space:n,darkColors:o,gridCss:s}=e,i=["color-scheme: light dark;"];for(let a of r)i.push(`${a.name}: ${a.hex}; /* ${a.oklch} */`);if(t)for(let a of t.steps)i.push(`--font-size-${a.token}: ${a.fluid??`${a.rem}rem`};`),i.push(`--line-height-${a.token}: ${a.lineHeight};`),i.push(`--tracking-${a.token}: ${a.letterSpacing};`);if(n)for(let a of n.steps)i.push(`--space-${a.token}: ${a.rem}rem;`);let l=[qe(":root",i)];return o?.length&&l.push(["@media (prefers-color-scheme: dark) {",qe(":root",o.map(a=>`${a.name}: ${a.hex}; /* ${a.oklch} */`),"    "),"}"].join(`
`)),s&&l.push(s),l.join(`

`).trimEnd()+`
`}function ft(e){let r=["// generated by designkit-mcp"];for(let t of e.colors)r.push(`$color-${ee(t.name).replace(/^color-/,"")}: ${t.hex};`);if(e.type)for(let t of e.type.steps)r.push(`$font-size-${t.token}: ${t.rem}rem;`),r.push(`$line-height-${t.token}: ${t.lineHeight};`);if(e.space)for(let t of e.space.steps)r.push(`$space-${t.token}: ${t.rem}rem;`);return r.join(`
`)+`
`}function _(e,r,t,n){let o=e;for(let i of r.slice(0,-1))(typeof o[i]!="object"||o[i]===null)&&(o[i]={}),o=o[i];let s=r[r.length-1];o[s]={$value:t,$type:n}}function ht(e){let r={};for(let t of e.colors){let n=ee(t.name).replace(/^color-/,"").split("-");_(r,n,{colorSpace:"srgb",components:bt(t.hex),alpha:1},"color")}if(e.type)for(let t of e.type.steps)_(r,["font","size",t.token],{value:t.rem,unit:"rem"},"dimension"),_(r,["font","lineHeight",t.token],t.lineHeight,"number"),_(r,["font","letterSpacing",t.token],parseFloat(t.letterSpacing),"dimension");if(e.space)for(let t of e.space.steps)_(r,["space",t.token],{value:t.rem,unit:"rem"},"dimension");return r.$description="Generated by designkit-mcp",JSON.stringify(r,null,2)+`
`}function bt(e){let r=e.replace("#","").slice(0,6);return[0,2,4].map(t=>Math.round(parseInt(r.slice(t,t+2),16)/255*1e3)/1e3)}function xt(e){let r=e.colors.map(o=>`  --color-${ee(o.name).replace(/^color-/,"")}: ${o.hex};`),t=[];if(e.type)for(let o of e.type.steps)t.push(`  --text-${o.token}: ${o.fluid??`${o.rem}rem`};`),t.push(`  --text-${o.token}--line-height: ${o.lineHeight};`),t.push(`  --text-${o.token}--letter-spacing: ${o.letterSpacing};`);let n=e.space?e.space.steps.map(o=>`  --spacing-${o.token}: ${o.rem}rem;`):[];return['/* Tailwind CSS v4 \u2014 drop into your stylesheet after @import "tailwindcss"; */',"@theme {",...r,...t.length?[""]:[],...t,...n.length?[""]:[],...n,"}",""].join(`
`)}function vt(e){let r={color:Object.fromEntries(e.colors.map(t=>[ee(t.name).replace(/^color-/,""),t.hex]))};return e.type&&(r.fontSize=Object.fromEntries(e.type.steps.map(t=>[t.token,{size:t.fluid??`${t.rem}rem`,lineHeight:t.lineHeight,letterSpacing:t.letterSpacing}]))),e.space&&(r.space=Object.fromEntries(e.space.steps.map(t=>[t.token,`${t.rem}rem`]))),`export const tokens = ${JSON.stringify(r,null,2)};

export default tokens;
`}function Ie(e,r){let t={},n=o=>e==="all"||e===o;return n("css")&&(t.css=gt(r)),n("scss")&&(t.scss=ft(r)),n("dtcg")&&(t.dtcg=ht(r)),n("tailwind")&&(t.tailwind=xt(r)),n("js")&&(t.js=vt(r)),t}return Je(kt);})();
