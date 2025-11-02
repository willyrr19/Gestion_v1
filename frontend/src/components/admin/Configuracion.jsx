import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Table } from 'react-bootstrap';
import api from '../../services/api';

const Configuracion = ({ onBack }) => {
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });
  const [configuracion, setConfiguracion] = useState({
    nombre_institucion: 'Institución Educativa',
    nit: '',
    direccion: '',
    telefono: '',
    email: '',
    logo: '',
    anio_lectivo_actual: new Date().getFullYear(),
    periodos_activos: 4,
    nota_minima_aprobacion: 3.0,
    escala_valoracion: 5.0
  });

  useEffect(() => {
    cargarConfiguracion();
  }, []);

  const cargarConfiguracion = async () => {
    try {
      const data = await api.getConfiguracion();
      if (data) {
        setConfiguracion(data);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.guardarConfiguracion(configuracion);
      setMensaje({ tipo: 'success', texto: 'Configuración guardada correctamente' });
    } catch (error) {
      setMensaje({ tipo: 'danger', texto: error.message });
    }
  };

  return (
    <Container className="mt-4 fade-in">
      <Card className="shadow-lg border-0">
        <Card.Header className="bg-dark text-white">
          <Row className="align-items-center">
            <Col>
              <h4 className="mb-0">
                <i className="bi bi-gear-fill me-2"></i>
                CONFIGURACIÓN DEL SISTEMA
              </h4>
            </Col>
            <Col xs="auto">
              <Button variant="light" size="sm" onClick={onBack}>
                <i className="bi bi-arrow-left me-2"></i>
                VOLVER
              </Button>
            </Col>
          </Row>
        </Card.Header>
        <Card.Body className="p-4">
          {mensaje.texto && (
            <Alert 
              variant={mensaje.tipo} 
              dismissible 
              onClose={() => setMensaje({ tipo: '', texto: '' })}
            >
              {mensaje.texto}
            </Alert>
          )}

          <Form onSubmit={handleSubmit}>
            <Card className="mb-4">
              <Card.Header className="bg-primary text-white">
                <h5 className="mb-0">
                  <i className="bi bi-building me-2"></i>
                  DATOS DE LA INSTITUCIÓN
                </h5>
              </Card.Header>
              <Card.Body>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>NOMBRE DE LA INSTITUCIÓN</Form.Label>
                      <Form.Control
                        type="text"
                        value={configuracion.nombre_institucion}
                        onChange={(e) => setConfiguracion({ 
                          ...configuracion, 
                          nombre_institucion: e.target.value 
                        })}
                      />
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>NIT</Form.Label>
                      <Form.Control
                        type="text"
                        value={configuracion.nit}
                        onChange={(e) => setConfiguracion({ 
                          ...configuracion, 
                          nit: e.target.value 
                        })}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>DIRECCIÓN</Form.Label>
                      <Form.Control
                        type="text"
                        value={configuracion.direccion}
                        onChange={(e) => setConfiguracion({ 
                          ...configuracion, 
                          direccion: e.target.value 
                        })}
                      />
                    </Form.Group>
                  </Col>

                  <Col md={3}>
                    <Form.Group className="mb-3">
                      <Form.Label>TELÉFONO</Form.Label>
                      <Form.Control
                        type="text"
                        value={configuracion.telefono}
                        onChange={(e) => setConfiguracion({ 
                          ...configuracion, 
                          telefono: e.target.value 
                        })}
                      />
                    </Form.Group>
                  </Col>

                  <Col md={3}>
                    <Form.Group className="mb-3">
                      <Form.Label>EMAIL</Form.Label>
                      <Form.Control
                        type="email"
                        value={configuracion.email}
                        onChange={(e) => setConfiguracion({ 
                          ...configuracion, 
                          email: e.target.value 
                        })}
                      />
                    </Form.Group>
                  </Col>
                </Row>
              </Card.Body>
            </Card>

            <Card className="mb-4">
              <Card.Header className="bg-success text-white">
                <h5 className="mb-0">
                  <i className="bi bi-calendar-check me-2"></i>
                  CONFIGURACIÓN ACADÉMICA
                </h5>
              </Card.Header>
              <Card.Body>
                <Row>
                  <Col md={3}>
                    <Form.Group className="mb-3">
                      <Form.Label>AÑO LECTIVO ACTUAL</Form.Label>
                      <Form.Control
                        type="number"
                        value={configuracion.anio_lectivo_actual}
                        onChange={(e) => setConfiguracion({ 
                          ...configuracion, 
                          anio_lectivo_actual: parseInt(e.target.value) 
                        })}
                      />
                    </Form.Group>
                  </Col>

                  <Col md={3}>
                    <Form.Group className="mb-3">
                      <Form.Label>PERÍODOS ACTIVOS</Form.Label>
                      <Form.Select
                        value={configuracion.periodos_activos}
                        onChange={(e) => setConfiguracion({ 
                          ...configuracion, 
                          periodos_activos: parseInt(e.target.value) 
                        })}
                      >
                        <option value={2}>2 PERÍODOS</option>
                        <option value={3}>3 PERÍODOS</option>
                        <option value={4}>4 PERÍODOS</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>

                  <Col md={3}>
                    <Form.Group className="mb-3">
                      <Form.Label>NOTA MÍNIMA APROBACIÓN</Form.Label>
                      <Form.Control
                        type="number"
                        step="0.1"
                        min="0"
                        max="5"
                        value={configuracion.nota_minima_aprobacion}
                        onChange={(e) => setConfiguracion({ 
                          ...configuracion, 
                          nota_minima_aprobacion: parseFloat(e.target.value) 
                        })}
                      />
                    </Form.Group>
                  </Col>

                  <Col md={3}>
                    <Form.Group className="mb-3">
                      <Form.Label>ESCALA DE VALORACIÓN</Form.Label>
                      <Form.Select
                        value={configuracion.escala_valoracion}
                        onChange={(e) => setConfiguracion({ 
                          ...configuracion, 
                          escala_valoracion: parseFloat(e.target.value) 
                        })}
                      >
                        <option value={5.0}>0.0 - 5.0</option>
                        <option value={10.0}>0.0 - 10.0</option>
                        <option value={100.0}>0 - 100</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>
              </Card.Body>
            </Card>

            <Card className="mb-4">
              <Card.Header className="bg-info text-white">
                <h5 className="mb-0">
                  <i className="bi bi-list-ol me-2"></i>
                  ESCALA DE VALORACIÓN CUALITATIVA
                </h5>
              </Card.Header>
              <Card.Body>
                <Table bordered>
                  <thead className="table-light">
                    <tr>
                      <th>RANGO</th>
                      <th>VALORACIÓN</th>
                      <th>DESCRIPCIÓN</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>4.6 - 5.0</strong></td>
                      <td><span className="badge bg-success">SUPERIOR</span></td>
                      <td>Desempeño excelente</td>
                    </tr>
                    <tr>
                      <td><strong>4.0 - 4.5</strong></td>
                      <td><span className="badge bg-primary">ALTO</span></td>
                      <td>Desempeño notable</td>
                    </tr>
                    <tr>
                      <td><strong>3.0 - 3.9</strong></td>
                      <td><span className="badge bg-warning text-dark">BÁSICO</span></td>
                      <td>Desempeño satisfactorio</td>
                    </tr>
                    <tr>
                      <td><strong>0.0 - 2.9</strong></td>
                      <td><span className="badge bg-danger">BAJO</span></td>
                      <td>Desempeño insuficiente</td>
                    </tr>
                  </tbody>
                </Table>
              </Card.Body>
            </Card>

            <div className="d-grid">
              <Button variant="success" type="submit" size="lg">
                <i className="bi bi-save me-2"></i>
                GUARDAR CONFIGURACIÓN
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Configuracion;