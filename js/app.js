"use strict";

const SVG_NS = "http://www.w3.org/2000/svg";

window.addEventListener("DOMContentLoaded", iniciar);


/*==========================================================
    INICIALIZACIÓN
==========================================================*/

/*
    Configura el estado inicial de la simulación,
    dibuja el grafo y registra los eventos de los botones.
*/

function iniciar() {

    prepararHormigas();

    dibujarLineas();
    dibujarNodos();
    actualizarPantalla();

    document.getElementById("btnIniciar")
        .addEventListener("click", iniciarSimulacion);

    document.getElementById("btnPausar")
        .addEventListener("click", pausarSimulacion);

    document.getElementById("btnPaso")
        .addEventListener("click", ejecutarPaso);

    document.getElementById("btnReiniciar")
        .addEventListener("click", reiniciarSimulacion);

    agregarEvento("La simulación está lista.");
}


/*==========================================================
    PREPARAR HORMIGAS
==========================================================*/

/*
    Restablece la información inicial de cada hormiga
    antes de comenzar una nueva simulación.
*/

function prepararHormigas() {

    hormigas.forEach(hormiga => {

        hormiga.nodo = 1;
        hormiga.energia = ENERGIA_INICIAL;
        hormiga.estado = "Libre";
        hormiga.estadoAnterior = null;

        hormiga.destino = null;
        hormiga.ruta = [];
        hormiga.indiceRuta = 0;

        hormiga.comidaId = null;
        hormiga.origenComida = null;
        hormiga.tieneComida = false;

        hormiga.esperando = 0;

    });

}


/*==========================================================
    DIBUJAR CONEXIONES
==========================================================*/

/*
    Recorre todas las conexiones del grafo y dibuja
    cada arista dentro del elemento SVG.
*/

function dibujarLineas() {

    const grupo = document.getElementById("lineas");

    grupo.innerHTML = "";

    conexiones.forEach(conexion => {

        const inicio = buscarNodo(conexion.a);
        const final = buscarNodo(conexion.b);

        const linea = document.createElementNS(
            SVG_NS,
            "line"
        );

        linea.setAttribute("x1", inicio.x);
        linea.setAttribute("y1", inicio.y);
        linea.setAttribute("x2", final.x);
        linea.setAttribute("y2", final.y);

        grupo.appendChild(linea);

        dibujarPeso(conexion, inicio, final);

    });

}


/*==========================================================
    DIBUJAR PESOS
==========================================================*/

/*
    Muestra el peso asociado a cada conexión
    en el punto medio de la arista.
*/

function dibujarPeso(conexion, inicio, final) {

    const grupo = document.getElementById("lineas");

    const texto = document.createElementNS(
        SVG_NS,
        "text"
    );

    texto.setAttribute(
        "x",
        (inicio.x + final.x) / 2
    );

    texto.setAttribute(
        "y",
        (inicio.y + final.y) / 2 - 7
    );

    texto.setAttribute("text-anchor", "middle");
    texto.setAttribute("font-size", "13");
    texto.setAttribute("font-weight", "bold");
    texto.setAttribute("fill", "#5f4935");

    texto.textContent = conexion.peso;

    grupo.appendChild(texto);

}


/*==========================================================
    DIBUJAR NODOS
==========================================================*/

/*
    Crea la representación gráfica de cada nodo,
    incluyendo el círculo, el icono y el nombre.
*/

function dibujarNodos() {

    const grupo = document.getElementById("nodos");

    grupo.innerHTML = "";

    nodos.forEach(nodo => {

        const contenedor = document.createElementNS(
            SVG_NS,
            "g"
        );

        const circulo = document.createElementNS(
            SVG_NS,
            "circle"
        );

        circulo.setAttribute("cx", nodo.x);
        circulo.setAttribute("cy", nodo.y);
        circulo.setAttribute("r", 25);
        circulo.setAttribute("class", "nodo");

        const icono = document.createElementNS(
            SVG_NS,
            "text"
        );

        icono.setAttribute("x", nodo.x);
        icono.setAttribute("y", nodo.y + 7);
        icono.setAttribute("class", "nodoTexto");

        icono.textContent = nodo.icono;

        const nombre = document.createElementNS(
            SVG_NS,
            "text"
        );

        nombre.setAttribute("x", nodo.x);
        nombre.setAttribute("y", nodo.y + 45);
        nombre.setAttribute("class", "nombreNodo");

        nombre.textContent = `${nodo.id}. ${nodo.nombre}`;

        contenedor.appendChild(circulo);
        contenedor.appendChild(icono);
        contenedor.appendChild(nombre);

        grupo.appendChild(contenedor);

    });

}


/*==========================================================
    CONTROLES DE LA SIMULACIÓN
==========================================================*/

/*
    Inicia la ejecución automática de la simulación.
*/

function iniciarSimulacion() {

    if (intervalo !== null) {
        return;
    }

    intervalo = setInterval(
        ejecutarPaso,
        INTERVALO
    );

    agregarEvento("Simulación iniciada.");
}

/*
    Detiene temporalmente la simulación.
*/

function pausarSimulacion() {

    if (intervalo === null) {
        return;
    }

    clearInterval(intervalo);

    intervalo = null;

    agregarEvento("Simulación pausada.");
}

/*
    Reinicia la simulación y restaura los valores iniciales.
*/

function reiniciarSimulacion() {

    if (intervalo !== null) {

        clearInterval(intervalo);

        intervalo = null;

    }

    tiempo = 0;
    recolectadas = 0;

    comidas.length = 0;
    historial.length = 0;

    prepararHormigas();

    actualizarPantalla();

    agregarEvento("Simulación reiniciada.");

}


/*==========================================================
    PASO DE TIEMPO
==========================================================*/

/*
    Ejecuta un ciclo completo de la simulación.
    Actualiza el tiempo, genera alimentos cuando corresponde,
    asigna tareas, mueve las hormigas y refresca la interfaz.
*/

function ejecutarPaso() {

    tiempo++;

    actualizarEstadoPuente();

    if (tiempo % PASOS_COMIDA === 0) {
        generarComida();
    }

    asignarComidas();

    moverHormigas();

    actualizarPantalla();

}


/*==========================================================
    GENERACIÓN DE ALIMENTO
==========================================================*/

/*
    Genera una nueva fuente de alimento en un nodo
    disponible del grafo.
*/

function generarComida() {

    const disponibles = nodosComida.filter(idNodo => {

        return !comidas.some(comida =>
            comida.nodo === idNodo
        );

    });

    if (disponibles.length === 0) {

        agregarEvento(
            "No se generó comida porque todas las fuentes están ocupadas."
        );

        return;

    }

    const indice = Math.floor(
        Math.random() * disponibles.length
    );

    const nodoElegido = disponibles[indice];

    const comida = {

        id: Date.now() + Math.random(),

        nodo: nodoElegido,

        estado: "Pendiente",

        hormigaId: null

    };

    comidas.push(comida);

    agregarEvento(
        `Apareció comida en ${buscarNodo(nodoElegido).nombre}.`
    );

}


/*==========================================================
    ASIGNACIÓN DE TAREAS
==========================================================*/

/*
    Asigna una fuente de alimento pendiente
    a una hormiga disponible.
*/

function asignarComidas() {

    const pendientes = comidas.filter(
        comida => comida.estado === "Pendiente"
    );

    pendientes.forEach(comida => {

        const hormiga = buscarHormigaDisponible(
            comida.nodo
        );

        if (!hormiga) {
            return;
        }

        const ruta = buscarRuta(
            hormiga.nodo,
            comida.nodo
        );

        if (ruta.length === 0) {
            return;
        }

        const primerCosto = ruta.length > 1
            ? obtenerPeso(ruta[0], ruta[1])
            : 0;

        if (hormiga.energia < primerCosto) {
            return;
        }

        hormiga.estado = "Buscando";
        hormiga.destino = comida.nodo;
        hormiga.ruta = ruta;
        hormiga.indiceRuta = 0;
        hormiga.comidaId = comida.id;
        hormiga.origenComida = comida.nodo;
        hormiga.tieneComida = false;

        comida.estado = "Asignada";
        comida.hormigaId = hormiga.id;

        agregarEvento(
            `Hormiga ${hormiga.id} fue asignada a ${buscarNodo(comida.nodo).nombre}.`
        );

    });

}


/*==========================================================
BÚSQUEDA DE HORMIGA
==========================================================*/

/*
    Selecciona la hormiga disponible con menor costo
    de desplazamiento hacia el destino solicitado.
*/

function buscarHormigaDisponible(destino) {

    const libres = hormigas.filter(
        hormiga => hormiga.estado === "Libre"
    );

    let mejorHormiga = null;
    let menorCosto = Infinity;

    libres.forEach(hormiga => {

        const ruta = buscarRuta(
            hormiga.nodo,
            destino
        );

        if (ruta.length === 0) {
            return;
        }

        const costo = calcularCostoRuta(ruta);

        if (costo < menorCosto) {

            mejorHormiga = hormiga;
            menorCosto = costo;

        }

    });

    return mejorHormiga;

}


/*==========================================================
    MOVIMIENTO DE HORMIGAS
==========================================================*/

/*
    Actualiza el desplazamiento de todas las hormigas
    que tienen una tarea asignada.
*/

function moverHormigas() {

    hormigas.forEach(hormiga => {

        if (hormiga.estado === "Libre") {
            return;
        }

        if (hormiga.estado === "Descansando") {

            procesarDescanso(hormiga);

            return;

        }

        if (hormiga.nodo === hormiga.destino) {

            procesarLlegada(hormiga);

            return;

        }

        if (
            !hormiga.ruta ||
            hormiga.ruta.length === 0
        ) {

            recalcularRutaHormiga(hormiga);

            return;

        }

        const actual = hormiga.nodo;

        const siguiente = hormiga.ruta[
            hormiga.indiceRuta + 1
        ];

        if (siguiente === undefined) {

            recalcularRutaHormiga(hormiga);

            return;

        }

        /*
            El puente cerrado no permite entrar al nodo 11.
        */

        if (
            siguiente === 11 &&
            !puenteDisponible
        ) {

            agregarEvento(
                `Hormiga ${hormiga.id} encontró el puente cerrado y buscó otra ruta.`
            );

            recalcularRutaHormiga(hormiga);

            return;

        }

        const peso = obtenerPeso(
            actual,
            siguiente
        );

        if (hormiga.energia < peso) {

            agotarHormiga(hormiga);

            return;

        }

        /*
            El peso de la arista se descuenta
            como costo energético del movimiento.
        */

        hormiga.energia -= peso;
        hormiga.nodo = siguiente;
        hormiga.indiceRuta++;

        agregarEvento(
            `Hormiga ${hormiga.id} avanzó a ${buscarNodo(siguiente).nombre}. Costo: ${peso}. Energía: ${hormiga.energia}.`
        );

        procesarEfectoNodo(hormiga);

        if (hormiga.energia <= 0) {

            agotarHormiga(hormiga);

            return;

        }

        if (hormiga.nodo === hormiga.destino) {

            procesarLlegada(hormiga);

        }

    });

}


/*==========================================================
    RECOLECCIÓN
==========================================================*/

/*
    Marca una fuente de alimento como recolectada
    y libera nuevamente la hormiga.
*/

function recolectarComida(hormiga) {

    const indice = comidas.findIndex(
        comida => comida.id === hormiga.comidaId
    );

    if (indice === -1) {

        agotarHormiga(hormiga);

        return;

    }

    const comida = comidas[indice];

    /*
        Se elimina la fuente activa porque
        la hormiga ya tomó el alimento.
    */

    comidas.splice(indice, 1);

    hormiga.tieneComida = true;

    /*
        La comida recupera parte de la energía.
    */

    hormiga.energia = Math.min(
        ENERGIA_INICIAL,
        hormiga.energia + 15
    );

    hormiga.estado = "Transportando";
    hormiga.destino = 13;
    hormiga.ruta = buscarRuta(
        hormiga.nodo,
        13
    );
    hormiga.indiceRuta = 0;

    agregarEvento(
        `Hormiga ${hormiga.id} recogió alimento en ${buscarNodo(comida.nodo).nombre} y se dirige a Gran Comida.`
    );

}

function procesarLlegada(hormiga) {

    /*
        Llegó a la fuente asignada.
    */

    if (
        hormiga.estado === "Buscando" &&
        hormiga.nodo === hormiga.destino
    ) {

        recolectarComida(hormiga);

        return;

    }

    /*
        Llegó a Gran Comida con el alimento.
    */

    if (
        hormiga.estado === "Transportando" &&
        hormiga.nodo === 13
    ) {

        entregarComida(hormiga);

        return;

    }

    /*
        Regresó al hormiguero.
    */

    if (
        hormiga.estado === "Regresando" &&
        hormiga.nodo === 1
    ) {

        finalizarMision(hormiga);

    }

}

function entregarComida(hormiga) {

    hormiga.tieneComida = false;

    recolectadas++;

    agregarEvento(
        `Hormiga ${hormiga.id} entregó el alimento en Gran Comida.`
    );

    /*
        Después de entregar, regresa al hormiguero.
    */

    hormiga.estado = "Regresando";
    hormiga.destino = 1;
    hormiga.ruta = buscarRuta(
        hormiga.nodo,
        1
    );
    hormiga.indiceRuta = 0;

}

function finalizarMision(hormiga) {

    agregarEvento(
        `Hormiga ${hormiga.id} regresó al hormiguero y quedó disponible.`
    );

    hormiga.estado = "Libre";
    hormiga.destino = null;
    hormiga.ruta = [];
    hormiga.indiceRuta = 0;

    hormiga.comidaId = null;
    hormiga.origenComida = null;
    hormiga.tieneComida = false;

    hormiga.esperando = 0;
    hormiga.estadoAnterior = null;

}

function agotarHormiga(hormiga) {

    agregarEvento(
        `Hormiga ${hormiga.id} agotó su energía y regresó al hormiguero.`
    );

    devolverMisionPendiente(hormiga);

    hormiga.nodo = 1;
    hormiga.energia = ENERGIA_INICIAL;

    hormiga.estado = "Libre";
    hormiga.destino = null;
    hormiga.ruta = [];
    hormiga.indiceRuta = 0;

    hormiga.comidaId = null;
    hormiga.origenComida = null;
    hormiga.tieneComida = false;

    hormiga.esperando = 0;
    hormiga.estadoAnterior = null;

}

function devolverMisionPendiente(hormiga) {

    /*
        Si todavía no había recogido la comida,
        se devuelve la fuente al estado pendiente.
    */

    const comidaAsignada = comidas.find(
        comida => comida.id === hormiga.comidaId
    );

    if (comidaAsignada) {

        comidaAsignada.estado = "Pendiente";
        comidaAsignada.hormigaId = null;

        return;

    }

    /*
        Si ya transportaba el alimento, se vuelve
        a generar en su fuente original.
    */

    if (
        hormiga.tieneComida &&
        hormiga.origenComida !== null
    ) {

        comidas.push({

            id: Date.now() + Math.random(),

            nodo: hormiga.origenComida,

            estado: "Pendiente",

            hormigaId: null

        });

    }

}

function actualizarEstadoPuente() {

    /*
        El puente cambia de estado cada 8 pasos.
    */

    if (tiempo % 8 !== 0) {
        return;
    }

    puenteDisponible = !puenteDisponible;

    if (puenteDisponible) {

        agregarEvento(
            "El puente volvió a estar disponible."
        );

    } else {

        agregarEvento(
            "El puente fue cerrado temporalmente."
        );

    }

    /*
        Se recalculan las rutas porque la disponibilidad
        del puente puede cambiar el camino.
    */

    hormigas.forEach(hormiga => {

        if (
            hormiga.estado !== "Libre" &&
            hormiga.estado !== "Descansando" &&
            hormiga.destino !== null
        ) {

            recalcularRutaHormiga(hormiga);

        }

    });

}

function recalcularRutaHormiga(hormiga) {

    const nuevaRuta = buscarRuta(
        hormiga.nodo,
        hormiga.destino
    );

    hormiga.ruta = nuevaRuta;
    hormiga.indiceRuta = 0;

    if (nuevaRuta.length === 0) {

        agregarEvento(
            `Hormiga ${hormiga.id} no encontró una ruta disponible y deberá esperar.`
        );

    }

}

/*
    Restablece el estado de una hormiga para que
    pueda recibir una nueva tarea.
*/

function liberarHormiga(hormiga) {

    hormiga.estado = "Libre";
    hormiga.destino = null;
    hormiga.ruta = [];
    hormiga.indiceRuta = 0;
    hormiga.comidaId = null;

}

/*
    Devuelve una fuente de alimento al estado pendiente
    cuando la hormiga no puede completar el recorrido.
*/

function devolverComidaAPendiente(hormiga) {

    const comida = comidas.find(
        elemento => elemento.id === hormiga.comidaId
    );

    if (!comida) {
        return;
    }

    comida.estado = "Pendiente";
    comida.hormigaId = null;

}



/*==========================================================
    BÚSQUEDA DE RUTAS
==========================================================*/

/*
    Obtiene una ruta válida entre dos nodos utilizando
    el algoritmo de búsqueda en anchura (BFS).
*/

function buscarRuta(inicio, destino) {

    const distancias = {};
    const anteriores = {};
    const visitados = new Set();

    nodos.forEach(nodo => {

        distancias[nodo.id] = Infinity;
        anteriores[nodo.id] = null;

    });

    distancias[inicio] = 0;

    while (visitados.size < nodos.length) {

        let actual = null;
        let menorDistancia = Infinity;

        nodos.forEach(nodo => {

            if (
                !visitados.has(nodo.id) &&
                distancias[nodo.id] < menorDistancia
            ) {

                actual = nodo.id;
                menorDistancia = distancias[nodo.id];

            }

        });

        if (actual === null) {
            break;
        }

        if (actual === destino) {
            break;
        }

        visitados.add(actual);

        const vecinos = obtenerVecinos(actual);

        vecinos.forEach(vecino => {

            /*
                Cuando el puente está cerrado,
                no se permite entrar al nodo 11.
                Si la hormiga ya estaba allí,
                sí puede salir.
            */

            if (
                !puenteDisponible &&
                vecino === 11 &&
                actual !== 11
            ) {

                return;

            }

            const peso = obtenerPeso(
                actual,
                vecino
            );

            const nuevaDistancia =
                distancias[actual] + peso;

            if (
                nuevaDistancia <
                distancias[vecino]
            ) {

                distancias[vecino] =
                    nuevaDistancia;

                anteriores[vecino] =
                    actual;

            }

        });

    }

    if (distancias[destino] === Infinity) {
        return [];
    }

    const ruta = [];

    let actual = destino;

    while (actual !== null) {

        ruta.unshift(actual);

        actual = anteriores[actual];

    }

    return ruta;

}


/*==========================================================
    FUNCIONES DEL GRAFO
==========================================================*/

/*
    Devuelve los nodos adyacentes a un nodo dado.
*/

function obtenerVecinos(idNodo) {

    const vecinos = [];

    conexiones.forEach(conexion => {

        if (conexion.a === idNodo) {
            vecinos.push(conexion.b);
        }

        if (conexion.b === idNodo) {
            vecinos.push(conexion.a);
        }

    });

    return vecinos;

}

/*
    Obtiene el peso de una conexión entre dos nodos.
*/

function obtenerPeso(origen, destino) {

    const conexion = conexiones.find(elemento => {

        return (
            elemento.a === origen &&
            elemento.b === destino
        ) || (
            elemento.a === destino &&
            elemento.b === origen
        );

    });

    return conexion ? conexion.peso : 0;

}

function procesarEfectoNodo(hormiga) {

    const nodo = buscarNodo(hormiga.nodo);

    if (!nodo) {
        return;
    }

    /*
        Nido de lagartija:
        penalización adicional de energía.
    */

    if (nodo.id === 5) {

        hormiga.energia -= 10;

        agregarEvento(
            `Hormiga ${hormiga.id} atravesó el nido de lagartija y perdió 10 puntos de energía.`
        );

    }

    /*
        Araña:
        zona de mayor peligro.
    */

    if (nodo.id === 7) {

        hormiga.energia -= 15;

        agregarEvento(
            `Hormiga ${hormiga.id} atravesó la zona de la araña y perdió 15 puntos de energía.`
        );

    }

    /*
        Zona mojada:
        terreno difícil que aumenta el gasto.
    */

    if (nodo.id === 12) {

        hormiga.energia -= 8;

        agregarEvento(
            `Hormiga ${hormiga.id} atravesó la zona mojada y perdió 8 puntos de energía.`
        );

    }

    /*
        Los nodos 6 y 8 son zonas de descanso.
    */

    if (
        nodo.id === 6 ||
        nodo.id === 8
    ) {

        iniciarDescanso(hormiga);

    }

}

function iniciarDescanso(hormiga) {

    /*
        No vuelve a iniciar el descanso si ya
        se encuentra esperando.
    */

    if (hormiga.estado === "Descansando") {
        return;
    }

    hormiga.estadoAnterior = hormiga.estado;
    hormiga.estado = "Descansando";
    hormiga.esperando = 2;

    agregarEvento(
        `Hormiga ${hormiga.id} llegó a ${buscarNodo(hormiga.nodo).nombre} y descansará durante 2 pasos.`
    );

}


function procesarDescanso(hormiga) {

    hormiga.energia = Math.min(
        ENERGIA_INICIAL,
        hormiga.energia + 10
    );

    hormiga.esperando--;

    agregarEvento(
        `Hormiga ${hormiga.id} recuperó energía en ${buscarNodo(hormiga.nodo).nombre}. Energía: ${hormiga.energia}.`
    );

    if (hormiga.esperando <= 0) {

        hormiga.estado =
            hormiga.estadoAnterior || "Buscando";

        hormiga.estadoAnterior = null;

        agregarEvento(
            `Hormiga ${hormiga.id} terminó su descanso.`
        );

    }

}


/*
    Calcula el costo total de una ruta.
*/

function calcularCostoRuta(ruta) {

    let costo = 0;

    for (let i = 0; i < ruta.length - 1; i++) {

        costo += obtenerPeso(
            ruta[i],
            ruta[i + 1]
        );

        const nodoDestino = ruta[i + 1];

        if (nodoDestino === 5) {
            costo += 10;
        }

        if (nodoDestino === 7) {
            costo += 15;
        }

        if (nodoDestino === 12) {
            costo += 8;
        }

    }

    return costo;

}

/*
    Busca un nodo por su identificador.
*/

function buscarNodo(id) {

    return nodos.find(
        nodo => nodo.id === id
    );

}


/*==========================================================
    ACTUALIZACIÓN DE LA INTERFAZ
==========================================================*/

/*
    Refresca todos los elementos visuales de la simulación.
*/

function actualizarPantalla() {

    dibujarHormigas();
    dibujarComidas();
    actualizarPanel();

}


/*
    Dibuja la posición actual de cada hormiga.
*/

function dibujarHormigas() {

    const grupo = document.getElementById("hormigas");

    grupo.innerHTML = "";

    hormigas.forEach(hormiga => {

        const nodo = buscarNodo(hormiga.nodo);

        const mismoNodo = hormigas.filter(
            otra => otra.nodo === hormiga.nodo
        );

        const indice = mismoNodo.findIndex(
            otra => otra.id === hormiga.id
        );

        const separacion = (
            indice - (mismoNodo.length - 1) / 2
        ) * 22;

        const texto = document.createElementNS(
            SVG_NS,
            "text"
        );

        texto.setAttribute(
            "x",
            nodo.x + separacion
        );

        texto.setAttribute(
            "y",
            nodo.y - 30
        );

        texto.setAttribute(
            "class",
            "hormiga"
        );

        texto.setAttribute(
            "text-anchor",
            "middle"
        );

        texto.textContent = `🐜${hormiga.id}`;

        grupo.appendChild(texto);

    });

}


/*
    Dibuja las fuentes de alimento activas.
*/

function dibujarComidas() {

    const grupo = document.getElementById("comidas");

    grupo.innerHTML = "";

    comidas.forEach(comida => {

        const nodo = buscarNodo(comida.nodo);

        const texto = document.createElementNS(
            SVG_NS,
            "text"
        );

        texto.setAttribute(
            "x",
            nodo.x + 22
        );

        texto.setAttribute(
            "y",
            nodo.y - 18
        );

        texto.setAttribute(
            "class",
            "comida"
        );

        texto.textContent =
            comida.estado === "Pendiente"
                ? "✨"
                : "✅";

        grupo.appendChild(texto);

    });

}


/*
    Actualiza los indicadores mostrados en el panel lateral.
*/

function actualizarPanel() {

    document.getElementById("tiempo")
        .textContent = tiempo;

    document.getElementById("libres")
        .textContent = hormigas.filter(
            hormiga => hormiga.estado === "Libre"
        ).length;

    document.getElementById("ocupadas")
        .textContent = hormigas.filter(
            hormiga => hormiga.estado !== "Libre"
        ).length;

    document.getElementById("pendientes")
        .textContent = comidas.filter(
            comida => comida.estado === "Pendiente"
        ).length;

    document.getElementById("recolectadas")
        .textContent = recolectadas;

    const sumaEnergia = hormigas.reduce(
        (total, hormiga) =>
            total + hormiga.energia,
        0
    );

    const promedio = Math.round(
        sumaEnergia / hormigas.length
    );

    document.getElementById("energia")
        .textContent = `${promedio}%`;

}


/*==========================================================
    REGISTRO DE EVENTOS
==========================================================*/

/*
    Agrega un nuevo evento al historial mostrado
    durante la ejecución de la simulación.
*/

function agregarEvento(texto) {

    historial.unshift(
        `t=${tiempo} → ${texto}`
    );

    if (historial.length > 30) {
        historial.pop();
    }

    const log = document.getElementById("log");

    log.innerHTML = "";

    historial.forEach(evento => {

        const elemento = document.createElement("div");

        elemento.className = "evento";
        elemento.textContent = evento;

        log.appendChild(elemento);

    });

}