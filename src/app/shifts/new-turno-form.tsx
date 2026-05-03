"use client";

import { useMemo, useState } from "react";
import { toMinutes } from "@/lib/time";

function netHours(startTime: string, endTime: string, lunchStart: string, lunchEnd: string) {
  const gross = toMinutes(endTime) - toMinutes(startTime);
  const lunch = toMinutes(lunchEnd) - toMinutes(lunchStart);
  return Math.max(0, Number(((gross - lunch) / 60).toFixed(2)));
}

export default function NewTurnoForm() {
  const [startTime, setStartTime] = useState("07:00");
  const [endTime, setEndTime] = useState("16:00");
  const [lunchStart, setLunchStart] = useState("12:00");
  const [lunchEnd, setLunchEnd] = useState("13:00");

  const net = useMemo(
    () => netHours(startTime, endTime, lunchStart, lunchEnd),
    [startTime, endTime, lunchStart, lunchEnd]
  );

  const lunchValid = toMinutes(lunchEnd) - toMinutes(lunchStart) === 60;
  const formValid = toMinutes(endTime) > toMinutes(startTime) && lunchValid && net > 0;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
      <h3 className="font-semibold text-slate-800">Crear turno</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <input
          type="time"
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2"
        />
        <input
          type="time"
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2"
        />
        <input
          type="time"
          value={lunchStart}
          onChange={(e) => setLunchStart(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2"
        />
        <input
          type="time"
          value={lunchEnd}
          onChange={(e) => setLunchEnd(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2"
        />
      </div>

      <div
        className={`rounded-xl border p-3 ${
          lunchValid ? "bg-emerald-50 border-emerald-200" : "bg-red-50 border-red-200"
        }`}
      >
        <p className="text-sm text-slate-700">
          Horas netas: <span className="font-bold">{net}</span>
        </p>
        {!lunchValid && (
          <p className="text-xs font-semibold text-red-600">El almuerzo debe durar 1 hora exacta.</p>
        )}
      </div>

      <button
        disabled={!formValid}
        className="rounded-xl bg-emerald-600 px-4 py-2 text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Guardar turno
      </button>
    </div>
  );
}