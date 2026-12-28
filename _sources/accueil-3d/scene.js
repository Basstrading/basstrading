// Accueil : un Market Profile en 3D, construit comme en vrai. Chaque bloc est un TPO : une lettre par demi-heure, posée
// à chaque prix touché. La zone de valeur (70 % des TPO) et le POC sont CALCULÉS, pas dessinés.
// Assembler : cd _sources/accueil-3d && npm i && npm run assembler   (écrit js/accueil-3d.js)
import { WebGLRenderer, Scene, PerspectiveCamera, Group, InstancedMesh, MeshStandardMaterial, MeshBasicMaterial, CanvasTexture, SRGBColorSpace,
  HemisphereLight, DirectionalLight, PlaneGeometry, ShadowMaterial, Mesh, Object3D, Color, Vector2, Vector3, Raycaster, PCFShadowMap, NoToneMapping } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { profil } from './profil.js';

const BLEU = new Color('#0a63f5'), CLAIR = new Color('#d3dbe8'), POC = new Color('#17181c');
// Séance d'exemple : prix bas et haut de chaque demi-heure, en lignes.
const SEANCE = [[10, 19], [12, 21], [14, 23], [13, 20], [11, 17], [9, 16], [10, 17], [11, 18], [12, 17], [8, 15], [5, 13], [3, 11], [6, 14]];

function lettre(l) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 64, 64);
  x.fillStyle = '#fff'; x.font = '800 40px Outfit, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(l, 32, 35);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}

export function lancer(zone) {
  const toile = zone.querySelector('canvas'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const moteur = new WebGLRenderer({ canvas: toile, alpha: true, antialias: true, powerPreference: 'low-power' });
  moteur.toneMapping = NoToneMapping; moteur.shadowMap.enabled = true; moteur.shadowMap.type = PCFShadowMap;
  const scene = new Scene(), camera = new PerspectiveCamera(28, 1, 1, 120), monde = new Group(); scene.add(monde);
  scene.add(new HemisphereLight('#ffffff', '#c3cede', 2.1));
  const soleil = new DirectionalLight('#ffffff', 2.4); soleil.position.set(-9, 20, 17); soleil.castShadow = true;
  soleil.shadow.mapSize.set(1024, 1024); Object.assign(soleil.shadow.camera, { left: -18, right: 18, top: 20, bottom: -18, far: 60 }); soleil.shadow.radius = 6; soleil.shadow.bias = -0.0006;
  scene.add(soleil);
  const sol = new Mesh(new PlaneGeometry(90, 60), new ShadowMaterial({ opacity: 0.13 })); sol.rotation.x = -Math.PI / 2; sol.position.y = -12.6; sol.receiveShadow = true; monde.add(sol);

  const forme = new RoundedBoxGeometry(0.92, 0.92, 0.92, 2, 0.11), pose = new Object3D(), blocs = [], MILIEU = 13;
  const cote = new MeshStandardMaterial({ roughness: 0.62 });
  function seance(plages, x0) {
    const p = profil(plages);
    plages.forEach((_, n) => {
      const ici = p.tpos.filter((t) => t.periode === n);
      const face = new MeshStandardMaterial({ roughness: 0.62, emissive: '#ffffff', emissiveMap: lettre(String.fromCharCode(65 + n)), emissiveIntensity: 0.95 });
      const m = new InstancedMesh(forme, [cote, cote, cote, cote, face, cote], ici.length);
      m.castShadow = m.receiveShadow = true; m.frustumCulled = false; monde.add(m);
      ici.forEach((t, i) => {
        m.setColorAt(i, t.prix === p.poc ? POC : t.prix >= p.val && t.prix <= p.vah ? BLEU : CLAIR);
        blocs.push({ m, i, prix: t.prix, x: x0 - t.colonne, y: t.prix - MILIEU, depart: n * 95 + i * 22, leve: 0 });
      });
      m.instanceColor.needsUpdate = true;
    });
    return p;
  }
  const DROITE = 3.4, jour = seance(SEANCE, DROITE);
  const fin = Math.max(...blocs.map((b) => b.depart)) + 620;

  // Repères : posés en HTML (nets, lisibles, traduisibles), accrochés aux vrais prix calculés
  const reperes = [...zone.querySelectorAll('[data-prix]')].map((e) => {
    const prix = jour[e.dataset.prix], large = jour.tpos.filter((t) => t.prix === prix).length;
    return { e, p: new Vector3(DROITE - large - 0.1, prix - MILIEU + (e.dataset.prix === 'vah' ? 0.5 : e.dataset.prix === 'val' ? -0.5 : 0), 0.5) };
  });

  let debut = 0, tour = 0, but = 0, monte = 0, butMonte = 0, ligne = null, prevu = 0, visible = true, taille = [0, 0], fini = false;
  const v = new Vector3(), rayon = new Raycaster(), souris = new Vector2();
  const rebond = (x) => (x >= 1 ? 1 : 1 - Math.pow(1 - x, 3) * Math.cos(x * 2.4));
  function image(t) {
    prevu = 0;
    if (!visible) return;
    debut ||= t;
    const age = calme ? fin : t - debut; let bouge = age < fin;
    tour += (but - tour) * 0.09; monte += (butMonte - monte) * 0.09;
    if (Math.abs(but - tour) + Math.abs(butMonte - monte) > 0.0008) bouge = true;
    for (const b of blocs) {
      const vise = b.prix === ligne ? 1.5 : 0; b.leve += (vise - b.leve) * 0.2;
      if (Math.abs(vise - b.leve) > 0.004) bouge = true; else b.leve = vise;
      const k = rebond(Math.max(0, Math.min(1, (age - b.depart) / 620)));
      pose.position.set(b.x, b.y + (1 - k) * 9, b.leve); pose.scale.setScalar(Math.max(0.0001, k)); pose.updateMatrix(); b.m.setMatrixAt(b.i, pose.matrix); b.m.instanceMatrix.needsUpdate = true;
    }
    monde.rotation.set(monte, 0.46 + tour, 0);
    moteur.render(scene, camera);
    for (const r of reperes) { v.copy(r.p).applyMatrix4(monde.matrixWorld).project(camera); r.e.style.transform = `translate(${((v.x + 1) / 2) * taille[0]}px,${((1 - v.y) / 2) * taille[1]}px)`; }
    if (!fini && age >= fin - 500) { fini = true; zone.classList.add('pret'); }
    if (bouge) redessiner();
  }
  const redessiner = () => { prevu ||= requestAnimationFrame(image); };
  function cadrer() {
    const { width: l, height: h } = zone.getBoundingClientRect(); if (!l || !h) return;
    taille = [l, h]; moteur.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); moteur.setSize(l, h, false);
    const a = l / h; camera.aspect = a; camera.position.set(-1.2, 3.2, a > 0.95 ? 46 : 46 + (0.95 - a) * 44); camera.lookAt(-1.4, -0.4, 0); camera.updateProjectionMatrix(); redessiner();
  }
  new ResizeObserver(cadrer).observe(zone);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) redessiner(); }).observe(zone);
  toile.addEventListener('webglcontextlost', () => zone.classList.add('fixe'));
  if (!calme && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    zone.closest('section').addEventListener('pointermove', (e) => {
      but = (e.clientX / innerWidth - 0.6) * 0.42; butMonte = (e.clientY / innerHeight - 0.5) * 0.12;
      const c = toile.getBoundingClientRect(); souris.set(((e.clientX - c.left) / c.width) * 2 - 1, 1 - ((e.clientY - c.top) / c.height) * 2);
      rayon.setFromCamera(souris, camera); ligne = null;
      if (Math.abs(souris.x) <= 1 && Math.abs(souris.y) <= 1) { const o = rayon.intersectObjects(monde.children.filter((x) => x.isInstancedMesh))[0]; if (o) { const b = blocs.find((x) => x.m === o.object && x.i === o.instanceId); if (b) ligne = b.prix; } }
      redessiner();
    }, { passive: true });
  } else if (!calme) addEventListener('scroll', () => { if (visible) { but = Math.max(-0.35, Math.min(0.35, (innerHeight * 0.45 - zone.getBoundingClientRect().top) / innerHeight * 0.55)); redessiner(); } }, { passive: true });
}
