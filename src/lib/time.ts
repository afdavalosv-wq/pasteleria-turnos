export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}
export function netHours(
  startTime: string,
  endTime: string,
  lunchStart: string,
  lunchEnd: string
): number {
  const gross = toMinutes(endTime) - toMinutes(startTime);
  const lunch = toMinutes(lunchEnd) - toMinutes(lunchStart);
  return Math.max(0, Number(((gross - lunch) / 60).toFixed(2)));
}