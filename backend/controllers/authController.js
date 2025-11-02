const pool = require('../config/database');

exports.login = async (req, res) => {
  try {
    const { documento, password, tipoUsuario } = req.body;
    
    let query = '';
    let tablaPrincipal = '';
    
    if (tipoUsuario === 'estudiante') {
      tablaPrincipal = 'estudiante';
      query = `
        SELECT e.id_estudiante as id, e.codigo_estudiante,
               p.primer_nombre, p.segundo_nombre, p.primer_apellido, p.segundo_apellido,
               p.numero_identificacion,
               m.id_matricula, c.grupo, g.nombre as grado, g.id_grado
        FROM estudiante e
        INNER JOIN persona p ON e.id_persona = p.id_persona
        LEFT JOIN matricula m ON e.id_estudiante = m.id_estudiante 
          AND m.id_estado_matricula = 1
          AND m.anio_lectivo = YEAR(CURDATE())
        LEFT JOIN curso c ON m.id_curso = c.id_curso
        LEFT JOIN grado g ON c.id_grado = g.id_grado
        WHERE p.numero_identificacion = ? AND e.activo = 1
        LIMIT 1
      `;
    } else if (tipoUsuario === 'docente') {
      tablaPrincipal = 'docente';
      query = `
        SELECT d.id_docente as id, d.codigo_docente,
               p.primer_nombre, p.segundo_nombre, p.primer_apellido, p.segundo_apellido,
               p.numero_identificacion
        FROM docente d
        INNER JOIN persona p ON d.id_persona = p.id_persona
        WHERE p.numero_identificacion = ? AND d.activo = 1
        LIMIT 1
      `;
    } else if (tipoUsuario === 'admin') {
      tablaPrincipal = 'usuario';
      query = `
        SELECT u.id_usuario as id, u.username,
               p.primer_nombre, p.segundo_nombre, p.primer_apellido, p.segundo_apellido,
               p.numero_identificacion, r.nombre as rol
        FROM usuario u
        INNER JOIN persona p ON u.id_persona = p.id_persona
        INNER JOIN rol r ON u.id_rol = r.id_rol
        WHERE p.numero_identificacion = ? 
          AND u.activo = 1 
          AND u.id_rol = 1
        LIMIT 1
      `;
    }
    
    const [rows] = await pool.execute(query, [documento]);
    
    if (rows.length > 0) {
      const usuario = rows[0];
      const nombreCompleto = `${usuario.primer_nombre} ${usuario.segundo_nombre || ''} ${usuario.primer_apellido} ${usuario.segundo_apellido || ''}`.trim();
      
      res.json({
        success: true,
        usuario: {
          id: usuario.id,
          nombre: nombreCompleto,
          documento: usuario.numero_identificacion,
          tipo: tipoUsuario,
          curso: usuario.grupo ? `${usuario.grado} ${usuario.grupo}` : null,
          id_matricula: usuario.id_matricula,
          id_grado: usuario.id_grado
        }
      });
    } else {
      res.json({ 
        success: false, 
        message: 'Usuario no encontrado o inactivo' 
      });
    }
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Error en el servidor' 
    });
  }
};