
const find=id=>document.getElementById(id);
const notice=find('aviso');
const login=find('login');
const session='losleones.demo.admin';
const dateLabel=date=>new Intl.DateTimeFormat('es-NI',{dateStyle:'full',timeZone:'UTC'}).format(new Date(date+'T12:00:00Z'));

function node(tag,text,classes){
  const element=document.createElement(tag);
  element.textContent=text;
  if(classes)element.className=classes;
  return element;
}
function isSignedIn(){return sessionStorage.getItem(session)==='1';}
function render(row){
  const service=options[row.service];
  const card=node('article','','appointment demo-appointment');
  const top=node('div','','appointment-top');
  top.append(node('h3',row.name),node('span',row.status,'appointment-status'));
  const date=dateLabel(row.date);
  const facts = node('dl', '', 'appointment-facts');
  for (const [label, value] of [
    ['Fecha y hora', date + ' · ' + row.time],
    ['Servicio', service],
    ['Placa', row.plate],
    ['Solicitud', row.id.slice(0, 8).toUpperCase()],
  ]) {
    const detail = node('div', '', 'appointment-fact');
    detail.append(node('dt', label), node('dd', value));
    facts.append(detail);
  }
  card.append(top, facts);
  const actions=node('div','','actions');
  if(row.status==='Pendiente'){
    for(const [label,status] of [['Confirmar cita','Confirmada'],['Cancelar cita','Cancelada']]){
      const button=node('button',label,status==='Cancelada'?'outline':undefined);
      button.onclick=()=>{
        if(isSignedIn())updateDemoReservation(row.id,status);
        refresh();
      };
      actions.append(button);
    }
  }
  if (row.status === 'Pendiente' || row.status === 'Confirmada') {
    const pending = row.status === 'Pendiente';
    const opening = pending ? 'Recibimos tu solicitud' : 'Confirmamos tu cita';
    const closing = pending
      ? '¿Podés confirmar si te funciona ese horario?'
      : 'Te esperamos 75 varas al norte de la Panadería Corazón de Oro, Masaya.';
    const message = 'Hola, ' + row.name + '. Somos Los Leones Auto Spa. ' + opening
      + ' para ' + service + ' el ' + date + ' a las ' + row.time + '. Placa: '
      + row.plate + '. ' + closing;
    const preview = node('details', '', 'whatsapp-preview');
    preview.append(node('summary', 'Ver mensaje de WhatsApp'), node('p', message));
    card.append(preview);

    const phone = whatsappNumber(row.phone || '');
    const whatsapp = node('a', '', 'button wa-cta');
    whatsapp.href = 'https://wa.me/' + phone + '?text=' + encodeURIComponent(message);
    whatsapp.target = '_blank';
    whatsapp.rel = 'noopener noreferrer';
    const icon = document.createElement('img');
    icon.src = './assets/whatsapp.svg';
    icon.alt = '';
    icon.className = 'wa-icon';
    whatsapp.append(icon, phone ? 'Abrir WhatsApp' : 'Elegir destinatario en WhatsApp');
    actions.append(whatsapp);
  }
  if (row.status === 'Confirmada') {
    const label = node('label', 'Observaciones del servicio (opcional)');
    const notes = document.createElement('textarea');
    notes.maxLength = 500;
    notes.rows = 2;
    label.append(notes);
    card.append(label);
    const complete = node('button', 'Completar servicio');
    complete.onclick = () => {
      if (isSignedIn()) updateDemoReservation(row.id, 'Completada', notes.value);
      refresh();
    };
    actions.append(complete);
  }
  card.append(actions);
  return card;
}
const historyForm = find('buscar-historial');
let searchPlate = '';
function renderHistory() {
  const visits = find('visitas');
  const status = find('estado-historial');
  visits.replaceChildren();
  status.textContent = '';
  if (!isSignedIn() || !searchPlate) return;
  const rows = vehicleHistory(searchPlate);
  if (!rows.length) {
    status.textContent = 'No hay visitas completadas para esa placa.';
    return;
  }
  status.textContent = rows.length === 1 ? '1 visita completada.' : rows.length + ' visitas completadas.';
  visits.replaceChildren(...rows.map(row => {
    const card = node('article', '', 'appointment');
    card.append(node('h3', options[row.service]));
    const completed = new Intl.DateTimeFormat('es-NI', {dateStyle:'long', timeZone:'America/Managua'})
      .format(new Date(row.completedAt));
    card.append(node('p', 'Placa '+row.plate+' · Servicio completado el '+completed));
    if (row.notes) card.append(node('p', row.notes));
    return card;
  }));
}
historyForm.onsubmit = event => {
  event.preventDefault();
  searchPlate = historyForm.elements.plate.value.trim();
  renderHistory();
};
function refresh(){
  const signedIn=isSignedIn();
  find('acceso').hidden=signedIn;
  find('agenda').hidden=!signedIn;
  const cards=find('citas');
  cards.replaceChildren();
  renderHistory();
  if(!signedIn)return;
  try{
    const rows=demoReservations();
    cards.replaceChildren(...rows.map(render));
    if(!rows.length)cards.textContent='Todavía no hay citas. Podés solicitar una desde la página de inicio.';
  }catch{notice.textContent='No se pudo leer la agenda de este navegador.';}
}
find('ejemplo').onclick=()=>{login.elements.user.value='admin';login.elements.password.value='leones-demo';};
login.onsubmit=event=>{
  event.preventDefault();
  if(login.elements.user.value.trim()!=='admin'||login.elements.password.value!=='leones-demo'){
    notice.textContent='Revisá el usuario y la contraseña de la demo.';
    return;
  }
  notice.textContent='';
  sessionStorage.setItem(session,'1');
  login.reset();
  refresh();
};
find('salir').onclick=()=>{sessionStorage.removeItem(session);searchPlate='';historyForm.reset();notice.textContent='';refresh();};
find('actualizar').onclick=refresh;
window.addEventListener('storage',refresh);
refresh();

