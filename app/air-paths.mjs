export const frontProfiles={
  mesh:{label:'Mallado (mesh)',description:'El aire cruza toda la malla frontal. La rejilla y el filtro generan pérdida de presión.'},
  sealed:{label:'Vidrio o acrílico sin aberturas',description:'El frente está sellado. Los ventiladores frontales quedan sin conexión con el exterior.'},
  slotted:{label:'Vidrio o acrílico con ranuras laterales',description:'El aire entra por los bordes del frente y gira detrás del panel antes de llegar a los ventiladores.'},
  aquarium:{label:'Pecera · doble vidrio y entrada lateral',description:'El vidrio frontal está sellado. El aire cruza una rejilla lateral hacia la cámara principal.'}
};

export const lowerProfiles={
  shroud:{label:'Sobre cubierta perforada',description:'Los ventiladores toman aire del compartimento inferior. La fuente y la jaula de discos limitan el paso.'},
  solid:{label:'Sobre cubierta cerrada',description:'La cubierta bloquea los ventiladores inferiores. Puede haber recirculación por el hueco del frente.'},
  floor:{label:'Piso con rejilla y entrada exterior',description:'Los ventiladores toman aire del exterior por el piso. La fuente y la jaula de discos pueden tapar parte de la rejilla.'}
};

export function airPaths(settings){
  return {
    front:Object.hasOwn(frontProfiles,settings.frontPath)?settings.frontPath:'mesh',
    lower:Object.hasOwn(lowerProfiles,settings.lowerPath)?settings.lowerPath:'shroud',
    frontOpen:Math.max(.05,Math.min(1,(settings.frontOpening??30)/100)),
    bottomOpen:Math.max(.05,Math.min(1,(settings.bottomOpening??55)/100)),
    secondChamber:settings.psuBehind===true
  };
}

// Flow in CFM. A = free opening in mm². K turns a local loss into Δp = K × Q × |Q|.
export function openingLoss(area,loss=1){
  return .6*loss*(471.94745/Math.max(1,area))**2;
}
