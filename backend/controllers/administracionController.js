const pool = require('../config/database');
const bcrypt = require('bcrypt');

// ==================== ROLES ====================

exports.getRoles = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM rol ORDER BY nombre'
    );
    res.json(rows);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al obtener roles' });
  }
};

exports.crearRol = async (req, res) => {
  try {
    const { nombre, activo } = req.body;
    
    const [result] = await pool.execute(
      'INSERT INTO rol (nombre, activo) VALUES (?, ?)',
      [nombre, activo || 1]
    );
    
    res.json({
      success: true,
      message: 'Rol creado correctamente',
      id_rol: result.insertId
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error al crear rol' 
    });
  }
};

exports.actualizarRol = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, activo } = req.body;
    
    await pool.execute(
      'UPDATE rol SET nombre = ?, activo = ? WHERE id_rol = ?',
      [nombre, activo, id]
    );
    
    res.json({
      success: true,
      message: 'Rol actualizado correctamente'
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error al actualizar rol' 
    });
  }
};

exports.eliminarRol = async (req, res) => {
  try {
    const { id } = req.params;
    
    await pool.execute(
      'DELETE FROM rol WHERE id_rol = ?',
      [id]
    );
    
    res.json({
      success: true,
      message: 'Rol eliminado correctamente'
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error al eliminar rol' 
    });
  }
};

// ==================== PERMISOS ====================

exports.getPermisosPorRol = async (req, res) => {
  try {
    const { idRol } = req.params;
    
    const [rows] = await pool.execute(
      'SELECT * FROM permiso_rol WHERE id_rol = ? ORDER BY modulo',
      [idRol]
    );
    
    res.json(rows);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al obtener permisos' });
  }
};

exports.guardarPermiso = async (req, res) => {
  try {
    const { id_rol, modulo, crear, consultar, actualizar, eliminar, retornar } = req.body;
    
    await pool.execute(
      `INSERT INTO permiso_rol 
       (id_rol, modulo, crear, consultar, actualizar, eliminar, retornar)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         crear = VALUES(crear),
         consultar = VALUES(consultar),
         actualizar = VALUES(actualizar),
         eliminar = VALUES(eliminar),
         retornar = VALUES(retornar)`,
      [id_rol, modulo, crear || 0, consultar || 0, actualizar || 0, eliminar || 0, retornar || 0]
    );
    
    res.json({
      success: true,
      message: 'Permiso guardado correctamente'
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error al guardar permiso' 
    });
  }
};

// ==================== USUARIOS ====================

exports.getUsuarios = async (req, res) => {
  try {
    const query = `
      SELECT u.id_usuario, u.username, u.activo, u.fecha_creacion, u.fecha_ultimo_acceso,
             u.id_rol, u.id_persona,
             r.nombre as rol,
             p.primer_nombre, p.segundo_nombre, p.primer_apellido, p.segundo_apellido,
             p.numero_identificacion,
             CONCAT_WS(' ', p.primer_nombre, p.segundo_nombre, p.primer_apellido, p.segundo_apellido) as nombre_completo
      FROM usuario u
      INNER JOIN rol r ON u.id_rol = r.id_rol
      INNER JOIN persona p ON u.id_persona = p.id_persona
      ORDER BY u.fecha_creacion DESC
    `;
    
    const [rows] = await pool.execute(query);
    res.json(rows);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al obtener usuarios' });
  }
};

exports.crearUsuario = async (req, res) => {
  try {
    const { id_rol, id_persona, username, password, activo } = req.body;
    
    // Buscar id_persona por documento
    const [personas] = await pool.execute(
      'SELECT id_persona FROM persona WHERE numero_identificacion = ?',
      [id_persona]
    );
    
    if (personas.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No se encontró una persona con ese documento'
      });
    }
    
    const idPersona = personas[0].id_persona;
    
    // Hash de la contraseña
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const [result] = await pool.execute(
      'INSERT INTO usuario (id_rol, id_persona, username, password, activo) VALUES (?, ?, ?, ?, ?)',
      [id_rol, idPersona, username, hashedPassword, activo || 1]
    );
    
    res.json({
      success: true,
      message: 'Usuario creado correctamente',
      id_usuario: result.insertId
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error al crear usuario' 
    });
  }
};

exports.actualizarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { id_rol, username, password, activo } = req.body;
    
    if (password && password.trim() !== '') {
      const hashedPassword = await bcrypt.hash(password, 10);
      await pool.execute(
        'UPDATE usuario SET id_rol = ?, username = ?, password = ?, activo = ? WHERE id_usuario = ?',
        [id_rol, username, hashedPassword, activo, id]
      );
    } else {
      await pool.execute(
        'UPDATE usuario SET id_rol = ?, username = ?, activo = ? WHERE id_usuario = ?',
        [id_rol, username, activo, id]
      );
    }
    
    res.json({
      success: true,
      message: 'Usuario actualizado correctamente'
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error al actualizar usuario' 
    });
  }
};

exports.cambiarEstadoUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { activo } = req.body;
    
    await pool.execute(
      'UPDATE usuario SET activo = ? WHERE id_usuario = ?',
      [activo ? 1 : 0, id]
    );
    
    res.json({
      success: true,
      message: `Usuario ${activo ? 'activado' : 'desactivado'} correctamente`
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error al cambiar estado' 
    });
  }
};

// ==================== CONFIGURACIÓN ====================

exports.getConfiguracion = async (req, res) => {
  try {
    // Por ahora retornamos configuración por defecto
    // Puedes crear una tabla de configuración si lo deseas
    res.json({
      nombre_institucion: 'Institución Educativa',
      nit: '',
      direccion: '',
      telefono: '',
      email: '',
      anio_lectivo_actual: new Date().getFullYear(),
      periodos_activos: 4,
      nota_minima_aprobacion: 3.0,
      escala_valoracion: 5.0
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error al obtener configuración' });
  }
};

exports.guardarConfiguracion = async (req, res) => {
  try {
    // Aquí puedes guardar en una tabla de configuración
    res.json({
      success: true,
      message: 'Configuración guardada correctamente'
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error al guardar configuración' 
    });
  }
};