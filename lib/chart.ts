export type Point = [x: number, y: number];

/** Smooth path through the points. Flat at every point, so the curve never overshoots the data. */
export function smoothPath(points: Point[]) {
  return points.reduce((path, [x, y], i) => {
    if (i === 0) return `M${x} ${y}`;
    const [px, py] = points[i - 1];
    const bend = (x - px) * 0.4;
    return `${path} C${px + bend} ${py} ${x - bend} ${y} ${x} ${y}`;
  }, "");
}
