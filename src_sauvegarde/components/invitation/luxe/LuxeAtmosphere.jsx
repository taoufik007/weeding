import { useEffect, useState } from "react";
import { artTile, leafImage } from "@/components/invitation/luxe/paperArt";

export default function LuxeArt({ inline = false }) {
  return (
    <div
      className={inline ? "luxe-art luxe-art--inline" : "luxe-art"}
      style={{ backgroundImage: artTile }}
      aria-hidden="true"
    />
  );
}

export function LuxeLeaves() {
  const [leaves, setLeaves] = useState([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setLeaves(
      Array.from({ length: 9 }, () => ({
        left: Math.random() * 100,
        size: 16 + Math.random() * 18,
        duration: 14 + Math.random() * 10,
        delay: -Math.random() * 14,
        drift: Math.random() * 220 - 110,
        spin: Math.random() * 700 - 350,
      })),
    );
  }, []);

  return (
    <div aria-hidden="true" style={{ "--lx-leaf": leafImage }}>
      {leaves.map((leaf, index) => (
        <i
          key={index}
          className="luxe-leaf"
          style={{
            left: `${leaf.left}%`,
            "--s": `${leaf.size}px`,
            "--t": `${leaf.duration}s`,
            "--d": `${leaf.delay}s`,
            "--x": `${leaf.drift}px`,
            "--r": `${leaf.spin}deg`,
          }}
        />
      ))}
    </div>
  );
}