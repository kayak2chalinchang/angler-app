import * as THREE from "three";
import type { GearItem } from "../../types/angler";

function buildBraidLineTexture(tint = "#2A9D8F"): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, 128, 128);
    // Fine densely wound horizontal PE braided line grooves
    for (let y = 0; y < 128; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.28)";
      ctx.fillRect(0, y, 128, 1.5);
    }
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1;
    for (let x = -128; x < 256; x += 8) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 64, 128);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildCarbonWeaveTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#1D242B";
    ctx.fillRect(0, 0, 64, 64);
    for (let y = 0; y < 64; y += 8) {
      for (let x = 0; x < 64; x += 8) {
        const alt = ((x + y) / 8) % 2 === 0;
        ctx.fillStyle = alt ? "#2E3842" : "#141A20";
        ctx.fillRect(x, y, 7, 7);
        ctx.fillStyle = alt ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.2)";
        ctx.fillRect(x, y, 7, 2);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 16);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildCorkTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#C99E6D";
    ctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 140; i++) {
      const x = (i * 37) % 128;
      const y = (i * 53) % 128;
      ctx.fillStyle = i % 3 === 0 ? "#A47848" : "#DFBA8E";
      ctx.fillRect(x, y, 4 + (i % 7), 1.8 + (i % 3));
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildMinnowFoilTexture(accentHex: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, accentHex);
    grad.addColorStop(0.35, "#DCE8F0");
    grad.addColorStop(0.68, "#F4F8FB");
    grad.addColorStop(1, "#FFE4B8");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 128);

    // Holographic diamond crosshatch foil
    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = 1;
    for (let x = -128; x < 384; x += 10) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 90, 128);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + 90, 0);
      ctx.lineTo(x, 128);
      ctx.stroke();
    }
    // Painted gill plate arc
    ctx.strokeStyle = "rgba(20,30,38,0.65)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(54, 64, 34, -0.7, 0.75);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Museum walnut/slate display base with brass front nameplate (ACNH museum collectible vibe).
 */
function buildMuseumGearPlinth(isFavorite: boolean, accentHex: string, isWoodTheme: boolean): THREE.Group {
  const plinth = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({
    color: isWoodTheme ? "#8A623F" : "#212B33",
    roughness: isWoodTheme ? 0.52 : 0.36,
    metalness: isWoodTheme ? 0.08 : 0.35,
  });

  // Stepped rectangular beveled display plinth
  const lower = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.18, 1.56), baseMat);
  lower.position.y = -0.96;
  plinth.add(lower);

  const upper = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.1, 1.36), baseMat);
  upper.position.y = -0.84;
  plinth.add(upper);

  // Soft dark felt display pad on top
  const feltMat = new THREE.MeshStandardMaterial({
    color: isWoodTheme ? "#3A3128" : "#13191E",
    roughness: 0.94,
    metalness: 0.02,
  });
  const felt = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.02, 1.24), feltMat);
  felt.position.y = -0.78;
  plinth.add(felt);

  // Metallic accent inlay trim around the plinth
  const trimMat = new THREE.MeshStandardMaterial({
    color: isFavorite ? "#E9C46A" : accentHex,
    roughness: 0.22,
    metalness: 0.88,
  });
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.03), trimMat);
  plaque.position.set(0, -0.95, 0.79);
  plinth.add(plaque);

  const trimEdges = new THREE.EdgesGeometry(new THREE.BoxGeometry(2.17, 0.11, 1.37));
  const trimLines = new THREE.LineSegments(
    trimEdges,
    new THREE.LineBasicMaterial({
      color: isFavorite ? "#F4D582" : accentHex,
      transparent: true,
      opacity: isFavorite ? 0.75 : 0.4,
    })
  );
  trimLines.position.y = -0.84;
  plinth.add(trimLines);

  return plinth;
}

/**
 * Builds high-detail realistic multi-part 3D fishing gear models.
 */
export function buildGearDioramaGroup(gear: GearItem, isWoodTheme: boolean): THREE.Group {
  const root = new THREE.Group();
  const accentHex = gear.accentColor || "#E9C46A";
  root.add(buildMuseumGearPlinth(gear.isFavorite, accentHex, isWoodTheme));

  const gunmetalMat = new THREE.MeshStandardMaterial({
    color: "#28323B",
    roughness: 0.28,
    metalness: 0.72,
  });
  const darkCarbonMat = new THREE.MeshStandardMaterial({
    map: buildCarbonWeaveTexture(),
    roughness: 0.34,
    metalness: 0.38,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: "#E4ECF2",
    roughness: 0.12,
    metalness: 0.95,
  });
  const brushedAluMat = new THREE.MeshStandardMaterial({
    color: "#B6C4CE",
    roughness: 0.24,
    metalness: 0.86,
  });
  const accentAnodizedMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    roughness: 0.2,
    metalness: 0.88,
  });
  const evaMat = new THREE.MeshStandardMaterial({
    color: "#1B2026",
    roughness: 0.88,
    metalness: 0.04,
  });
  const corkMat = new THREE.MeshStandardMaterial({
    map: buildCorkTexture(),
    roughness: 0.82,
    metalness: 0.02,
  });
  const braidLineMat = new THREE.MeshStandardMaterial({
    map: buildBraidLineTexture("#35A89A"),
    roughness: 0.62,
    metalness: 0.08,
  });
  const acrylicStandMat = new THREE.MeshPhysicalMaterial({
    color: "#D8EFF5",
    roughness: 0.08,
    metalness: 0.05,
    transparent: true,
    opacity: 0.36,
  });

  const model = new THREE.Group();
  const sub = gear.subType || "";

  if (gear.category === "reel") {
    if (sub.includes("水滴")) {
      // ==================== REALISTIC LOW-PROFILE BAITCASTING REEL ====================
      // Clear acrylic stand cradle holding the reel at display angle
      const standPost = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.45), acrylicStandMat);
      standPost.position.set(0, -0.58, 0);
      root.add(standPost);

      // Sculpted aerodynamic side-plate profile (extruded contour, not a box)
      const sideShape = new THREE.Shape();
      sideShape.moveTo(-0.56, -0.22);
      sideShape.quadraticCurveTo(-0.7, 0.05, -0.42, 0.32);
      sideShape.quadraticCurveTo(0.05, 0.42, 0.46, 0.22);
      sideShape.quadraticCurveTo(0.62, 0.08, 0.56, -0.18);
      sideShape.quadraticCurveTo(0.24, -0.32, -0.24, -0.3);
      sideShape.closePath();

      const sideGeo = new THREE.ExtrudeGeometry(sideShape, {
        depth: 0.2,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.04,
        bevelSegments: 4,
      });

      // Left palming sideplate
      const leftPlate = new THREE.Mesh(sideGeo, gunmetalMat);
      leftPlate.rotation.y = Math.PI / 2;
      leftPlate.position.set(-0.62, 0.0, 0);
      model.add(leftPlate);

      // Right gear-box sideplate (slightly thicker for main drive gear)
      const rightPlate = new THREE.Mesh(sideGeo, gunmetalMat);
      rightPlate.rotation.y = Math.PI / 2;
      rightPlate.position.set(0.36, 0.0, 0);
      rightPlate.scale.set(1.04, 1.04, 1.15);
      model.add(rightPlate);

      // Sculpted top frame bridge + rear thumb clutch bar
      const topHood = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.1, 0.38), darkCarbonMat);
      topHood.position.set(-0.04, 0.24, -0.24);
      topHood.rotation.x = 0.28;
      model.add(topHood);

      const thumbBar = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.09, 0.22), brushedAluMat);
      thumbBar.position.set(-0.04, -0.04, -0.48);
      thumbBar.rotation.x = -0.35;
      model.add(thumbBar);

      // Front level-wind worm shaft & ceramic line guide
      const wormBar = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.84, 14), chromeMat);
      wormBar.rotation.z = Math.PI / 2;
      wormBar.position.set(-0.04, 0.02, 0.44);
      model.add(wormBar);

      const guideRing = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.022, 10, 18), accentAnodizedMat);
      guideRing.position.set(0.08, 0.04, 0.48);
      model.add(guideRing);

      // Deep CNC Perforated Spool + Wound PE Braided Line Core
      const spoolFlangeL = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.05, 32), accentAnodizedMat);
      spoolFlangeL.rotation.z = Math.PI / 2;
      spoolFlangeL.position.set(-0.36, 0.04, 0.04);
      model.add(spoolFlangeL);

      const spoolFlangeR = spoolFlangeL.clone();
      spoolFlangeR.position.x = 0.28;
      model.add(spoolFlangeR);

      const lineCore = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.275, 0.6, 32), braidLineMat);
      lineCore.rotation.z = Math.PI / 2;
      lineCore.position.set(-0.04, 0.04, 0.04);
      model.add(lineCore);

      // Cast-control tension knob + 5-arm CNC Star Drag
      const tensionKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.14, 20), accentAnodizedMat);
      tensionKnob.rotation.z = Math.PI / 2;
      tensionKnob.position.set(0.68, -0.05, 0.14);
      model.add(tensionKnob);

      const starGroup = new THREE.Group();
      starGroup.position.set(0.69, 0.03, -0.04);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.28, 0.06), accentAnodizedMat);
        arm.position.set(0, Math.cos(a) * 0.14, Math.sin(a) * 0.14);
        arm.rotation.x = a;
        starGroup.add(arm);
      }
      model.add(starGroup);

      // Swept 3K Carbon Dual Crank Arm + Sculpted Twin Knobs
      const crankArm = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.12, 1.18), darkCarbonMat);
      crankArm.position.set(0.8, 0.03, -0.04);
      crankArm.rotation.x = 0.34;
      model.add(crankArm);

      const centerNut = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.08, 6), accentAnodizedMat);
      centerNut.rotation.z = Math.PI / 2;
      centerNut.position.set(0.84, 0.03, -0.04);
      model.add(centerNut);

      for (const dir of [-1, 1]) {
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.22, 12), chromeMat);
        shaft.rotation.z = Math.PI / 2;
        shaft.position.set(0.92, 0.03 + dir * 0.18, -0.04 + dir * 0.5);
        model.add(shaft);

        const knob = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.16, 8, 16), evaMat);
        knob.rotation.z = Math.PI / 2;
        knob.position.set(0.98, 0.03 + dir * 0.18, -0.04 + dir * 0.5);
        model.add(knob);

        const endCap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 16), accentAnodizedMat);
        endCap.rotation.z = Math.PI / 2;
        endCap.position.set(1.12, 0.03 + dir * 0.18, -0.04 + dir * 0.5);
        model.add(endCap);
      }

      // Reel foot underneath
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.88), brushedAluMat);
      foot.position.set(-0.04, -0.32, 0);
      model.add(foot);
      model.position.set(-0.1, -0.05, 0);
    } else if (sub.includes("鼓") || sub.includes("电绞")) {
      // ==================== REALISTIC ROUND DRUM / ELECTRIC REEL ====================
      const isElectric = sub.includes("电绞");
      const plateL = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.16, 36), brushedAluMat);
      plateL.rotation.z = Math.PI / 2;
      plateL.position.x = -0.44;
      model.add(plateL);

      const plateR = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.22, 36), brushedAluMat);
      plateR.rotation.z = Math.PI / 2;
      plateR.position.x = 0.44;
      model.add(plateR);

      // Machined gold bevel rings on both sideplates
      for (const sx of [-0.52, 0.55]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.028, 12, 36), accentAnodizedMat);
        ring.rotation.y = Math.PI / 2;
        ring.position.x = sx;
        model.add(ring);
      }

      // Wide line-loaded spool
      const lineSpool = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.72, 32), braidLineMat);
      lineSpool.rotation.z = Math.PI / 2;
      model.add(lineSpool);

      // Stainless frame pillars
      for (const angle of [0.8, 2.3, 4.2]) {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 12), chromeMat);
        pillar.rotation.z = Math.PI / 2;
        pillar.position.set(0, Math.sin(angle) * 0.52, Math.cos(angle) * 0.52);
        model.add(pillar);
      }

      // Digital LCD depth counter for Electric Reel
      if (isElectric) {
        const screenHousing = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, 0.44), gunmetalMat);
        screenHousing.position.set(0, 0.54, 0.05);
        model.add(screenHousing);
        const lcd = new THREE.Mesh(
          new THREE.PlaneGeometry(0.42, 0.26),
          new THREE.MeshBasicMaterial({ color: "#80E8B0" })
        );
        lcd.rotation.x = -Math.PI / 2;
        lcd.position.set(0, 0.635, 0.05);
        model.add(lcd);
      }

      // Counterbalanced Jigging Power Handle + Oversized Round CNC Knob
      const powerArm = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.14, 0.92), brushedAluMat);
      powerArm.position.set(0.66, 0.08, 0.22);
      powerArm.rotation.x = 0.35;
      model.add(powerArm);

      const roundKnob = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 20), accentAnodizedMat);
      roundKnob.position.set(0.84, 0.24, 0.62);
      model.add(roundKnob);
      model.position.set(-0.08, -0.02, 0);
    } else {
      // ==================== REALISTIC FLAGSHIP SPINNING REEL (e.g. STELLA) ====================
      // Acrylic display stem cradle
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.38, 20), acrylicStandMat);
      stand.position.set(0, -0.58, -0.15);
      root.add(stand);

      // 1. Sculpted Teardrop Magnesium Gearbox Body
      const bodyGeo = new THREE.SphereGeometry(0.42, 28, 22);
      bodyGeo.scale(0.8, 1.0, 1.38);
      const body = new THREE.Mesh(bodyGeo, gunmetalMat);
      body.position.set(0, -0.14, -0.26);
      model.add(body);

      // Chrome rear body guard cap
      const rearCap = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 16), chromeMat);
      rearCap.scale.set(0.85, 0.95, 1.15);
      rearCap.position.set(0, -0.24, -0.76);
      model.add(rearCap);

      // Ergonomic curved Reel Stem & Reel Foot
      const stemCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.14, -0.24),
        new THREE.Vector3(0, 0.44, -0.12),
        new THREE.Vector3(0, 0.68, -0.06),
      ]);
      const stemMesh = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 16, 0.078, 12, false), gunmetalMat);
      model.add(stemMesh);

      const reelFoot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.055, 0.96), brushedAluMat);
      reelFoot.position.set(0, 0.72, -0.05);
      model.add(reelFoot);

      // 2. Lathe-Turned Multi-Step CNC Spool + Wound Braided PE Line!
      const spoolGroup = new THREE.Group();
      spoolGroup.position.set(0, -0.04, 0.48);

      // Lower CNC skirt with machined lightening ports
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.42, 0.24, 36), accentAnodizedMat);
      skirt.rotation.x = Math.PI / 2;
      skirt.position.z = -0.18;
      spoolGroup.add(skirt);

      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const slot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.12), gunmetalMat);
        slot.position.set(Math.cos(a) * 0.39, Math.sin(a) * 0.39, -0.18);
        slot.rotation.z = a;
        spoolGroup.add(slot);
      }

      // Densely wound PE braided line arbor
      const lineArbor = new THREE.Mesh(new THREE.CylinderGeometry(0.355, 0.365, 0.34, 36), braidLineMat);
      lineArbor.rotation.x = Math.PI / 2;
      lineArbor.position.z = 0.08;
      spoolGroup.add(lineArbor);

      // Beveled titanium/gold long-cast AR-C spool lip
      const spoolLip = new THREE.Mesh(new THREE.TorusGeometry(0.375, 0.036, 16, 40), accentAnodizedMat);
      spoolLip.position.z = 0.26;
      spoolGroup.add(spoolLip);

      // Knurled front drag knob
      const dragKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.12, 24), gunmetalMat);
      dragKnob.rotation.x = Math.PI / 2;
      dragKnob.position.z = 0.3;
      spoolGroup.add(dragKnob);
      const dragBar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.08), chromeMat);
      dragBar.position.z = 0.36;
      spoolGroup.add(dragBar);
      model.add(spoolGroup);

      // 3. Twin Sculpted Rotor Arms + Stainless Bail Wire + Gold Line Roller
      for (const side of [-1, 1]) {
        const armCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.26, -0.04, 0.14),
          new THREE.Vector3(side * 0.5, -0.04, 0.28),
          new THREE.Vector3(side * 0.47, -0.04, 0.64),
        ]);
        const rotorArm = new THREE.Mesh(
          new THREE.TubeGeometry(armCurve, 14, 0.052, 10, false),
          gunmetalMat
        );
        model.add(rotorArm);
      }

      // Stainless steel bail wire arcing gracefully over the spool
      const bailCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.46, -0.04, 0.66),
        new THREE.Vector3(-0.28, 0.42, 0.68),
        new THREE.Vector3(0.28, 0.42, 0.68),
        new THREE.Vector3(0.46, -0.04, 0.66),
      ]);
      const bailWire = new THREE.Mesh(
        new THREE.TubeGeometry(bailCurve, 24, 0.022, 10, false),
        chromeMat
      );
      model.add(bailWire);

      // Gold anodized line roller
      const lineRoller = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 16), accentAnodizedMat);
      lineRoller.rotation.z = Math.PI / 2;
      lineRoller.position.set(0.46, -0.04, 0.67);
      model.add(lineRoller);

      // 4. Machined Handle Arm + Ergonomic T-Knob
      const handleStem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.24, 16), chromeMat);
      handleStem.rotation.z = Math.PI / 2;
      handleStem.position.set(0.36, -0.14, -0.22);
      model.add(handleStem);

      const handleArm = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.64, 0.095), brushedAluMat);
      handleArm.position.set(0.52, -0.4, -0.22);
      handleArm.rotation.z = 0.24;
      model.add(handleArm);

      const tKnob = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.22, 8, 16), evaMat);
      tKnob.rotation.z = Math.PI / 2;
      tKnob.position.set(0.7, -0.68, -0.22);
      model.add(tKnob);

      model.position.set(0, -0.02, -0.05);
    }
  } else if (gear.category === "rod") {
    // ==================== REALISTIC CARBON-WEAVE FISHING ROD ON MUSEUM RACK ====================
    const isHandRod = sub.includes("台钓") || sub.includes("溪流");
    const isGunHandle = sub.includes("枪柄");

    // Twin clear acrylic V-cradle posts resting on the museum plinth
    for (const [px, ph] of [
      [-0.65, 0.42],
      [0.58, 0.92],
    ]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, ph, 14), acrylicStandMat);
      post.position.set(px, -0.78 + ph / 2, 0);
      root.add(post);
    }

    const rodGroup = new THREE.Group();
    // Tapered 3K Carbon Fiber Blank
    const blank = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.068, 2.55, 20), darkCarbonMat);
    rodGroup.add(blank);

    // Split AAA Cork + Matte EVA Grip with Anodized Winding Checks
    const buttCap = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.09, 0.08, 20), accentAnodizedMat);
    buttCap.position.y = -1.26;
    rodGroup.add(buttCap);

    const rearGrip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.096, 0.104, 0.42, 24),
      isHandRod ? evaMat : corkMat
    );
    rearGrip.position.y = -1.02;
    rodGroup.add(rearGrip);

    // Reel seat & fore-grip
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.092, 0.34, 24), gunmetalMat);
    seat.position.y = -0.52;
    rodGroup.add(seat);

    for (const wy of [-0.8, -0.69, -0.35]) {
      const checkRing = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.036, 22), accentAnodizedMat);
      checkRing.position.y = wy;
      rodGroup.add(checkRing);
    }

    if (!isHandRod) {
      if (isGunHandle) {
        // Ergonomic curved baitcasting trigger
        const triggerShape = new THREE.Shape();
        triggerShape.moveTo(0, 0);
        triggerShape.quadraticCurveTo(0.22, -0.02, 0.24, -0.18);
        triggerShape.quadraticCurveTo(0.14, -0.14, 0, -0.12);
        triggerShape.closePath();
        const trigGeo = new THREE.ExtrudeGeometry(triggerShape, { depth: 0.045, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01 });
        trigGeo.translate(0, 0, -0.022);
        const trig = new THREE.Mesh(trigGeo, gunmetalMat);
        trig.position.set(0.06, -0.52, 0);
        trig.rotation.y = -Math.PI / 2;
        rodGroup.add(trig);
      }

      // Stainless K-Series Guides with SiC Ceramic Rings & Accent Thread Wraps
      const guideSpec: [number, number][] = [
        [-0.02, 0.11],
        [0.36, 0.085],
        [0.72, 0.065],
        [1.04, 0.05],
        [1.26, 0.038],
      ];
      for (const [gy, gr] of guideSpec) {
        const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.08, 14), accentAnodizedMat);
        wrap.position.y = gy - 0.04;
        rodGroup.add(wrap);

        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.12, gr), chromeMat);
        strut.position.set(0, gy, gr * 0.55);
        strut.rotation.x = -0.35;
        rodGroup.add(strut);

        const frame = new THREE.Mesh(new THREE.TorusGeometry(gr, 0.014, 10, 20), chromeMat);
        frame.position.set(0, gy + 0.04, gr + 0.045);
        rodGroup.add(frame);

        const ceramic = new THREE.Mesh(new THREE.TorusGeometry(gr * 0.84, 0.009, 8, 18), gunmetalMat);
        ceramic.position.set(0, gy + 0.04, gr + 0.045);
        rodGroup.add(ceramic);
      }
    } else {
      // Taodiao decorative lacquered metallic bands & brass tail lanyard ring
      for (const bandY of [-0.2, 0.25, 0.7]) {
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.09, 18), accentAnodizedMat);
        band.position.y = bandY;
        rodGroup.add(band);
      }
      const tailRing = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.016, 10, 20), accentAnodizedMat);
      tailRing.position.y = -1.36;
      rodGroup.add(tailRing);
    }

    rodGroup.rotation.z = -1.16;
    rodGroup.position.set(0.0, 0.04, 0);
    model.add(rodGroup);
  } else if (gear.category === "lure") {
    const isFloat = sub.includes("浮漂") || sub.includes("线组");
    if (isFloat) {
      // Realistic Multi-Band Fishing Float on Miniature Rack
      const floatGroup = new THREE.Group();
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.012, 0.65, 12), darkCarbonMat);
      foot.position.y = -0.75;
      floatGroup.add(foot);

      // Lathe-turned sleek balsa float body
      const pts = [
        new THREE.Vector2(0.016, -0.45),
        new THREE.Vector2(0.11, -0.22),
        new THREE.Vector2(0.17, 0.02),
        new THREE.Vector2(0.13, 0.22),
        new THREE.Vector2(0.025, 0.36),
      ];
      const bodyGeo = new THREE.LatheGeometry(pts, 28);
      const body = new THREE.Mesh(bodyGeo, accentAnodizedMat);
      floatGroup.add(body);

      // High-vis striped fluorescent antenna segments
      const colors = ["#E76F51", "#F5E960", "#45D9A0", "#1E262C", "#E76F51", "#F5E960"];
      colors.forEach((col, i) => {
        const seg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.024, 0.024, 0.14, 12),
          new THREE.MeshStandardMaterial({
            color: col,
            emissive: col,
            emissiveIntensity: col === "#1E262C" ? 0 : 0.28,
            roughness: 0.25,
          })
        );
        seg.position.y = 0.42 + i * 0.14;
        floatGroup.add(seg);
      });

      floatGroup.rotation.z = -0.42;
      floatGroup.position.y = -0.05;
      model.add(floatGroup);
    } else {
      // ==================== REALISTIC HOLOGRAPHIC MINNOW HARDBAIT ====================
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.56, 12), acrylicStandMat);
      stand.position.set(0, -0.5, 0);
      root.add(stand);

      const minnowMat = new THREE.MeshStandardMaterial({
        map: buildMinnowFoilTexture(accentHex),
        roughness: 0.12,
        metalness: 0.72,
      });

      // Streamlined crankbait/minnow body
      const bodyGeo = new THREE.SphereGeometry(0.32, 32, 22);
      bodyGeo.scale(3.1, 0.76, 0.52);
      const body = new THREE.Mesh(bodyGeo, minnowMat);
      model.add(body);

      // Clear Polycarbonate Diving Bill + Stainless Line-Tie Eye
      const billMat = new THREE.MeshPhysicalMaterial({
        color: "#DFF6FF",
        roughness: 0.05,
        metalness: 0.05,
        transparent: true,
        opacity: 0.62,
      });
      const bill = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.03, 20), billMat);
      bill.scale.set(1.8, 1, 0.9);
      bill.position.set(-1.12, -0.18, 0);
      bill.rotation.z = 0.62;
      model.add(bill);

      const towEye = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 8, 16), chromeMat);
      towEye.position.set(-1.04, -0.04, 0);
      model.add(towEye);

      // Recessed 3D Realistic Lure Eyes (Gold Iris + Black Pupil)
      for (const side of [-1, 1]) {
        const iris = new THREE.Mesh(
          new THREE.SphereGeometry(0.065, 14, 14),
          new THREE.MeshStandardMaterial({ color: "#F6D469", roughness: 0.15, metalness: 0.6 })
        );
        iris.scale.set(1, 1, 0.55);
        iris.position.set(-0.72, 0.05, side * 0.13);
        model.add(iris);

        const pupil = new THREE.Mesh(
          new THREE.SphereGeometry(0.04, 12, 12),
          new THREE.MeshStandardMaterial({ color: "#0F1418", roughness: 0.05 })
        );
        pupil.position.set(-0.73, 0.05, side * 0.155);
        model.add(pupil);
      }

      // True 3-Pronged Metallic Treble Hooks (Belly + Tail)
      for (const [hx, hy] of [
        [-0.14, -0.26],
        [0.95, -0.06],
      ]) {
        const treble = new THREE.Group();
        treble.position.set(hx, hy, 0);
        const shank = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 8), chromeMat);
        shank.position.y = -0.09;
        treble.add(shank);
        for (let p = 0; p < 3; p++) {
          const bend = new THREE.Mesh(
            new THREE.TorusGeometry(0.072, 0.012, 8, 14, Math.PI * 1.2),
            chromeMat
          );
          bend.position.y = -0.18;
          bend.rotation.y = (p / 3) * Math.PI * 2;
          bend.rotation.z = Math.PI * 0.9;
          treble.add(bend);
        }
        model.add(treble);
      }
      model.position.set(0.06, -0.02, 0);
    }
  } else {
    // ==================== REALISTIC HARD COOLER FISHING BOX ====================
    const shellMat = new THREE.MeshStandardMaterial({
      color: "#E4ECEF",
      roughness: 0.28,
      metalness: 0.15,
    });
    const coolerBody = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.84, 0.94), shellMat);
    coolerBody.position.y = -0.28;
    model.add(coolerBody);

    // Molded lid with recessed ribs
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.17, 1.0), accentAnodizedMat);
    lid.position.y = 0.2;
    model.add(lid);

    for (const rx of [-0.4, 0, 0.4]) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.78), shellMat);
      rib.position.set(rx, 0.295, 0);
      model.add(rib);
    }

    // Dual front rubber cam latches
    for (const lx of [-0.46, 0.46]) {
      const latch = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.07), gunmetalMat);
      latch.position.set(lx, 0.08, 0.5);
      model.add(latch);
    }

    // Twin side-mounted vertical rod holsters
    for (const rz of [-0.22, 0.22]) {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.075, 0.82, 20), gunmetalMat);
      tube.position.set(0.84, -0.1, rz);
      model.add(tube);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.084, 0.018, 10, 20), accentAnodizedMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0.84, 0.31, rz);
      model.add(collar);
    }

    // Articulated stainless carry handle
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.032, 12, 28, Math.PI), chromeMat);
    handle.position.set(0, 0.28, 0);
    model.add(handle);
    const handleGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.32, 14), evaMat);
    handleGrip.rotation.z = Math.PI / 2;
    handleGrip.position.set(0, 0.64, 0);
    model.add(handleGrip);
  }

  model.name = "heroModel";
  root.add(model);
  return root;
}
