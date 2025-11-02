const API_URL = 'http://localhost:3001/api';

const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Error en la petición');
  }
  return response.json();
};

const api = {
  // AUTENTICACIÓN
  login: async (documento, password, tipoUsuario) => {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ documento, password, tipoUsuario })
    });
    return handleResponse(response);
  },

  // ESTUDIANTES
  getEstudianteInfo: async (id) => {
    const response = await fetch(`${API_URL}/estudiante/${id}`);
    return handleResponse(response);
  },

  getResponsables: async (idEstudiante) => {
    const response = await fetch(`${API_URL}/estudiante/${idEstudiante}/responsables`);
    return handleResponse(response);
  },

  registrarEstudiante: async (datos) => {
    const response = await fetch(`${API_URL}/estudiante`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos)
    });
    return handleResponse(response);
  },

  // CALIFICACIONES
  getCalificaciones: async (idMatricula) => {
    const response = await fetch(`${API_URL}/calificaciones/${idMatricula}`);
    return handleResponse(response);
  },

  registrarNota: async (datos) => {
    const response = await fetch(`${API_URL}/notas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos)
    });
    return handleResponse(response);
  },

  // MATRÍCULAS
  getMatriculas: async (filtros = {}) => {
    const query = new URLSearchParams(filtros).toString();
    const response = await fetch(`${API_URL}/matriculas?${query}`);
    return handleResponse(response);
  },

  getDetalleMatricula: async (id) => {
    const response = await fetch(`${API_URL}/matriculas/${id}`);
    return handleResponse(response);
  },

  registrarMatricula: async (datos) => {
    const response = await fetch(`${API_URL}/matriculas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos)
    });
    return handleResponse(response);
  },

  cancelarMatricula: async (id) => {
    const response = await fetch(`${API_URL}/matriculas/${id}/cancelar`, {
      method: 'PUT'
    });
    return handleResponse(response);
  },

  // CATÁLOGOS
  getPaises: async () => {
    const response = await fetch(`${API_URL}/paises`);
    return handleResponse(response);
  },

  getDepartamentos: async (idPais = '') => {
    const url = idPais ? `${API_URL}/departamentos/${idPais}` : `${API_URL}/departamentos`;
    const response = await fetch(url);
    return handleResponse(response);
  },

  getMunicipios: async (idDepartamento) => {
    const response = await fetch(`${API_URL}/municipios/${idDepartamento}`);
    return handleResponse(response);
  },

  getTiposIdentificacion: async () => {
    const response = await fetch(`${API_URL}/tipos-identificacion`);
    return handleResponse(response);
  },

  getSexos: async () => {
    const response = await fetch(`${API_URL}/sexos`);
    return handleResponse(response);
  },

  getGrados: async () => {
    const response = await fetch(`${API_URL}/grados`);
    return handleResponse(response);
  },

  getCursos: async (idGrado = '') => {
    const url = idGrado ? `${API_URL}/cursos?idGrado=${idGrado}` : `${API_URL}/cursos`;
    const response = await fetch(url);
    return handleResponse(response);
  },

  getAsignaturas: async (idGrado) => {
    const response = await fetch(`${API_URL}/asignaturas/${idGrado}`);
    return handleResponse(response);
  },

  getPeriodos: async () => {
    const response = await fetch(`${API_URL}/periodos`);
    return handleResponse(response);
  },

  // REPORTES
  getEstudiantesMatriculados: async (filtros = {}) => {
    const query = new URLSearchParams(filtros).toString();
    const response = await fetch(`${API_URL}/reportes/matriculados?${query}`);
    return handleResponse(response);
  },

  getRendimientoAcademico: async (filtros = {}) => {
    const query = new URLSearchParams(filtros).toString();
    const response = await fetch(`${API_URL}/reportes/rendimiento?${query}`);
    return handleResponse(response);
  },

  getHistorialEstudiante: async (idEstudiante) => {
    const response = await fetch(`${API_URL}/reportes/historial/${idEstudiante}`);
    return handleResponse(response);
  },

  getEstadisticasGenerales: async () => {
    const response = await fetch(`${API_URL}/reportes/estadisticas`);
    return handleResponse(response);
  },

  // ... código existente ...

// ROLES
getRoles: async () => {
  const response = await fetch(`${API_URL}/roles`);
  return handleResponse(response);
},

crearRol: async (datos) => {
  const response = await fetch(`${API_URL}/roles`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos)
  });
  return handleResponse(response);
},

actualizarRol: async (id, datos) => {
  const response = await fetch(`${API_URL}/roles/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos)
  });
  return handleResponse(response);
},

eliminarRol: async (id) => {
  const response = await fetch(`${API_URL}/roles/${id}`, {
    method: 'DELETE'
  });
  return handleResponse(response);
},

// PERMISOS
getPermisosPorRol: async (idRol) => {
  const response = await fetch(`${API_URL}/roles/${idRol}/permisos`);
  return handleResponse(response);
},

guardarPermiso: async (datos) => {
  const response = await fetch(`${API_URL}/permisos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos)
  });
  return handleResponse(response);
},

// USUARIOS
getUsuarios: async () => {
  const response = await fetch(`${API_URL}/usuarios`);
  return handleResponse(response);
},

crearUsuario: async (datos) => {
  const response = await fetch(`${API_URL}/usuarios`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos)
  });
  return handleResponse(response);
},

actualizarUsuario: async (id, datos) => {
  const response = await fetch(`${API_URL}/usuarios/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos)
  });
  return handleResponse(response);
},

cambiarEstadoUsuario: async (id, activo) => {
  const response = await fetch(`${API_URL}/usuarios/${id}/estado`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ activo })
  });
  return handleResponse(response);
},

// CONFIGURACIÓN
getConfiguracion: async () => {
  const response = await fetch(`${API_URL}/configuracion`);
  return handleResponse(response);
},

guardarConfiguracion: async (datos) => {
  const response = await fetch(`${API_URL}/configuracion`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos)
  });
  return handleResponse(response);
},
};

export default api;