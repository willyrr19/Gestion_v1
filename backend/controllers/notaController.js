const pool = require('../config/database');

exports.getCalificaciones = async (req, res) => {
  try {
    const { idMatricula } = req.params;
    
    const query = `
      SELECT 
        a.id_asignatura,
        a.nombre as asignatura,
        a.intensidad_horaria,
        MAX(CASE WHEN cp.id_periodo = 1 THEN cp.calificacion END) as periodo1,
        MAX(CASE WHEN cp.id_periodo = 2 THEN cp.calificacion END) as periodo2,
        MAX(CASE WHEN cp.id_periodo = 3 THEN cp.calificacion END) as periodo3,
        MAX(CASE WHEN cp.id_periodo = 4 THEN cp.calificacion END) as periodo4,
        n.nota_final,
        ea.nombre as estado
      FROM matricula m
      INNER JOIN curso c ON m.id_curso = c.id_curso
      INNER JOIN asignatura a ON c.id_grado = a.id_grado
      LEFT JOIN calificacion_periodo cp ON a.id_asignatura = cp.id_asignatura 
        AND cp.id_matricula = m.id_matricula
      LEFT JOIN nota n ON a.id_asignatura = n.id_asignatura 
        AND n.id_matricula = m.id_matricula
      LEFT JOIN estado_aprobacion ea ON n.id_estado_aprobacion = ea.id_estado_aprobacion
      WHERE m.id_matricula = ? AND a.activo = 1
      GROUP BY a.id_asignatura, a.nombre, a.intensidad_horaria, n.nota_final, ea.nombre
      ORDER BY a.nombre
    `;
    
    const [rows] = await pool.execute(query, [idMatricula]);
    res.json(rows);
  } catch (error) {
    console.error('Error en getCalificaciones:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error al obtener calificaciones',
      details: error.message 
    });
  }
};

exports.registrarNota = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();
    
    const { id_matricula, id_asignatura, id_periodo, calificacion, observaciones } = req.body;
    
    // Validar que vengan los datos necesarios
    if (!id_matricula || !id_asignatura || !id_periodo || calificacion === undefined) {
      await connection.rollback();
      connection.release();
      return res.status(400).json({ 
        success: false, 
        error: 'Faltan datos requeridos' 
      });
    }
    
    // Validar calificación
    const notaNum = parseFloat(calificacion);
    if (isNaN(notaNum) || notaNum < 0 || notaNum > 5) {
      await connection.rollback();
      connection.release();
      return res.status(400).json({ 
        success: false, 
        error: 'La calificación debe estar entre 0 y 5' 
      });
    }
    
    // Determinar estado
    const id_estado_aprobacion = notaNum >= 3.0 ? 1 : 2;
    
    // Verificar que exista la matrícula
    const [matriculaExiste] = await connection.execute(
      'SELECT id_matricula FROM matricula WHERE id_matricula = ?',
      [id_matricula]
    );
    
    if (matriculaExiste.length === 0) {
      await connection.rollback();
      connection.release();
      return res.status(404).json({
        success: false,
        error: 'Matrícula no encontrada'
      });
    }
    
    // Verificar que exista la asignatura
    const [asignaturaExiste] = await connection.execute(
      'SELECT id_asignatura FROM asignatura WHERE id_asignatura = ?',
      [id_asignatura]
    );
    
    if (asignaturaExiste.length === 0) {
      await connection.rollback();
      connection.release();
      return res.status(404).json({
        success: false,
        error: 'Asignatura no encontrada'
      });
    }
    
    // Insertar o actualizar calificación del período
    const [result] = await connection.execute(
      `INSERT INTO calificacion_periodo 
       (id_matricula, id_asignatura, id_periodo, calificacion, id_estado_aprobacion, observaciones)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE 
         calificacion = VALUES(calificacion),
         id_estado_aprobacion = VALUES(id_estado_aprobacion),
         observaciones = VALUES(observaciones),
         fecha_modificacion = CURRENT_TIMESTAMP`,
      [id_matricula, id_asignatura, id_periodo, notaNum, id_estado_aprobacion, observaciones || null]
    );
    
    // Calcular nota final (promedio de los períodos que tienen nota)
    const [periodos] = await connection.execute(
      `SELECT calificacion
       FROM calificacion_periodo
       WHERE id_matricula = ? AND id_asignatura = ?`,
      [id_matricula, id_asignatura]
    );
    
    if (periodos.length > 0) {
      const sum = periodos.reduce((acc, p) => acc + parseFloat(p.calificacion || 0), 0);
      const notaFinal = (sum / periodos.length).toFixed(2);
      const estadoFinal = notaFinal >= 3.0 ? 1 : 2;
      
      // Actualizar o insertar nota final
      await connection.execute(
        `INSERT INTO nota 
         (id_matricula, id_asignatura, id_estado_aprobacion, nota_final)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE 
           nota_final = VALUES(nota_final),
           id_estado_aprobacion = VALUES(id_estado_aprobacion),
           fecha_modificacion = CURRENT_TIMESTAMP`,
        [id_matricula, id_asignatura, estadoFinal, notaFinal]
      );
    }
    
    await connection.commit();
    connection.release();
    
    res.json({ 
      success: true, 
      message: 'Nota registrada correctamente',
      calificacion: notaNum,
      estado: id_estado_aprobacion === 1 ? 'Aprobado' : 'Reprobado'
    });
    
  } catch (error) {
    await connection.rollback();
    connection.release();
    console.error('Error en registrarNota:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Error al registrar nota',
      details: error.message 
    });
  }
};

exports.modificarNota = async (req, res) => {
  try {
    const { id } = req.params;
    const { calificacion, observaciones } = req.body;
    
    if (!calificacion) {
      return res.status(400).json({ 
        success: false, 
        error: 'La calificación es requerida' 
      });
    }
    
    const notaNum = parseFloat(calificacion);
    if (isNaN(notaNum) || notaNum < 0 || notaNum > 5) {
      return res.status(400).json({ 
        success: false, 
        error: 'La calificación debe estar entre 0 y 5' 
      });
    }
    
    const id_estado_aprobacion = notaNum >= 3.0 ? 1 : 2;
    
    const [result] = await pool.execute(
      `UPDATE calificacion_periodo 
       SET calificacion = ?, 
           id_estado_aprobacion = ?, 
           observaciones = ?,
           fecha_modificacion = CURRENT_TIMESTAMP
       WHERE id_calificacion_periodo = ?`,
      [notaNum, id_estado_aprobacion, observaciones || null, id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        error: 'Calificación no encontrada'
      });
    }
    
    res.json({ 
      success: true, 
      message: 'Nota modificada correctamente' 
    });
  } catch (error) {
    console.error('Error en modificarNota:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Error al modificar nota',
      details: error.message 
    });
  }
};