/* ==========================================================================
   SeniorAdvisor · Datos y parámetros referenciales
   ========================================================================== */
window.SeniorAdvisor = window.SeniorAdvisor || {};

window.SeniorAdvisor.DATA = {
  WHATSAPP_NUMBER: '56973559166',
  DEFAULT_PGU: 231732,
  WEEKS_PER_MONTH: 4.33,

  RES_BASE: { 0: 650000, 1: 975000, 2: 1450000 },
  HOME_RATE: { 0: 3800, 1: 4500, 2: 5800 },
  LIVEIN: { 0: 750000, 1: 975000, 2: 1250000 },

  ROOM: { compartida: 1.0, individual: 1.35 },

  DEP_LABEL: {
    0: 'Autovalente',
    1: 'Semivalente',
    2: 'Severa / Total'
  },

  COMUNA_FACTORS: {
    'Las Condes': 1.30,
    'Providencia': 1.30,
    'Vitacura': 1.30,
    'Lo Barnechea': 1.30,
    'La Reina': 1.30,
    'Ñuñoa': 1.05,
    'Colina': 1.15,
    'Viña del Mar': 1.00,
    'Concón': 1.05
  },

  REGIONS: [
    {
      id: 'rm',
      label: 'Región Metropolitana',
      factor: 1.00,
      comunas: [
        'Alhué', 'Buin', 'Calera de Tango', 'Cerrillos', 'Cerro Navia', 'Colina', 'Conchalí',
        'Curacaví', 'El Bosque', 'El Monte', 'Estación Central', 'Huechuraba', 'Independencia',
        'Isla de Maipo', 'La Cisterna', 'La Florida', 'La Granja', 'La Pintana', 'La Reina',
        'Lampa', 'Las Condes', 'Lo Barnechea', 'Lo Espejo', 'Lo Prado', 'Macul', 'Maipú',
        'María Pinto', 'Melipilla', 'Ñuñoa', 'Padre Hurtado', 'Paine', 'Pedro Aguirre Cerda',
        'Peñaflor', 'Peñalolén', 'Pirque', 'Providencia', 'Pudahuel', 'Puente Alto', 'Quilicura',
        'Quinta Normal', 'Recoleta', 'Renca', 'San Bernardo', 'San Joaquín', 'San José de Maipo',
        'San Miguel', 'San Pedro', 'San Ramón', 'Santiago', 'Talagante', 'Tiltil', 'Vitacura'
      ]
    },
    {
      id: 'valpo',
      label: 'Región de Valparaíso',
      factor: 0.95,
      comunas: [
        'Algarrobo', 'Cabildo', 'Calera', 'Calle Larga', 'Cartagena', 'Casablanca', 'Catemu',
        'Concón', 'El Quisco', 'El Tabo', 'Hijuelas', 'Isla de Pascua', 'Juan Fernández',
        'La Cruz', 'La Ligua', 'Limache', 'Llaillay', 'Los Andes', 'Nogales', 'Olmué',
        'Panquehue', 'Papudo', 'Petorca', 'Puchuncaví', 'Putaendo', 'Quillota', 'Quilpué',
        'Quintero', 'Rinconada', 'San Antonio', 'San Esteban', 'San Felipe', 'Santa María',
        'Santo Domingo', 'Valparaíso', 'Villa Alemana', 'Viña del Mar', 'Zapallar'
      ]
    },
    {
      id: 'arica',
      label: 'Región de Arica y Parinacota',
      factor: 0.90,
      comunas: ['Arica', 'Camarones', 'General Lagos', 'Putre']
    },
    {
      id: 'tarapaca',
      label: 'Región de Tarapacá',
      factor: 0.95,
      comunas: ['Alto Hospicio', 'Camiña', 'Colchane', 'Huara', 'Iquique', 'Pica', 'Pozo Almonte']
    },
    {
      id: 'antofagasta',
      label: 'Región de Antofagasta',
      factor: 1.00,
      comunas: [
        'Antofagasta', 'Calama', 'María Elena', 'Mejillones', 'Ollagüe',
        'San Pedro de Atacama', 'Sierra Gorda', 'Taltal', 'Tocopilla'
      ]
    },
    {
      id: 'atacama',
      label: 'Región de Atacama',
      factor: 0.90,
      comunas: [
        'Alto del Carmen', 'Caldera', 'Chañaral', 'Copiapó', 'Diego de Almagro',
        'Freirina', 'Huasco', 'Tierra Amarilla', 'Vallenar'
      ]
    },
    {
      id: 'coquimbo',
      label: 'Región de Coquimbo',
      factor: 0.88,
      comunas: [
        'Andacollo', 'Canela', 'Combarbalá', 'Coquimbo', 'Illapel', 'La Higuera',
        'La Serena', 'Los Vilos', 'Monte Patria', 'Ovalle', 'Paiguano', 'Punitaqui',
        'Río Hurtado', 'Salamanca', 'Vicuña'
      ]
    },
    {
      id: 'ohiggins',
      label: "Región de O'Higgins",
      factor: 0.88,
      comunas: [
        'Chépica', 'Chimbarongo', 'Codegua', 'Coinco', 'Coltauco', 'Doñihue', 'Graneros',
        'La Estrella', 'Las Cabras', 'Litueche', 'Lolol', 'Machalí', 'Malloa', 'Marchihue',
        'Mostazal', 'Nancagua', 'Navidad', 'Olivar', 'Palmilla', 'Paredones', 'Peralillo',
        'Peumo', 'Pichidegua', 'Pichilemu', 'Placilla', 'Pumanque', 'Quinta de Tilcoco',
        'Rancagua', 'Rengo', 'Requínoa', 'San Fernando', 'San Vicente', 'Santa Cruz'
      ]
    },
    {
      id: 'maule',
      label: 'Región del Maule',
      factor: 0.85,
      comunas: [
        'Cauquenes', 'Chanco', 'Colbún', 'Constitución', 'Curepto', 'Curicó', 'Empedrado',
        'Hualañé', 'Licantén', 'Linares', 'Longaví', 'Maule', 'Molina', 'Parral', 'Pelarco',
        'Pelluhue', 'Pencahue', 'Rauco', 'Retiro', 'Río Claro', 'Romeral', 'Sagrada Familia',
        'San Clemente', 'San Javier', 'San Rafael', 'Talca', 'Teno', 'Vichuquén',
        'Villa Alegre', 'Yerbas Buenas'
      ]
    },
    {
      id: 'nuble',
      label: 'Región de Ñuble',
      factor: 0.85,
      comunas: [
        'Bulnes', 'Chillán', 'Chillán Viejo', 'Cobquecura', 'Coelemu', 'Coihueco',
        'El Carmen', 'Ninhue', 'Ñiquén', 'Pemuco', 'Pinto', 'Portezuelo', 'Quillón',
        'Quirihue', 'Ránquil', 'San Carlos', 'San Fabián', 'San Ignacio', 'San Nicolás',
        'Treguaco', 'Yungay'
      ]
    },
    {
      id: 'biobio',
      label: 'Región del Biobío',
      factor: 0.88,
      comunas: [
        'Alto Biobío', 'Antuco', 'Arauco', 'Cabrero', 'Cañete', 'Chiguayante', 'Concepción',
        'Contulmo', 'Coronel', 'Curanilahue', 'Florida', 'Hualpén', 'Hualqui', 'Laja',
        'Lebu', 'Los Álamos', 'Los Ángeles', 'Lota', 'Mulchén', 'Nacimiento', 'Negrete',
        'Penco', 'Quilaco', 'Quilleco', 'San Pedro de la Paz', 'San Rosendo', 'Santa Bárbara',
        'Santa Juana', 'Talcahuano', 'Tirúa', 'Tomé', 'Tucapel', 'Yumbel'
      ]
    },
    {
      id: 'araucania',
      label: 'Región de La Araucanía',
      factor: 0.85,
      comunas: [
        'Angol', 'Carahue', 'Cholchol', 'Collipulli', 'Cunco', 'Curacautín', 'Curarrehue',
        'Ercilla', 'Freire', 'Galvarino', 'Gorbea', 'Lautaro', 'Loncoche', 'Lonquimay',
        'Los Sauces', 'Lumaco', 'Melipeuco', 'Nueva Imperial', 'Padre Las Casas', 'Perquenco',
        'Pitrufquén', 'Pucón', 'Purén', 'Renaico', 'Saavedra', 'Temuco', 'Teodoro Schmidt',
        'Toltén', 'Traiguén', 'Victoria', 'Vilcún', 'Villarrica'
      ]
    },
    {
      id: 'los-rios',
      label: 'Región de Los Ríos',
      factor: 0.85,
      comunas: [
        'Corral', 'Futrono', 'La Unión', 'Lago Ranco', 'Lanco', 'Los Lagos',
        'Máfil', 'Mariquina', 'Paillaco', 'Panguipulli', 'Río Bueno', 'Valdivia'
      ]
    },
    {
      id: 'los-lagos',
      label: 'Región de Los Lagos',
      factor: 0.88,
      comunas: [
        'Ancud', 'Calbuco', 'Castro', 'Chaitén', 'Chonchi', 'Cochamó', 'Curaco de Vélez',
        'Dalcahue', 'Fresia', 'Frutillar', 'Futaleufú', 'Hualaihué', 'Llanquihue',
        'Los Muermos', 'Maullín', 'Osorno', 'Palena', 'Puerto Montt', 'Puerto Octay',
        'Puerto Varas', 'Puqueldón', 'Purranque', 'Puyehue', 'Queilén', 'Quellón',
        'Quemchi', 'Quinchao', 'Río Negro', 'San Juan de la Costa', 'San Pablo'
      ]
    },
    {
      id: 'aysen',
      label: 'Región de Aysén',
      factor: 0.95,
      comunas: [
        'Aysén', 'Chile Chico', 'Cisnes', 'Cochrane', 'Coyhaique',
        'Guaitecas', 'Lago Verde', "O'Higgins", 'Río Ibáñez', 'Tortel'
      ]
    },
    {
      id: 'magallanes',
      label: 'Región de Magallanes y Antártica Chilena',
      factor: 0.98,
      comunas: [
        'Antártica', 'Cabo de Hornos', 'Laguna Blanca', 'Natales', 'Porvenir',
        'Primavera', 'Punta Arenas', 'Río Verde', 'San Gregorio', 'Timaukel', 'Torres del Paine'
      ]
    }
  ],

  getLocation: function (regionId, comunaName) {
    var region = this.REGIONS.find(function (r) { return r.id === regionId; }) || this.REGIONS[0];
    var hasComuna = comunaName && region.comunas.indexOf(comunaName) !== -1;
    var factor = hasComuna && this.COMUNA_FACTORS[comunaName]
      ? this.COMUNA_FACTORS[comunaName]
      : region.factor;
    return {
      regionLabel: region.label,
      comunaLabel: hasComuna ? comunaName : 'Todas las comunas',
      display: hasComuna ? (comunaName + ', ' + region.label) : region.label,
      factor: factor
    };
  },

  EXTRAS: {
    panales: { label: 'Pañales e insumos de aseo', note: 'Aprox. $60.000 / mes', cost: 60000 },
    kine: { label: 'Kinesiología', note: 'Aprox. $80.000 / mes', cost: 80000 },
    to: { label: 'Terapia ocupacional', note: 'Aprox. $70.000 / mes', cost: 70000 },
    enf: { label: 'Enfermería', note: 'Aprox. $120.000 / mes', cost: 120000 },
    transp: { label: 'Traslados médicos', note: 'Aprox. $40.000 / mes', cost: 40000 }
  },

  FAQS: [
    {
      q: '¿De dónde salen estos valores referenciales?',
      a: 'Combinan precios base de residencias y tarifas de cuidado domiciliario en Chile según nivel de autonomía, tipo de habitación y zona geográfica. Sirven para planificar con realismo antes de pedir cotizaciones formales.'
    },
    {
      q: '¿Qué incluye normalmente una residencia frente al cuidado en casa?',
      a: 'Una residencia suele incluir alojamiento, alimentación, aseo, lavado y supervisión 24/7. En el cuidado a domicilio, además del sueldo o tarifa de la cuidadora, la red de apoyo sigue cubriendo alimentación, cuentas básicas, insumos y reemplazos.'
    },
    {
      q: '¿Cómo se aplica la PGU en el cálculo?',
      a: 'Si la persona mayor recibe la Pensión Garantizada Universal (PGU), puedes mantener el monto referencial o ajustarlo al tramo vigente en ChileAtiende. Se suma a su pensión base y otros ingresos para calcular el monto real que debe cubrir su red de apoyo.'
    },
    {
      q: '¿Se guarda o envía la información que ingreso?',
      a: 'No. Todo se calcula localmente en tu navegador. Solo se genera un resumen de texto si decides copiarlo o enviarlo por WhatsApp a un asesor de SeniorAdvisor.'
    }
  ]
};
