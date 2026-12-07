"use client"

import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { useEffect, useRef } from "react"
import { MathUtils, Shape, type Group } from "three"

const outline = new Shape()
const left = -1.48
const right = 1.48
const bottom = -.96
const top = .96
const radius = .13
outline.moveTo(left + radius, bottom)
outline.lineTo(right - radius, bottom)
outline.quadraticCurveTo(right, bottom, right, bottom + radius)
outline.lineTo(right, top - radius)
outline.quadraticCurveTo(right, top, right - radius, top)
outline.lineTo(left + radius, top)
outline.quadraticCurveTo(left, top, left, top - radius)
outline.lineTo(left, bottom + radius)
outline.quadraticCurveTo(left, bottom, left + radius, bottom)
const plateOptions = { depth: .10, bevelEnabled: true, bevelSize: .032, bevelThickness: .028, bevelSegments: 2, curveSegments: 7 }

function ContextEvents({ onReady, onLost }: { onReady: () => void; onLost: () => void }) {
  const { gl } = useThree()
  const handlers = useRef({ onReady, onLost })
  useEffect(() => { handlers.current = { onReady, onLost } }, [onReady, onLost])
  useEffect(() => {
    const canvas = gl.domElement
    const lost = () => handlers.current.onLost()
    const restored = () => handlers.current.onReady()
    canvas.addEventListener("webglcontextlost", lost)
    canvas.addEventListener("webglcontextrestored", restored)
    const frame = requestAnimationFrame(restored)
    return () => {
      cancelAnimationFrame(frame)
      canvas.removeEventListener("webglcontextlost", lost)
      canvas.removeEventListener("webglcontextrestored", restored)
    }
  }, [gl])
  return null
}

function CredentialObject() {
  const group = useRef<Group>(null)
  useFrame(({ pointer, clock }, delta) => {
    if (!group.current) return
    const item = group.current
    item.rotation.x = MathUtils.damp(item.rotation.x, -.28 - pointer.y * .22, 6, delta)
    item.rotation.y = MathUtils.damp(item.rotation.y, -.35 + pointer.x * .28, 6, delta)
    item.position.y = Math.sin(clock.elapsedTime * 1.1) * .055
  })

  return (
    <group ref={group} rotation={[-.28, -.35, -.20]}>
      <mesh position={[-.19, -.16, -.25]}>
        <extrudeGeometry args={[outline, plateOptions]} />
        <meshStandardMaterial color="#18372e" metalness={.35} roughness={.44} />
      </mesh>
      <mesh position={[.16, .11, -.10]}>
        <extrudeGeometry args={[outline, plateOptions]} />
        <meshPhysicalMaterial color="#8eb7a2" metalness={.18} roughness={.23} clearcoat={.8} transparent opacity={.83} />
      </mesh>
      <mesh>
        <extrudeGeometry args={[outline, plateOptions]} />
        <meshPhysicalMaterial color="#e5ded0" metalness={.55} roughness={.36} clearcoat={.35} />
      </mesh>
      <mesh position={[.81, .28, .146]}>
        <circleGeometry args={[.38, 52]} />
        <meshStandardMaterial color="#225849" roughness={.39} metalness={.32} />
      </mesh>
      <mesh position={[.81, .28, .152]}>
        <ringGeometry args={[.30, .314, 50]} />
        <meshBasicMaterial color="#c3e0c9" />
      </mesh>
      <mesh position={[.72, .252, .159]} rotation={[0, 0, -.72]}>
        <boxGeometry args={[.145, .042, .018]} />
        <meshStandardMaterial color="#e3f2d6" />
      </mesh>
      <mesh position={[.853, .305, .159]} rotation={[0, 0, .86]}>
        <boxGeometry args={[.255, .044, .018]} />
        <meshStandardMaterial color="#e3f2d6" />
      </mesh>
      {[1.02, .72, .89].map((width, i) => (
        <mesh key={width} position={[-1.15 + width / 2, .36 - i * .21, .146]}>
          <planeGeometry args={[width, i === 0 ? .054 : .024]} />
          <meshBasicMaterial color={i === 0 ? "#365b51" : "#7c8a7e"} />
        </mesh>
      ))}
      <mesh position={[0, -.56, .148]}><planeGeometry args={[2.33, .014]} /><meshBasicMaterial color="#78887a" /></mesh>
      {Array.from({ length: 24 }, (_, i) => (
        <mesh key={i} position={[-1.14 + i * .041, -.71, .147]}>
          <planeGeometry args={[i % 4 ? .013 : .026, .10]} />
          <meshBasicMaterial color="#3c5c4f" />
        </mesh>
      ))}
    </group>
  )
}

export default function CredentialScene({ onReady, onLost }: { onReady: () => void; onLost: () => void }) {
  return (
    <div className="credential-canvas">
      <Canvas camera={{ position: [0, 0, 5.8], fov: 43 }} dpr={[1, 1.65]} gl={{ antialias: true, alpha: true, powerPreference: "low-power" }} fallback={null}>
        <ContextEvents onReady={onReady} onLost={onLost} />
        <hemisphereLight args={["#fffae7", "#607d73", 2.55]} />
        <directionalLight position={[2, 4, 4]} color="#fff1cd" intensity={3.1} />
        <directionalLight position={[-3, -1, 3]} color="#c7f4dc" intensity={1.25} />
        <CredentialObject />
      </Canvas>
    </div>
  )
}
