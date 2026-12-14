import * as THREE from 'three';

const textureCache = new Map<string, THREE.CanvasTexture>();

function finalizeTexture(canvas: HTMLCanvasElement, repeat?: [number, number]): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  tex.needsUpdate = true;
  return tex;
}

export function getEpoxyFloorTexture(): THREE.CanvasTexture {
  const key = 'epoxy-floor-hidpi';
  if (textureCache.has(key)) return textureCache.get(key)!;

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#E6EEF6';
  ctx.fillRect(0, 0, 1024, 1024);

  for (let i = 0; i < 1600; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.58)' : 'rgba(148,175,204,0.18)';
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.strokeStyle = 'rgba(130, 158, 188, 0.34)';
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, 1024, 1024);
  ctx.beginPath();
  ctx.moveTo(512, 0);
  ctx.lineTo(512, 1024);
  ctx.moveTo(0, 512);
  ctx.lineTo(1024, 512);
  ctx.stroke();

  const tex = finalizeTexture(canvas, [9, 7]);
  textureCache.set(key, tex);
  return tex;
}

export function getDisplayTexture(
  title: string,
  primary: string,
  secondary: string,
  accent = '#1E4E79'
): THREE.CanvasTexture {
  const key = `disp-hd-${title}-${primary}-${secondary}-${accent}`;
  if (textureCache.has(key)) return textureCache.get(key)!;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(2, 2);

  ctx.fillStyle = '#0B1626';
  ctx.fillRect(0, 0, 256, 128);

  ctx.strokeStyle = '#1E4E79';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(4, 4, 248, 120);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 14px Inter, sans-serif';
  ctx.fillText(title, 16, 28);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 30px Inter, sans-serif';
  ctx.fillText(primary, 16, 70);

  ctx.fillStyle = '#E2E8F0';
  ctx.font = '600 14px Inter, sans-serif';
  ctx.fillText(secondary, 16, 104);

  const tex = finalizeTexture(canvas);
  textureCache.set(key, tex);
  return tex;
}

export function getMicroscopyLiveTexture(): THREE.CanvasTexture {
  const key = 'microscopy-live-cells-hd';
  if (textureCache.has(key)) return textureCache.get(key)!;

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(2, 2);

  const grad = ctx.createRadialGradient(256, 160, 20, 256, 160, 260);
  grad.addColorStop(0, '#1B334D');
  grad.addColorStop(1, '#0B1726');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 320);

  for (let i = 0; i < 44; i++) {
    const cx = 35 + ((i * 73) % 440);
    const cy = 46 + ((i * 59) % 230);
    const rx = 18 + (i % 4) * 5;
    const ry = 9 + (i % 3) * 3;
    const angle = (i * 0.65) % Math.PI;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(55, 200, 255, 0.2)';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.78)';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(2, 0, 4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(224, 242, 254, 0.9)';
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
  ctx.fillRect(0, 0, 512, 36);
  ctx.fillStyle = '#1E4E79';
  ctx.font = '700 14px Inter, sans-serif';
  ctx.fillText('PHASE CONTRAST 10×  •  HeLa MONOLAYER', 14, 23);
  ctx.fillStyle = '#38C172';
  ctx.fillText('78% CONFLUENT', 372, 23);

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(410, 295);
  ctx.lineTo(485, 295);
  ctx.stroke();
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '600 12px Inter, sans-serif';
  ctx.fillText('100 µm', 425, 286);

  const tex = finalizeTexture(canvas);
  textureCache.set(key, tex);
  return tex;
}

export function getCleanroomTelemetryTexture(): THREE.CanvasTexture {
  const key = 'cleanroom-wall-telemetry-hd';
  if (textureCache.has(key)) return textureCache.get(key)!;

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(2, 2);

  ctx.fillStyle = '#0B192C';
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = '#1E4E79';
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, 496, 240);

  ctx.fillStyle = '#E2E8F0';
  ctx.font = '700 18px Inter, sans-serif';
  ctx.fillText('BSL-2 CLEANROOM ENVIRONMENTAL MONITOR', 24, 42);

  const metrics = [
    { label: 'DIFFERENTIAL PRESSURE', val: '+15.4 Pa', col: '#38C172', x: 24, y: 102 },
    { label: 'ROOM TEMP / RH', val: '21.5°C • 44%', col: '#E2E8F0', x: 270, y: 102 },
    { label: 'CO₂ SUPPLY LINE', val: '5.0% OK', col: '#38C172', x: 24, y: 184 },
    { label: 'O₂ CRYOROOM MONITOR', val: '20.9% SAFE', col: '#38C172', x: 270, y: 184 },
  ];

  for (const m of metrics) {
    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 12px Inter, sans-serif';
    ctx.fillText(m.label, m.x, m.y);
    ctx.fillStyle = m.col;
    ctx.font = '700 26px Inter, sans-serif';
    ctx.fillText(m.val, m.x, m.y + 34);
  }

  const tex = finalizeTexture(canvas);
  textureCache.set(key, tex);
  return tex;
}

export function getWallPosterTexture(
  kind: 'growth_curve' | 'bsc_airflow' | 'bsl2_protocol'
): THREE.CanvasTexture {
  const key = `poster-hd-${kind}`;
  if (textureCache.has(key)) return textureCache.get(key)!;

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 768;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(2, 2);

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 512, 384);

  ctx.fillStyle = '#0F2A4A';
  ctx.fillRect(0, 0, 512, 58);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 20px Inter, sans-serif';

  if (kind === 'growth_curve') {
    ctx.fillText('MAMMALIAN CELL GROWTH KINETICS', 24, 36);

    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(64, 90);
    ctx.lineTo(64, 315);
    ctx.lineTo(468, 315);
    ctx.stroke();

    ctx.strokeStyle = '#0F2A4A';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(68, 300);
    ctx.bezierCurveTo(155, 298, 210, 210, 275, 130);
    ctx.bezierCurveTo(320, 98, 395, 98, 458, 128);
    ctx.stroke();

    ctx.fillStyle = 'rgba(56, 193, 114, 0.16)';
    ctx.fillRect(225, 95, 74, 220);
    ctx.fillStyle = '#15803D';
    ctx.font = '700 13px Inter, sans-serif';
    ctx.fillText('PASSAGE AT', 228, 114);
    ctx.fillText('70–80%', 238, 132);

    ctx.fillStyle = '#334155';
    ctx.font = '600 14px Inter, sans-serif';
    ctx.fillText('1. Lag', 90, 342);
    ctx.fillText('2. Log Growth', 210, 342);
    ctx.fillText('3. Stationary', 345, 342);
  } else if (kind === 'bsc_airflow') {
    ctx.fillText('CLASS II BSC LAMINAR FLOW', 24, 36);

    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 3;
    ctx.strokeRect(110, 88, 292, 215);

    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(114, 92, 284, 32);
    ctx.fillStyle = '#0369A1';
    ctx.font = '700 13px Inter, sans-serif';
    ctx.fillText('DOWNFLOW HEPA FILTER (99.97%)', 138, 113);

    ctx.strokeStyle = '#1E4E79';
    ctx.lineWidth = 3;
    for (const ax of [165, 225, 285, 345]) {
      ctx.beginPath();
      ctx.moveTo(ax, 135);
      ctx.lineTo(ax, 255);
      ctx.stroke();
    }

    ctx.fillStyle = '#38C172';
    ctx.font = '600 14px Inter, sans-serif';
    ctx.fillText('→ Inward Air Curtain Protects Operator', 110, 336);
    ctx.fillStyle = '#0F2A4A';
    ctx.fillText('↓ Sterile Vertical Flow Protects Cells', 110, 360);
  } else {
    ctx.fillText('ASEPTIC CELL CULTURE PROTOCOL', 24, 36);
    const items = [
      '1. Don cuffed lab coat, safety glasses & nitrile gloves',
      '2. Sanitize gloves & bottles with 70% ethanol',
      '3. Purge Class II BSC blower 15 min before opening',
      '4. Pre-warm DMEM + 10% FBS to 37°C in water bath',
      '5. Inspect monolayer at 4× / 10× for contamination',
      '6. Incubate at 37.0°C, 5.0% CO₂ & >93% humidity',
      '7. Segregate biological waste for 121°C autoclave',
    ];
    ctx.font = '600 15px Inter, sans-serif';
    items.forEach((line, idx) => {
      ctx.fillStyle = idx % 2 === 0 ? '#EEF3F8' : '#FFFFFF';
      ctx.fillRect(20, 76 + idx * 41, 472, 34);
      ctx.fillStyle = '#1F2937';
      ctx.fillText(line, 32, 98 + idx * 41);
    });
  }

  const tex = finalizeTexture(canvas);
  textureCache.set(key, tex);
  return tex;
}
