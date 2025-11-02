import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge } from 'react-bootstrap';
import api from '../services/api';

const DashboardAdmin = ({ usuario, onChangeView }) => {
  const [estadisticas, setEstadisticas] = useState(null);

  useEffect(() => {
    cargarEstadisticas();
  }, []);

  const cargarEstadisticas = async () => {
    try {
      const data = await api.getEstadisticasGenerales();
      setEstadisticas(data);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const modulos = [
    {
      id: 'inicio',
      titulo: 'INICIO BÁSICO',
      icono: 'bi-globe',
      color: 'primary',
      descripcion: 'Gestión de países, departamentos, municipios y catálogos básicos',
      items: ['Países', 'Departamentos', 'Municipios', 'Tipos ID', 'Personas', 'Instituciones'],
    },
    {
      id: 'matriculas',
      titulo: 'MATRÍCULAS',
      icono: 'bi-file-earmark-text',
      color: 'success',
      descripcion: 'Registro y gestión de matrículas estudiantiles',
      items: ['Registrar Matrícula', 'Registrar Estudiante', 'Cancelar Matrícula', 'Consultar'],
    },
    {
      id: 'consultas',
      titulo: 'CONSULTAS',
      icono: 'bi-search',
      color: 'info',
      descripcion: 'Consultas de información académica',
      items: ['Matrículas', 'Notas por Estudiante', 'Notas por Grado', 'Responsables'],
    },
    {
      id: 'notas',
      titulo: 'GESTIÓN DE NOTAS',
      icono: 'bi-clipboard-data',
      color: 'warning',
      descripcion: 'Registro y modificación de calificaciones',
      items: ['Registrar Notas', 'Modificar Notas', 'Consultar Promedios'],
    },
    {
      id: 'reportes',
      titulo: 'REPORTES',
      icono: 'bi-graph-up-arrow',
      color: 'danger',
      descripcion: 'Reportes estadísticos y académicos',
      items: ['Estudiantes Matriculados', 'Rendimiento Académico', 'Historial'],
    },
    {
      id: 'admin',
      titulo: 'ADMINISTRACIÓN',
      icono: 'bi-gear-fill',
      color: 'secondary',
      descripcion: 'Gestión de roles, permisos y usuarios',
      items: ['Roles', 'Permisos', 'Usuarios', 'Configuración'],
      submodulos: [
        { id: 'admin-roles', nombre: 'Roles', icono: 'bi-shield-lock' },
        { id: 'admin-permisos', nombre: 'Permisos', icono: 'bi-key' },
        { id: 'admin-usuarios', nombre: 'Usuarios', icono: 'bi-people' },
        { id: 'admin-configuracion', nombre: 'Configuración', icono: 'bi-gear' },
      ],
    },
  ];

  return (
    <Container className="mt-4 fade-in">
      <Card
        className="shadow-sm mb-4"
        style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
      >
        <Card.Body className="text-white">
          <Row className="align-items-center">
            <Col md={8}>
              <h3 className="mb-0">
                <i className="bi bi-shield-check me-2"></i>
                PANEL DE ADMINISTRACIÓN
              </h3>
              <p className="mb-0 mt-2">Sistema de Gestión Educativa - Acceso Completo</p>
            </Col>
            <Col md={4} className="text-md-end">
              <h5>BIENVENIDO</h5>
              <p className="mb-0">{usuario.nombre}</p>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Estadísticas */}
      {estadisticas && (
        <Row className="mb-4">
          <Col md={3} className="mb-3">
            <Card
              className="text-center shadow-sm h-100 border-0"
              style={{ borderLeft: '4px solid #0d6efd' }}
            >
              <Card.Body>
                <i className="bi bi-people-fill display-4 text-primary"></i>
                <h3 className="mt-3 mb-0">{estadisticas.totalEstudiantes}</h3>
                <p className="text-muted mb-0">ESTUDIANTES</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3} className="mb-3">
            <Card
              className="text-center shadow-sm h-100 border-0"
              style={{ borderLeft: '4px solid #198754' }}
            >
              <Card.Body>
                <i className="bi bi-file-earmark-check display-4 text-success"></i>
                <h3 className="mt-3 mb-0">{estadisticas.totalMatriculasActivas}</h3>
                <p className="text-muted mb-0">MATRÍCULAS ACTIVAS</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3} className="mb-3">
            <Card
              className="text-center shadow-sm h-100 border-0"
              style={{ borderLeft: '4px solid #0dcaf0' }}
            >
              <Card.Body>
                <i className="bi bi-person-badge display-4 text-info"></i>
                <h3 className="mt-3 mb-0">{estadisticas.totalDocentes}</h3>
                <p className="text-muted mb-0">DOCENTES</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3} className="mb-3">
            <Card
              className="text-center shadow-sm h-100 border-0"
              style={{ borderLeft: '4px solid #ffc107' }}
            >
              <Card.Body>
                <i className="bi bi-bar-chart-fill display-4 text-warning"></i>
                <h3 className="mt-3 mb-0">{estadisticas.promedioGeneral}</h3>
                <p className="text-muted mb-0">PROMEDIO GENERAL</p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Módulos */}
      <Row>
        {modulos.map((modulo) => (
          <Col md={6} lg={4} className="mb-4" key={modulo.id}>
            <Card
              className="h-100 shadow-sm border-0"
              style={{ transition: 'all 0.3s ease' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-10px)';
                e.currentTarget.style.boxShadow = '0 10px 20px rgba(0,0,0,0.2)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
              }}
            >
              <Card.Body>
                <div className="text-center mb-3">
                  <i className={`bi ${modulo.icono} display-1 text-${modulo.color}`}></i>
                </div>

                <Card.Title className="text-center">
                  <Badge bg={modulo.color} className="w-100 py-2 fs-6">
                    {modulo.titulo}
                  </Badge>
                </Card.Title>

                <Card.Text className="text-muted small text-center mt-3">
                  {modulo.descripcion}
                </Card.Text>

                <hr />

                <div className="mb-3">
                  {modulo.items.map((item, idx) => (
                    <Badge key={idx} bg="light" text="dark" className="me-1 mb-2 border">
                      <i className="bi bi-check-circle-fill text-success me-1"></i>
                      {item}
                    </Badge>
                  ))}
                </div>

                {/* >>> Aquí va tu condición submódulos vs ACCEDER <<< */}
                {Array.isArray(modulo.submodulos) && modulo.submodulos.length > 0 ? (
                  <div className="d-grid gap-2">
                    {modulo.submodulos.map((sub) => (
                      <Button
                        key={sub.id}
                        variant={modulo.color}
                        size="sm"
                        onClick={() => onChangeView && onChangeView(sub.id)}
                      >
                        <i className={`bi ${sub.icono} me-2`}></i>
                        {sub.nombre}
                      </Button>
                    ))}
                  </div>
                ) : (
                  <Button
                    variant={modulo.color}
                    className="w-100"
                    onClick={() => onChangeView && onChangeView(modulo.id)}
                  >
                    <i className="bi bi-arrow-right-circle me-2"></i>
                    ACCEDER
                  </Button>
                )}
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </Container>
  );
};

export default DashboardAdmin;