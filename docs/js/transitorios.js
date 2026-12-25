conectarFormulario('formulario-transitorio', 'transitorios', (formData) => {
  const datos = Object.fromEntries(formData);
  if (datos.fechaFin < datos.fechaInicio) {
    throw new Error('La fecha de fin no puede ser anterior a la fecha de inicio.');
  }
  return datos;
});
