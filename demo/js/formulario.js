conectarFormulario('formulario-integrante', 'miembros', (formData) => ({
  ...Object.fromEntries(formData),
  grupoSanguineo: formData.get('grupoSanguineo') || null,
  telefono: formData.get('telefono') || null,
  email: formData.get('email') || null,
  alergias: formData.getAll('alergias'),
  intereses: formData.getAll('intereses'),
  tutorAutomatico: formData.has('tutorAutomatico'),
  consentimiento: formData.has('consentimiento')
}));
