(function(root){
  'use strict';
  let shared = new Map();
  const number = value => {
    if (value === null || value === undefined || String(value).trim() === '') return null;
    const n = Number(String(value).trim().replace(/\s/g, '').replace(',', '.'));
    return Number.isFinite(n) ? n : null;
  };
  function setPayload(payload) {
    shared = new Map();
    const duplicates = new Set();
    for (const op of Array.isArray(payload?.operacoes) ? payload.operacoes : []) {
      const id = String(op.id || '');
      if (shared.has(id)) duplicates.add(id);
      shared.set(id, {date:String(op.dataHoraIso || '').slice(0,10), side:op.lado,
        original:number(op.pontos), sl:number(op.tamanhoStop ?? op.tamanho_stop ?? op.TAMANHO_STOP)});
    }
    for (const id of duplicates) shared.delete(id);
  }
  function resolve(row, metadata = root.PuloGioStopMetadata) {
    if (Number.isFinite(row.initialStop) && row.initialStop > 0) return row.initialStop;
    // The consolidated E column is shared only after exact operation reconciliation.
    const live = shared.get(row.id);
    if (live && live.date === row.date && live.side === row.side && live.original === row.original && live.sl > 0) return live.sl;
    const stop = metadata?.stops?.[row.id];
    return stop && stop.date === row.date && stop.side === row.side && Number.isFinite(stop.sl) && stop.sl > 0 ? stop.sl : null;
  }
  function description() {
    const date = root.PuloGioStopMetadata?.updatedAt || 'não informada';
    return `SL: API GIO ou operação conciliada da mesma carga; complemento GIOLVAN!E já disponível no site (${date}).`;
  }
  root.PuloComparisonStops = { resolve, setPayload, description };
  if (typeof module !== 'undefined') module.exports = { resolve, setPayload, description };
})(typeof window !== 'undefined' ? window : globalThis);
