'use strict';
// shortcut: acceso y permisos simulados en el navegador; usar servidor antes de manejar información real.
(() => {
  const KEY = 'dazzle-workspace-v4', SESSION = 'dazzle-session-v4';
  const modules = { usuarios:'Autenticación y usuarios', 'facturas-emitidas':'Facturas emitidas', 'facturas-recibidas':'Facturas recibidas', proveedores:'Proveedores', 'ordenes-compra':'Órdenes de clientes', cotizaciones:'Cotizaciones', reportes:'Reportes', ventas:'Ingresos y ventas', compras:'Gastos y compras' };
  const roles = { admin:'Administrador del sistema', staff:'Personal administrativo', accountant:'Contador', manager:'Gerente' };
  const clone = value => structuredClone(value);
  const uid = () => crypto.randomUUID();
  const text = (value, label, max=120) => {
    if (typeof value !== 'string' || !value.trim() || value.trim().length > max) throw Error(`${label}: completa el campo (máximo ${max} caracteres).`);
    return value.trim();
  };
  const optional=(value,label,max)=>value===undefined||value===''?'':text(value,label,max);
  const date = value => {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().slice(0,10)!==value) throw Error('Ingresa una fecha válida.');
    return value;
  };
  const email = value => { const result=text(value,'Correo',100).toLowerCase(); if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result))throw Error('Ingresa un correo válido.'); return result; };
  const ruc = value => { if(typeof value!=='string'||!/^\d{11}$/.test(value))throw Error('El RUC debe contener once dígitos.'); return value; };
  const amount = value => { const raw=String(value); if(!/^\d{1,9}(\.\d{1,2})?$/.test(raw))throw Error('El importe debe ser positivo o cero, con hasta dos decimales y nueve dígitos enteros.'); return Math.round(Number(raw)*100)/100; };
  const number = value => text(value,'Número de documento',40).toUpperCase();
  function defaults(role) { return Object.fromEntries(Object.keys(modules).map(key=>[key,{read:key!=='usuarios'||role==='admin',write:role!=='manager'&&(key!=='usuarios'||role==='admin')} ])); }
  function seed() {
    const data=clone(DazzleDemo);
    for(const key of ['records','orders','quotes']) data[key].forEach((row,index)=>row.uid=`${key}-${index+1}`);
    data.users=data.users.map((row,index)=>({id:`user-${index+1}`,name:row.name,email:row.email,role:['admin','staff','accountant','manager'][index],active:!row.state.startsWith('Inactivo'),auth:null,sessionVersion:1,permissions:defaults(['admin','staff','accountant','manager'][index])}));
    return {schemaVersion:1,revision:0,...data,audit:[],reportLibrary:[]};
  }
  function unique(rows,key,label) { const values=rows.map(key); if(new Set(values).size!==values.length)throw Error(`Ya existe ${label}.`); }
  function validate(data) {
    if(!data||data.schemaVersion!==1||!Number.isSafeInteger(data.revision)||data.revision<0||!['clients','suppliers','records','orders','quotes','users','audit'].every(key=>Array.isArray(data[key])))throw Error('Formato del almacenamiento no válido.');
    for(const key of ['clients','suppliers']) {
      unique(data[key],row=>row.id,'una entidad con ese identificador'); unique(data[key],row=>row.ruc,'una entidad con ese RUC');
      for(const row of data[key]) { text(row.id,'Identificador');text(row.name,'Razón social');ruc(row.ruc); if(key==='suppliers'){optional(row.phone,'Teléfono',40);optional(row.address,'Dirección',180);if(row.email)email(row.email);optional(row.sector,'Rubro',80);} }
    }
    for(const key of ['orders','quotes']) {
      unique(data[key],row=>row.uid,'un documento con ese identificador'); unique(data[key],row=>number(row.id),'ese número de documento');
      for(const row of data[key]) { text(row.uid,'Identificador');number(row.id);date(row.date);amount(row.amount);text(row.state,'Estado',80);text(row.evidence,'Evidencia',500); if(!data.clients.some(client=>client.id===row.clientId))throw Error('Selecciona un cliente existente.'); }
    }
    unique(data.records,row=>row.uid,'una factura con ese identificador');
    unique(data.records,row=>`${row.type}:${row.type==='compra'?row.partyId:''}:${number(row.id)}`,'esa factura para la entidad seleccionada');
    for(const row of data.records) {
      text(row.uid,'Identificador');number(row.id);date(row.date);amount(row.amount);text(row.detail,'Concepto',240);
      if(!['venta','compra'].includes(row.type)||!(row.type==='venta'?data.clients:data.suppliers).some(party=>party.id===row.partyId))throw Error('Selecciona una entidad existente.');
      if(row.order&&(row.type!=='venta'||!data.orders.some(order=>order.id===row.order&&order.clientId===row.partyId)))throw Error('La orden debe pertenecer al mismo cliente que la factura.');
    }
    unique(data.users,row=>row.id,'un usuario con ese identificador');unique(data.users,row=>email(row.email),'un usuario con ese correo');
    for(const row of data.users) {
      text(row.id,'Identificador');text(row.name,'Nombre',80);email(row.email);
      if(!Object.hasOwn(roles,row.role)||typeof row.active!=='boolean'||!Number.isSafeInteger(row.sessionVersion)||!Object.keys(modules).every(key=>row.permissions?.[key]&&typeof row.permissions[key].read==='boolean'&&typeof row.permissions[key].write==='boolean'&&(!row.permissions[key].write||row.permissions[key].read)))throw Error('Revisa el rol y los permisos del usuario.');
      if(row.auth&&(!/^[0-9a-f]{32}$/.test(row.auth.salt)||!/^[0-9a-f]{64}$/.test(row.auth.hash)))throw Error('Formato de clave local no válido.');
    }
    if(!data.users.some(row=>row.role==='admin'&&row.active)||(data.users.some(row=>row.auth)&&!data.users.some(row=>row.role==='admin'&&row.active&&row.auth)))throw Error('Debe conservarse al menos un administrador activo con clave local.');
    validateReports(data.reportLibrary || []);
    if(data.audit.some(row=>!row||typeof row.at!=='string'||typeof row.actor!=='string'||typeof row.action!=='string'))throw Error('Historial de cambios no válido.');
  }
  let state=seed(), loadError='';
  try { const saved=localStorage.getItem(KEY);if(saved!==null){const parsed=JSON.parse(saved);validate(parsed);state=parsed;} }
  catch { loadError='No se pueden leer los datos locales. Se conservó el almacenamiento original; revisa los permisos del navegador o recupera tu respaldo antes de continuar.'; }
  function currentUser() {
    try { const session=JSON.parse(sessionStorage.getItem(SESSION));return clone(state.users.find(row=>row.active&&row.auth&&row.id===session?.userId&&row.sessionVersion===session.version)||null); } catch { return null; }
  }
  const can = (module,operation='read') => {
    try {const saved=localStorage.getItem(KEY);if(saved===null?state.revision!==0:JSON.parse(saved).revision!==state.revision)return false;}catch{return false;}
    const user=currentUser();return !loadError&&!!user&&(module==='dashboard'||user.role==='admin'||(module!=='usuarios'&&!!user.permissions[module]?.[operation]));
  };
  function requireWrite(module) { if(!can(module,'write'))throw Error('Tu perfil de demostración no tiene permiso para esta operación.'); }
  function commit(change) {
    if(loadError)throw Error(loadError);
    let current;
    try { const raw=localStorage.getItem(KEY);current=raw===null?seed():JSON.parse(raw);validate(current); }catch{throw Error('No se pudo leer el almacenamiento. Los cambios del formulario se conservan.');}
    if(current.revision!==state.revision)throw Error('Los datos cambiaron en otra pestaña. Copia los cambios pendientes y recarga antes de guardar.');
    const draft=clone(state);change(draft);draft.revision++;validate(draft);
    try { localStorage.setItem(KEY,JSON.stringify(draft)); }catch{throw Error('No se pudo guardar. Revisa el espacio y los permisos del navegador; el formulario conserva sus cambios.');}
    state=draft;
  }
  function audit(data,collection,id,action,before,after,reason='') {
    const clean=row=>{if(!row)return null;const result=clone(row);delete result.auth;return result;};
    data.audit.push({uid:uid(),at:new Date().toISOString(),actor:currentUser()?.name||'Administrador inicial',collection,itemId:id,action,before:clean(before),after:clean(after),reason});
  }
  const get = (data,key,id) => { const row=data[key].find(row=>(row.uid||row.id)===id);if(!row)throw Error('El registro ya no está disponible. Recarga la página.');return row; };
  const hex = bytes => [...bytes].map(byte=>byte.toString(16).padStart(2,'0')).join('');
  async function credential(password,salt=hex(crypto.getRandomValues(new Uint8Array(16)))) {
    if(typeof password!=='string'||password.length<8||password.length>128)throw Error('Usa una clave local de entre 8 y 128 caracteres. No reutilices una contraseña real.');
    if(!crypto.subtle)throw Error('Este navegador no permite preparar claves locales. Abre la web mediante HTTPS o el servidor local.');
    const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
    const hash=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:Uint8Array.from(salt.match(/../g),byte=>parseInt(byte,16)),iterations:600000},key,256);
    return {salt,hash:hex(new Uint8Array(hash))};
  }
  async function login(mail,password) {
    if(loadError)throw Error(loadError);
    const user=state.users.find(row=>row.email===String(mail).trim().toLowerCase()&&row.active&&row.auth);
    if(!user||typeof password!=='string'||password.length<8||password.length>128||user.auth.hash!==(await credential(password,user.auth.salt)).hash)throw Error('Correo o clave incorrectos, o usuario inactivo.');
    try{sessionStorage.setItem(SESSION,JSON.stringify({userId:user.id,version:user.sessionVersion}));}catch{throw Error('Permite el almacenamiento de sesión del navegador para entrar a la demostración.');}
  }
  async function setup(input) {
    const name=text(input.name,'Nombre',80),mail=email(input.email),auth=await credential(input.password);
    commit(data=>{if(data.users.some(row=>row.auth&&row.role==='admin'&&row.active))throw Error('La demostración ya tiene administrador. Inicia sesión.'); const row=data.users[0],before=clone(row);Object.assign(row,{name,email:mail,auth,active:true,role:'admin',permissions:defaults('admin')});audit(data,'users',row.id,'Preparar administrador local',before,row);});
    await login(mail,input.password);
  }
  function party(data,input) {
    if(input.partyId==='new-supplier'){requireWrite('proveedores');const row={id:uid(),name:text(input.supplierName,'Razón social del proveedor'),ruc:ruc(input.supplierRuc),phone:'',address:'',email:'',sector:''};if(data.suppliers.some(item=>item.ruc===row.ruc))throw Error('Ese RUC de proveedor ya existe. Selecciónalo en la lista.');data.suppliers.push(row);audit(data,'suppliers',row.id,'Registrar proveedor desde factura',null,row);return row.id;}
    if(input.partyId!=='new')return input.partyId;
    const row={id:uid(),name:text(input.clientName,'Razón social del cliente'),ruc:ruc(input.clientRuc)};
    if(data.clients.some(client=>client.ruc===row.ruc))throw Error('Ese RUC de cliente ya existe. Selecciónalo en la lista.');
    data.clients.push(row);audit(data,'clients',row.id,'Registrar cliente',null,row);return row.id;
  }
  function saveInvoice(type,input,id=null) {
    const module=type==='venta'?'facturas-emitidas':'facturas-recibidas';requireWrite(module);
    commit(data=>{const old=id?get(data,'records',id):null;if(old&&old.type!==type)throw Error('Tipo de factura incorrecto.');const reason=old?text(input.reason,'Motivo de corrección',500):'';
      const row={uid:old?.uid||uid(),id:number(input.id),detail:text(input.detail,'Concepto',240),date:date(input.date),type,amount:amount(input.amount),partyId:party(data,input),order:type==='venta'?(input.order||''):''};
      const entity=(type==='venta'?data.clients:data.suppliers).find(item=>item.id===row.partyId);if(!entity)throw Error('Selecciona una entidad existente.');Object.assign(row,{entity:entity.name,ruc:entity.ruc});
      if(old)data.records[data.records.indexOf(old)]=row;else data.records.push(row);audit(data,'records',row.uid,old?'Corregir factura':'Registrar factura',old,row,reason);
    });
  }
  function linkOrder(id,order,reason) {requireWrite('facturas-emitidas');commit(data=>{const row=get(data,'records',id);if(row.type!=='venta')throw Error('Solo las facturas emitidas se vinculan con órdenes de clientes.');const before=clone(row);row.order=order||'';audit(data,'records',id,'Actualizar vínculo con orden',before,row,text(reason,'Motivo del vínculo',500));});}
  function saveSupplier(input,id=null) {requireWrite('proveedores');commit(data=>{const old=id?get(data,'suppliers',id):null;const row={id:old?.id||uid(),name:text(input.name,'Razón social'),ruc:ruc(input.ruc),phone:optional(input.phone,'Teléfono',40),address:optional(input.address,'Dirección',180),email:input.email?email(input.email):'',sector:optional(input.sector,'Rubro',80)};if(old)data.suppliers[data.suppliers.indexOf(old)]=row;else data.suppliers.push(row);audit(data,'suppliers',row.id,old?'Editar proveedor':'Registrar proveedor',old,row);});}
  function saveDocument(kind,input,id=null) {
    if(!['orders','quotes'].includes(kind))throw Error('Tipo de documento incorrecto.');requireWrite(kind==='orders'?'ordenes-compra':'cotizaciones');
    commit(data=>{const old=id?get(data,kind,id):null;const row={uid:old?.uid||uid(),id:number(input.id),date:date(input.date),clientId:party(data,{...input,partyId:input.clientId}),amount:amount(input.amount),state:old?.state||text(input.state,'Estado documentado',80),evidence:old?.evidence||text(input.evidence,'Fuente o evidencia',500)};
      if(old&&kind==='orders')for(const invoice of data.records.filter(invoice=>invoice.order===old.id)){if(invoice.partyId!==row.clientId)throw Error('La orden tiene facturas vinculadas de otro cliente. Conserva el cliente o corrige primero los vínculos.');invoice.order=row.id;}
      if(old)data[kind][data[kind].indexOf(old)]=row;else data[kind].push(row);audit(data,kind,row.uid,old?'Editar documento':'Registrar documento',old,row,old?text(input.reason,'Motivo de corrección',500):'');
    });
  }
  function changeState(kind,id,value,evidence) {if(!['orders','quotes'].includes(kind))throw Error('Tipo de documento incorrecto.');requireWrite(kind==='orders'?'ordenes-compra':'cotizaciones');commit(data=>{const row=get(data,kind,id),before=clone(row);row.state=text(value,'Estado documentado',80);row.evidence=text(evidence,'Fuente o evidencia',500);audit(data,kind,id,'Actualizar seguimiento',before,row,row.evidence);});}
  async function saveUser(input,id=null) {
    requireWrite('usuarios');const auth=input.password?await credential(input.password):null;requireWrite('usuarios');
    commit(data=>{const old=id?get(data,'users',id):null;if(!old&&!auth)throw Error('Asigna una clave local al usuario nuevo.');if(!Object.hasOwn(roles,input.role))throw Error('Selecciona un rol válido.');
      const row={id:old?.id||uid(),name:text(input.name,'Nombre',80),email:email(input.email),role:input.role,active:old?.active??true,auth:auth||old?.auth,sessionVersion:(old?.sessionVersion||1)+(old&&(auth||old.role!==input.role)?1:0),permissions:old?.role===input.role?old.permissions:defaults(input.role)};
      if(old)data.users[data.users.indexOf(old)]=row;else data.users.push(row);audit(data,'users',row.id,old?'Editar usuario':'Registrar usuario',old,row);
    });
  }
  function permissions(id,role,values) {requireWrite('usuarios');commit(data=>{const row=get(data,'users',id),before=clone(row);if(role!==row.role||JSON.stringify(values)!==JSON.stringify(row.permissions))row.sessionVersion++;row.role=role;row.permissions=clone(values);audit(data,'users',id,'Asignar rol y permisos',before,row);});}
  function userActive(id,active) {requireWrite('usuarios');commit(data=>{const row=get(data,'users',id),before=clone(row);if(active&&!row.auth)throw Error('Asigna una clave local al usuario antes de activarlo.');row.active=!!active;row.sessionVersion++;audit(data,'users',id,active?'Activar usuario':'Desactivar usuario',before,row);});}
  async function changePassword(oldPassword,password) {
    const user=currentUser();if(!user||user.auth.hash!==(await credential(oldPassword,user.auth.salt)).hash)throw Error('La clave actual no es correcta.');const auth=await credential(password);
    commit(data=>{const row=get(data,'users',user.id),before=clone(row);row.auth=auth;row.sessionVersion++;audit(data,'users',row.id,'Cambiar clave local',before,row);});
    await login(user.email,password);
  }
  function profile(input) {const user=currentUser();if(!user)throw Error('Inicia sesión en la demostración.');commit(data=>{const row=get(data,'users',user.id),before=clone(row);row.name=text(input.name,'Nombre',80);row.email=email(input.email);audit(data,'users',row.id,'Actualizar mi perfil',before,row);});}
  function records() {return state.records.map(row=>{const entity=(row.type==='venta'?state.clients:state.suppliers).find(item=>item.id===row.partyId);return {...clone(row),entity:entity.name,ruc:entity.ruc};}).sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id));}

  function validateReports(rows) {
    if(!Array.isArray(rows)||rows.length>10000)throw Error('La biblioteca de reportes no es válida.');
    unique(rows,row=>row.uid,'un reporte con ese identificador');
    for(const row of rows){
      text(row.uid,'Identificador del reporte');
      for(const key of ['title','reference','issuer','recipient'])text(row[key],key,120);
      text(row.description,'Contenido',250000);date(row.date);date(row.from);date(row.to);if(!Number.isFinite(row.amount)||row.amount<0||row.amount>9999999999999.99)throw Error('Importe del reporte no válido.');
      if(row.from>row.to||!['emitido','recibido'].includes(row.direction)||!['facturacion','ingresos','gastos','otro'].includes(row.category)||!['manual','movimientos'].includes(row.source)||!['createdAt','updatedAt'].every(k=>typeof row[k]==='string'&&Number.isFinite(Date.parse(row[k]))))throw Error('Formato de reporte no válido.');
      if(row.source==='movimientos'&&(!Array.isArray(row.items)||row.items.length>10000||row.items.some(item=>!item||!['venta','compra'].includes(item.type)||!Number.isFinite(item.amount)||item.amount<0||!DazzleQuery.validDate(item.date)||typeof item.id!=='string'||typeof item.entity!=='string')))throw Error('Las facturas del reporte no son válidas.');
    }
  }
  function saveReports(rows){requireWrite('reportes');validateReports(rows);commit(data=>{
    const before=new Map(data.reportLibrary.map(row=>[row.uid,row])),after=new Map(rows.map(row=>[row.uid,row]));
    const summary=row=>row?{reference:row.reference,title:row.title,from:row.from,to:row.to,amount:row.amount,documents:row.items?.length||0,issued:(row.items||[]).filter(i=>i.type==='venta').reduce((n,i)=>n+Math.round(i.amount*100),0)/100,received:(row.items||[]).filter(i=>i.type==='compra').reduce((n,i)=>n+Math.round(i.amount*100),0)/100}:null;
    for(const [id,row]of after){const old=before.get(id);if(JSON.stringify(old)!==JSON.stringify(row))audit(data,'reports',id,old?'Actualizar copia del reporte':'Guardar copia del reporte',summary(old),summary(row),old?'Edición explícita del reporte guardado':'Copia fija de los documentos seleccionados');}
    for(const [id,row]of before)if(!after.has(id))audit(data,'reports',id,'Eliminar copia del reporte',summary(row),null,'Eliminación confirmada; se conservan las facturas de origen');
    data.reportLibrary=clone(rows);
  });}
  function backup(){requireWrite('usuarios');return {format:'dazzle-prototipo-v4',version:1,exportedAt:new Date().toISOString(),workspace:clone(state)};}
  function inspectBackup(input){
    if(!input||!['dazzle-prototipo-v4','dazzle-prototipo-v3'].includes(input.format)||input.version!==1)throw Error('Elige un respaldo JSON válido de Dazzle V3 o V4.');
    validate(input.workspace);
    if(!input.workspace.users.some(row=>row.active&&row.role==='admin'&&row.auth))throw Error('El respaldo debe conservar un administrador con clave.');
    return {invoices:input.workspace.records.length,suppliers:input.workspace.suppliers.length,reports:(input.workspace.reportLibrary||[]).length,users:input.workspace.users.length};
  }
  function restoreBackup(input){
    requireWrite('usuarios');inspectBackup(input);
    commit(data=>{for(const key of ['clients','suppliers','records','orders','quotes','users','audit'])data[key]=clone(input.workspace[key]);data.reportLibrary=clone(input.workspace.reportLibrary||[]);audit(data,'workspace','restore','Restaurar respaldo',null,null);});
    sessionStorage.removeItem(SESSION);
  }
  function previewInvoices(inputs){
    if(!Array.isArray(inputs)||!inputs.length||inputs.length>2000)throw Error('Importa entre 1 y 2000 filas por archivo.');
    const draft=clone(state),rows=[];
    for(const [index,input]of inputs.entries()){
      try{
        const type=input.type;
        if(!['venta','compra'].includes(type))throw Error('Tipo: usa venta o compra.');
        requireWrite(type==='venta'?'facturas-emitidas':'facturas-recibidas');
        const entity=(type==='venta'?draft.clients:draft.suppliers).find(row=>row.ruc===input.ruc);
        if(!entity)throw Error('RUC no registrado. Crea primero el cliente o proveedor.');
        const row={uid:uid(),type,id:number(input.id),date:date(input.date),detail:text(input.detail,'Concepto',240),amount:amount(input.amount),partyId:entity.id,entity:entity.name,ruc:entity.ruc,order:input.order||''};
        if(row.order&&(type!=='venta'||!draft.orders.some(order=>order.id===row.order&&order.clientId===row.partyId)))throw Error('La orden debe pertenecer al mismo cliente.');
        const duplicate=draft.records.some(old=>old.type===type&&number(old.id)===row.id&&(type==='venta'||old.partyId===row.partyId));
        if(duplicate){rows.push({line:index+2,status:'duplicate',message:'Duplicada: se omitirá sin modificarla.',input});continue;}
        draft.records.push(row);rows.push({line:index+2,status:'valid',message:'Lista para importar',row,input});
      }catch(cause){rows.push({line:index+2,status:'error',message:cause.message,input});}
    }
    return rows;
  }
  function importInvoices(inputs){
    const preview=previewInvoices(inputs);
    if(preview.some(row=>row.status==='error'))throw Error('Corrige las filas con error antes de importar. No se guardó ninguna fila.');
    const valid=preview.filter(row=>row.status==='valid');
    if(!valid.length)throw Error('No hay facturas nuevas para importar.');
    commit(data=>{for(const item of valid){data.records.push(item.row);audit(data,'records',item.row.uid,'Importar factura CSV',null,item.row);}});
    return valid.length;
  }

  globalThis.DazzleLocal={KEY,SESSION,validateReports,saveReports,backup,inspectBackup,restoreBackup,previewInvoices,importInvoices,modules,roles,defaults,error:()=>loadError,snapshot:()=>clone(state),records,currentUser,can,setup,login,logout:()=>sessionStorage.removeItem(SESSION),saveInvoice,linkOrder,saveSupplier,saveDocument,changeState,saveUser,permissions,userActive,changePassword,profile,needsSetup:()=>!state.users.some(row=>row.role==='admin'&&row.active&&row.auth)};
})();
