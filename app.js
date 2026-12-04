/* ==========================================================================
   LEXLABORAL PERÚ — LÓGICA INTERACTIVA, CÁLCULOS, ALERTAS Y ASISTENTE IA
   ========================================================================== */

mermaid.initialize({
  startOnLoad: true,
  theme: "base",
  themeVariables: {
    primaryColor: "#e0f2fe",
    primaryTextColor: "#0b2545",
    primaryBorderColor: "#0ea5e9",
    lineColor: "#0b2545",
    secondaryColor: "#fef9c3",
    tertiaryColor: "#fee2e2"
  }
});

document.addEventListener("DOMContentLoaded", () => {
  configurarPestanas();
  configurarFormularioCalculo();
  configurarSubidaArchivos();
  renderizarContratos();
  ejecutarCalculoLaboral();
  analizarCasoConIA();
});

/* ------------------------- PESTAÑAS PRINCIPALES ------------------------- */
function configurarPestanas() {
  const botones = document.querySelectorAll(".tab-btn");
  const paneles = document.querySelectorAll(".panel");

  botones.forEach((btn) => {
    btn.addEventListener("click", () => {
      botones.forEach((b) => b.classList.remove("active"));
      paneles.forEach((p) => p.classList.remove("active"));

      btn.classList.add("active");
      const objetivo = document.getElementById(btn.dataset.tab);
      if (objetivo) objetivo.classList.add("active");
    });
  });
}

/* ------------------ 1. CALCULADORA DE BENEFICIOS E INDEMNIZACIÓN -------- */
function configurarFormularioCalculo() {
  const modalidadSelect = document.getElementById("calc-modalidad");
  const grupoPacto = document.getElementById("grupo-fin-pacto");

  modalidadSelect.addEventListener("change", () => {
    if (modalidadSelect.value === "plazo_fijo") {
      grupoPacto.classList.remove("hidden");
    } else {
      grupoPacto.classList.add("hidden");
    }
  });
}

function ejecutarCalculoLaboral() {
  const sueldo = parseFloat(document.getElementById("calc-sueldo").value) || 0;
  const bonos = parseFloat(document.getElementById("calc-bonos").value) || 0;
  const incluyeAsig = document.getElementById("calc-asig").checked;
  const fechaIngreso = new Date(document.getElementById("calc-inicio").value);
  const fechaCese = new Date(document.getElementById("calc-cese").value);
  const fechaFinPacto = new Date(document.getElementById("calc-fin-pacto").value);
  const modalidad = document.getElementById("calc-modalidad").value;
  const motivo = document.getElementById("calc-motivo").value;

  const mesesCTS = Math.min(6, Math.max(0, parseInt(document.getElementById("calc-meses-cts").value) || 0));
  const mesesGrati = Math.min(6, Math.max(0, parseInt(document.getElementById("calc-meses-grati").value) || 0));
  const mesesVac = Math.min(11, Math.max(0, parseInt(document.getElementById("calc-meses-vac").value) || 0));

  const asigFam = incluyeAsig ? 113.0 : 0;
  const remComputable = sueldo + bonos + asigFam;

  // Gratificación trunca y bonificación extraordinaria (9% EsSalud referencial)
  const gratificacionTrunca = (remComputable / 6) * mesesGrati;
  const bonifExtra = gratificacionTrunca * 0.09;

  // CTS trunca incluye 1/6 de gratificación computable
  const remCTS = remComputable + (remComputable / 6);
  const ctsTrunca = (remCTS / 12) * mesesCTS;

  // Vacaciones truncas
  const vacacionesTruncas = (remComputable / 12) * mesesVac;

  // Indemnización por despido arbitrario (referencial: 1.5 rem. por año o mes restante, tope 12 rem.)
  let indemnizacion = 0;
  let detalleIndem = "No aplica por motivo de cese";

  if (motivo === "despido_arbitrario" && remComputable > 0) {
    const tope = remComputable * 12;
    if (modalidad === "indeterminado") {
      const dias = Math.max(0, (fechaCese - fechaIngreso) / (1000 * 60 * 60 * 24));
      const aniosCompletos = Math.floor(dias / 365);
      indemnizacion = Math.min(tope, 1.5 * remComputable * aniosCompletos);
      detalleIndem = `${aniosCompletos} año(s) completo(s) × 1.5 rem. (tope 12 rem.)`;
    } else {
      const diasRestantes = Math.max(0, (fechaFinPacto - fechaCese) / (1000 * 60 * 60 * 24));
      const mesesRestantes = Math.ceil(diasRestantes / 30);
      indemnizacion = Math.min(tope, 1.5 * remComputable * mesesRestantes);
      detalleIndem = `${mesesRestantes} mes(es) restante(s) × 1.5 rem. (tope 12 rem.)`;
    }
  }

  const subtotalBeneficios = ctsTrunca + gratificacionTrunca + bonifExtra + vacacionesTruncas;
  const totalPagar = subtotalBeneficios + indemnizacion;

  document.getElementById("resultado-calculo").innerHTML = `
    <div class="resultado-item"><span>Remuneración Computable Base</span><strong>S/ ${remComputable.toFixed(2)}</strong></div>
    <div class="resultado-item"><span>CTS Trunca (${mesesCTS} mes(es))</span><strong>S/ ${ctsTrunca.toFixed(2)}</strong></div>
    <div class="resultado-item"><span>Gratificación Trunca (${mesesGrati} mes(es))</span><strong>S/ ${gratificacionTrunca.toFixed(2)}</strong></div>
    <div class="resultado-item"><span>Bonificación Extraordinaria (9%)</span><strong>S/ ${bonifExtra.toFixed(2)}</strong></div>
    <div class="resultado-item"><span>Vacaciones Truncas (${mesesVac} mes(es))</span><strong>S/ ${vacacionesTruncas.toFixed(2)}</strong></div>
    <div class="resultado-item indem">
      <span>Indemnización por Despido<br><small style="font-weight:500;">${detalleIndem}</small></span>
      <strong>S/ ${indemnizacion.toFixed(2)}</strong>
    </div>
    <div class="resultado-total">
      <span>TOTAL ESTIMADO</span>
      <span>S/ ${totalPagar.toFixed(2)}</span>
    </div>
  `;
}

/* -------- 2. SEGUIMIENTO DE CONTRATOS, TERCERIZACIÓN E INTERMEDIACIÓN ----- */
let registrosContratos = [
  {
    id: 1,
    nombre: "Sofía Paredes (Contrato Suplencia)",
    tipo: "plazo_fijo",
    servicio: "Área Contable",
    inicio: "2024-01-10",
    vencimiento: "2026-12-10",
    topeMeses: 36,
    mesesAcum: 35,
    subordinacion: false
  },
  {
    id: 2,
    nombre: "Limpieza & Mantenimiento Sur S.A.C.",
    tipo: "intermediacion",
    servicio: "Mantenimiento Planta",
    inicio: "2023-05-01",
    vencimiento: "2027-05-01",
    topeMeses: 36,
    mesesAcum: 31,
    subordinacion: true
  },
  {
    id: 3,
    nombre: "Logística Integral del Pacífico S.A.",
    tipo: "tercerizacion",
    servicio: "Distribución Externa",
    inicio: "2025-02-01",
    vencimiento: "2027-08-01",
    topeMeses: 24,
    mesesAcum: 22,
    subordinacion: false
  }
];

function agregarSeguimientoContrato() {
  const nombre = document.getElementById("ct-nombre").value.trim();
  const tipo = document.getElementById("ct-tipo").value;
  const servicio = document.getElementById("ct-servicio").value.trim() || "General";
  const inicio = document.getElementById("ct-inicio").value;
  const vencimiento = document.getElementById("ct-vencimiento").value;
  const topeMeses = parseFloat(document.getElementById("ct-tope-meses").value) || 12;
  const mesesAcum = parseFloat(document.getElementById("ct-meses-acum").value) || 0;
  const subordinacion = document.getElementById("ct-subordinacion").checked;

  if (!nombre || !vencimiento) {
    alert("Ingresa el nombre y la fecha de vencimiento.");
    return;
  }

  registrosContratos.push({
    id: Date.now(),
    nombre,
    tipo,
    servicio,
    inicio,
    vencimiento,
    topeMeses,
    mesesAcum,
    subordinacion
  });

  renderizarContratos();
  document.getElementById("ct-nombre").value = "";
  document.getElementById("ct-subordinacion").checked = false;
}

function eliminarContrato(id) {
  registrosContratos = registrosContratos.filter((r) => r.id !== id);
  renderizarContratos();
}

function renderizarContratos() {
  const tbody = document.getElementById("tbody-contratos");
  const hoy = new Date();
  tbody.innerHTML = "";

  const etiquetasTipo = {
    plazo_fijo: "Plazo Fijo",
    intermediacion: "Intermediación",
    tercerizacion: "Tercerización"
  };

  registrosContratos.forEach((item) => {
    const fechaVenc = new Date(item.vencimiento + "T00:00:00");
    const diasRestantes = Math.ceil((fechaVenc - hoy) / (1000 * 60 * 60 * 24));
    const superaTope = item.mesesAcum >= item.topeMeses;
    const cercaTope = item.mesesAcum >= item.topeMeses * 0.85;

    let estadoClase = "estado-ok";
    let estadoTexto = "Vigente / Controlado";
    let accion = "Revisar continuidad antes del vencimiento.";

    if (item.subordinacion || superaTope || diasRestantes < 0) {
      estadoClase = "estado-riesgo";
      estadoTexto = "Riesgo de Desnaturalización";
      accion = "Urgente: auditar vínculo, cese o indeterminación.";
    } else if (diasRestantes <= 20 || cercaTope) {
      estadoClase = "estado-alerta";
      estadoTexto = "Próximo a Vencer / Tope";
      accion = "Decidir renovación, resolución o cierre de destaque.";
    }

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${item.nombre}</strong><br><small class="muted-text">${item.servicio}</small></td>
      <td>${etiquetasTipo[item.tipo] || item.tipo}</td>
      <td>${item.vencimiento}</td>
      <td><strong>${diasRestantes}</strong> días</td>
      <td>${item.mesesAcum} / ${item.topeMeses} m</td>
      <td><span class="badge-estado ${estadoClase}">${estadoTexto}</span></td>
      <td><small>${accion}</small></td>
      <td><button class="btn btn-eliminar" onclick="eliminarContrato(${item.id})" title="Eliminar"><i class="fa-solid fa-trash"></i></button></td>
    `;
    tbody.appendChild(tr);
  });
}

/* ----------------- 3. ASISTENTE IA DE CASOS Y PREGUNTAS ---------------- */
function configurarSubidaArchivos() {
  const input = document.getElementById("file-input-caso");
  const lista = document.getElementById("archivos-cargados");
  const textarea = document.getElementById("texto-caso");

  input.addEventListener("change", async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    lista.innerHTML = "";
    let contenidoAcumulado = textarea.value.trim() ? textarea.value.trim() + "\n\n" : "";

    for (const file of files) {
      const pill = document.createElement("span");
      pill.className = "archivo-pill";
      pill.textContent = `📄 ${file.name}`;
      lista.appendChild(pill);

      try {
        const texto = await file.text();
        contenidoAcumulado += `--- Archivo: ${file.name} ---\n${texto}\n`;
      } catch {
        contenidoAcumulado += `--- Archivo adjunto: ${file.name} ---\n`;
      }
    }

    textarea.value = contenidoAcumulado.trim();
    analizarCasoConIA();
  });
}

function cargarCasoEjemplo() {
  document.getElementById("texto-caso").value = `Caso Laboral — Expediente 03891-2026-JR-LA
Demandante: Valeria Ríos Huamán.
Inicio de labores: 04/01/2024 bajo contrato de obra o servicio específico.
El 30/09/2026 se le asignaron funciones administrativas permanentes y horario fijo.
El 18/11/2026 se le comunicó verbalmente el término del vínculo sin carta formal.
Fecha de audiencia única programada: 14/01/2027.`;
  analizarCasoConIA();
}

function extraerFechasDelTexto(texto) {
  const regexFecha = /\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b/g;
  const encontradas = texto.match(regexFecha) || [];
  return [...new Set(encontradas)];
}

function analizarCasoConIA() {
  const texto = document.getElementById("texto-caso").value.trim();
  const salida = document.getElementById("salida-ia-resumen");

  if (!texto) {
    salida.innerHTML = `<p class="muted-text">No hay contenido del caso para analizar.</p>`;
    return;
  }

  const oraciones = texto
    .split(/\n+|(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 15);

  const fechas = extraerFechasDelTexto(texto);
  const resumenBreve = oraciones.slice(0, 2).join(" ") || texto.slice(0, 220);

  const palabrasClave = ["despido", "renov", "plazo", "indemniz", "reposic", "venc", "notific", "audiencia", "permanen", "subordin"];
  const puntosClave = oraciones.filter((o) =>
    palabrasClave.some((p) => o.toLowerCase().includes(p))
  );

  const listaFechasHTML = fechas.length
    ? fechas.map((f) => `<li><strong>${f}</strong></li>`).join("")
    : `<li>No se detectaron fechas con formato dd/mm/aaaa en el texto.</li>`;

  const listaPuntosHTML = (puntosClave.length ? puntosClave : oraciones.slice(0, 4))
    .slice(0, 5)
    .map((pt) => `<li>${pt}</li>`)
    .join("");

  salida.innerHTML = `
    <div class="ia-bloque">
      <h4><i class="fa-solid fa-align-left icon-celeste"></i> Resumen Ejecutivo</h4>
      <p style="font-size:0.88rem;">${resumenBreve}</p>
    </div>
    <div class="ia-bloque fechas">
      <h4><i class="fa-solid fa-calendar-days icon-amarillo"></i> Fechas Detectadas en el Caso</h4>
      <ul>${listaFechasHTML}</ul>
    </div>
    <div class="ia-bloque riesgos">
      <h4><i class="fa-solid fa-triangle-exclamation icon-rojo"></i> Puntos Clave y Hechos a Evaluar</h4>
      <ul>${listaPuntosHTML}</ul>
    </div>
  `;
}

function hacerPreguntaIA() {
  const input = document.getElementById("input-pregunta-ia");
  const pregunta = input.value.trim();
  if (!pregunta) return;

  const chat = document.getElementById("chat-ia-mensajes");
  const textoCaso = document.getElementById("texto-caso").value.trim();

  const msgUser = document.createElement("div");
  msgUser.className = "msg msg-user";
  msgUser.textContent = pregunta;
  chat.appendChild(msgUser);

  const respuesta = generarRespuestaSobreCaso(pregunta, textoCaso);

  const msgIA = document.createElement("div");
  msgIA.className = "msg msg-ia";
  msgIA.innerHTML = `<strong>Asistente IA:</strong> ${respuesta}`;
  chat.appendChild(msgIA);

  input.value = "";
  chat.scrollTop = chat.scrollHeight;
}

function generarRespuestaSobreCaso(pregunta, textoCaso) {
  if (!textoCaso) {
    return "Primero carga un archivo o escribe los hechos del caso en el panel izquierdo.";
  }

  const pLower = pregunta.toLowerCase();
  const fechas = extraerFechasDelTexto(textoCaso);
  const lineas = textoCaso.split(/\n+/).map((l) => l.trim()).filter(Boolean);

  if (pLower.includes("fecha") || pLower.includes("cuándo") || pLower.includes("cuando") || pLower.includes("plazo")) {
    if (fechas.length) {
      return `Las fechas identificadas en el expediente/texto son: <strong>${fechas.join(", ")}</strong>. Revisa cuál marca el inicio de cómputo o vencimiento del trámite correspondiente.`;
    }
    return "No encontré fechas explícitas en el texto cargado; te sugiero añadir las fechas de ingreso, notificación o cese.";
  }

  if (pLower.includes("riesgo") || pLower.includes("desnatural") || pLower.includes("problema")) {
    const pistas = lineas.filter((l) =>
      /renov|permanen|verba|venc|sin carta|subordin|plazo/i.test(l)
    );
    return pistas.length
      ? `Puntos sensibles detectados en el relato: <em>${pistas.join(" · ")}</em>. Conviene contrastar estos hechos con los contratos y comunicaciones escritas.`
      : "Revisa si la causa objetiva del contrato se mantuvo vigente y si el cese o comunicación se realizó formalmente.";
  }

  const coincidencia = lineas.find((l) =>
    pregunta
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 4)
      .some((w) => l.toLowerCase().includes(w))
  );

  if (coincidencia) {
    return `De acuerdo con el contenido cargado, lo más vinculado a tu consulta es: <em>"${coincidencia}"</em>.`;
  }

  return `En el caso cargado constan <strong>${lineas.length}</strong> líneas/registros y <strong>${fechas.length}</strong> fecha(s). Si me preguntas por una fecha concreta, un hecho o un riesgo, te indico qué figura en el texto.`;
}