"use client";

import { useEffect, useRef } from "react";
import atom from "./pictures/atom.webp";
import crystal from "./pictures/crystal.webp";
import nucleus from "./pictures/nucleus.webp";
import sample from "./pictures/sample.webp";
import { FIELD_OF_VIEW, RESTING_ATOM_SCALE, scaleBar, type View } from "./view";

// Each file holds 24 pictures of our own 3D model, turned 15 degrees each time,
// in 4 rows of 6. If a 3D model's look changes, take its pictures again.
const SHEETS = [sample, crystal, atom, nucleus];
const COLUMNS = 6;
const ROWS = 4;
const TURNS = COLUMNS * ROWS;
/** How far the camera stood from the model, in 3D units. */
const DISTANCE = 5;
const UNITS_ACROSS = 2 * DISTANCE * Math.tan((FIELD_OF_VIEW * Math.PI) / 360);

/** Stands in for the 3D when the browser can't draw it. Dragging and zooming still work. */
export default function Pictures({ view, wide, level, onScale }: {
  view: View;
  wide: boolean;
  level: number;
  onScale: (scale: { label: string; pixels: number }) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    let last = 0;
    function draw(time: number) {
      frame = 0;
      const { yaw, zoom } = view.step(last ? (time - last) / 1000 : 0.016);
      last = time;
      // The same size and place as the 3D has on this screen.
      const { clientWidth, clientHeight } = box.current!;
      const size = Math.min(clientHeight, clientWidth * (wide ? 0.54 : 1));
      const turn = ((Math.round((yaw / (2 * Math.PI)) * TURNS) % TURNS) + TURNS) % TURNS;
      const style = picture.current!.style;
      style.width = style.height = `${size}px`;
      style.left = `${clientWidth * (wide ? 0.33 : 0.5)}px`;
      style.transform = `translate(-50%, -50%) scale(${zoom})`;
      style.backgroundPosition = `${((turn % COLUMNS) / (COLUMNS - 1)) * 100}% ${(Math.floor(turn / COLUMNS) / (ROWS - 1)) * 100}%`;
      // view.step() asks for another frame while it is still moving.
      if (!frame) last = 0;
      const unitsPerPixel = UNITS_ACROSS / (size * zoom);
      onScale(scaleBar(view.restingMetersPerUnit(level) * unitsPerPixel, wide ? 130 : 90));
    }
    const redraw = () => {
      frame ||= requestAnimationFrame(draw);
    };
    view.setAtomScale(RESTING_ATOM_SCALE);
    view.connect(redraw);
    const resize = new ResizeObserver(redraw);
    resize.observe(box.current!);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      view.disconnect(redraw);
    };
  }, [view, wide, level, onScale]);

  return (
    <div ref={box} className="journey-stopped absolute inset-0 overflow-hidden">
      <div
        ref={picture}
        className="absolute top-1/2"
        style={{ backgroundImage: `url(${SHEETS[level].src})`, backgroundSize: `${COLUMNS * 100}% ${ROWS * 100}%` }}
      />
    </div>
  );
}
