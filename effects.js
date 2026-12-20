import {gunPresets,firstGun,drawGun} from './guns.js'
import {screens,firstScreen,screen} from './screens.js'
import {panels,firstPanel,panel} from './panels.js'
import {armory,drawItem} from './armory.js'
import {hud,renderUI} from './ui.js'
import {lighting} from './radiance.js'
import { attacks, attack } from './attacks.js'
// OpenFX. Logical coordinates are on a 128 px square.
export const library = [
  ['Event Horizon', 'Gravity', '4019a3 813afa bb75ff ffc05e fff3b2 ffffff', 0.45],
  ['Storm Caller', 'Lightning', '102886 205dff 278fff 42eafa bfffff ffffff', 0.41],
  ['Lotus Pulse', 'Healing', '08434b 027858 0ee59c 89ffb8 ffe58d ffffff', 0.55],
  ['Starfall', 'Projectile', '931342 e33132 ff6622 ffad37 fff489 ffffff', 0.5],
  ['Ghostwing', 'Summon', '402086 9534de ff4dac ff95bc ffdcbe ffffff', 0.46],
  ['Glacial Spire', 'Frost', '24377e 316cdd 51baff 7efeff d9ffff ffffff', 0.52],
  ['Solar Flare', 'Explosion', '7d123b cd253e ff6b24 ffbe32 fff491 ffffff', 0.42],
  ['Rune Gate', 'Portal', '372078 6338dc 975fff 51d9ff cbf6ff ffffff', 0.51],
  ['Soul Lantern', 'Flame', '103456 106293 00c7cc 37ffeb aeffd3 ffffff', 0.5],
  ['Aegis', 'Barrier', '51237a 9e2e94 ef6386 f7aa52 ffe281 ffffff', 0.56],
  ...attacks,
  ...hud,
  ...armory,
  ...panels,
  ...screens,
  ...gunPresets,
].map(([name, type, hex, peak]) => ({ name, type, colors: hex.split(' ').map((h) => '#' + h), peak }))
const { sin, cos, PI, sqrt, abs, pow, floor, round, min, max, exp } = Math,
  T = PI * 2
const sat = (v) => min(1, max(0, v)),
  smooth = (v) => sat(v) ** 2 * (3 - 2 * sat(v)),
  out = (v) => 1 - (1 - sat(v)) ** 3
export function render(canvas, id, t, opts = {}) {
  const { colors = library[id].colors, seed = 1, density = 1, glow = 1 } = opts
  const c = canvas.getContext('2d'),
    s = canvas.width / 128
  c.resetTransform()
  c.clearRect(0, 0, canvas.width, canvas.height)
  if(id>=firstGun)return drawGun(canvas,id-firstGun,t,{...opts,colors})
  if(id>=firstScreen)return screen(canvas,id-firstScreen,t,{...opts,colors})
  if(id>=firstPanel)return panel(canvas,id-firstPanel,t,{...opts,colors})
  if(id>=63)return drawItem(c,id-63,t,{...opts,colors})
  if(id>=20)return renderUI(c,id-20,t,{...opts,colors})
  const held = opts.rehearsal && [10,12,13,15,18,19].includes(id)
  if (!held && (t >= 1 || t <= 0)) return
  const env = held ? 1 : smooth(t / 0.14) * smooth((1 - t) / 0.21)
  const rnd = (i) => {
    let v = sin((i + seed * 319.71) * 58.227) * 43758.5453
    return v - floor(v)
  }
  function dot(x, y, k, r = 0.5, a = 1) {
    const n = max(1, round(2 * r * s))
    c.globalAlpha = sat(env * a)
    c.fillStyle = typeof k === 'string' ? k : colors[k]
    c.fillRect(round((x + 64) * s - n / 2), round((y + 64) * s - n / 2), n, n)
  }
  function line(x, y, u, v, k, r = 0.5, a = 1) {
    const n = max(1, Math.ceil(max(abs(u - x), abs(v - y)) * s))
    for (let i = 0; i <= n; i++) dot(x + ((u - x) * i) / n, y + ((v - y) * i) / n, k, r, a)
  }
  function disc(x, y, r, k, a = 1, ry = r) {
    if (r <= 0 || ry <= 0) return
    c.globalAlpha = sat(env * a)
    c.fillStyle = typeof k === 'string' ? k : colors[k]
    for (let j = -floor(ry * s); j <= ry * s; j++) {
      const dx = floor(r * s * sqrt(max(0, 1 - (j / (ry * s)) ** 2)))
      c.fillRect(round((64 + x) * s) - dx, round((64 + y) * s) + j, 2 * dx + 1, 1)
    }
  }
  function haze(x, y, r, k = 1, a = 0.22, ratio = 1) {
    if (!glow) return
    for (let j = 6; j; j--) disc(x, y, (r * j) / 6, k, (a * glow * (7 - j)) / 15, (r * ratio * j) / 6)
  }
  function arc(x, y, r, h, k, angle = 0, start = 0, len = T, w = 0.5, a = 1) {
    const n = max(2, Math.ceil(max(r, h) * abs(len) * s * 1.3))
    for (let j = 0; j <= n; j++) {
      const f = start + (j * len) / n,
        u = cos(f) * r,
        v = sin(f) * h
      dot(x + u * cos(angle) - v * sin(angle), y + u * sin(angle) + v * cos(angle), k, w, a)
    }
  }
  function star(x, y, r, k = 5, a = 1) {
    if (r <= 0) return
    for (let j = -floor(r * s); j <= r * s; j++) {
      const l = j / s,
        d = max(0.45, r * 0.24 * (1 - abs(l) / r) ** 3)
      dot(x + l, y, k, d, a)
      dot(x, y + l * 1.34, k, d, a)
    }
  }
  function shards(x, y, p, n = 26, spread = 45, fall = 0) {
    for (let j = 0; j < n * density; j++) {
      const u = sat((p - rnd(j) * 0.18) * (0.9 + rnd(j + 71) * 0.6))
      if (!u || u === 1) continue
      const f = rnd(11 + j) * T,
        r = spread * (0.32 + 0.68 * rnd(42 + j)) * out(u),
        m = cos(f),
        b = sin(f)
      const X = x + r * m,
        Y = y + r * b + u * u * fall,
        l = (1 - u) ** 2 * 17
      line(X, Y, X - l * m, Y - l * b, (j % 3) + 2, 0.55, 1 - u * u)
      if (j % 5 === 0) star(X, Y, 3 * (1 - u))
    }
  }
  const p = smooth(t / 0.37) * (1 - smooth((t - 0.66) / 0.34))
  if (id === 0) {
    const R = 20 * p * (1 + 0.05 * sin(T * t * 3)),
      tilt = -0.36 + 0.13 * sin(t * T)
    haze(0, 0, 53 * p, 1, 0.46)
    haze(0, 0, 33 * p, 2, 0.32)
    function disk(front) {
      for (let j = 0; j < 30; j++) {
        let f = t * (5 + (j % 4)) + rnd(j) * T
        let r = (24 + j * 0.99) * p
        arc(
          0,
          0,
          r,
          r * 0.245,
          j < 10 ? 3 + (j % 3) : j % 3,
          tilt,
          front ? 0 : PI,
          PI,
          0.52,
          j < 10 ? 0.8 : 0.36,
        )
        arc(0, 0, r, r * 0.245, j < 11 ? 5 : 2 + (j % 3), tilt, (front ? 0 : PI) + (f % 2.55), 0.48, 0.65)
      }
    }
    disk(false)
    disc(0, 0, R + 2 * p, 3)
    disc(0, 0, R, '#090416')
    for (let j = 0; j < 14; j++) {
      let f = rnd(j) * T + 7 * t
      arc(
        0,
        0,
        R + j * 0.46 * p,
        R + j * 0.46 * p,
        j < 6 ? 5 - (j % 3) : j % 3,
        0,
        f,
        0.7 + rnd(j) * 1.8,
        0.6,
      )
    }
    arc(0, 0, R * 0.84, R * 0.84, 1, 0, 1, 2.7, 0.5, 0.65)
    disk(true)
    for (let j = 0; j < 56 * density; j++) {
      const u = (rnd(j) + t * 1.35) % 1,
        a = rnd(j + 80) * T + u * u * 4,
        r = (59 - 33 * u) * p
      const x = r * cos(a),
        y = r * sin(a) * 0.86
      if (j % 8) dot(x, y, 1 + (j % 4), 0.55, sin(u * PI))
      else star(x, y, 3.5 * sin(u * PI), 4)
    }
    star(26 * p, -13 * p, 6 * p, 5)
    star(-32 * p, 14 * p, 4 * p, 4)
    if (t > 0.77) shards(0, 0, (t - 0.77) / 0.24, 24, 36)
  }
  // Quadratic brush with a tapered tip and a lit ridge.
  function plume(x,y,b,h,u,v,w,k,light,a=1) {
    const n = Math.ceil((abs(x-b)+abs(b-u)+abs(y-h)+abs(h-v))*s)+1
    for(let i=0;i<=n;i++){
      const q=i/n, m=1-q, X=m*m*x+2*m*q*b+q*q*u, Y=m*m*y+2*m*q*h+q*q*v
      const r=w*m**0.75*(0.65+sin(q*PI))
      disc(X,Y,r,k,a)
      if(light!=null) disc(X,Y-r*.35,r*.48,light,a)
    }
  }
  if (id >= 10) {
    const {light,finish}=lighting(c,colors,glow*env)
    attack(id-10,t,{dot,line,disc,haze:light,arc,rnd,density,s,smooth,out,sat})
    finish()
  }
  if (id === 1) {
    const hit=sat((t-.32)/.68), flash=exp(-hit*9)*(t>=.32)+.65*exp(-abs(t-.55)*32)
    const power=1-smooth((t-.57)/.25), charge=out(t/.24)*power
    // Rotating storm front, backlit from below
    haze(0,-32,40,1,charge*.7,.68)
    for(let j=0;j<19;j++){
      const f=j*2.4+t*4, x=cos(f)*(34-j*.95)*charge,y=-38+sin(f)*6+j*.35
      const r=(7+6*rnd(j))*charge
      disc(x,y,r,2,.86,r*.82)
      disc(x,y-2,r,0,1,r*.78)
      disc(x+1,y-4,r*.77,1,.52,r*.52)
      arc(x,y,r*.88,r*.72,3,0,.46,1.5,.5,flash)
    }
    for(let i=0;i<4;i++){
      const r=(29-i*6)*charge
      arc(0,-27+i*2,r,r*.19,2+i%2,-.09,i+t*10,4,.7,charge)
    }
    haze(0,-24,22,3,charge)
    star(0,-24,charge*(6+flash*6))
    const reach=sat((t-.18)/.14)
    function fork(x,y,u,v,n,w,key){
      const path=[[x,y]]
      for(let j=1;j<=n;j++){
        const q=j/n, noise=rnd(key+j+floor(t*16)*71)-.5
        path.push([x+(u-x)*q+sin(q*PI)*noise*(w>1?21:10), y+(v-y)*q])
      }
      for(const [size,k,a] of [[3,1,.24],[1.4,2,.8],[.85,3,1],[.42,5,1]]){
        for(let j=1;j<=n;j++) line(...path[j-1],...path[j],k,w*size,power*a)
      }
      return path
    }
    if(reach && power){
      const end=-24+57*reach
      const path=fork(0,-24,0,end,13,1.2+flash,40)
      for(let j=2;j<12;j+=2){
        const [x,y]=path[j],d=j%4?1:-1
        fork(x,y,d*(15+rnd(j)*24),min(end+5,y+reach*25),7,.43,j*11)
      }
      haze(0,4,17,2,power*.6,1.9)
    }
    if(hit){
      haze(0,33,50,2,1-hit,.32)
      for(let j=0;j<3;j++){
        const q=sat(hit*1.4-j*.18)
        if(q)arc(0,34,54*out(q),12*out(q),4-j,0,0,T,1.25-q,1-q)
      }
      for(let j=0;j<22*density;j++){
        const x=(rnd(j)-.5)*97*out(hit),y=34-4*rnd(j)-sin(hit*PI)*(5+24*rnd(j+45))
        plume(x, y,x*.7,y+7,x*.42,34,1.5*(1-hit),1,4,1-hit)
      }
      line(-42,33,42,33,4,.6,flash)
      star(0,33,19*flash)
      shards(0,32,hit,36,28)
    }
  }
  if (id === 2) {
    const y = 18 - 10 * p
    haze(0, y, 44, 2, 0.35)
    arc(0, 29, 39 * p, 8 * p, 2)
    for (let j = -3; j <= 3; j++) {
      let a = j * p * 0.47,
        l = (39 - abs(j) * 2) * p
      for (let i = 0; i < l * s; i++) {
        let h = i / s,
          r = sin((h / l) * PI) ** 1.2 * (8 + 2 * cos(j))
        for (let v = -r; v <= r; v += 1 / s) {
          const x = sin(a) * h + cos(a) * v,
            Y = y - cos(a) * h + sin(a) * v + abs(j) * 3
          dot(x, Y, abs(v) > r - 1.3 ? 3 : abs(v) < 0.9 ? 4 : h < l * 0.4 ? 0 : v < 0 ? 2 : 1)
        }
      }
    }
    for (let j = 0; j < 22 * density; j++) {
      let u = (rnd(j) + t) % 1,
        x = sin(j * 83) * 43,
        Y = 30 - u * 77
      if (j % 4) dot(x, Y, 3, 0.7, sin(PI * u))
      else star(x, Y, 4 * sin(PI * u), 4)
    }
    star(0, y, 9 * p)
    star(0, y - 47 * p, 5 * p, 4)
  }
  if (id === 3) {
    const x = -39 + 70 * sat(t / 0.6) ** 2,
      y = -37 + 65 * sat(t / 0.6) ** 2
    if (t < 0.63) {
      for (let i = 0; i < 90; i++) {
        let q = 1 - i / 90,
          X = x - q * 52,
          Y = y - q * 47
        if (X < -56 || Y < -56) continue
        disc(X, Y, 1 + 10 * (1 - q), q > 0.59 ? 0 : q > 0.24 ? 1 : 2)
        if (q < 0.65) disc(X, Y, 7 * (1 - q), q > 0.28 ? 3 : 4)
      }
      for (let j = 0; j < 30 * density; j++) {
        let q = (rnd(j) + t * 3) % 1,
          X = x - 38 * q,
          Y = y - 38 * q + sin(j) * 16
        if (X > -54 && Y > -55) line(X, Y, X - 6, Y - 6, (j % 4) + 1)
      }
      haze(x, y, 24, 2, 0.5)
      star(x, y, 9)
    }
    if (t > 0.57) {
      let q = (t - 0.57) / 0.43
      shards(27, 26, q, 48, 34)
      star(27, 26, 20 * (1 - q))
      haze(27, 26, 33, 3, 1 - q)
    }
  }
  if (id === 4) {
    const phase=t*T*1.65, lift=cos(phase-.6), y=15-20*out(t/.5)+5*lift-10*smooth((t-.69)/.31)
    const spread=.26+.74*out(t/.35)
    haze(0,y,min(47,61-abs(y)),1,.54)
    for(const d of [-1,1]){
      for(let j=0;j<19*density;j++){
        const q=(rnd(j)+t*1.45)%1,x=d*(12+38*rnd(j+9)-8*q),h=y+q*43-9
        if(j%4)plume(x,h,x+d*3,h-2,x+d*4,h-6,.95,2,4,sin(q*PI))
        else star(x,h,3*sin(q*PI),3)
      }
      for(let j=3;j>=0;j--){
        const L=(52-j*7)*spread
        plume(0,y+3,d*(9+j*8),y+L*.5,d*(j*9+6*sin(phase-j)),y+L,4-j*.55,j%2,2+j%2)
        star(d*(j*9+6*sin(phase-j)),y+L,2,4)
      }
      const wrist=21*spread, h=y-14+lift*9
      // Primaries, shorter coverts, and a bright leading edge
      for(let layer=0;layer<3;layer++){
        for(let j=8;j>=0;j--){
          const q=j/8, lag=cos(phase-.9+q*.9)
          const x=(56-31*q-layer*10)*spread
          const tip=y-26+55*q+lag*(19-9*q)+layer*(3-14*q)
          const base=d*(4+wrist*(1-q)*.73)
          plume(base,y+(h-y)*(1-q),d*(x*.92),tip+9-18*q,d*x,tip,5-layer,layer,layer+1)
          plume(base,y+(h-y)*(1-q),d*(x*.92),tip+7-18*q,d*x,tip,.83,layer+2,layer+3)
        }
      }
      plume(0,y,d*wrist,h-13,d*34*spread,h-2,2,3,4)
      star(d*wrist,h-5,3,5)
    }
    plume(0,y-8,0,y+2,0,y+21,7,1,3)
    plume(0,y,0,y-17,7,y-15,4,3,4)
    for(let j=0;j<3;j++)plume(4,y-15,-4,y-14-j*3,-14+j*4,y-25-j*3,2,2,4)
    disc(5,y-15,5,4)
    plume(7,y-15,12,y-16,14,y-12,2,3,5)
    line(4,y-16,8,y-17,0,.78)
    dot(7,y-16,5)
    haze(0,y,14,3,.86)
    star(0,y,7+sin(phase)*2)
    shards(0,y,sat((t-.67)*3),25,26)
  }
  if (id === 5) {
    haze(0, 24, 49, 2, 0.38, 0.47)
    for (let j of [-3, 3, -2, 2, -1, 1, 0]) {
      let l = (80 - abs(j) * 14) * out((t - abs(j) * 0.057) / 0.34) * (1 - smooth((t - 0.67) / 0.33)),
        a = j * 0.29
      for (let i = 0; i < l * s; i++) {
        let h = i / s,
          q = h / l,
          r = min(1, (1 - q) * 3) * l * 0.126
        for (let v = -r; v <= r; v += 1 / s) {
          const x = j * 6 + h * sin(a) + v,
            Y = 34 - h * cos(a) + abs(v) * 0.35
          dot(
            x,
            Y,
            abs(v) > r - 1
              ? 4
              : q > 0.75 + v * 0.017
                ? 3
                : v < -r * 0.42
                  ? 2
                  : v < 0
                    ? 3
                    : v < r * 0.65
                      ? 0
                      : 1,
          )
        }
      }
      star(j * 6 + l * sin(a), 34 - l * cos(a), 3 * p, 5)
    }
    for (let j = 0; j < 29 * density; j++) {
      const q = (rnd(j) + t) % 1,
        x = sin(j * 9) * 48,
        y = 36 - 86 * q
      line(x, y, x + 1, y - 2, (j % 4) + 1, 0.5, sin(q * PI))
    }
  }
  if (id === 6) {
    const q=sat((t-.21)/.79)
    if(!q){
      const r=49*(1-t/.21)
      for(let i=0;i<9;i++){
        const f=i*T/9+t*8
        plume(r*cos(f),r*sin(f),r*cos(f-.4),r*sin(f-.4),r*cos(f-.8),r*sin(f-.8),1,2,4)
      }
      haze(0,0,30,2,.6)
      star(0,0,75*t)
    } else {
      const R=53*out(q*1.68), heat=1-smooth((q-.2)/.63)
      haze(0,0,59,1,.85*heat)
      for(let j=0;j<15;j++){
        const f=j*T/15+q*.46
        arc(0,0,R,R*.89,3,0,f,.34*(1-q),1.2-q,heat)
        const r=(32+25*rnd(j))*out(q*2)
        plume(0,0,r*.57*cos(f),r*.57*sin(f),r*cos(f),r*sin(f),4*heat,1,3,heat)
      }
      // Rolling tongues of plasma with cooling, hollow centres
      for(let layer=0;layer<2;layer++){
        for(let j=0;j<16;j++){
          const f=j*2.4+q*.72+layer, b=rnd(j+30)
          const r=(22+16*b-layer*14)*out(q*1.55)
          const x=r*cos(f), y=r*sin(f)-q*q*10
          const w=(9+8*rnd(j))*sin(PI*q)**.55
          const hot=sat(heat+.22*b-.12)
          disc(x,y,w,0,1-q*q)
          disc(x-cos(f)*2,y-sin(f)*2,w*.92,1,1-q*q)
          disc(x-cos(f)*4,y-sin(f)*4,w*.85*hot,2)
          arc(x,y,w*.84,w*.84,3,f,-1.4,2.2*hot,1.2,hot)
          disc(x-cos(f)*6,y-sin(f)*6,w*.62*hot,3)
          if(q>.32)disc(x+2,y+1,w*(1-hot)*.82,0,1-q)
        }
      }
      for(let j=0;j<9;j++){
        const f=j*T/9+q
        plume(0,0,19*cos(f-.65),19*sin(f-.65),32*heat*cos(f),32*heat*sin(f),6*heat,3,4,heat)
      }
      disc(0,0,18*heat,4)
      disc(0,0,15*heat**3,5)
      shards(0,0,q,66,59)
      star(0,0,43*(1-q)**6)
      line(-57,0,57,0,5,.6,(1-q)**7)
    }
  }
  if (id === 7) {
    const r = 39 * p
    haze(0, 0, 56 * p, 1, 0.55)
    disc(0, 0, r * 0.82, '#090724')
    for (let j = 0; j < 4; j++) arc(0, 0, r + j * 2.5 * p, r + j * 2.5 * p, j % 2 ? 3 : 1)
    for (let j = 0; j < 12; j++) {
      let a = (T * j) / 12 + t * 1.5
      arc(0, 0, r * 0.84, r * 0.84, (j % 2) + 2, 0, a, 0.39, 1)
      const x = cos(a) * r * 0.94,
        y = sin(a) * r * 0.94
      if (j % 3 === 0) star(x, y, 4 * p)
      else line(x, y, x * 0.77, y * 0.77, 4)
      for (let n = 0; n < 3; n++) {
        let f = a - t * 4 + n * 0.09
        line(cos(f) * r * 0.6, sin(f) * r * 0.6, cos(f + 0.06) * r * 0.73, sin(f + 0.06) * r * 0.73, 3)
      }
      if (j % 2 === 0)
        line(r * 0.59 * cos(a), r * 0.59 * sin(a), r * 0.59 * cos(a + T / 3), r * 0.59 * sin(a + T / 3), 2)
    }
    for (let j = 0; j < 36 * density; j++) {
      let q = (rnd(j) + t) % 1,
        a = q * 6 + j * 2
      dot(q * r * 0.8 * cos(a), q * r * 0.8 * sin(a), 2 + (j % 4))
    }
    haze(0, 0, 14, 3, 0.85)
    star(0, 0, 9 * p)
  }
  if (id === 8) {
    const y=16-13*p+3*sin(t*T*2)-22*smooth((t-.75)/.25)
    haze(0,y,43,2,.59)
    arc(0,39,27*p,5*p,1,0,0,T,.7,p)
    haze(0,39,32,2,.55*p,.22)
    for(let j=0;j<33*density;j++){
      const q=(rnd(j)+t)%1,x=(rnd(j+44)-.5)*80+5*sin(q*7+j)
      star(x,39-q*84,(j%4?1:3)*sin(q*PI),2+j%3)
    }
    function spirits(front){
      for(let j=0;j<3;j++){
        const f=t*T*1.38+j*T/3
        if((sin(f)>0)!==front)continue
        const x=36*cos(f),h=y+sin(f)*14+cos(f)*6
        haze(x,h,12,2,.66)
        plume(x,h,x+4*sin(f),h-7,x+10*sin(f),h-13,4,1,3)
        disc(x,h,3,3)
        disc(x,h-1,1.5,5)
      }
    }
    spirits(false)
    // Brass-like faceted frame and suspended light
    arc(0,y-26,8,10,0,0,0,T,2)
    arc(0,y-26,8,10,3,0,PI,T/2)
    disc(0,y,18,0,1,24)
    disc(0,y,15,1,1,21)
    haze(0,y,20,2,.78)
    for(let j=0;j<5;j++){
      const x=(j-2)*3, f=t*13+j
      plume(x,y+9,x+8*sin(f),y-3,x+4*cos(f),y-13-5*cos(f),5,2,3)
    }
    disc(0,y+4,7,4,1,8)
    star(0,y+2,7+sin(t*14)*2)
    for(const d of [-1,1]){
      for(let i=0;i<10;i++){
        const w=21-i*1.5,h=y+d*(16+i)
        line(-w,h,w,h,i===1?3:i<4?1:0,.65)
        line(-w,h,-w*.5,h,i<4?4:2)
      }
      plume(d*19,y-16,d*16,y,d*13,y+18,3,0,2)
      line(d*12,y-15,d*9,y+16,0,1)
      line(d*11,y-15,d*8,y+16,3)
      const x=d*24+3*sin(t*9)
      line(d*21,y-16,x,y+6,2)
      star(x,y+6,3,4)
      plume(d*16,y-16,d*25,y-16,d*27,y-23,2,1,4)
      for(let j=0;j<4;j++)dot(d*(2+j*4),y+18,4,.8)
    }
    star(0,y-21,4)
    plume(0,y+24,4*sin(t*8),y+32,6*sin(t*9),y+39,3,1,3)
    spirits(true)
  }
  if (id === 9) {
    const b = sat((t - 0.49) / 0.46)
    haze(0, 0, 51 * p, 2, 0.26)
    for (let j = 0; j < 6; j++) {
      const a = -PI / 2 + (j * T) / 6,
        h = a + T / 6
      let x = cos(a + 0.52) * b * 16,
        y = sin(a + 0.52) * b * 16
      for (let n = 1; n <= 40 * p; n++) {
        line(
          x + cos(a) * n,
          y + sin(a) * n,
          x + cos(h) * n,
          y + sin(h) * n,
          n > 37 ? 4 : n === 31 ? 3 : j % 2,
          0.55,
          n > 30 ? 1 : 0.63,
        )
      }
      line(x, y, x + cos(a) * 40 * p, y + sin(a) * 40 * p, 2)
    }
    for (let j = 0; j < 3; j++) arc(0, 0, 49 * p, 49 * p, 3, t * 3, (j * T) / 3, 1.28)
    star(0, 0, 12 * p, 4)
    if (b) {
      shards(0, 0, b, 32, 55)
      star(0, 0, 32 * (1 - b) ** 6)
      arc(0, 0, 56 * out(b), 56 * out(b), 4, 0, 0, T, 0.6, 1 - b)
    }
  }
  c.globalAlpha = 1
}
