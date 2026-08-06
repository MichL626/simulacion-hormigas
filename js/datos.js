/*
==========================================================
    DATOS DE LA SIMULACIÓN
==========================================================
*/

/*----------------------------------------------------------
    NODOS DEL GRAFO
------------------------------------------------------------
Cada nodo representa una ubicación del entorno.
El atributo "tipo" permitirá aplicar reglas
específicas durante la simulación.
----------------------------------------------------------*/

const nodos = [

    {
        id:1,
        nombre:"Hormiguero",
        tipo:"inicio",
        x:100,
        y:250,
        icono:"🏠"
    },

    {
        id:2,
        nombre:"Hojas",
        tipo:"alimento",
        x:220,
        y:120,
        icono:"🍃"
    },

    {
        id:3,
        nombre:"Semillas",
        tipo:"alimento",
        x:470,
        y:90,
        icono:"🌰"
    },

    {
        id:4,
        nombre:"Fruta",
        tipo:"alimento",
        x:660,
        y:220,
        icono:"🍎"
    },

    {
        id:5,
        nombre:"Nido de Lagartija",
        tipo:"riesgo",
        x:350,
        y:520,
        icono:"🦎"
    },

    {
        id:6,
        nombre:"Descanso 1",
        tipo:"descanso",
        x:350,
        y:220,
        icono:"🌿"
    },

    {
        id:7,
        nombre:"Peligro: Araña",
        tipo:"riesgo",
        x:210,
        y:350,
        icono:"🕷️"
    },

    {
        id:8,
        nombre:"Descanso 2",
        tipo:"descanso",
        x:510,
        y:360,
        icono:"🛖"
    },

    {
        id:9,
        nombre:"Insecto",
        tipo:"alimento",
        x:520,
        y:520,
        icono:"🐛"
    },

    {
        id:10,
        nombre:"Miel",
        tipo:"alimento",
        x:700,
        y:500,
        icono:"🍯"
    },

    {
        id:11,
        nombre:"Puente",
        tipo:"puente",
        x:430,
        y:690,
        icono:"🌉"
    },

    {
        id:12,
        nombre:"Zona Mojada",
        tipo:"especial",
        x:670,
        y:720,
        icono:"💧"
    },

    {
        id:13,
        nombre:"Gran Comida",
        tipo:"objetivo",
        x:550,
        y:840,
        icono:"🍱"
    }

];


/*----------------------------------------------------------
    CONEXIONES DEL GRAFO
------------------------------------------------------------
Cada arista indica dos nodos conectados y el costo
energético necesario para recorrer ese camino.
----------------------------------------------------------*/

const conexiones = [

    {a:1,b:2,peso:2},   //A1

    {a:2,b:6,peso:3},   //A2

    {a:6,b:3,peso:2},   //A3

    {a:3,b:4,peso:1},   //A4

    {a:6,b:7,peso:8},   //A5

    {a:7,b:5,peso:9},   //A6

    {a:6,b:8,peso:3},   //A7

    {a:8,b:9,peso:2},   //A8

    {a:9,b:10,peso:2},  //A9

    {a:10,b:12,peso:3}, //A10

    {a:11,b:12,peso:6}, //A11

    {a:12,b:13,peso:4}, //A12

    {a:8,b:7,peso:7},   //A13

    {a:9,b:11,peso:2},  //A14

    {a:4,b:8,peso:2}    //A15

];


/*----------------------------------------------------------
    HORMIGAS
------------------------------------------------------------
Cada hormiga mantiene la información necesaria para
conocer su estado durante la simulación.
----------------------------------------------------------*/

const hormigas = [

    {
        id:1,
        nodo:1,
        energia:100,
        estado:"Libre",

        destino:null,

        ruta:[],

        indiceRuta:0,

        tieneComida:false,

        esperando:0
    },

    {
        id:2,
        nodo:1,
        energia:100,
        estado:"Libre",

        destino:null,

        ruta:[],

        indiceRuta:0,

        tieneComida:false,

        esperando:0
    },

    {
        id:3,
        nodo:1,
        energia:100,
        estado:"Libre",

        destino:null,

        ruta:[],

        indiceRuta:0,

        tieneComida:false,

        esperando:0
    }

];


/*----------------------------------------------------------
    FUENTES DE ALIMENTO
------------------------------------------------------------
Almacena las fuentes de alimento generadas durante
la simulación.
----------------------------------------------------------*/

const comidas = [];


/*----------------------------------------------------------
    VARIABLES DE CONTROL
----------------------------------------------------------*/

let tiempo = 0;

let intervalo = null;

let recolectadas = 0;

let historial = [];


/*----------------------------------------------------------
    PARÁMETROS DE CONFIGURACIÓN
----------------------------------------------------------*/

const ENERGIA_INICIAL = 100;

const INTERVALO = 1000;

const PASOS_COMIDA = 5;


/*
    Nodos donde pueden aparecer nuevas fuentes
    de alimento.
*/

const nodosComida = [

    2,
    3,
    4,
    9,
    10

];


/*
    Estado del puente.
    true  -> disponible
    false -> cerrado
*/

let puenteDisponible = true;