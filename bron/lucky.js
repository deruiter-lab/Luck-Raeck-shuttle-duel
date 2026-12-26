/* Lucky in 3D: een shuttle met gezicht, armen en houdingen. +x = naar de kijker, +y = omhoog, -z = in beeld rechts */
import * as THREE from 'three';
import { V, clamp, smooth, stof, mesh, bol, Bundel, rgb, canvas, kleurTex, maakHand } from './uiterlijk.js';
import { Tube, ik, chain } from './speler.js';
const PI = Math.PI, Y0 = .4, Y1 = 1.5, N = 14;
const straal = y => { const u = clamp((y - Y0) / (Y1 - Y0), 0, 1); return .315 + .33 * Math.pow(u, .92); };
const op = (y, z, d = 0) => { const r = straal(y) + d; return Math.sqrt(Math.max(.002, r * r - z * z)); };

/* houdingen: h/hl = handen (naast de schouder), kan = overhellen, hoofd draaien, mond, wenkbrauw */
const H = {
  rust: { r: [.22, -.42, -.24], l: [.22, -.42, .24], kan: 0, draai: 0, buk: 0, lach: 1, open: 0, br: 0, brs: 0, dicht: 0, hop: .012, snel: 2.2 },
  uitleg: { r: [.42, .34, -.42], l: [.24, -.3, .16], kan: .07, draai: .2, buk: 0, lach: 1, open: .1, br: .03, brs: 0, dicht: 0, hop: .014, snel: 2.4, wijs: 1 },
  zwaai: { r: [.16, .5, -.34], l: [.2, -.34, .28], kan: .05, draai: 0, buk: 0, lach: 1, open: .55, br: .04, brs: 0, dicht: 0, hop: .03, snel: 4, zw: 1 },
  denk: { r: [.42, -.02, .2], l: [.36, -.22, -.12], kan: -.08, draai: -.12, buk: 0, lach: .25, open: 0, br: .035, brs: .16, dicht: 0, hop: .008, snel: 1.5 },
  hint: { r: [.3, .47, -.26], l: [.24, -.34, .18], kan: .06, draai: .1, buk: 0, lach: 1, open: .3, br: .06, brs: 0, dicht: 0, hop: .014, snel: 2.4, wijs: 1, lamp: 1 },
  juich: { r: [.1, .55, -.3], l: [.1, .55, .3], kan: 0, draai: 0, buk: 0, lach: 1, open: 1, br: .06, brs: 0, dicht: 1, hop: .17, snel: 6.4 },
  oei: { r: [.3, .44, -.04], l: [.22, -.4, .2], kan: -.1, draai: -.08, buk: .08, lach: -.75, open: 0, br: .02, brs: .3, dicht: 0, hop: .006, snel: 1.6, zweet: 1 },
  /* openingsscherm: scheef zwevend, zwaait met zijn racket; kader = wat er in beeld moet passen [z0, z1, y0, y1] */
  racket: { l: [.12, -.24, .36], r: [.24, .04, -.3], kan: -.245, draai: 0, buk: 0, lach: 1, open: 0, br: .03, brs: 0, dicht: 0, hop: 0, snel: 1.85, racket: 1, kader: [-1.66, .95, -.2, 1.84] }
};
/* zelfde ritme als de getekende Lucky: 1,6 s, met een uithaal op 30% en een tegenzwaai op 55% */
const slinger = t => { const u = (t / 1.6) % 1, k = [[0, 0], [.3, .28], [.55, -.14], [1, 0]]; let i = 0; while (u > k[i + 1][0]) i++; return k[i][1] + (k[i + 1][1] - k[i][1]) * smooth((u - k[i][0]) / (k[i + 1][0] - k[i][0])); };

export class Lucky {
  constructor(doek, env) {
    this.env = env; this.kwijt = 0; const R = this.R = this.maakR(doek);
    const s = this.scene = new THREE.Scene(); s.environment = env(R); s.environmentIntensity = .55; s.add(new THREE.HemisphereLight('#f2f6ff', '#b9a79a', .55));
    const z = new THREE.DirectionalLight('#fff1dc', 2.5); z.position.set(4, 5, -2.6); z.castShadow = true; z.shadow.mapSize.set(1024, 1024); z.shadow.radius = 4; z.shadow.normalBias = .02; Object.assign(z.shadow.camera, { left: -1.4, right: 1.4, top: 1.6, bottom: -1.4, near: 1, far: 12 }); s.add(z);
    const t = new THREE.DirectionalLight('#a9c4ff', 1.7); t.position.set(-4, 3, 3); s.add(t);
    this.cam = new THREE.PerspectiveCamera(26, 1, .1, 40); this.w = this.h = 0; this.kijk = V(6, 1.2, 0); this.praat = 0; this.t = 0; this.st = JSON.parse(JSON.stringify(H.rust)); this.sn = {}; this.doel = H.rust; this.schaal = 1;
    this.bouw();
  }
  bouw() {
    const G = this.g = new THREE.Group(); this.scene.add(G); const L = this.lijf = new THREE.Group(); G.add(L);
    const wit = rgb('#ffffff'), bl = rgb('#c9d3ee'), B = new Bundel(), golf = a => .055 * Math.abs(Math.sin(a * N / 2)), rib = a => Math.pow(Math.abs(Math.cos(a * N / 2)), 26);
    /* rok: veren met nerf en geschulpte rand; dubbelwandig zodat je er van boven in kijkt */
    B.raster(168, 40, (u, v) => { const a = u * PI * 2, top = Y1 + .075 - .06 + golf(a), f = v < .47 ? v / .47 : v < .53 ? 1 : 1 - (v - .53) / .47, bin = v > .5, y = Y0 + (top - Y0) * f, r = straal(Math.min(y, Y1)) + (y > Y1 ? (y - Y1) * .3 : 0) + (bin ? -.03 : 0) + (bin ? 0 : .012 * rib(a) - .010 * Math.pow(Math.abs(Math.sin(a * N / 2)), 30)), n = Math.pow(Math.abs(Math.sin(a * N / 2)), 40); const k = bin ? bl.map((x, i) => x * (.45 + .5 * f)) : wit.map((x, i) => x + (bl[i] - x) * clamp(n * .85 + (1 - f) * .18, 0, 1)); return [Math.cos(a) * r, y, Math.sin(a) * r, ...k]; });
    const M = this.M = { rok: stof({ color: '#fff', vertexColors: true, roughness: .55 }, .16), dop: stof({ color: '#fffdf8', roughness: .38 }, .14), groen: stof({ color: '#1fa45a', roughness: .5 }, .15), oog: new THREE.MeshStandardMaterial({ color: '#14143a', roughness: .08, envMapIntensity: 1.3 }), wit: new THREE.MeshBasicMaterial({ color: '#fff' }), lijn: stof({ color: '#1a1a48', roughness: .5 }, 0), blos: new THREE.MeshStandardMaterial({ color: '#ff8f86', transparent: true, opacity: .62, roughness: .9 }), mouw: stof({ color: '#2b3bd8', roughness: .75 }, .25), huid: stof({ color: '#fff', vertexColors: true, roughness: .55 }, .28, .1), boord: stof({ color: '#fff', roughness: .85 }, .2), lamp: new THREE.MeshStandardMaterial({ color: '#ffd23e', emissive: '#ffb400', emissiveIntensity: .75, roughness: .15 }), druppel: new THREE.MeshStandardMaterial({ color: '#7cc4ff', roughness: .08, envMapIntensity: 1.4 }) };
    mesh(L, B.klaar(), M.rok);
    const dp = []; for (let i = 0; i <= 22; i++) { const a = i / 22 * PI / 2; dp.push(new THREE.Vector2(Math.sin(a) * .39 + 1e-4, .36 - Math.cos(a) * .36)); } dp.push(new THREE.Vector2(.392, .4), new THREE.Vector2(.375, .425), new THREE.Vector2(.3, .43)); mesh(L, new THREE.LatheGeometry(dp, 56), M.dop);
    const gr = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * PI * 2; gr.push(new THREE.Vector2(.384 + Math.cos(a) * .017, .385 + Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** .5 * .034)); } mesh(L, new THREE.LatheGeometry(gr, 56), M.groen);
    /* hoofdband met naam */
    const bt = kleurTex(canvas(2048, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ff9a35'); g.addColorStop(1, '#ec760f'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.9)'; x.fillRect(0, 20, w, 9); x.fillRect(0, h - 29, w, 9); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '400 172px "Lilita One",Arial'; for (const c of [512, 1536]) x.fillText('Lucky', c, 188); }));
    const by0 = 1.13, by1 = 1.345, bg = new THREE.CylinderGeometry(1, 1, 1, 96, 8, true), bp = bg.attributes.position; for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), z = bp.getZ(i), v = bp.getY(i) + .5, a = Math.atan2(z, x), y = by0 + (by1 - by0) * v, r = straal(y) + .016 + .014 * Math.sin(v * PI); bp.setXYZ(i, Math.cos(a) * r, y, Math.sin(a) * r); } bg.computeVertexNormals();
    const band = mesh(L, bg, stof({ map: bt, roughness: .8, side: THREE.DoubleSide }, .15)); bt.wrapS = THREE.RepeatWrapping; this.bandTex = bt;
    /* gezicht */
    this.ogen = []; for (const s of [-1, 1]) {
      const y = .905, z = s * .158, o = new THREE.Group(); o.position.set(op(y, z) - .012, y, z); o.rotation.y = -Math.atan2(z, op(y, z)); o.rotation.z = .27; L.add(o);
      const open = new THREE.Group(); o.add(open); mesh(open, bol, M.oog, null, [.042, .108, .072]).castShadow = false; const gl = new THREE.Group(); open.add(gl); mesh(gl, bol, M.wit, [.036, .042, .02], [.014, .031, .025]).castShadow = false; mesh(gl, bol, M.wit, [.036, -.045, -.02], [.01, .015, .012]).castShadow = false;
      const P = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * PI; P.push(V(.03, Math.sin(a) * .07 - .02, Math.cos(a) * .078)); } const dicht = mesh(o, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 24, .0165, 8), M.lijn); dicht.castShadow = false;
      const Q = []; for (let i = 0; i <= 8; i++) { const u = i / 8 * 2 - 1; Q.push(V(.012, .036 * (1 - u * u), u * .066)); } const br = new THREE.Group(); br.position.set(op(1.055, z, .004), 1.055, z); br.rotation.y = -Math.atan2(z, op(y, z)); L.add(br); mesh(br, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Q), 16, .0135, 8), M.lijn).castShadow = false;
      const bz = s * .272, by = .8, b = mesh(L, bol, M.blos, [op(by, bz) - .004, by, bz], [.012, .04, .056], [0, -Math.atan2(bz, op(by, bz)), .27]); b.castShadow = false;
      this.ogen.push({ s, open, gl, dicht, br });
    }
    const nU = 18, nV = 6, mt = kleurTex(canvas(128, 128, x => { x.fillStyle = '#74202e'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#ef7d86'; x.beginPath(); x.ellipse(64, 122, 42, 44, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.fillRect(14, 0, 100, 22); }));
    this.mg = new THREE.PlaneGeometry(1, 1, nU, nV); mesh(L, this.mg, new THREE.MeshStandardMaterial({ map: mt, roughness: .5, side: THREE.DoubleSide })).castShadow = false; this.lg = new Tube(M.lijn, 41, 2, 1, 7); this.lg.mesh.castShadow = false; L.add(this.lg.mesh);
    /* armen */
    const T = (m, n, p) => { const t = new Tube(m, n, p, 4, 18); L.add(t.mesh); return t; }; this.arm = { r: T(M.mouw, 18), l: T(M.mouw, 18) }; this.bo = { r: T(M.boord, 4, 2), l: T(M.boord, 4, 2) };
    const c = { skin: '#f4c39d', blush: '#e98d74' }; this.hand = {}; for (const k of 'rl') { const g = new THREE.Group(); L.add(g); this.hand[k] = { g, los: mesh(g, maakHand(c, 1.75, k === 'l' ? 'los' : 'los'), M.huid), wijs: mesh(g, maakHand(c, 1.75, 'wijs'), M.huid) }; }
    /* racket voor het openingsscherm: kort en rond, net als bij de getekende Lucky */
    const rk = this.racket = new THREE.Group(), navy = stof({ color: '#1d1d55', roughness: .35 }, .3), ry = .47, ra = .18, rb = .22, ring = []; for (let i = 0; i < 48; i++) { const a = i / 48 * PI * 2; ring.push(V(0, ry + Math.sin(a) * rb, Math.cos(a) * ra)); }
    mesh(rk, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ring, true), 72, .023, 10, true), navy); mesh(rk, new THREE.CylinderGeometry(.018, .022, .3, 14), navy, [0, .13, 0]); mesh(rk, new THREE.CylinderGeometry(.034, .04, .24, 18), stof({ color: '#f07f1a', roughness: .7 }, .2), [0, -.02, 0]); mesh(rk, new THREE.CylinderGeometry(.044, .044, .025, 18), navy, [0, -.145, 0]);
    const st = kleurTex(canvas(256, 320, (x, w, h) => { x.fillStyle = 'rgba(255,255,255,.93)'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(29,29,85,.5)'; x.lineWidth = 5; for (let i = 1; i < 7; i++) { x.beginPath(); x.moveTo(i / 7 * w, 0); x.lineTo(i / 7 * w, h); x.stroke(); } for (let i = 1; i < 9; i++) { x.beginPath(); x.moveTo(0, i / 9 * h); x.lineTo(w, i / 9 * h); x.stroke(); } }));
    mesh(rk, new THREE.CircleGeometry(1, 40), new THREE.MeshStandardMaterial({ map: st, transparent: true, side: THREE.DoubleSide, roughness: .6, emissive: '#fff', emissiveMap: st, emissiveIntensity: .25 }), [0, ry, 0], [ra, rb, 1], [0, PI / 2, 0]);
    this.racket.visible = false; L.add(this.racket); this.greep = mesh(this.hand.r.g, maakHand(c, 1.75, 'greep'), M.huid); this.greep.visible = false;
    /* lampje en zweetdruppel */
    const lp = this.lamp = new THREE.Group(); lp.position.set(0, 1.93, 0); L.add(lp); const pr = [[0, .2], [.07, .188], [.122, .15], [.142, .09], [.13, .035], [.092, -.02], [.062, -.06], [.058, -.085]].map(q => new THREE.Vector2(Math.max(1e-4, q[0]), q[1])); mesh(lp, new THREE.LatheGeometry(new THREE.SplineCurve(pr).getPoints(30), 36), M.lamp); mesh(lp, new THREE.CylinderGeometry(.056, .046, .075, 24), stof({ color: '#b9c2d8', roughness: .3, metalness: .7 }, .1), [0, -.12, 0]); mesh(lp, bol, M.lijn, [0, -.165, 0], [.03, .018, .03]);
    for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * 3.6; const q = mesh(lp, new THREE.CapsuleGeometry(.0125, .06, 4, 8), M.lamp, [0, .09 + Math.cos(a) * .235, Math.sin(a) * .235], null, [a, 0, 0]); q.castShadow = false; }
    this.zweet = mesh(L, new THREE.LatheGeometry([[0, .09], [.012, .06], [.035, .012], [.04, -.012], [.03, -.036], [0, -.05]].map(q => new THREE.Vector2(...q)), 20), M.druppel, [op(1.0, .4), 1.02, .43]);
    const sv = kleurTex(canvas(128, 128, x => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(14,20,80,.55)'); g.addColorStop(.5, 'rgba(14,20,80,.25)'); g.addColorStop(1, 'rgba(14,20,80,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); })); this.sch = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: sv, transparent: true, depthWrite: false })); this.sch.rotation.x = -PI / 2; this.scene.add(this.sch);
  }
  zet(n) { this.doel = H[n] || H.rust; this.naam = n; if (n === 'juich') this.t = 0; }
  maakR(doek) { const R = new THREE.WebGLRenderer({ canvas: doek, antialias: true, alpha: true }); R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.22; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; return R; }
  /* laat de telefoon het beeld los, dan krijgt Lucky een nieuw doek */
  herstel(nu, dwing) {
    if (dwing) this.kwijt = nu; else if (!this.R.getContext().isContextLost()) { this.kwijt = 0; return false; } if (!this.kwijt) { this.kwijt = nu + 250; return false; } if (nu < this.kwijt) return false;
    this.kwijt = nu + 1500; const oud = this.R, d = oud.domElement.cloneNode(false); let n; try { n = this.maakR(d); if (n.getContext().isContextLost()) throw 0; } catch (e) { return false; }
    n.setPixelRatio(oud.getPixelRatio()); this.R = n; oud.domElement.replaceWith(d); try { oud.dispose(); oud.forceContextLoss(); } catch (e) { } this.scene.environment = this.env(n); const { w, h } = this; this.w = 0; if (w) this.maat(w, h); this.kwijt = 0; return true;
  }
  /* beeld: 'heel' = helemaal, met ruimte voor armen omhoog */
  maat(w, h) { if (w === this.w && h === this.h) return; this.w = w; this.h = h; this.R.setSize(w, h, false); this.cam.aspect = w / h; }
  mond(lach, open) {
    const w = .1 + .035 * open + .018 * Math.max(0, lach), cy = .755, bg = u => lach * .058 * (u * u - .4), top = u => cy + bg(u) + open * .012 * (1 - u * u), bot = u => cy + bg(u) - open * .115 * Math.pow(Math.max(0, 1 - u * u), .6), p = this.mg.attributes.position; for (let j = 0, k = 0; j <= 6; j++) for (let i = 0; i <= 18; i++, k++) { const u = i / 18 * 2 - 1, y = top(u) + (bot(u) - top(u)) * j / 6, z = u * w; p.setXYZ(k, op(y, z, .014), y, z); } p.needsUpdate = true; this.mg.computeVertexNormals();
    const P = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * PI * 2, u = Math.cos(a), z = u * w, y = Math.sin(a) >= 0 ? top(u) : bot(u) - .0005; P.push(V(op(y, z, .017), y, z)); } this.lg.update(P, P.map(() => .0135), V(1, 0, 0));
  }
  teken(dt) {
    if (!this.w) return; dt = Math.min(dt, .05); this.t += dt; const t = this.t, s = this.st, d = this.doel, veer = (k, doel, st = 170, dm = 17) => { const v = this.sn[k] || (this.sn[k] = { x: doel, v: 0 }); const n = 3; for (let i = 0; i < n; i++) { v.v += ((doel - v.x) * st - v.v * dm) * dt / n; v.x += v.v * dt / n; } return v.x; };
    const zw = d.zw ? Math.sin(t * 9) * .13 : 0, r = d.r.map((x, i) => veer('r' + i, x + (i === 2 ? zw : 0) + (i === 1 ? Math.sin(t * d.snel + 1) * .015 : 0))), l = d.l.map((x, i) => veer('l' + i, x + (i === 1 ? Math.sin(t * d.snel) * .015 : 0)));
    if (d.racket) { const draai = (q, a) => { const [y, z] = [q[1], q[2]]; q[1] = y * Math.cos(a) - z * Math.sin(a); q[2] = z * Math.cos(a) + y * Math.sin(a); }; this.zw = slinger(t); draai(r, this.zw); draai(l, -.157 * (.5 - .5 * Math.cos(t * Math.PI / 1.2))); }
    const ph = t * d.snel, hop = d.hop > .1 ? Math.abs(Math.sin(ph)) * d.hop : (Math.sin(ph) * .5 + .5) * d.hop, sq = d.hop > .1 ? 1 + .09 * (Math.abs(Math.sin(ph)) - .45) : 1 + Math.sin(ph) * .012; const hh = veer('hop', hop, 700, 40);
    this.g.position.y = hh; this.lijf.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); this.lijf.rotation.set(veer('kan', d.kan) + Math.sin(ph * .5) * .02, -veer('draai', d.draai), -veer('buk', d.buk), 'YXZ');
    const lach = veer('lach', d.lach), sp = this.praat > 0 ? this.praat : 0, open = clamp(Math.max(veer('open', d.open * (sp ? .4 : 1)), sp * .75), 0, 1); this.mond(lach, open < .06 ? 0 : open);
    const bl = (t % 3.4) / .15, kn = bl < 1 ? 1 - Math.sin(bl * PI) * .93 : 1, dicht = d.dicht > .5; this.ogen.forEach(o => { o.open.visible = !dicht; o.dicht.visible = dicht; o.open.scale.y = kn; o.gl.position.z = clamp(d.draai * .06, -.012, .012); o.br.position.y = 1.045 + veer('br', d.br); o.br.rotation.x = o.s * veer('brs', d.brs); });
    for (const k of 'rl') { const q = k === 'r' ? r : l, sg = k === 'r' ? -1 : 1, sch = V(.12, .6, sg * .335), h = sch.clone().add(V(q[0], q[1], q[2])), a = ik(sch, h, .34, .32, V(-.25, -.7, sg * .9)), J = [sch, a.mid, a.end]; const PP = chain(...J, 18); this.arm[k].update(PP, PP.map((_, i) => .066 + .012 * i / 17)); this.bo[k].update(chain(...J, 4, .93, 1.02), [.079, .088, .088, .079]);
      const n = a.end.clone().sub(a.mid).normalize(), H1 = this.hand[k], wijs = k === 'r' && d.wijs; H1.los.visible = !wijs; H1.wijs.visible = !!wijs; H1.g.position.copy(a.end).addScaledVector(n, .035); const x = V(1, 0, 0).addScaledVector(n, -n.x).normalize(); H1.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, n, x.clone().cross(n))); H1.g.scale.set(1, 1, k === 'r' ? -1 : 1);
      if (k === 'r') this.greep.visible = this.racket.visible = !!d.racket;
      /* Dit is Lucky's linkerhand (rechts in beeld). De handpalm ligt aan de buitenkant van de greep, de vingers slaan voorlangs naar links in beeld en de duim komt van achteren. */
      if (k === 'r' && d.racket) { const a = .5 - this.zw * 1.15, om = V(.12, Math.cos(a), -Math.sin(a)).normalize(), kn = V(1, 0, 0).addScaledVector(n, .35); kn.addScaledVector(om, -om.dot(kn)).normalize(); const palm = kn.clone().cross(om), vl = V(1, 0, 0).addScaledVector(om, -om.x).normalize();
        this.racket.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(vl, om, vl.clone().cross(om))); this.racket.position.copy(H1.g.position); H1.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(palm, om, kn.clone().negate())); H1.g.scale.set(1, 1, -1); H1.wijs.visible = H1.los.visible = false; } }
    const lm = veer('lamp', d.lamp ? 1 : 0, 220, 16); this.lamp.visible = lm > .02; this.lamp.scale.setScalar(Math.max(.01, lm)); this.lamp.rotation.y = Math.sin(t * 2) * .2; this.zweet.visible = !!d.zweet; const zt = (t * .7) % 1; this.zweet.position.y = 1.08 - zt * .3; this.zweet.scale.setScalar(Math.min(1, zt * 5) * (1 - smooth((zt - .8) * 5)));
    this.sch.scale.setScalar(.95 - hh * 1.4); this.sch.material.opacity = 1 - hh * 2.5;
    const c = this.cam, asp = c.aspect; if (this.doel.kader) { const [z0, z1, y0, y1] = this.doel.kader, H = Math.max(y1 - y0, (z1 - z0) / asp), D = H / 2 / Math.tan(c.fov * PI / 360), y = (y0 + y1) / 2, z = (z0 + z1) / 2; const zw = t * Math.PI * 2 / 3.4; this.g.rotation.x = Math.cos(zw) * -.026; this.g.position.set(0, .024 * (1 - Math.cos(zw)), -.02 * Math.cos(zw)); this.sch.visible = false; this.R.toneMappingExposure = 1.7; c.position.set(D, y + .12, z); c.lookAt(0, y, z); c.updateProjectionMatrix(); this.R.render(this.scene, c); return; } this.R.toneMappingExposure = 1.22; this.g.rotation.x = 0; this.g.position.z = 0; this.sch.visible = true; const top = this.doel.lamp || this.doel.zw || this.naam === 'juich' ? 2.3 : 1.78, tp = veer('top', this.vast || top, 60, 14), H0 = Math.max(tp + .16, 1.95 / asp), D = H0 / 2 / Math.tan(c.fov * PI / 360); c.position.set(D, H0 * .5 - .06 + .5, D * -.04); c.lookAt(0, H0 * .5 - .1, 0); c.updateProjectionMatrix(); this.R.render(this.scene, c);
  }
}
