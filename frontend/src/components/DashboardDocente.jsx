import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Form, Button, Badge, Alert, Tabs, Tab } from 'react-bootstrap';
import api from '../services/api';

const DashboardDocente = ({ usuario }) => {
  const [periodoSel, setPeriodoSel] = useState('1');
  const [cursoSel, setCursoSel] = useState('');
  const [asignaturaSel, setAsignaturaSel] = useState('');
  const [estudiantes, setEstudiantes] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [asignaturas, setAsignaturas] = useState([]);
  const [periodos, setPeriodos] = useState([]);

  useEffect(() => {
    cargarCatalogos();
  }, []);

  const cargarCatalogos = async () => {
    try {
      const [cursosData, periodosData] = await Promise.all([
        api.getCursos(),
        api.getPeriodos()
      ]);
      setCursos(cursosData);
      setPeriodos(periodosData);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const buscarEstudiantes = async () => {
    if (!cursoSel) {
      alert('Por favor seleccione un curso');
      return;
    }

    try {
      const data = await api.getMatriculas({ curso: cursoSel });
      setEstudiantes(data);
    } catch (error) {
      console.error('Error:', error);
      alert('Error al buscar estudiantes');
    }
  };

 const guardarNota = async (idMatricula, calificacion) => {
  if (!asignaturaSel) {
    alert('Por favor seleccione una asignatura');
    return;
  }

  if (!calificacion || calificacion.trim() === '') {
    alert('Por favor ingrese una calificación');
    return;
  }

  const notaNum = parseFloat(calificacion);
  if (isNaN(notaNum) || notaNum < 0 || notaNum > 5) {
    alert('La calificación debe estar entre 0 y 5');
    return;
  }

  try {
    const resultado = await api.registrarNota({
      id_matricula: idMatricula,
      id_asignatura: asignaturaSel,
      id_periodo: periodoSel,
      calificacion: notaNum
    });
    
    if (resultado.success) {
      alert(`✅ ${resultado.message}\nCalificación: ${resultado.calificacion}\nEstado: ${resultado.estado}`);
      // Limpiar el input
      document.getElementById(`nota-${idMatricula}`).value = '';
    } else {
      alert(`❌ ${resultado.error}`);
    }
  } catch (error) {
    console.error('Error:', error);
    alert('❌ Error al guardar nota: ' + error.message);
  }
};
  return (
    <Container className="mt-4 fade-in">
      <Alert variant="success" className="shadow-sm">
        <Row className="align-items-center">
          <Col>
            <h4 className="mb-0">
              <i className="bi bi-person-workspace me-2"></i>
              BIENVENIDO, {usuario.nombre}
            </h4>
            <small className="text-muted">Panel del Docente</small>
          </Col>
        </Row>
      </Alert>

      <Tabs defaultActiveKey="gestion" className="mb-3">
        <Tab 
          eventKey="gestion" 
          title={
            <>
              <i className="bi bi-pencil-square me-2"></i>
              GESTIÓN DE NOTAS
            </>
          }
        >
          <Card className="shadow-sm">
            <Card.Header className="bg-primary text-white">
              <h5 className="mb-0">
                <i className="bi bi-clipboard-check me-2"></i>
                REGISTRAR / MODIFICAR CALIFICACIONES
              </h5>
            </Card.Header>
            <Card.Body>
              <Form>
                <Row>
                  <Col md={3}>
                    <Form.Group className="mb-3">
                      <Form.Label>PERÍODO</Form.Label>
                      <Form.Select 
                        value={periodoSel}
                        onChange={(e) => setPeriodoSel(e.target.value)}
                      >
                        {periodos.map(p => (
                          <option key={p.id_periodo} value={p.id_periodo}>
                            PERÍODO {p.nombre}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>

                  <Col md={3}>
                    <Form.Group className="mb-3">
                      <Form.Label>CURSO</Form.Label>
                      <Form.Select 
                        value={cursoSel}
                        onChange={(e) => {
                          setCursoSel(e.target.value);
                          const curso = cursos.find(c => c.id_curso == e.target.value);
                          if (curso) {
                            api.getAsignaturas(curso.id_grado).then(setAsignaturas);
                          }
                        }}
                      >
                        <option value="">SELECCIONE CURSO</option>
                        {cursos.map(c => (
                          <option key={c.id_curso} value={c.id_curso}>
                            {c.nombre_completo}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>

                  <Col md={3}>
                    <Form.Group className="mb-3">
                      <Form.Label>ASIGNATURA</Form.Label>
                      <Form.Select 
                        value={asignaturaSel}
                        onChange={(e) => setAsignaturaSel(e.target.value)}
                      >
                        <option value="">SELECCIONE ASIGNATURA</option>
                        {asignaturas.map(a => (
                          <option key={a.id_asignatura} value={a.id_asignatura}>
                            {a.nombre}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>

                  <Col md={3}>
                    <Form.Group className="mb-3">
                      <Form.Label>&nbsp;</Form.Label>
                      <Button 
                        variant="primary" 
                        className="w-100"
                        onClick={buscarEstudiantes}
                      >
                        <i className="bi bi-search me-2"></i>
                        BUSCAR
                      </Button>
                    </Form.Group>
                  </Col>
                </Row>
              </Form>

              {estudiantes.length > 0 && (
                <Table striped bordered hover responsive className="mt-3">
                  <thead className="table-dark">
                    <tr>
                      <th>DOCUMENTO</th>
                      <th>ESTUDIANTE</th>
                      <th>CALIFICACIÓN</th>
                      <th className="text-center">ACCIÓN</th>
                    </tr>
                  </thead>
                  <tbody>
                    {estudiantes.map((est, idx) => (
                      <tr key={idx}>
                        <td>{est.numero_identificacion}</td>
                        <td>{est.nombre_estudiante}</td>
                        <td>
                          <Form.Control
                            type="number"
                            step="0.01"
                            min="0"
                            max="5"
                            placeholder="0.00"
                            id={`nota-${est.id_matricula}`}
                          />
                        </td>
                        <td className="text-center">
                          <Button
                            variant="success"
                            size="sm"
                            onClick={() => {
                              const nota = document.getElementById(`nota-${est.id_matricula}`).value;
                              if (nota) {
                                guardarNota(est.id_matricula, nota);
                              } else {
                                alert('Ingrese una calificación');
                              }
                            }}
                          >
                            <i className="bi bi-save me-2"></i>
                            GUARDAR
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}

              {estudiantes.length === 0 && cursoSel && (
                <Alert variant="info" className="text-center mt-3">
                  <i className="bi bi-info-circle me-2"></i>
                  NO SE ENCONTRARON ESTUDIANTES
                </Alert>
              )}
            </Card.Body>
          </Card>
        </Tab>

        <Tab 
          eventKey="reportes" 
          title={
            <>
              <i className="bi bi-graph-up me-2"></i>
              REPORTES
            </>
          }
        >
          <Card className="shadow-sm">
            <Card.Header className="bg-info text-white">
              <h5 className="mb-0">
                <i className="bi bi-bar-chart-line me-2"></i>
                REPORTES DE RENDIMIENTO
              </h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={4} className="mb-3">
                  <Card className="text-center h-100 border-primary">
                    <Card.Body>
                      <i className="bi bi-calculator display-4 text-primary"></i>
                      <Card.Title className="mt-3">PROMEDIO GENERAL</Card.Title>
                      <h2 className="text-primary">3.85</h2>
                      <Button variant="outline-primary" size="sm">
                        <i className="bi bi-eye me-2"></i>
                        VER DETALLE
                      </Button>
                    </Card.Body>
                  </Card>
                </Col>

                <Col md={4} className="mb-3">
                  <Card className="text-center h-100 border-success">
                    <Card.Body>
                      <i className="bi bi-check-circle display-4 text-success"></i>
                      <Card.Title className="mt-3">APROBADOS</Card.Title>
                      <h2 className="text-success">85%</h2>
                      <Button variant="outline-success" size="sm">
                        <i className="bi bi-list-ul me-2"></i>
                        VER LISTA
                      </Button>
                    </Card.Body>
                  </Card>
                </Col>

                <Col md={4} className="mb-3">
                  <Card className="text-center h-100 border-danger">
                    <Card.Body>
                      <i className="bi bi-exclamation-triangle display-4 text-danger"></i>
                      <Card.Title className="mt-3">REPROBADOS</Card.Title>
                      <h2 className="text-danger">15%</h2>
                      <Button variant="outline-danger" size="sm">
                        <i className="bi bi-list-ul me-2"></i>
                        VER LISTA
                      </Button>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>
    </Container>
  );
};

export default DashboardDocente;