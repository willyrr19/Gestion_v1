const pool = require('../config/database');

exports.getInfo = async (req, res) => {
  try {
    const { id } = req.params;
    
    const query = `
      SELECT e.id_estudiante, e.codigo_estudiante,
             p.primer_nombre, p.segundo_nombre, p.primer_apellido, p.segundo_apellido,
             p.numero_identificacion, p.fecha_nacimiento, p.direccion, p.telefono, p.email,
             ti.nombre as tipo_identificacion, s.nombre as sexo,
             m.id_matricula, m.numero_matricula, m.fecha_matricula, m.anio_lectivo,
             c.grupo, g.nombre as grado, g.nivel,
             em.nombre as estado_matricula
      FROM estudiante e
      INNER JOIN persona p ON e.id_persona = p.id_persona
      INNER JOIN tipo_identificacion ti ON p.id_tipo_identificacion = ti.id_tipo_identificacion
      INNER JOIN sexo s ON p.id_sexo = s.id_sexo
      LEFT JOIN matricula m ON e.id_estudiante = m.id_estudiante 
        AND m.anio_lectivo = YEAR(CURDATE())
      LEFT JOIN curso c ON m.id_curso = c.id_curso
      LEFT JOIN grado g ON c.id_grado = g.id_grado
      LEFT JOIN estado_matricula em ON m.id_estado_matricula = em.id_estado_matricula
      WHERE e.id_estudiante = ?
    `;
    
    const [rows] = await pool.execute(query, [id]);
    
    if (rows.length > 0) {
      const estudiante = rows[0];
      res.json({
        ...estudiante,
        nombre_completo: `${estudiante.primer_nombre} ${estudiante.segundo_nombre || ''} ${estudiante.primer_apellido} ${estudiante.segundo_apellido || ''}`.trim()
      });
    } else {
      res.status(404).json({ error: 'Estudiante no encontrado' });
    }
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

exports.getResponsables = async (req, res) => {
  try {
    const { id } = req.params;
    
    const query = `
      SELECT r.id_responsable,
             p.primer_nombre, p.segundo_nombre, p.primer_apellido, p.segundo_apellido,
             p.numero_identificacion, p.telefono, p.email, p.direccion,
             re.parentesco, re.es_acudiente_principal
      FROM responsable_estudiante re
      INNER JOIN responsable r ON re.id_responsable = r.id_responsable
      INNER JOIN persona p ON r.id_persona = p.id_persona
      WHERE re.id_estudiante = ?
      ORDER BY re.es_acudiente_principal DESC, p.primer_apellido
    `;
    
    const [rows] = await pool.execute(query, [id]);
    
    const responsables = rows.map(r => ({
      ...r,
      nombre_completo: `${r.primer_nombre} ${r.segundo_nombre || ''} ${r.primer_apellido} ${r.segundo_apellido || ''}`.trim()
    }));
    
    res.json(responsables);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

exports.registrar = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();
    
    const {
      // Datos persona
      id_tipo_identificacion,
      id_sexo,
      id_pais_nacimiento,
      numero_identificacion,
      primer_nombre,
      segundo_nombre,
      primer_apellido,
      segundo_apellido,
      fecha_nacimiento,
      direccion,
      barrio,
      telefono,
      email
    } = req.body;
    
    // Verificar si ya existe
    const [existe] = await connection.execute(
      'SELECT id_persona FROM persona WHERE numero_identificacion = ? AND id_tipo_identificacion = ?',
      [numero_identificacion, id_tipo_identificacion]
    );
    
    if (existe.length > 0) {
      await connection.rollback();
      return res.status(400).json({ 
        success: false, 
        error: 'Ya existe una persona con este documento' 
      });
    }
    
    // Insertar persona
    const [resultPersona] = await connection.execute(
      `INSERT INTO persona 
       (id_tipo_identificacion, id_sexo, id_pais_nacimiento, numero_identificacion,
        primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
        fecha_nacimiento, direccion, barrio, telefono, email)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id_tipo_identificacion, id_sexo, id_pais_nacimiento, numero_identificacion,
       primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
       fecha_nacimiento, direccion, barrio, telefono, email]
    );
    
    const idPersona = resultPersona.insertId;
    
    // Generar código estudiante
    const [countEst] = await connection.execute(
      'SELECT COUNT(*) as total FROM estudiante'
    );
    const codigoEstudiante = `EST${String(countEst[0].total + 1).padStart(6, '0')}`;
    
    // Insertar estudiante
    const [resultEst] = await connection.execute(
      `INSERT INTO estudiante (id_persona, codigo_estudiante, fecha_registro, activo)
       VALUES (?, ?, CURDATE(), 1)`,
      [idPersona, codigoEstudiante]
    );
    
    await connection.commit();
    
    res.json({
      success: true,
      message: 'Estudiante registrado correctamente',
      id_estudiante: resultEst.insertId,
      codigo_estudiante: codigoEstudiante
    });
  } catch (error) {
    await connection.rollback();
    console.error('Error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Error al registrar estudiante' 
    });
  } finally {
    connection.release();
  }
};