const pool = require('../config/database');

// PAÍSES
exports.getPaises = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM pais ORDER BY nombre'
    );
    res.json(rows);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

// DEPARTAMENTOS
exports.getDepartamentos = async (req, res) => {
  try {
    const { idPais } = req.params;
    const query = idPais
      ? 'SELECT * FROM departamento WHERE id_pais = ? ORDER BY nombre'
      : 'SELECT * FROM departamento ORDER BY nombre';
    
    const params = idPais ? [idPais] : [];
    const [rows] = await pool.execute(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

// MUNICIPIOS
exports.getMunicipios = async (req, res) => {
  try {
    const { idDepartamento } = req.params;
    const [rows] = await pool.execute(
      'SELECT * FROM municipio WHERE id_departamento = ? ORDER BY nombre',
      [idDepartamento]
    );
    res.json(rows);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

// TIPOS DE IDENTIFICACIÓN
exports.getTiposIdentificacion = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM tipo_identificacion ORDER BY nombre'
    );
    res.json(rows);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

// SEXOS
exports.getSexos = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM sexo ORDER BY id_sexo'
    );
    res.json(rows);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

// GRADOS
exports.getGrados = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM grado WHERE activo = 1 ORDER BY nivel'
    );
    res.json(rows);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

// CURSOS
exports.getCursos = async (req, res) => {
  try {
    const { idGrado } = req.query;
    
    let query = `
      SELECT c.*, g.nombre as grado, g.nivel,
             d.codigo_docente,
             p.primer_nombre as docente_nombre, p.primer_apellido as docente_apellido
      FROM curso c
      INNER JOIN grado g ON c.id_grado = g.id_grado
      LEFT JOIN docente d ON c.id_docente = d.id_docente
      LEFT JOIN persona p ON d.id_persona = p.id_persona
      WHERE c.activo = 1
    `;
    
    const params = [];
    
    if (idGrado) {
      query += ' AND c.id_grado = ?';
      params.push(idGrado);
    }
    
    query += ' ORDER BY g.nivel, c.grupo';
    
    const [rows] = await pool.execute(query, params);
    
    const cursos = rows.map(c => ({
      ...c,
      nombre_docente: c.docente_nombre ? `${c.docente_nombre} ${c.docente_apellido}` : 'Sin asignar',
      nombre_completo: `${c.grado} ${c.grupo}`
    }));
    
    res.json(cursos);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

// ASIGNATURAS
exports.getAsignaturas = async (req, res) => {
  try {
    const { idGrado } = req.params;
    const [rows] = await pool.execute(
      'SELECT * FROM asignatura WHERE id_grado = ? AND activo = 1 ORDER BY nombre',
      [idGrado]
    );
    res.json(rows);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

// JORNADAS
exports.getJornadas = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM jornada WHERE activo = 1 ORDER BY nombre'
    );
    res.json(rows);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

// INSTITUCIONES
exports.getInstituciones = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM institucion WHERE activo = 1 ORDER BY nombre'
    );
    res.json(rows);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

// ESTADOS DE MATRÍCULA
exports.getEstadosMatricula = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM estado_matricula ORDER BY nombre'
    );
    res.json(rows);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

// ESTADOS DE APROBACIÓN
exports.getEstadosAprobacion = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM estado_aprobacion ORDER BY id_estado_aprobacion'
    );
    res.json(rows);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

// PERÍODOS
exports.getPeriodos = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM periodo WHERE activo = 1 ORDER BY orden'
    );
    res.json(rows);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};