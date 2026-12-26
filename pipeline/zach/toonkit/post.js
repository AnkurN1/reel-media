composer.addPass(renderPass);
// --- toon post: ink outlines + lens blur from a normal/depth pre-pass ---
const PR = renderer.getPixelRatio(), DW = W * PR, DH = H * PR;
const nrt = new THREE.WebGLRenderTarget(DW, DH, { depthTexture: new THREE.DepthTexture(DW, DH) });
const nmat = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide });
const cardMats = new Map();
const cardMat = (tex) => { if (!cardMats.has(tex)) cardMats.set(tex, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: tex } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform sampler2D map; varying vec2 vUv; void main(){ if(texture2D(map,vUv).a<0.5) discard; gl_FragColor=vec4(0.5,0.5,1.0,1.0); }' })); return cardMats.get(tex); };
const VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
const ink = new ShaderPass({ uniforms: { tDiffuse: { value: null }, tN: { value: null }, tD: { value: null }, px: { value: new THREE.Vector2(1 / DW, 1 / DH) }, near: { value: 0.1 }, far: { value: 100 }, w: { value: 2.3 * PR / 1.5 * 1.3 } },
  vertexShader: VS, fragmentShader: `uniform sampler2D tDiffuse, tN, tD; uniform vec2 px; uniform float near, far, w; varying vec2 vUv;
  float Z(vec2 u){ float d=texture2D(tD,u).x; return (near*far)/(far-d*(far-near)); }
  void main(){ float z=Z(vUv); vec3 n=texture2D(tN,vUv).rgb*2.0-1.0; float e=0.0;
    for(int i=0;i<8;i++){ float a=float(i)*0.785398; vec2 o=vec2(cos(a),sin(a))*px*w; float z1=Z(vUv+o), z2=Z(vUv-o);
      float jump=(1.0/z-1.0/z1)-(1.0/z2-1.0/z);                 // 2nd difference of 1/z: zero on planes
      e=max(e, smoothstep(0.012,0.028, jump*z));
      vec4 q=texture2D(tN,vUv+o); if(q.a>0.5 && abs(z1-z)<z*0.012) e=max(e, smoothstep(0.62,0.9, 1.0-dot(n,q.rgb*2.0-1.0))*0.85); }
    vec4 c=texture2D(tDiffuse,vUv); if(z>60.0) e=0.0;
    gl_FragColor=vec4(mix(c.rgb, vec3(0.012,0.006,0.02), e), c.a); }` });
const lens = new ShaderPass({ uniforms: { tDiffuse: { value: null }, tD: { value: null }, px: { value: new THREE.Vector2(1 / DW, 1 / DH) }, near: { value: 0.1 }, far: { value: 100 }, focus: { value: 5 }, maxR: { value: 9 * PR / 1.5 } },
  vertexShader: VS, fragmentShader: `uniform sampler2D tDiffuse, tD; uniform vec2 px; uniform float near, far, focus, maxR; varying vec2 vUv;
  float Z(vec2 u){ float d=texture2D(tD,u).x; return (near*far)/(far-d*(far-near)); }
  float coc(float z){ return clamp((z-focus*1.25)/(focus*1.6),0.0,1.0)*maxR + clamp((focus*0.6-z)/(focus*0.5),0.0,1.0)*maxR; }
  void main(){ float z=Z(vUv); float r=coc(z); vec3 acc=texture2D(tDiffuse,vUv).rgb; float n=1.0;
    for(int i=1;i<40;i++){ float fi=float(i); float a=fi*2.39996; vec2 u=vUv+vec2(cos(a),sin(a))*sqrt(fi/40.0)*max(r,0.01)*px;
      float zs=Z(u); float k=(zs<z-0.3 && coc(zs)<r*0.5)?0.0:1.0; acc+=texture2D(tDiffuse,u).rgb*k; n+=k; }
    gl_FragColor=vec4(acc/n,1.0); }` });
composer.addPass(ink);
composer.addPass(lens);
function prepass(scene, cam, focus) {
  const saved = [];
  scene.traverse(o => {
    if (!(o.isMesh || o.isPoints || o.isSprite || o.isLine)) return;
    saved.push([o, o.material, o.visible]);
    const m = o.material;
    const sign = m && m.transparent && m.map && o.isMesh && !o.userData.noink && m.opacity > 0.9 && m.blending === THREE.NormalBlending;
    if (sign) o.material = cardMat(m.map);                       // boards and signs: keep their own shape
    else if (o === scene.userData.sky || o.userData.noink || o.isPoints || o.isSprite || o.isLine || (m && (m.transparent || m.isShadowMaterial))) o.visible = false;
    else if (o.userData.card) o.material = cardMat(o.userData.card);
    else o.material = nmat;
  });
  // children of hidden sky (clouds) are skipped with it
  const tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping;
  renderer.setRenderTarget(nrt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, cam);
  renderer.setRenderTarget(null); renderer.toneMapping = tm;
  for (const [o, m, v] of saved) { o.material = m; o.visible = v; }
  let f = focus;
  if (!f) { const ds = (globalThis.__humans || []).map(({ h }) => { let p = h.root; while (p && p !== scene) p = p.parent; if (!p) return null; const v = h.j.head.getWorldPosition(new THREE.Vector3()).project(cam); return (Math.abs(v.x) < 1 && Math.abs(v.y) < 1 && v.z < 1) ? h.j.head.getWorldPosition(new THREE.Vector3()).distanceTo(cam.position) : null; }).filter(x => x != null).sort((a, b) => a - b); f = ds.length ? ds[0] : 9; lens.enabled = ds.length > 0; } else lens.enabled = true;
  for (const p of [ink, lens]) { p.uniforms.tD.value = nrt.depthTexture; p.uniforms.near.value = cam.near; p.uniforms.far.value = cam.far; }
  ink.uniforms.tN.value = nrt.texture; lens.uniforms.focus.value = f;
}
