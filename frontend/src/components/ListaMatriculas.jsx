import React, { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Button,
  Form,
  Badge,
  Spinner,
  Alert
} from 'react-bootstrap';
import api from '../services/api';

const ListaMatriculas = ({ onBack }) => {
  const [matriculas, setMatriculas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filtros, setFiltros] = useState({
    curso: '',
    grado: '',
    anio: new Date().getFullYear(),
    estado: '1'
  });
  const [grados, setGrados] = useState([]);
  const [cursos, setCursos] = useState([]);

  const buscarMatriculas = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getMatriculas(filtros);
      setMatriculas(data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  }, [filtros]);

  useEffect(() => {
    cargarCatalogos();
    buscarMatriculas();
  }, [buscarMatriculas]);

  const cargarCatalogos = async () => {
    try {
      const [gradosData, cursosData] = await Promise.all([
        api.getGrados(),
        api.getCursos()
      ]);
      setGrados(gradosData);
      setCursos(cursosData);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const cancelarMatricula = async (id) => {
    if (window.confirm('¿Está seguro de cancelar esta matrícula?')) {
      try {
        await api.cancelarMatricula(id);
        alert('Matrícula cancelada correctamente');
        buscarMatriculas();
      } catch (error) {
        console.error('Error al cancelar matrícula:', error);
        alert('Error al cancelar matrícula');
      }
    }
  };

  // Exportación simple a CSV (puedo cambiarlo a XLSX si lo prefieres)
  const exportarCSV = () => {
    if (!matriculas?.length) return;

    const headers = [
      'Nº Matrícula',
      'Estudiante',
      'Documento',
      'Curso',
      'Fecha',
      'Estado'
    ];

    const rows = matriculas.map((m) => [
      m.numero_matricula,
      m.nombre_estudiante,
      m.numero_identificacion,
      m.curso_completo,
      new Date(m.fecha_matricula).toLocaleDateString('es-CO'),
      m.estado
    ]);

    const csv = [headers, ...rows]
      .map((r) =>
        r
          .map((cell) => {
            const s = String(cell ?? '');
            // Escapar comillas y separar por coma
            const escaped = `"${s.replaceAll('"', '""')}"`;
            return escaped;
          })
          .join(',')
      )
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `matriculas_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Container className="py-3">
      {/* Encabezado */}
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h4 className="mb-0">Consultar Matrículas</h4>
        {onBack && (
          <Button variant="secondary" onClick={onBack}>
            <i className="bi bi-arrow-left me-2"></i>
            Volver
          </Button>
        )}
      </div>

      {/* Card: Filtros */}
      <Card className="mb-3">
        <Card.Header>
          <strong>Filtros</strong>
        </Card.Header>
        <Card.Body>
          <Form
            onSubmit={(e) => {
              e.preventDefault();
              buscarMatriculas();
            }}
          >
            <Row>
              <Col md={3}>
                <Form.Group className="mb-3 mb-md-0">
                  <Form.Label>GRADO</Form.Label>
                  <Form.Select
                    value={filtros.grado}
                    onChange={(e) =>
                      setFiltros({ ...filtros, grado: e.target.value })
                    }
                  >
                    <option value="">TODOS</option>
                    {grados.map((g) => (
                      <option key={g.id_grado} value={g.id_grado}>
                        {g.nombre}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col md={3}>
                <Form.Group className="mb-3 mb-md-0">
                  <Form.Label>CURSO</Form.Label>
                  <Form.Select
                    value={filtros.curso}
                    onChange={(e) =>
                      setFiltros({ ...filtros, curso: e.target.value })
                    }
                  >
                    <option value="">TODOS</option>
                    {cursos.map((c) => (
                      <option key={c.id_curso} value={c.id_curso}>
                        {c.nombre_completo}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col md={2}>
                <Form.Group className="mb-3 mb-md-0">
                  <Form.Label>AÑO</Form.Label>
                  <Form.Control
                    type="number"
                    value={filtros.anio}
                    onChange={(e) =>
                      setFiltros({ ...filtros, anio: e.target.value })
                    }
                  />
                </Form.Group>
              </Col>

              <Col md={2}>
                <Form.Group className="mb-3 mb-md-0">
                  <Form.Label>ESTADO</Form.Label>
                  <Form.Select
                    value={filtros.estado}
                    onChange={(e) =>
                      setFiltros({ ...filtros, estado: e.target.value })
                    }
                  >
                    <option value="">TODOS</option>
                    <option value="1">ACTIVAS</option>
                    <option value="2">CANCELADAS</option>
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col md={2}>
                <Form.Label> </Form.Label>
                <Button
                  type="submit"
                  variant="primary"
                  className="w-100"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-2" />
                      BUSCANDO...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-search me-2"></i>
                      BUSCAR
                    </>
                  )}
                </Button>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      {/* Card: Resultados */}
      <Card>
        <Card.Header className="d-flex justify-content-between align-items-center">
          <Badge bg="info" className="py-2 px-3">
            <i className="bi bi-list-ol me-2"></i>
            TOTAL: {matriculas.length} MATRÍCULA(S)
          </Badge>
          <Button variant="success" size="sm" onClick={exportarCSV}>
            <i className="bi bi-file-earmark-excel me-2"></i>
            EXPORTAR A CSV
          </Button>
        </Card.Header>

        <Card.Body>
          <div className="table-responsive">
            <Table striped bordered hover className="mb-0">
              <thead className="table-dark">
                <tr>
                  <th>Nº MATRÍCULA</th>
                  <th>ESTUDIANTE</th>
                  <th>DOCUMENTO</th>
                  <th>CURSO</th>
                  <th>FECHA</th>
                  <th className="text-center">ESTADO</th>
                  <th className="text-center">ACCIONES</th>
                </tr>
              </thead>
              <tbody>
                {matriculas.map((mat) => (
                  <tr key={mat.id_matricula}>
                    <td>
                      <strong>{mat.numero_matricula}</strong>
                    </td>
                    <td>{mat.nombre_estudiante}</td>
                    <td>{mat.numero_identificacion}</td>
                    <td>
                      <Badge bg="secondary">{mat.curso_completo}</Badge>
                    </td>
                    <td>
                      {new Date(mat.fecha_matricula).toLocaleDateString('es-CO')}
                    </td>
                    <td className="text-center">
                      <Badge bg={mat.estado === 'Activa' ? 'success' : 'danger'}>
                        {mat.estado}
                      </Badge>
                    </td>
                    <td className="text-center">
                      <Button
                        variant="info"
                        size="sm"
                        className="me-1"
                        title="Ver detalle"
                      >
                        <i className="bi bi-eye"></i>
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        className="me-1"
                        title="Imprimir"
                      >
                        <i className="bi bi-printer"></i>
                      </Button>
                      {mat.estado === 'Activa' && (
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => cancelarMatricula(mat.id_matricula)}
                          title="Cancelar matrícula"
                        >
                          <i className="bi bi-x-circle"></i>
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>

          {matriculas.length === 0 && !loading && (
            <Alert variant="warning" className="text-center mt-3">
              <i className="bi bi-exclamation-triangle me-2"></i>
              NO SE ENCONTRARON MATRÍCULAS CON LOS FILTROS SELECCIONADOS
            </Alert>
          )}

          {loading && (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
              <p className="mt-3 text-muted">Cargando matrículas...</p>
            </div>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default ListaMatriculas;