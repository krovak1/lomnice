// Počítá se v každém podkroku fyziky, ještě před vykreslením míče.
export function zachyt(H,b,zem){
  const c=Math.cos(H.a),s=Math.sin(H.a),x=b.x-H.x,z=b.z-H.z;
  const u=c*x+s*z,v=-s*x+c*z,g=Math.sign(u),d=Math.abs(u)-H.l;
  if(d<-.17||d>1.3||Math.abs(v)>H.g+.19)return;
  const y=b.y-zem(H.x+g*c*H.l,H.z+g*s*H.l);
  let du=(b.vx*c+b.vz*s)*g,dv=-b.vx*s+b.vz*c;
  let a=d,w=v;
  if(y>2.21){
    if(d>0&&d<1.12&&y<2.3&&b.vy<0){b.y+=2.3-y;b.vy*=-.23;}
    return;
  }
  if(Math.abs(d)<.15&&(Math.abs(Math.abs(v)-H.g)<.15||Math.abs(y-2.1)<.15)){
    a=-.16;du=-Math.abs(du)*.52;
  }else if(d>=0&&d<1.14&&Math.abs(Math.abs(v)-H.g)<.11){
    const strana=dv*v>0?-1:1;
    w=Math.sign(v)*(H.g+strana*.115);dv*=-.24;
  }else if(Math.abs(v)<H.g-.1&&y<2){
    if(d>.11&&d<1&&du>0)b.gol=g;
    if(d>.88&&d<1.12){
      a=du>0?.88:1.12;du*=-.13;dv*=.46;b.vy*=.48;
    }
  }
  if(a===d&&w===v)return;
  b.x=H.x+c*g*(H.l+a)-s*w;b.z=H.z+s*g*(H.l+a)+c*w;
  b.vx=c*g*du-s*dv;b.vz=s*g*du+c*dv;
}
