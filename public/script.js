// Conciertos con fechas, lugares, boleteria, artistas, tarifas e imagenes del carrusel
const eventos = [
    {
        id: "super-concierto-feria-cali",
        nombre: "Super Concierto de la Feria de Cali",
        fecha: "Domingo 27 de diciembre de 2026 - 5:00 p. m.",
        lugar: "Estadio Olimpico Pascual Guerrero",
        boleteria: "TuBoleta",
        artistas: "Oscar D'Leon, Bobby Cruz, Van Van de Cuba, Fonseca, Guaynaa, Guayacan Orquesta, Hermanos Lebron, Silvestre Dangond, Tito Nieves y Homenaje a Celia Cruz",
        tarifas: [
            { label: "Diamante etapa 1 - $560.000 COP", precio: 560000 },
            { label: "Alfombra Roja etapa 1 - $665.000 COP", precio: 665000 },
            { label: "Alfombra Roja Especial etapa 1 - $770.000 COP", precio: 770000 },
            { label: "Patrocinadores etapa 1 - $1.071.000 COP", precio: 1071000 }
        ],
        precio: 560000,
        imagen: "img/C1.png"
    },
    {
        id: "feria-arena-usc",
        nombre: "Feria a la Arena USC (26, 27, 28 y 30 de diciembre)",
        fecha: "26, 27, 28 y 30 de diciembre de 2026 - Apertura 5:00 p. m.",
        lugar: "Arena USC, Universidad Santiago de Cali",
        boleteria: "QR Boletos",
        artistas: "Sab 26: Guayacan Orquesta, Hermanos Lebron, Dayson Lyon, Corito Salsero | Dom 27: Jimmy Saa, Elvis Magno, Wichy Camacho, Fay Martinez, DJ Marroco, Mike Hernandez | Lun 28: Victor Manuelle, Anddy Caicedo, Marlong Son, La Palabra Orquesta | Mie 30: Grupo Niche, La Misma Gente, La 16 Orquesta, Maylo",
        tarifas: [
            { label: "Preferencial (28 dic) - $330.400 COP", precio: 330400 },
            { label: "VIP (28 dic) - $501.500 COP", precio: 501500 },
            { label: "Platea (28 dic) - $590.000 COP", precio: 590000 }
        ],
        precio: 330400,
        imagen: "img/C2.png"
    },
    {
        id: "cali-se-viste-de-salsa-2026",
        nombre: "Cali se Viste de Salsa 2026",
        fecha: "Sabado 26 de diciembre de 2026",
        lugar: "Diamante de Beisbol, Cali",
        boleteria: "Boleteria Oficial del Evento",
        artistas: "Eddie Santiago, Victor Manuelle, Luis Enrique, Rey Ruiz y Grupo Niche",
        tarifas: [
            { label: "General / Desde - $146.000 COP", precio: 146000 }
        ],
        precio: 146000,
        imagen: "img/C3.png"
    }
];

const LIMITE_BOLETAS_POR_CEDULA = 3;
const AFORO_GLOBAL_MAXIMO = 15;
let totalBoletasVendidas = 0;
let indiceCarrusel = 0;
let intervaloCarrusel = null;
let contadorPorCedula = {};
let datosCompraPendiente = null;

function configurarImagenesLogin() {
    const imgLogin = document.getElementById("login-img");
    if (imgLogin) {
        imgLogin.onerror = function () {
            if (!this.dataset.intentoJpg) {
                this.dataset.intentoJpg = "1";
                this.src = "img/login0.jpg";
            } else {
                this.style.display = "none";
            }
        };
        imgLogin.style.display = "block";
        imgLogin.src = "img/login0.png";
        imgLogin.alt = "Conciertos en Vivo";
    }

    const seccionLogin = document.getElementById("pestana-login");
    if (seccionLogin) {
        seccionLogin.style.backgroundImage = 'url("img/backg.png")';
        seccionLogin.style.backgroundSize = "cover";
        seccionLogin.style.backgroundPosition = "center";
        seccionLogin.style.backgroundRepeat = "no-repeat";
    }
}

document.addEventListener("DOMContentLoaded", configurarImagenesLogin);

function obtenerDisponiblesGlobales() {
    return Math.max(0, AFORO_GLOBAL_MAXIMO - totalBoletasVendidas);
}

function validarSoloTexto(elemento, max) {
    elemento.value = elemento.value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, "");
    if (elemento.value.length > max) {
        elemento.value = elemento.value.substring(0, max);
    }
}

function validarSoloNumerosEnteros(elemento, max) {
    elemento.value = elemento.value.replace(/[^0-9]/g, "");
    if (elemento.value.length > max) {
        elemento.value = elemento.value.substring(0, max);
    }
}

function validarCantidadCeroATres(elemento) {
    let limpio = elemento.value.replace(/[^0-3]/g, "");
    if (limpio.length > 1) {
        limpio = limpio.charAt(limpio.length - 1);
    }
    if (limpio === "") {
        limpio = "0";
    }
    elemento.value = limpio;
}

function cancelarCantidad() {
    document.getElementById("cantidad-boletas").value = "0";
    actualizarResumenTemporal();
    document.getElementById("msj-error-compra").textContent = "Cantidad restablecida a 0.";
}

function ingresar() {
    let u = document.getElementById("usuario").value.trim();
    let p = document.getElementById("password").value.trim();
    let msj = document.getElementById("msj-error-login");

    if (u === "Operario" && p === "Caliventas") {
        document.getElementById("pestana-login").classList.remove("activa");
        document.getElementById("pestana-login").classList.add("oculta");
        document.getElementById("panel-principal").classList.remove("oculta");
        document.getElementById("panel-principal").classList.add("activa");
        msj.innerHTML = "";
        cargarEventosSelect();
        renderizarCarrusel();
        iniciarCarruselAutomatico();
    } else {
        msj.innerHTML = "Datos incorrectos. Verifique usuario y contrasena.";
    }
}

function cerrarSesion() {
    detenerCarruselAutomatico();
    document.getElementById("panel-principal").classList.remove("activa");
    document.getElementById("panel-principal").classList.add("oculta");
    document.getElementById("pestana-login").classList.remove("oculta");
    document.getElementById("pestana-login").classList.add("activa");
    configurarImagenesLogin();

    document.getElementById("usuario").value = "";
    document.getElementById("password").value = "";
    document.getElementById("msj-error-login").innerHTML = "";
}

function cambiarPestana(modulo, botonClickeado) {
    document.getElementById("modulo-eventos").classList.remove("activa", "oculta");
    document.getElementById("modulo-compra").classList.remove("activa", "oculta");

    document.getElementById("modulo-eventos").classList.add("oculta");
    document.getElementById("modulo-compra").classList.add("oculta");

    document.getElementById("modulo-" + modulo).classList.remove("oculta");
    document.getElementById("modulo-" + modulo).classList.add("activa");

    let botones = document.querySelectorAll(".btn-tab");
    botones.forEach(b => b.classList.remove("activo"));
    if (botonClickeado) {
        botonClickeado.classList.add("activo");
    }

    if (modulo === "eventos") {
        renderizarCarrusel();
        iniciarCarruselAutomatico();
    } else {
        detenerCarruselAutomatico();
        cargarEventosSelect();
        actualizarDisponibilidadEvento();
    }
}

function rotarDerechaAIzquierda() {
    let primero = eventos.shift();
    eventos.push(primero);
    indiceCarrusel = (indiceCarrusel + 1) % eventos.length;
    renderizarCarrusel();
}

function iniciarCarruselAutomatico() {
    detenerCarruselAutomatico();
    intervaloCarrusel = setInterval(rotarDerechaAIzquierda, 5000);
}

function detenerCarruselAutomatico() {
    if (intervaloCarrusel) {
        clearInterval(intervaloCarrusel);
        intervaloCarrusel = null;
    }
}

function moverCarruselManual(direccion) {
    if (direccion > 0) {
        rotarDerechaAIzquierda();
    } else {
        let ultimo = eventos.pop();
        eventos.unshift(ultimo);
        indiceCarrusel = (indiceCarrusel - 1 + eventos.length) % eventos.length;
        renderizarCarrusel();
    }
    iniciarCarruselAutomatico();
}

function renderizarCarrusel() {
    let ev = eventos[0];
    let disponibles = obtenerDisponiblesGlobales();
    document.getElementById("carrusel-img").src = ev.imagen;
    document.getElementById("carrusel-img").alt = ev.nombre;
    document.getElementById("carrusel-titulo").textContent = ev.nombre;
    document.getElementById("carrusel-fecha").textContent = "Fecha: " + ev.fecha + " | Lugar: " + ev.lugar + " (" + ev.boleteria + ")";
    document.getElementById("carrusel-precio").textContent = "Desde: $ " + ev.precio.toLocaleString("es-CO") + " COP | Artistas: " + ev.artistas;
    document.getElementById("carrusel-aforo").textContent = disponibles > 0
        ? "Boleteria global disponible: " + disponibles + " de " + AFORO_GLOBAL_MAXIMO + " boletas"
        : "Boleteria agotada (0 de " + AFORO_GLOBAL_MAXIMO + " boletas disponibles)";
    document.getElementById("carrusel-indicadores").textContent = "Posicion actual: 1 de " + eventos.length + " (rotacion automatica derecha a izquierda)";
}

function cargarEventosSelect() {
    let select = document.getElementById("evento-seleccionado");
    let valorActual = select.value;
    let disponibles = obtenerDisponiblesGlobales();
    select.innerHTML = '<option value="">-- Seleccione un concierto --</option>';

    eventos.forEach(ev => {
        let option = document.createElement("option");
        option.value = ev.id;
        option.textContent = ev.nombre + " - Desde $ " + ev.precio.toLocaleString("es-CO") + " COP (Global disp: " + disponibles + "/" + AFORO_GLOBAL_MAXIMO + ")";
        select.appendChild(option);
    });

    if (valorActual) {
        select.value = valorActual;
    }
}

function obtenerTarifaSeleccionada(ev) {
    let selectTarifa = document.getElementById("tarifa-evento");
    if (!selectTarifa || !ev || !ev.tarifas || ev.tarifas.length === 0) {
        return { label: "General", precio: ev ? ev.precio : 0 };
    }
    let idx = parseInt(selectTarifa.value, 10);
    if (isNaN(idx) || !ev.tarifas[idx]) {
        return ev.tarifas[0];
    }
    return ev.tarifas[idx];
}

function asegurarSelectorTarifa() {
    let eventoSelect = document.getElementById("evento-seleccionado");
    if (!eventoSelect) return null;

    let contenedor = document.getElementById("contenedor-tarifa-dinamica");
    if (!contenedor) {

        contenedor = document.createElement("div");
        contenedor.id = "contenedor-tarifa-dinamica";

        let label = document.createElement("label");
        label.setAttribute("for", "tarifa-evento");
        label.textContent = "Localidad / Tarifa";

        let select = document.createElement("select");
        select.id = "tarifa-evento";
        select.onchange = function () {
            actualizarResumenTemporal();
        };

        contenedor.appendChild(label);
        contenedor.appendChild(select);
        eventoSelect.insertAdjacentElement("afterend", contenedor);
    }
    return contenedor;
}

function actualizarDisponibilidadEvento() {
    let eventoId = document.getElementById("evento-seleccionado").value;
    let info = document.getElementById("info-aforo-evento");
    let contenedorTarifa = asegurarSelectorTarifa();
    let disponibles = obtenerDisponiblesGlobales();
    actualizarResumenTemporal();

    if (disponibles <= 0) {
        info.textContent = "Boleteria agotada (0 de " + AFORO_GLOBAL_MAXIMO + " boletas disponibles entre todos los eventos).";
    } else if (!eventoId) {
        info.textContent = "Boleteria global disponible: " + disponibles + " de " + AFORO_GLOBAL_MAXIMO + " boletas.";
        if (contenedorTarifa) contenedorTarifa.classList.add("oculta");
        return;
    }

    let ev = eventos.find(e => e.id === eventoId);
    if (ev) {
        info.textContent = disponibles > 0
            ? "Lugar: " + ev.lugar + " | Fecha: " + ev.fecha + " | Boleteria global disponible: " + disponibles + " de " + AFORO_GLOBAL_MAXIMO + " boletas."
            : "Boleteria agotada (0 de " + AFORO_GLOBAL_MAXIMO + " boletas disponibles).";

        if (contenedorTarifa) {
            let selectTarifa = document.getElementById("tarifa-evento");
            selectTarifa.innerHTML = "";
            ev.tarifas.forEach((t, i) => {
                let opt = document.createElement("option");
                opt.value = i;
                opt.textContent = t.label;
                selectTarifa.appendChild(opt);
            });
            contenedorTarifa.classList.remove("oculta");
        }
    }
}

function actualizarEstadoCedula() {
    let cedula = document.getElementById("cedula-cliente").value.trim();
    let contador = contadorPorCedula[cedula] || 0;
    let restantes = Math.max(0, LIMITE_BOLETAS_POR_CEDULA - contador);

    document.getElementById("info-limite-cedula").textContent = cedula
        ? "Cedula " + cedula + " | Compras acumuladas: " + contador + " / 3 | Disponibles: " + restantes
        : "Boletas disponibles para esta cedula: 3";

    actualizarResumenTemporal();
}

function actualizarResumenTemporal() {
    datosCompraPendiente = null;
    document.getElementById("bloque-pago").classList.add("oculta");
}

function registrarDatosCompra() {
    let cedula = document.getElementById("cedula-cliente").value.trim();
    let nombre = document.getElementById("primer-nombre").value.trim();
    let apellido = document.getElementById("primer-apellido").value.trim();
    let eventoId = document.getElementById("evento-seleccionado").value;
    let cantidad = parseInt(document.getElementById("cantidad-boletas").value.trim(), 10);
    let msjError = document.getElementById("msj-error-compra");
    let disponiblesGlobales = obtenerDisponiblesGlobales();

    if (disponiblesGlobales <= 0) {
        msjError.textContent = "Boleteria agotada.";
        return;
    }
    if (!cedula) {
        msjError.textContent = "Ingrese la cedula del cliente.";
        return;
    }
    if (!nombre) {
        msjError.textContent = "Ingrese el primer nombre.";
        return;
    }
    if (!apellido) {
        msjError.textContent = "Ingrese el primer apellido.";
        return;
    }
    if (!eventoId) {
        msjError.textContent = "Seleccione un evento de la lista.";
        return;
    }
    if (isNaN(cantidad) || cantidad < 0 || cantidad > LIMITE_BOLETAS_POR_CEDULA) {
        msjError.textContent = "La cantidad debe estar entre 0 y 3 boletas.";
        return;
    }
    if (cantidad === 0) {
        msjError.textContent = "La cantidad esta en 0 boletas. Indique entre 1 y 3 para registrar la compra.";
        return;
    }

    let contadorActual = contadorPorCedula[cedula] || 0;
    let nuevoContador = contadorActual;
    for (let i = 0; i < cantidad; i++) {
        nuevoContador++;
        if (nuevoContador > LIMITE_BOLETAS_POR_CEDULA) {
            msjError.textContent = "La cedula " + cedula + " ya alcanzo el limite de 3 boletas permitidas (lleva " + contadorActual + ").";
            return;
        }
    }

    if (cantidad > disponiblesGlobales) {
        msjError.textContent = "Limite global insuficiente. Solo quedan " + disponiblesGlobales + " boleta(s) disponibles de " + AFORO_GLOBAL_MAXIMO + ".";
        return;
    }

    let ev = eventos.find(e => e.id === eventoId);
    let tarifaElegida = obtenerTarifaSeleccionada(ev);

    msjError.textContent = "";
    datosCompraPendiente = {
        cedula: cedula,
        nombre: nombre,
        apellido: apellido,
        eventoId: ev.id,
        eventoNombre: ev.nombre,
        fechaEvento: ev.fecha,
        lugarEvento: ev.lugar,
        boleteria: ev.boleteria,
        localidad: tarifaElegida.label,
        precioUnitario: tarifaElegida.precio,
        cantidad: cantidad,
        total: cantidad * tarifaElegida.precio,
        horaRegistro: new Date().toLocaleTimeString("es-CO")
    };

    document.getElementById("bloque-pago").classList.remove("oculta");
}

function confirmarCompra() {
    let metodoPago = document.getElementById("metodo-pago").value;
    let msjError = document.getElementById("msj-error-compra");

    if (obtenerDisponiblesGlobales() <= 0) {
        msjError.textContent = "Boleteria agotada.";
        return;
    }
    if (!datosCompraPendiente) {
        msjError.textContent = "Primero registre los datos de la compra.";
        return;
    }
    if (!metodoPago) {
        msjError.textContent = "Seleccione el metodo de pago.";
        return;
    }

    totalBoletasVendidas += datosCompraPendiente.cantidad;
    contadorPorCedula[datosCompraPendiente.cedula] = (contadorPorCedula[datosCompraPendiente.cedula] || 0) + datosCompraPendiente.cantidad;

    renderizarFacturaUnica(datosCompraPendiente, metodoPago, contadorPorCedula[datosCompraPendiente.cedula]);
    cargarEventosSelect();
    actualizarDisponibilidadEvento();
    actualizarEstadoCedula();
    renderizarCarrusel();
    limpiarCamposCompra();

    if (obtenerDisponiblesGlobales() <= 0) {
        msjError.textContent = "Boleteria agotada.";
    } else {
        msjError.textContent = "";
    }
}

function renderizarFacturaUnica(compra, metodoPago, totalCedula) {
    let contenedor = document.getElementById("contenido-factura");
    contenedor.innerHTML =
        "<p><strong>Cliente:</strong> " + compra.nombre + " " + compra.apellido + "</p>" +
        "<p><strong>Cedula:</strong> " + compra.cedula + " (Total acumulado cedula: " + totalCedula + " / 3)</p>" +
        "<p><strong>Evento:</strong> " + compra.eventoNombre + "</p>" +
        "<p><strong>Lugar y Boleteria:</strong> " + compra.lugarEvento + " (" + compra.boleteria + ")</p>" +
        "<p><strong>Fecha:</strong> " + compra.fechaEvento + "</p>" +
        "<p><strong>Localidad:</strong> " + compra.localidad + "</p>" +
        "<p><strong>Cantidad de boletas:</strong> " + compra.cantidad + "</p>" +
        "<p><strong>Valor unitario:</strong> $ " + compra.precioUnitario.toLocaleString("es-CO") + " COP</p>" +
        "<p><strong>Medio de pago:</strong> " + metodoPago + "</p>" +
        "<p><strong>Hora de registro:</strong> " + compra.horaRegistro + "</p>" +
        "<p><strong>Boleteria global restante:</strong> " + obtenerDisponiblesGlobales() + " / " + AFORO_GLOBAL_MAXIMO + "</p>" +
        "<p class='resaltado'><strong>Total a pagar:</strong> $ " + compra.total.toLocaleString("es-CO") + " COP</p>";
}

function limpiarCamposCompra() {
    datosCompraPendiente = null;
    document.getElementById("primer-nombre").value = "";
    document.getElementById("primer-apellido").value = "";
    document.getElementById("cantidad-boletas").value = "0";
    document.getElementById("metodo-pago").value = "";
    document.getElementById("bloque-pago").classList.add("oculta");
}