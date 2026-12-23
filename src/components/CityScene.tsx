// Cena 3D do Cidade 3D — Three.js puro (sem react-three-fiber: menos
// dependência, controle total do loop e do dispose).
//
// Codificação (o 3D codifica significado, não é decoração):
// - altura do prédio = consumo (modo padrão) ou ocupação (modo trocado)
// - cor do prédio = o outro indicador (ocupação ou consumo)
// - sol/ceu/janelas seguem a hora do slider (ciclo dia/noite)
// - prédio filtrado fora fica esmaecido, nunca some do mapa
// - clique seleciona o prédio (detalhe no painel lateral)
//
// Degradação graciosa (baseline A10): sem WebGL, a cena mostra um aviso
// e o usuário continua com a tabela e os KPIs — nada quebra.

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CITY_DATA, type Building } from "../lib/data";
import {
  colorForConsumption,
  colorForOccupancy,
  filterBuildings,
  formatHour,
  heightForConsumption,
  heightForOccupancy,
  isNight,
  normalizeHour,
  periodLabel,
} from "../lib/model";
import { useCityStore, type CameraPreset } from "../lib/store";
import { observarContextoWebgl } from "../lib/contexto-webgl";
import {
  MonitorQualidadeAdaptativa,
  classificaGpuTier,
  particulasDoTier,
  perfilQualidadeAdaptativa,
  pixelRatioDoTier,
  sondaSinaisGpu,
} from "../lib/gpu-quality";

const DAY_SKY = new THREE.Color("#bfd9f2");
const DUSK_SKY = new THREE.Color("#f6c89f");
const NIGHT_SKY = new THREE.Color("#16233a");
const DAY_SUN = new THREE.Color("#fff7e0");
const NIGHT_MOON = new THREE.Color("#93c5fd");

// Altura inicial dos prédios antes do loop ajustar (mesmo valor de
// model.MIN_HEIGHT_M).
const MIN_HEIGHT_PLACEHOLDER = 4;

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  aerea: { pos: [250, 230, 250], target: [0, 0, 0] },
  rua: { pos: [-10, 16, 195], target: [0, 24, -40] },
  topo: { pos: [0, 430, 1], target: [0, 0, 0] },
};

function skyColorFor(hour: number): THREE.Color {
  const h = normalizeHour(hour);
  if (h >= 6 && h < 8) return DAY_SKY.clone().lerp(DUSK_SKY, (8 - h) / 2);
  if (h >= 8 && h < 17) return DAY_SKY.clone();
  if (h >= 17 && h < 19) return DUSK_SKY.clone().lerp(NIGHT_SKY, (h - 17) / 2);
  return NIGHT_SKY.clone();
}

function sunPositionFor(hour: number): THREE.Vector3 {
  const h = normalizeHour(hour);
  // Sol nasce às 6h no leste (+x), põe-se às 18h no oeste (−x).
  const dayT = (h - 6) / 12; // 0..1 durante o dia
  const angle = Math.PI * Math.min(1, Math.max(0, dayT));
  const x = Math.cos(angle) * 300;
  const y = 40 + Math.sin(angle) * 260;
  const z = 120;
  if (h >= 6 && h < 18) return new THREE.Vector3(x, y, z);
  return new THREE.Vector3(-180, 160, -120); // lua
}

function groundTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas 2d indisponível");
  // Asfalto das ruas.
  ctx.fillStyle = "#c3ccd8";
  ctx.fillRect(0, 0, size, size);
  // Quadras (o distrito tem ruas a cada 80 m; 400 m → 5 quadras).
  const pxPerM = size / 440;
  const offset = (440 - 400) / 2;
  ctx.fillStyle = "#dfe6ee";
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      const x = (offset + i * 80 + 8) * pxPerM;
      const y = (offset + j * 80 + 8) * pxPerM;
      const w = 64 * pxPerM;
      ctx.fillRect(x, y, w, w);
    }
  }
  // Praça central (amarelo suave — a assinatura da identidade).
  ctx.fillStyle = "#fef3c7";
  const plaza = (offset + 2 * 80 + 8) * pxPerM;
  ctx.fillRect(plaza, plaza, 64 * pxPerM, 64 * pxPerM);
  // Linhas centrais das ruas.
  ctx.strokeStyle = "#f8fafc";
  ctx.lineWidth = 2;
  ctx.setLineDash([14, 12]);
  for (let i = 0; i <= 5; i++) {
    const p = (offset + i * 80) * pxPerM;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export default function CityScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  // Sonda de WebGL durante a renderização (lazy initializer, não em
  // efeito): se não houver WebGL, o componente já nasce no fallback
  // gracioso. setState dentro do efeito é anti-padrão (react-hooks).
  // Tier de GPU medido (A169): sem WebGL, fallback visivel com a
  // tabela e os KPIs; com GPU fraca, a cena degrada sem perder dado.
  const [tierInicial] = useState(() => classificaGpuTier(sondaSinaisGpu()));
  const webglError = tierInicial === "sem-webgl";
  const [hover, setHover] = useState<{ name: string; x: number; y: number } | null>(null);
  // Perda de contexto WebGL em runtime (A10): aviso acessível + retomada
  // no restore, em vez de cena congelada sem explicação.
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const perfil = perfilQualidadeAdaptativa(tierInicial);
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: perfil.antialias });
    } catch {
      // A sonda já provou que há WebGL; se a criação falhar mesmo assim,
      // o fallback é no DOM (nunca setState em efeito, nunca crash).
      container.textContent =
        "Visualização 3D indisponível: o navegador não conseguiu criar o contexto WebGL. Os KPIs, os filtros e a tabela abaixo continuam funcionando com os mesmos dados.";
      return;
    }
    renderer.setPixelRatio(pixelRatioDoTier(perfil, window.devicePixelRatio));
    renderer.shadowMap.enabled = perfil.sombras;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.setAttribute("aria-label", "Cidade 3D navegável: altura e cor dos prédios mostram consumo de energia e ocupação");
    container.appendChild(renderer.domElement);
    const pararDeObservarContexto = observarContextoWebgl(
      renderer.domElement,
      () => setContextLost(true),
      () => setContextLost(false),
    );

    const scene = new THREE.Scene();
    scene.background = skyColorFor(12);

    const camera = new THREE.PerspectiveCamera(50, 1, 1, 2000);
    camera.position.set(...CAMERA_PRESETS.aerea.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.aerea.target);
    controls.enableDamping = perfil.rotacaoAutomatica;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.minDistance = 40;
    controls.maxDistance = 800;

    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x64748b, 0.9);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(DAY_SUN, 2.2);
    sun.castShadow = perfil.sombras;
    sun.shadow.mapSize.set(perfil.mapaSombra, perfil.mapaSombra);
    sun.shadow.camera.left = -260;
    sun.shadow.camera.right = 260;
    sun.shadow.camera.top = 260;
    sun.shadow.camera.bottom = -260;
    sun.shadow.camera.far = 900;
    scene.add(sun);
    scene.add(sun.target);

    // Terreno com ruas desenhadas em canvas.
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(440, 440),
      new THREE.MeshStandardMaterial({ map: groundTexture(), roughness: 1 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Árvores (InstancedMesh — dezenas de árvores num só draw call).
    const treePositions: Array<[number, number]> = [];
    {
      const rng = (seed: number) => {
        let a = seed;
        return () => {
          a = (a * 1664525 + 1013904223) >>> 0;
          return a / 4294967296;
        };
      };
      const rand = rng(20261209);
      for (let i = 0; i < 48; i++) {
        const x = -200 + rand() * 400;
        const z = -200 + rand() * 400;
        // Fora das quadras construídas: nas calçadas (faixa das ruas).
        const onStreet = Math.abs((x % 80) + 40) > 32 || Math.abs((z % 80) + 40) > 32;
        if (onStreet) treePositions.push([x, z]);
      }
    }
    const trunkGeo = new THREE.CylinderGeometry(0.5, 0.7, 3, 6);
    const trunkMat = new THREE.MeshStandardMaterial({ color: "#78350f", roughness: 1 });
    const canopyGeo = new THREE.ConeGeometry(3.2, 7, 8);
    const canopyMat = new THREE.MeshStandardMaterial({ color: "#166534", roughness: 1 });
    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treePositions.length);
    const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, treePositions.length);
    const dummy = new THREE.Object3D();
    treePositions.forEach(([x, z], i) => {
      dummy.position.set(x, 1.5, z);
      dummy.updateMatrix();
      trunks.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, 6, z);
      dummy.updateMatrix();
      canopies.setMatrixAt(i, dummy.matrix);
    });
    trunks.castShadow = perfil.sombras;
    canopies.castShadow = perfil.sombras;
    // Arvores decorativas seguem a fracao do tier; predio (dado) nunca some.
    const arvoresVisiveis = particulasDoTier(treePositions.length, perfil);
    trunks.count = arvoresVisiveis;
    canopies.count = arvoresVisiveis;
    scene.add(trunks, canopies);

    // Postes de luz (emissivos à noite).
    const lampGeo = new THREE.CylinderGeometry(0.25, 0.25, 7, 6);
    const lampMat = new THREE.MeshStandardMaterial({
      color: "#334155",
      emissive: new THREE.Color("#facc15"),
      emissiveIntensity: 0,
    });
    const lampPositions: Array<[number, number]> = [];
    for (let i = -160; i <= 160; i += 80) {
      lampPositions.push([i, -196]);
      lampPositions.push([i, 196]);
      lampPositions.push([-196, i]);
      lampPositions.push([196, i]);
    }
    const lamps = new THREE.InstancedMesh(lampGeo, lampMat, lampPositions.length);
    lampPositions.forEach(([x, z], i) => {
      dummy.position.set(x, 3.5, z);
      dummy.updateMatrix();
      lamps.setMatrixAt(i, dummy.matrix);
    });
    scene.add(lamps);

    // Prédios: geometria unitária (altura 1) escalada em Y — a altura é o dado.
    const maxPeak = Math.max(...CITY_DATA.buildings.map((b) => b.peakKw));
    const boxGeo = new THREE.BoxGeometry(1, 1, 1);
    boxGeo.translate(0, 0.5, 0);
    const meshes = new Map<string, THREE.Mesh>();
    const materials = new Map<string, THREE.MeshStandardMaterial>();
    for (const b of CITY_DATA.buildings) {
      const mat = new THREE.MeshStandardMaterial({
        color: "#94a3b8",
        roughness: 0.85,
        metalness: 0.05,
        transparent: true,
      });
      const mesh = new THREE.Mesh(boxGeo, mat);
      mesh.scale.set(b.width, MIN_HEIGHT_PLACEHOLDER, b.depth);
      mesh.position.set(b.x, 0, b.z);
      mesh.castShadow = perfil.sombras;
      mesh.receiveShadow = perfil.sombras;
      mesh.userData.buildingId = b.id;
      scene.add(mesh);
      meshes.set(b.id, mesh);
      materials.set(b.id, mat);
    }
    // Marcador de seleção (caixa amarela ao redor do prédio escolhido).
    const selectionBox = new THREE.BoxHelper(new THREE.Object3D(), 0xfacc15);
    selectionBox.visible = false;
    scene.add(selectionBox);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let lastSelected: THREE.Mesh | null = null;

    const pick = (event: PointerEvent): Building | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects([...meshes.values()], false);
      if (hits.length === 0) return null;
      const id = hits[0].object.userData.buildingId as string;
      return CITY_DATA.buildings.find((b) => b.id === id) ?? null;
    };

    const onPointerMove = (event: PointerEvent) => {
      const hit = pick(event);
      if (hit) {
        const rect = renderer.domElement.getBoundingClientRect();
        setHover({ name: hit.name, x: event.clientX - rect.left, y: event.clientY - rect.top });
        renderer.domElement.style.cursor = "pointer";
      } else {
        setHover(null);
        renderer.domElement.style.cursor = "grab";
      }
    };
    const onClick = (event: PointerEvent) => {
      const hit = pick(event);
      useCityStore.getState().select(hit ? hit.id : null);
    };
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("click", onClick);

    // Resize.
    const resize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();

    // Presets de câmera (o store avisa via nonce).
    let lastNonce = -1;
    const applyPreset = (preset: CameraPreset) => {
      const p = CAMERA_PRESETS[preset];
      camera.position.set(...p.pos);
      controls.target.set(...p.target);
      controls.update();
    };

    let raf = 0;
    let disposed = false;
    const clock = new THREE.Clock();
    const tmpColor = new THREE.Color();
    const nightColor = new THREE.Color("#f59e0b");

    // prefers-reduced-motion: um quadro só, sem loop de animação —
    // acessibilidade e CPU (QA visual emula reduced-motion).
    const movimentoReduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Benchmark de frame time (A169): ajusta pixelRatio, sombra e
    // arvores decorativas sem remontar a cena nem esconder predio.
    const monitor = new MonitorQualidadeAdaptativa(tierInicial, (tier) => {
      const novoPerfil = perfilQualidadeAdaptativa(tier);
      renderer.setPixelRatio(pixelRatioDoTier(novoPerfil, window.devicePixelRatio));
      renderer.shadowMap.enabled = novoPerfil.sombras;
      sun.castShadow = novoPerfil.sombras;
      const visiveis = particulasDoTier(treePositions.length, novoPerfil);
      trunks.count = visiveis;
      canopies.count = visiveis;
      resize();
    });
    let ultimoFrame = performance.now();
    const animate = () => {
      if (disposed) return;
      const agora = performance.now();
      monitor.registrarFrame(agora - ultimoFrame);
      ultimoFrame = agora;
      if (!movimentoReduzido) raf = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const state = useCityStore.getState();
      const hour = normalizeHour(state.hour);
      const night = state.nightMode === "auto" ? isNight(hour) : state.nightMode === "noite";
      const nightFactor = night ? 1 : 0;

      // Céu, sol e luz ambiente seguem a hora.
      scene.background = skyColorFor(hour);
      const sunPos = sunPositionFor(hour);
      sun.position.copy(sunPos);
      sun.intensity = night ? 0.35 : 2.2;
      sun.color.copy(night ? NIGHT_MOON : DAY_SUN);
      hemi.intensity = night ? 0.35 : 0.9;
      lampMat.emissiveIntensity = nightFactor * 1.6;

      // Prédios: altura e cor seguem o modo de codificação e a hora.
      // Mesma regra de filtro do resto do app (model.filterBuildings).
      const shown = new Set(
        filterBuildings(
          CITY_DATA.buildings,
          {
            types: state.typeFilter,
            query: state.query,
            onlyAboveMean: state.onlyAboveMean,
          },
          hour,
        ).map((b) => b.id),
      );
      for (const b of CITY_DATA.buildings) {
        const mesh = meshes.get(b.id);
        const mat = materials.get(b.id);
        if (!mesh || !mat) continue;
        const kw = b.consumptionKwh[hour];
        const occ = b.occupancyPct[hour];
        const targetHeight =
          state.encoding === "consumo"
            ? heightForConsumption(kw, maxPeak)
            : heightForOccupancy(occ);
        const current = mesh.scale.y;
        const next = current + (targetHeight - current) * Math.min(1, dt * 6);
        mesh.scale.y = Math.abs(next - targetHeight) < 0.05 ? targetHeight : next;
        const colorCss =
          state.encoding === "consumo"
            ? colorForOccupancy(occ)
            : colorForConsumption(kw, maxPeak);
        tmpColor.set(colorCss);
        mat.color.lerp(tmpColor, Math.min(1, dt * 6));
        // Janelas acesas à noite: emissivo quente proporcional à ocupação.
        mat.emissive.copy(nightColor);
        mat.emissiveIntensity = nightFactor * (occ / 100) * 0.5;
        const isVisible = shown.has(b.id);
        mat.opacity += ((isVisible ? 1 : 0.22) - mat.opacity) * Math.min(1, dt * 6);
        if (state.selectedId === b.id && lastSelected !== mesh) {
          selectionBox.setFromObject(mesh);
          selectionBox.visible = true;
          lastSelected = mesh;
        }
      }
      if (state.selectedId === null && lastSelected !== null) {
        selectionBox.visible = false;
        lastSelected = null;
      }
      if (lastSelected) selectionBox.update();

      // Preset de câmera pedido pelo HUD.
      if (state.cameraPresetNonce !== lastNonce) {
        lastNonce = state.cameraPresetNonce;
        applyPreset(state.cameraPreset);
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      disposed = true;
      pararDeObservarContexto();
      cancelAnimationFrame(raf);
      observer.disconnect();
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("click", onClick);
      controls.dispose();
      boxGeo.dispose();
      trunkGeo.dispose();
      canopyGeo.dispose();
      lampGeo.dispose();
      ground.geometry.dispose();
      (ground.material as THREE.Material).dispose();
      for (const mat of materials.values()) mat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // Monta uma única vez: o loop lê o store por getState().
  }, [tierInicial]);

  const hour = useCityStore((s) => s.hour);

  if (webglError) {
    return (
      <div className="scene-fallback" data-estado="erro" data-fallback-sem-webgl="true" data-gpu-tier={tierInicial} role="alert">
        <h2>Erro: visualização 3D indisponível neste navegador</h2>
        <p>
          Este navegador não oferece WebGL, necessário para renderizar a cidade em 3D.
          Os KPIs, os filtros e a tabela abaixo continuam funcionando com os mesmos dados.
        </p>
      </div>
    );
  }

  return (
    <>
      <div
        ref={containerRef}
        className="scene-wrap"
        data-gpu-tier={tierInicial}
        role="application"
        aria-label="Cidade 3D navegável — arraste para girar, role para zoom, clique num prédio para ver o detalhe"
      />
      {contextLost ? (
        <div className="scene-fallback" role="status">
          <h2>Visualização 3D pausada</h2>
          <p>
            O navegador interrompeu o contexto WebGL (GPU ou driver). A cena
            volta sozinha se o contexto for restaurado; enquanto isso, os
            KPIs, os filtros e a tabela abaixo continuam com os mesmos dados.
          </p>
        </div>
      ) : null}
      <div className="scene-clock" aria-live="polite">
        <div className="clock-time">{formatHour(hour)}</div>
        <div className="clock-period">{periodLabel(hour)}</div>
      </div>
      <div className="scene-hint">Arraste para girar · Role para zoom · Clique num prédio</div>
      {hover ? (
        <div
          className="scene-hint"
          style={{ left: hover.x + 14, bottom: "auto", top: hover.y + 14 }}
          aria-hidden="true"
        >
          {hover.name}
        </div>
      ) : null}
    </>
  );
}
