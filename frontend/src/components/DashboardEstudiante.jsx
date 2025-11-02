import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Badge, Alert, Tabs, Tab, Spinner } from 'react-bootstrap';
import api from '../services/api';

const DashboardEstudiante = ({ usuario }) => {
  const [loading, setLoading] = useState(true);
  const [calificaciones, setCalificaciones] = useState([]);
  const [infoEstudiante, setInfoEstudiante] = useState(null);
  const [responsables, setResponsables] = useState([]);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const info = await api.getEstudianteInfo(usuario.id);
      setInfoEstudiante(info);

      if (info.id_matricula) {
        const notas = await api.getCalificaciones(info.id_matricula);
        setCalificaciones(notas);
      }

      const resp = await api.getResponsables(usuario.id);
      setResponsables(resp);
    } catch (error) {
      console.error('Error al cargar datos:', error);
    } finally {
      setLoading(false);
    }
  };

  const calcularPromedio = () => {
    if (calificaciones.length === 0) return '0.00';
    const sum = calificaciones.reduce((acc, c) => acc + parseFloat(c.nota_final || 0), 0);
    return (sum / calificaciones.length).toFixed(2);
  };

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Cargando información...</p>
      </Container>
    );
  }

  return (
    <Container className="mt-4 fade-in">
      <Alert variant="info" className="shadow-sm">
        <Row className="align-items-center">
          <Col md={8}>
            <h4 className="mb-0">
              <i className="bi bi-person-circle me-2"></i>
              BIENVENIDO, {infoEstudiante?.nombre_completo}
            </h4>
          </Col>
          <Col md={4} className="text-md-end mt-2 mt-md-0">
            <Badge bg="primary" className="me-2 p-2">
              <i className="bi bi-book me-1"></i>
              {infoEstudiante?.grado} {infoEstudiante?.grupo}
            </Badge>
            <Badge bg="success" className="p-2">
              <i className="bi bi-trophy me-1"></i>
              PROMEDIO: {calcularPromedio()}
            </Badge>
          </Col>
        </Row>
      </Alert>

      <Tabs defaultActiveKey="notas" className="mb-3">
        <Tab 
          eventKey="notas" 
          title={
            <>
              <i className="bi bi-clipboard-data me-2"></i>
              MIS CALIFICACIONES
            </>
          }
        >
          <Card className="shadow-sm">
            <Card.Header className="bg-primary text-white">
              <h5 className="mb-0">
                <i className="bi bi-journal-text me-2"></i>
                CALIFICACIONES POR PERÍODO
              </h5>
            </Card.Header>
            <Card.Body>
              <Table striped bordered hover responsive>
                <thead className="table-dark">
                  <tr>
                    <th>ASIGNATURA</th>
                    <th className="text-center">PERÍODO I</th>
                    <th className="text-center">PERÍODO II</th>
                    <th className="text-center">PERÍODO III</th>
                    <th className="text-center">PERÍODO IV</th>
                    <th className="text-center">FINAL</th>
                    <th className="text-center">ESTADO</th>
                  </tr>
                </thead>
                <tbody>
                  {calificaciones.map((cal, idx) => (
                    <tr key={idx}>
                      <td><strong>{cal.asignatura}</strong></td>
                      <td className="text-center">{cal.periodo1 || '-'}</td>
                      <td className="text-center">{cal.periodo2 || '-'}</td>
                      <td className="text-center">{cal.periodo3 || '-'}</td>
                      <td className="text-center">{cal.periodo4 || '-'}</td>
                      <td className="text-center">
                        <Badge bg={cal.nota_final >= 3.0 ? 'success' : 'danger'}>
                          {cal.nota_final || '-'}
                        </Badge>
                      </td>
                      <td className="text-center">
                        <Badge bg={cal.estado === 'Aprobado' ? 'success' : 'danger'}>
                          {cal.estado || 'PENDIENTE'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>

              {calificaciones.length === 0 && (
                <Alert variant="warning" className="text-center">
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  NO HAY CALIFICACIONES REGISTRADAS
                </Alert>
              )}
            </Card.Body>
          </Card>
        </Tab>

        <Tab 
          eventKey="info" 
          title={
            <>
              <i className="bi bi-info-circle me-2"></i>
              INFORMACIÓN PERSONAL
            </>
          }
        >
          <Card className="shadow-sm">
            <Card.Header className="bg-info text-white">
              <h5 className="mb-0">
                <i className="bi bi-person-vcard me-2"></i>
                DATOS PERSONALES
              </h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={6}>
                  <p><strong>CÓDIGO ESTUDIANTE:</strong> {infoEstudiante?.codigo_estudiante}</p>
                  <p><strong>DOCUMENTO:</strong> {infoEstudiante?.numero_identificacion}</p>
                  <p><strong>TIPO DE DOCUMENTO:</strong> {infoEstudiante?.tipo_identificacion}</p>
                  <p><strong>FECHA DE NACIMIENTO:</strong> {infoEstudiante?.fecha_nacimiento}</p>
                </Col>
                <Col md={6}>
                  <p><strong>TELÉFONO:</strong> {infoEstudiante?.telefono || 'No registrado'}</p>
                  <p><strong>EMAIL:</strong> {infoEstudiante?.email || 'No registrado'}</p>
                  <p><strong>DIRECCIÓN:</strong> {infoEstudiante?.direccion || 'No registrada'}</p>
                  <p><strong>SEXO:</strong> {infoEstudiante?.sexo}</p>
                </Col>
              </Row>

              <hr />

              <h6 className="text-primary">
                <i className="bi bi-people me-2"></i>
                RESPONSABLES
              </h6>
              <Table bordered hover size="sm">
                <thead className="table-light">
                  <tr>
                    <th>NOMBRE</th>
                    <th>PARENTESCO</th>
                    <th>TELÉFONO</th>
                    <th>ACUDIENTE</th>
                  </tr>
                </thead>
                <tbody>
                  {responsables.map((resp, idx) => (
                    <tr key={idx}>
                      <td>{resp.nombre_completo}</td>
                      <td>{resp.parentesco}</td>
                      <td>{resp.telefono}</td>
                      <td>
                        {resp.es_acudiente_principal ? (
                          <Badge bg="primary">PRINCIPAL</Badge>
                        ) : (
                          <Badge bg="secondary">SECUNDARIO</Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Tab>

        <Tab 
          eventKey="documentos" 
          title={
            <>
              <i className="bi bi-file-earmark-text me-2"></i>
              DOCUMENTOS
            </>
          }
        >
          <Card className="shadow-sm">
            <Card.Header className="bg-success text-white">
              <h5 className="mb-0">
                <i className="bi bi-download me-2"></i>
                DOCUMENTOS DISPONIBLES
              </h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={4} className="mb-3">
                  <Card className="text-center h-100 border-danger">
                    <Card.Body>
                      <i className="bi bi-file-earmark-pdf display-1 text-danger"></i>
                      <Card.Title className="mt-3">BOLETÍN</Card.Title>
                      <Card.Text className="text-muted">
                        Calificaciones del período actual
                      </Card.Text>
                      <Button variant="danger">
                        <i className="bi bi-download me-2"></i>
                        DESCARGAR
                      </Button>
                    </Card.Body>
                  </Card>
                </Col>

                <Col md={4} className="mb-3">
                  <Card className="text-center h-100 border-success">
                    <Card.Body>
                      <i className="bi bi-file-earmark-check display-1 text-success"></i>
                      <Card.Title className="mt-3">CONSTANCIA</Card.Title>
                      <Card.Text className="text-muted">
                        Constancia de estudio vigente
                      </Card.Text>
                      <Button variant="success">
                        <i className="bi bi-download me-2"></i>
                        DESCARGAR
                      </Button>
                    </Card.Body>
                  </Card>
                </Col>

                <Col md={4} className="mb-3">
                  <Card className="text-center h-100 border-primary">
                    <Card.Body>
                      <i className="bi bi-file-earmark-text display-1 text-primary"></i>
                      <Card.Title className="mt-3">MATRÍCULA</Card.Title>
                      <Card.Text className="text-muted">
                        Duplicado de matrícula
                      </Card.Text>
                      <Button variant="primary">
                        <i className="bi bi-download me-2"></i>
                        DESCARGAR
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

export default DashboardEstudiante;