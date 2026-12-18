// Claves de guardado en localStorage
const KEY_GYM = 'tracker_dias_gym';
const KEY_COMIDAS = 'tracker_comidas';
const KEY_METAS = 'tracker_metas';

// Comidas rápidas editables (puedes cambiarlas a tu gusto)
const COMIDAS_RAPIDAS = [
  { nombre: '2 Huevos revueltos', cal: 155, carb: 1, prot: 13 },
  { nombre: 'Arepa con queso', cal: 310, carb: 38, prot: 11 },
  { nombre: 'Batido de Cerelac', cal: 350, carb: 52, prot: 12 },
  { nombre: '100g Pechuga de pollo', cal: 165, carb: 0, prot: 31 },
  { nombre: '1 taza de arroz', cal: 205, carb: 45, prot: 4 }
];

// Estado inicial
let diasGym = JSON.parse(localStorage.getItem(KEY_GYM)) || [];
let comidas = JSON.parse(localStorage.getItem(KEY_COMIDAS)) || [];
let metas = JSON.parse(localStorage.getItem(KEY_METAS)) || {
  cal: 2300,
  carb: 280,
  prot: 100
};

function fechaISO(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const hoy = new Date();
const hoyStr = fechaISO(hoy);
const mesActual = hoyStr.slice(0, 7); // YYYY-MM
const anioActual = hoyStr.slice(0, 4); // YYYY

function guardarDatos() {
  localStorage.setItem(KEY_GYM, JSON.stringify(diasGym));
  localStorage.setItem(KEY_COMIDAS, JSON.stringify(comidas));
  localStorage.setItem(KEY_METAS, JSON.stringify(metas));
}

function toggleDiaGym(fecha) {
  if (diasGym.includes(fecha)) {
    diasGym = diasGym.filter((f) => f !== fecha);
  } else {
    diasGym.push(fecha);
  }
  guardarDatos();
  renderGym();
}

function renderGym() {
  const btnGym = document.getElementById('btn-gym');
  const fueHoy = diasGym.includes(hoyStr);
  btnGym.textContent = fueHoy ? '✓ Entrenado hoy' : 'Marcar hoy';
  btnGym.classList.toggle('activo', fueHoy);

  const diasMes = diasGym.filter((f) => f.startsWith(mesActual)).length;
  const diasAnio = diasGym.filter((f) => f.startsWith(anioActual)).length;

  document.getElementById('gym-mes').textContent = diasMes;
  document.getElementById('gym-anio').textContent = diasAnio;
  document.getElementById('label-anio').textContent = `Días en ${anioActual}`;

  const nombreMes = hoy.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  document.getElementById('cal-titulo').textContent =
    nombreMes.charAt(0).toUpperCase() + nombreMes.slice(1);

  const cal = document.getElementById('calendario');
  cal.innerHTML = '';
  const totalDiasMes = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0).getDate();

  for (let d = 1; d <= totalDiasMes; d++) {
    const fStr = `${mesActual}-${String(d).padStart(2, '0')}`;
    const btn = document.createElement('button');
    btn.className = 'dia-cal';
    if (fStr === hoyStr) btn.classList.add('hoy');
    if (diasGym.includes(fStr)) btn.classList.add('gym');
    btn.textContent = d;
    btn.onclick = () => toggleDiaGym(fStr);
    cal.appendChild(btn);
  }
}

function renderMacros() {
  const comidasHoy = comidas.filter((c) => c.fecha === hoyStr);

  const totalCal = comidasHoy.reduce((acc, c) => acc + c.cal, 0);
  const totalCarb = comidasHoy.reduce((acc, c) => acc + c.carb, 0);
  const totalProt = comidasHoy.reduce((acc, c) => acc + c.prot, 0);

  document.getElementById('txt-cal').textContent = `${Math.round(totalCal)} / ${metas.cal} kcal`;
  document.getElementById('txt-carb').textContent = `${totalCarb.toFixed(1)} / ${metas.carb} g`;
  document.getElementById('txt-prot').textContent = `${totalProt.toFixed(1)} / ${metas.prot} g`;

  document.getElementById('bar-cal').style.width = `${Math.min((totalCal / metas.cal) * 100, 100)}%`;
  document.getElementById('bar-carb').style.width = `${Math.min((totalCarb / metas.carb) * 100, 100)}%`;
  document.getElementById('bar-prot').style.width = `${Math.min((totalProt / metas.prot) * 100, 100)}%`;

  const lista = document.getElementById('lista-comidas');
  lista.innerHTML = '';

  if (comidasHoy.length === 0) {
    lista.innerHTML = '<li class="subtitulo">Aún no has registrado comidas hoy.</li>';
    return;
  }

  comidasHoy.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'item-comida';
    li.innerHTML = `
      <div class="item-info">
        <strong>${item.nombre}</strong>
        <span>${item.cal} kcal · ${item.carb}g carb · ${item.prot}g prot</span>
      </div>
      <button class="btn-borrar" title="Eliminar">✕</button>
    `;
    li.querySelector('.btn-borrar').onclick = () => {
      comidas = comidas.filter((c) => c.id !== item.id);
      guardarDatos();
      renderMacros();
    };
    lista.appendChild(li);
  });
}

function agregarComida(nombre, cal, carb, prot) {
  comidas.push({
    id: Date.now(),
    fecha: hoyStr,
    nombre,
    cal: Number(cal),
    carb: Number(carb),
    prot: Number(prot)
  });
  guardarDatos();
  renderMacros();
}

function renderBotonesRapidos() {
  const cont = document.getElementById('botones-rapidos');
  cont.innerHTML = '';
  COMIDAS_RAPIDAS.forEach((c) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-rapido';
    btn.textContent = `+ ${c.nombre}`;
    btn.onclick = () => agregarComida(c.nombre, c.cal, c.carb, c.prot);
    cont.appendChild(btn);
  });
}

// Eventos
document.getElementById('btn-gym').onclick = () => toggleDiaGym(hoyStr);

document.getElementById('form-comida').onsubmit = (e) => {
  e.preventDefault();
  const nombre = document.getElementById('comida-nombre').value.trim();
  const cal = document.getElementById('comida-cal').value;
  const carb = document.getElementById('comida-carb').value;
  const prot = document.getElementById('comida-prot').value;
  agregarComida(nombre, cal, carb, prot);
  e.target.reset();
};

// Modal de metas
const modal = document.getElementById('modal-metas');
document.getElementById('btn-config').onclick = () => {
  document.getElementById('meta-cal').value = metas.cal;
  document.getElementById('meta-carb').value = metas.carb;
  document.getElementById('meta-prot').value = metas.prot;
  modal.classList.remove('oculto');
};
document.getElementById('btn-cerrar-modal').onclick = () => modal.classList.add('oculto');
document.getElementById('btn-guardar-metas').onclick = () => {
  metas.cal = Number(document.getElementById('meta-cal').value) || 2300;
  metas.carb = Number(document.getElementById('meta-carb').value) || 280;
  metas.prot = Number(document.getElementById('meta-prot').value) || 100;
  guardarDatos();
  renderMacros();
  modal.classList.add('oculto');
};

// Inicializar
document.getElementById('fecha-hoy').textContent = hoy.toLocaleDateString('es-ES', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric'
});
renderBotonesRapidos();
renderGym();
renderMacros();
