const express = require('express');
const router = express.Router();
const administracionController = require('../controllers/administracionController');

// Controllers
const authController = require('../controllers/authController');
const estudianteController = require('../controllers/estudianteController');
const docenteController = require('../controllers/docenteController');
const matriculaController = require('../controllers/matriculaController');
const notaController = require('../controllers/notaController');
const catalogoController = require('../controllers/catalogoController');
const reporteController = require('../controllers/reporteController');

// ==================== AUTENTICACIÓN ====================
router.post('/login', authController.login);

// ==================== ESTUDIANTES ====================
router.get('/estudiante/:id', estudianteController.getInfo);
router.get('/estudiante/:id/responsables', estudianteController.getResponsables);
router.post('/estudiante', estudianteController.registrar);

// ==================== DOCENTES ====================
router.get('/docente/:id', docenteController.getInfo);
router.get('/docente/:id/cursos', docenteController.getCursosAsignados);

// ==================== MATRÍCULAS ====================
router.get('/matriculas', matriculaController.getMatriculas);
router.get('/matriculas/:id', matriculaController.getDetalle);
router.post('/matriculas', matriculaController.registrarMatricula);
router.put('/matriculas/:id/cancelar', matriculaController.cancelarMatricula);

// ==================== NOTAS ====================
router.get('/calificaciones/:idMatricula', notaController.getCalificaciones);
router.post('/notas', notaController.registrarNota);
router.put('/notas/:id', notaController.modificarNota);

// ==================== CATÁLOGOS ====================
router.get('/paises', catalogoController.getPaises);
router.get('/departamentos', catalogoController.getDepartamentos);
router.get('/departamentos/:idPais', catalogoController.getDepartamentos);
router.get('/municipios/:idDepartamento', catalogoController.getMunicipios);
router.get('/tipos-identificacion', catalogoController.getTiposIdentificacion);
router.get('/sexos', catalogoController.getSexos);
router.get('/grados', catalogoController.getGrados);
router.get('/cursos', catalogoController.getCursos);
router.get('/asignaturas/:idGrado', catalogoController.getAsignaturas);
router.get('/jornadas', catalogoController.getJornadas);
router.get('/instituciones', catalogoController.getInstituciones);
router.get('/estados-matricula', catalogoController.getEstadosMatricula);
router.get('/estados-aprobacion', catalogoController.getEstadosAprobacion);
router.get('/periodos', catalogoController.getPeriodos);

// ==================== REPORTES ====================
router.get('/reportes/matriculados', reporteController.getEstudiantesMatriculados);
router.get('/reportes/rendimiento', reporteController.getRendimientoAcademico);
router.get('/reportes/historial/:idEstudiante', reporteController.getHistorialEstudiante);
router.get('/reportes/promedio-asignatura', reporteController.getPromedioAsignatura);
router.get('/reportes/estadisticas', reporteController.getEstadisticasGenerales);

// ==================== ROLES ====================
router.get('/roles', administracionController.getRoles);
router.post('/roles', administracionController.crearRol);
router.put('/roles/:id', administracionController.actualizarRol);
router.delete('/roles/:id', administracionController.eliminarRol);

// ==================== PERMISOS ====================
router.get('/roles/:idRol/permisos', administracionController.getPermisosPorRol);
router.post('/permisos', administracionController.guardarPermiso);

// ==================== USUARIOS ====================
router.get('/usuarios', administracionController.getUsuarios);
router.post('/usuarios', administracionController.crearUsuario);
router.put('/usuarios/:id', administracionController.actualizarUsuario);
router.patch('/usuarios/:id/estado', administracionController.cambiarEstadoUsuario);

// ==================== CONFIGURACIÓN ====================
router.get('/configuracion', administracionController.getConfiguracion);
router.post('/configuracion', administracionController.guardarConfiguracion);

module.exports = router;