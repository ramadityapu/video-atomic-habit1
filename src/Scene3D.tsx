import React from "react";
import "@react-three/fiber";
import {useThree} from "@react-three/fiber";
import * as THREE from "three";
import {Kind} from "./shots";

type V3 = [number, number, number];
const INK = "#120a1a";
const mod = (a: number, n: number) => ((a % n) + n) % n;

// Cartoon part: flat-toon fill + inverted-hull ink outline.
const Part: React.FC<{
  color: string; pos?: V3; rot?: V3; scale?: number | V3; ink?: number; flat?: boolean; children: React.ReactNode;
}> = ({color, pos = [0, 0, 0], rot = [0, 0, 0], scale = 1, ink = 1.07, flat, children}) => (
  <group position={pos} rotation={rot} scale={scale}>
    <mesh>
      {children}
      {flat ? <meshBasicMaterial color={color} /> : <meshToonMaterial color={color} />}
    </mesh>
    {!flat && (
      <mesh scale={ink}>
        {children}
        <meshBasicMaterial color={INK} side={THREE.BackSide} />
      </mesh>
    )}
  </group>
);

const Phone: React.FC<{pos?: V3; rot?: V3; s?: number; screen?: string; children?: React.ReactNode}> = ({
  pos = [0, 0, 0], rot = [0, 0, 0], s = 1, screen = "#7bdff2", children,
}) => (
  <group position={pos} rotation={rot} scale={s}>
    <Part color="#2b2d42"><boxGeometry args={[1.4, 2.8, 0.18]} /></Part>
    <Part color={screen} flat pos={[0, 0, 0.1]}><planeGeometry args={[1.22, 2.58]} /></Part>
    {children}
  </group>
);

const Phone_Headlines: React.FC<{t: number}> = ({t}) => (
  <>
    {[0, 1, 2, 3, 4].map((i) => (
      <Part key={i} color={i % 2 ? "#ef476f" : "#ff9f1c"} flat pos={[0, 0.95 - i * 0.5 + (mod(t * 0.6, 0.5) - 0.25) * 0.4, 0.11]}>
        <planeGeometry args={[1.0, 0.3]} />
      </Part>
    ))}
  </>
);

const World: React.FC<{kind: Kind; t: number; stage: number}> = ({kind, t, stage}) => {
  switch (kind) {
    case "question": {
      const p = 1 + Math.sin(t * 4) * 0.06;
      return (
        <group>
          <Phone pos={[-1.15, -0.8, 0]} rot={[0, 0.4, Math.sin(t * 2) * 0.05]} s={0.8}><Phone_Headlines t={t} /></Phone>
          <Part color="#f1faee" pos={[1.15, -0.8, 0]} rot={[0, -0.4, Math.cos(t * 2) * 0.05]} scale={0.9}>
            <boxGeometry args={[1.5, 2.1, 0.06]} />
          </Part>
          <group position={[0, 1.7, 0]} scale={p}>
            <Part color="#ffd166" rot={[0, 0, -Math.PI / 2]}><torusGeometry args={[0.55, 0.17, 14, 30, Math.PI * 1.5]} /></Part>
            <Part color="#ffd166" pos={[0, -0.95, 0]}><cylinderGeometry args={[0.17, 0.17, 0.55, 16]} /></Part>
            <Part color="#ffd166" pos={[0, -1.55, 0]}><sphereGeometry args={[0.2, 16, 16]} /></Part>
          </group>
        </group>
      );
    }
    case "book":
      return (
        <group rotation={[0.25, Math.sin(t * 0.9) * 0.7, 0]} position={[0, Math.sin(t * 2) * 0.12, 0]}>
          <Part color="#f4a261"><boxGeometry args={[2, 2.8, 0.4]} /></Part>
          <Part color="#fffaf0" pos={[0.05, 0, -0.03]} scale={[0.96, 0.96, 1.1]}><boxGeometry args={[2, 2.8, 0.4]} /></Part>
          <Part color="#e76f51" pos={[0, 0, 0.1]} scale={[1.02, 1.02, 0.5]}><boxGeometry args={[2, 2.8, 0.2]} /></Part>
          <Part color="#ffe66d" pos={[0, 0.3, 0.32]} rot={[0, 0, t]}><torusGeometry args={[0.55, 0.09, 12, 36]} /></Part>
          <Part color="#ffe66d" pos={[0, 0.3, 0.32]}><sphereGeometry args={[0.18, 16, 16]} /></Part>
        </group>
      );
    case "loop": {
      const cols = ["#ffd166", "#ef476f", "#06d6a0", "#118ab2"];
      const R = 1.8;
      const orb = t * 1.4;
      return (
        <group rotation={[0, 0, 0]}>
          <Part color="#fffaf0" rot={[0, 0, 0]} ink={1.12}><torusGeometry args={[R, 0.07, 10, 64]} /></Part>
          {cols.map((c, i) => {
            const a = Math.PI / 2 - (i * Math.PI) / 2;
            const on = i === stage;
            return (
              <Part key={i} color={c} pos={[Math.cos(a) * R, Math.sin(a) * R, 0]} scale={on ? 1.5 + Math.sin(t * 8) * 0.08 : 0.9}>
                <sphereGeometry args={[0.45, 24, 24]} />
              </Part>
            );
          })}
          <Part color="#ffffff" pos={[Math.cos(Math.PI / 2 - orb) * R, Math.sin(Math.PI / 2 - orb) * R, 0.2]}>
            <sphereGeometry args={[0.16, 12, 12]} />
          </Part>
          <Phone s={0.55} pos={[0, 0, -0.2]} screen={cols[stage]} />
        </group>
      );
    }
    case "fuel":
      return (
        <group position={[0, -1, 0]}>
          <Part color="#7f5539" rot={[0, 0, Math.PI / 2 - 0.3]} pos={[0, 0, 0]}><cylinderGeometry args={[0.22, 0.22, 2.6, 12]} /></Part>
          <Part color="#7f5539" rot={[0, 0, Math.PI / 2 + 0.3]} pos={[0, 0.05, 0.1]}><cylinderGeometry args={[0.22, 0.22, 2.6, 12]} /></Part>
          {[
            {c: "#ef476f", s: 1.5, h: 2.6},
            {c: "#ff9f1c", s: 1.1, h: 2.0},
            {c: "#ffe66d", s: 0.65, h: 1.3},
          ].map((f, i) => (
            <Part key={i} color={f.c} pos={[Math.sin(t * 5 + i) * 0.06, 0.4 + f.h / 2, 0.1 * i]} scale={[f.s * (1 + Math.sin(t * 9 + i) * 0.05), 1 + Math.sin(t * 7 + i) * 0.08, f.s]}>
              <coneGeometry args={[0.7, f.h, 20]} />
            </Part>
          ))}
        </group>
      );
    case "hide": {
      const cols = ["#ef476f", "#ffd166", "#06d6a0", "#118ab2", "#9b5de5", "#f15bb5", "#00bbf9", "#fee440", "#8ac926"];
      const k = Math.max(0, 1 - Math.max(0, t - 0.8) / 1.0);
      return (
        <Phone s={1.15} screen="#f1faee">
          {cols.map((c, i) => {
            const x = ((i % 3) - 1) * 0.38, y = (1 - Math.floor(i / 3)) * 0.5;
            const hidden = i === 4;
            return (
              <Part key={i} color={c} pos={[x + (hidden ? (1 - k) * 2.5 : 0), y, 0.2]} scale={hidden ? Math.max(0.001, k) : 1 + Math.sin(t * 3 + i) * 0.04}>
                <boxGeometry args={[0.3, 0.3, 0.12]} />
              </Part>
            );
          })}
        </Phone>
      );
    }
    case "bell": {
      const swing = Math.sin(t * 9) * 0.25 * Math.exp(-t * 0.8);
      const cross = Math.min(1, Math.max(0, (t - 0.6) * 4));
      return (
        <group>
          <group position={[0, 0.5, 0]} rotation={[0, 0, swing]}>
            <Part color="#ffd166"><cylinderGeometry args={[0.35, 1.2, 1.7, 24]} /></Part>
            <Part color="#ffd166" pos={[0, 0.95, 0]}><sphereGeometry args={[0.22, 16, 16]} /></Part>
            <Part color="#e76f51" pos={[0, -1.0, 0]}><sphereGeometry args={[0.3, 16, 16]} /></Part>
          </group>
          <group position={[0, 0.2, 1]} scale={cross}>
            <Part color="#ef476f" rot={[0, 0, Math.PI / 4]}><boxGeometry args={[3.4, 0.38, 0.2]} /></Part>
            <Part color="#ef476f" rot={[0, 0, -Math.PI / 4]}><boxGeometry args={[3.4, 0.38, 0.2]} /></Part>
          </group>
        </group>
      );
    }
    case "far":
      return (
        <group position={[0, -1.2, 0]}>
          <Part color="#e9c46a" pos={[0, -0.1, -1]}><boxGeometry args={[7, 0.2, 9]} /></Part>
          <Part color="#8d99ae" pos={[-1.6, 0.35, 1.2]}><boxGeometry args={[2.2, 0.6, 3]} /></Part>
          <Part color="#f1faee" pos={[-1.6, 0.8, 0.2]}><boxGeometry args={[1.6, 0.3, 0.7]} /></Part>
          <Part color="#6d597a" pos={[-1.5, 1.5, -1.6]}><boxGeometry args={[0.3, 3.2, 0.3]} /></Part>
          <Part color="#6d597a" pos={[1.5, 1.5, -1.6]}><boxGeometry args={[0.3, 3.2, 0.3]} /></Part>
          <Part color="#6d597a" pos={[0, 3.0, -1.6]}><boxGeometry args={[3.3, 0.3, 0.3]} /></Part>
          <Phone pos={[0.2, 0.9 + Math.sin(t * 3) * 0.05, -4]} s={0.7} rot={[0, -0.3, 0.1]}><Phone_Headlines t={t} /></Phone>
        </group>
      );
    case "timer": {
      const ticks = Array.from({length: 12}, (_, i) => i);
      return (
        <group rotation={[0.1, Math.sin(t) * 0.25, 0]}>
          <Part color="#f1faee" rot={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[1.9, 1.9, 0.4, 40]} /></Part>
          <Part color="#ef476f" rot={[0, 0, 0]} pos={[0, 0, 0.2]}><torusGeometry args={[1.9, 0.14, 12, 48]} /></Part>
          {ticks.map((i) => {
            const a = (i * Math.PI) / 6;
            return <Part key={i} color={INK} pos={[Math.sin(a) * 1.55, Math.cos(a) * 1.55, 0.22]} rot={[0, 0, -a]} ink={1}><boxGeometry args={[0.1, i % 3 === 0 ? 0.35 : 0.2, 0.05]} /></Part>;
          })}
          <group rotation={[0, 0, -t * 2.2]} position={[0, 0, 0.3]}>
            <Part color="#118ab2" pos={[0, 0.7, 0]}><boxGeometry args={[0.16, 1.5, 0.08]} /></Part>
          </group>
          <Part color="#ffd166" pos={[0, 0, 0.35]}><sphereGeometry args={[0.18, 16, 16]} /></Part>
        </group>
      );
    }
    case "algo": {
      const cols = ["#ef476f", "#ffd166", "#06d6a0", "#118ab2", "#9b5de5", "#ff9f1c"];
      return (
        <group>
          {[-1.4, 0, 1.4].map((x, c) =>
            [0, 1, 2, 3, 4, 5].map((i) => (
              <Part key={`${c}-${i}`} color={cols[(i + c * 2) % 6]} pos={[x, 4.2 - mod(i * 1.7 + t * (1.4 + c * 0.5), 10.2), 0]} rot={[0, (c - 1) * 0.3, 0]}>
                <boxGeometry args={[1.1, 1.4, 0.1]} />
              </Part>
            ))
          )}
        </group>
      );
    }
    case "garden":
      return (
        <group position={[0, -1.3, 0]} rotation={[0, t * 0.2, 0]}>
          <Part color="#80ed99" pos={[0, 0, 0]}><cylinderGeometry args={[3, 3.2, 0.5, 32]} /></Part>
          {[[-1.8, 0.8], [1.9, 0.6], [-1.2, -1.6], [1.4, -1.5], [0, -2.2]].map(([x, z], i) => (
            <group key={i} position={[x, 0.25, z]}>
              <Part color="#7f5539" pos={[0, 0.4, 0]}><cylinderGeometry args={[0.12, 0.16, 0.8, 8]} /></Part>
              <Part color={i % 2 ? "#2d9d5b" : "#38b000"} pos={[0, 1.35, 0]}><coneGeometry args={[0.55, 1.4, 12]} /></Part>
            </group>
          ))}
          <Phone s={0.5} pos={[0, 1.0, 0]} rot={[0, 0, 0]} screen="#caf0f8" />
          <Part color="#ffe66d" pos={[2.2, 4.2 + Math.sin(t * 2) * 0.1, -2]}><sphereGeometry args={[0.7, 20, 20]} /></Part>
        </group>
      );
    default: // "phone": the doom-scroll
      return (
        <group>
          <Phone rot={[0.1, Math.sin(t * 1.2) * 0.35, Math.sin(t * 1.6) * 0.06]} s={1.1}>
            <Phone_Headlines t={t} />
          </Phone>
          {Array.from({length: 10}, (_, i) => {
            const a = t * 0.9 + (i * Math.PI * 2) / 10;
            return (
              <Part key={i} color="#ef476f" pos={[Math.cos(a) * 2.5, Math.sin(t * 1.3 + i) * 1.8, Math.sin(a) * 1.6]}>
                <sphereGeometry args={[0.24, 14, 14]} />
              </Part>
            );
          })}
        </group>
      );
  }
};

const Rig: React.FC<{idx: number; t: number}> = ({idx, t}) => {
  const {camera} = useThree();
  const dir = idx % 2 ? -1 : 1;
  const r = 8.2 - t * 0.28; // creeping push-in: no static hold
  const a = dir * (0.35 + t * 0.07);
  const h = [0.4, 1.1, -0.2, 0.8][idx % 4];
  camera.position.set(Math.sin(a) * r, h, Math.cos(a) * r);
  camera.lookAt(0, 0, 0);
  return null;
};

export const Scene3D: React.FC<{kind: Kind; t: number; stage: number; idx: number; bg: string}> = ({kind, t, stage, idx, bg}) => (
  <>
    <color attach="background" args={[bg]} />
    <ambientLight intensity={1.25} />
    <directionalLight position={[3, 5, 4]} intensity={2.2} />
    <Rig idx={idx} t={t} />
    <World kind={kind} t={t} stage={stage} />
  </>
);
