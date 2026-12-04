const combos = [
  {id: 'lavado', name: 'Lavado de auto', price: 'Consultar precio', includes: 'Lavado exterior e interior.', conditions: 'Cita de prueba en el local.'},
  {id: 'moto', name: 'Lavado de moto', price: 'Consultar precio', includes: 'Lavado para motocicleta.', conditions: 'Cita de prueba en el local.'},
  {id: 'encerado', name: 'Encerado', price: 'Consultar precio', includes: 'Cuidado del acabado exterior.', conditions: 'Consultá el alcance con el negocio.'},
];
const options = Object.fromEntries(combos.map(({id, name}) => [id, name]));
