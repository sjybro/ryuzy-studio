export function reviewTimecode(seconds: number, fps: number) {
  const frame = Math.floor(seconds * fps + 0.0001);
  const pad = (value: number) => String(Math.floor(value)).padStart(2, '0');
  return { frame, timecode: `${pad(seconds / 60)}:${pad(seconds % 60)}.${pad(frame % fps)}` };
}
