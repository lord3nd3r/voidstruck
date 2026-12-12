/**
 * Voidstruck module: next/src/rules/things
 * Part: things (inner scope, inside the game closure)
 * Surface things placement and noise.
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
function Ba(e,t,n){const o=Math.floor(t),s=Math.floor(n),a=t-o,r=n-s,c=a*a*(3-2*a),i=r*r*(3-2*r),l=Ke(e,o,s,77),f=Ke(e,o+1,s,77),d=Ke(e,o,s+1,77),h=Ke(e,o+1,s+1,77);return(l*(1-c)+f*c)*(1-i)+(d*(1-c)+h*c)*i}function Bl(e,t,n,o,s,a,r,c,i){const l=Ve/Bt,f=(s%l+l)%l,d=Ga[t]||Ga.moon,h=Ba(e,f*.13,a*.13);if(d[1]?h<.46||Ke(e,f,a,1)>d[0]+(h-.46)*3.2:Ke(e,f,a,1)>d[0])return null;const p=(s+.15+.7*Ke(e,f,a,2))*Bt,u=(a+.15+.7*Ke(e,f,a,3))*Bt;if(i!==void 0&&Math.hypot(p-r,u-c)>i)return null;const m=n(p,u);if(m<o+1.5||m>Et*.86)return null;const b=n(p-2,u)-n(p+2,u),v=n(p,u-2)-n(p,u+2);return Math.hypot(b,v)>4.4?null:{px:p,py:m,pz:u,nx:b,nz:v,iw:f,size:.7+.75*Ke(e,f,a,5)}}var Bt,Ga,Ke,Gl=l0({"next/src/rules/things.js"(){m0(),Mt(),Bt=25,Ga={living:[.25,!0],ocean:[.2,!0],rocky:[.05,!1],desert:[.07,!1],ice:[.09,!0],lava:[.08,!0],toxic:[.2,!0],crystal:[.14,!0],moon:[.035,!1]},Ke=(e,t,n,o)=>bt(e,t,n,o)/4294967296}});