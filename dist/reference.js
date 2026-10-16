import reference from './vendor/psychrolib.js';
reference.SetUnitSystem(reference.SI);
// UI uses kPa/kJ; PsychroLib SI uses Pa/J. Preserve our exact dry-air behavior.
export function compareReference(s) {
  if (!s?.ok) return {ok:false, note:'完成有效輸入後，顯示原套件對照。', rows:[]};
  if (s.w < 1e-7) return {ok:false, note:'極乾狀態：PsychroLib 將 W 下限設為 10⁻⁷；本工具保留零含濕量，故不強制對照。', rows:[]};
  try {
    const p=s.p*1000, w=reference.GetHumRatioFromRelHum(s.t,s.rh/100,p);
    const rows=[
      {label:'含濕量',unit:'g/kg 乾空氣',local:s.w*1000,reference:w*1000,tolerance:1e-5},
      {label:'露／霜點',unit:'°C',local:s.dp,reference:reference.GetTDewPointFromRelHum(s.t,s.rh/100),tolerance:.002},
      {label:'焓',unit:'kJ/kg 乾空氣',local:s.h,reference:reference.GetMoistAirEnthalpy(s.t,w)/1000,tolerance:1e-4},
      {label:'濕空氣密度',unit:'kg/m³',local:s.rhoMoist,reference:reference.GetMoistAirDensity(s.t,w,p),tolerance:1e-6}
    ];
    for (const r of rows) {r.delta=r.local-r.reference;r.pass=Number.isFinite(r.local)&&Number.isFinite(r.reference)&&Math.abs(r.delta)<=r.tolerance;}
    return {ok:true,pass:rows.every(r=>r.pass),rows,note:'對照同一套 ASHRAE 關係式的兩份實作；不代表實測驗證。濕球在冰水分界的求解策略不同，未列入即時對照。'};
  } catch {return {ok:false,note:'目前條件超出原套件可對照範圍。',rows:[]};}
}
