// Human stride. Joint angles in degrees over one cycle, starting at heel strike: hip flexion, knee bend, ankle (toe up is +).
const W={h:[26,23,15,5,-5,-13,-9,9,24,29],k:[4,15,14,8,5,11,38,60,46,13],a:[1,-5,4,8,11,3,-17,-6,2,2]},U={h:[36,29,14,0,-13,-12,5,30,46,44],k:[18,36,38,27,20,40,80,98,74,32],a:[3,11,18,13,-9,-23,-12,0,4,5]},D=Math.PI/180;
const sm=(q,p)=>{p=(p%1+1)%1*10;const i=p|0,t=p-i,a=q[(i+9)%10],b=q[i],c=q[(i+1)%10],d=q[(i+2)%10];return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);};
// one leg at phase p; r blends walk to run, amp shortens the stride for slow shuffling
export const leg=(p,r,amp=1)=>{const m=k=>(sm(W[k],p)*(1-r)+sm(U[k],p)*r)*D*amp;return[m('h'),m('k'),m('a')];};
// how far the sole (heel, toe or a knee on the ground) hangs below the hip
export const reach=(h,k,a,T=.43,N=.405,F=.078)=>{const s=h-k,c=s+a,ky=T*Math.cos(h),ay=ky+N*Math.cos(s);return Math.max(ky+.062,ay+F*Math.cos(c)+.05*Math.sin(c),ay+F*Math.cos(c)-.13*Math.sin(c));};
// bend a leg so the hip sits at height y with the foot flat
export const bend=(y,T,N,F)=>{const d=Math.max(.2,Math.min(T+N-.001,y-F)),h=Math.acos(Math.max(-1,Math.min(1,(T*T+d*d-N*N)/(2*T*d)))),k=Math.PI-Math.acos(Math.max(-1,Math.min(1,(T*T+N*N-d*d)/(2*T*N))));return[h,k,k-h];};
