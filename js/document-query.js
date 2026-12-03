'use strict';
// Un mismo criterio de consulta para facturas, resúmenes y reportes.
(() => {
  const validDate = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && value >= '1900-01-01' && value <= '9999-12-31' && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value;
  function bounds(year, month='') {
    if (!/^\d{4}$/.test(String(year)) || Number(year)<1900 || Number(year)>9999 || (month && !/^(0[1-9]|1[0-2])$/.test(month))) throw Error('Selecciona un año y mes válidos.');
    return {from:`${year}-${month||'01'}-01`,to:month?`${year}-${month}-${new Date(Date.UTC(Number(year),Number(month),0)).getUTCDate()}`:`${year}-12-31`};
  }
  function read(params, fallback={year:'2026',month:'10'}) {
    const year=params.get('anio')||fallback.year, month=params.has('mes')?params.get('mes'):fallback.month;
    const range=params.has('desde')||params.has('hasta');
    const dates=range?{from:params.get('desde')||'1900-01-01',to:params.get('hasta')||'9999-12-31'}:bounds(year,month);
    if(!validDate(dates.from)||!validDate(dates.to)||dates.from>dates.to)throw Error('El inicio del período debe ser anterior o igual al final.');
    const party=params.get('entidad')||params.get('proveedor')||'',search=params.get('busqueda')||'';
    if(party.length>120||search.length>120)throw Error('El filtro es demasiado largo. Usa hasta 120 caracteres.');
    return {year,month,mode:range?'range':'period',...dates,party,search};
  }
  const filter=(rows,q)=>rows.filter(row=>row.date>=q.from&&row.date<=q.to&&(!q.party||row.partyId===q.party)&&`${row.id} ${row.detail} ${row.entity} ${row.ruc}`.toLocaleLowerCase('es').includes(q.search.trim().toLocaleLowerCase('es')));
  function params(q) {
    const result=new URLSearchParams({anio:q.year,mes:q.month});
    if(q.mode==='range'){result.set('desde',q.from);result.set('hasta',q.to);}
    if(q.party)result.set('entidad',q.party);
    if(q.search)result.set('busqueda',q.search);
    return result;
  }
  function link(href,q) {const u=new URL(href,location.href);for(const [k,v]of params(q))u.searchParams.set(k,v);return u.pathname.split('/').pop()+u.search+u.hash;}
  const describe=q=>`${q.from} al ${q.to}${q.party?' · Entidad seleccionada':''}${q.search?' · Búsqueda: '+q.search:''}`;
  globalThis.DazzleQuery={validDate,bounds,read,filter,params,link,describe};
})();
