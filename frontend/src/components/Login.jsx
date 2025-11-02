import { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import api from '../services/api';

const Login = ({ onLogin }) => {
  const [documento, setDocumento] = useState('');
  const [password, setPassword] = useState('');
  const [tipoUsuario, setTipoUsuario] = useState('estudiante');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = await api.login(documento, password, tipoUsuario);
      if (data.success) {
        onLogin(data.usuario);
      } else {
        setError(data.message || 'Credenciales incorrectas');
      }
    } catch (err) {
      setError('Error de conexión con el servidor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="mt-5 fade-in">
      <Row className="justify-content-center">
        <Col md={6} lg={5}>
          <Card className="shadow-lg border-0">
            <Card.Header className="bg-primary text-white text-center py-4">
              <h3 className="mb-0">
                <i className="bi bi-book-fill me-2"></i>
                SISTEMA DE GESTIÓN EDUCATIVA
              </h3>
            </Card.Header>
            <Card.Body className="p-4">
              {error && (
                <Alert variant="danger" dismissible onClose={() => setError('')}>
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  {error}
                </Alert>
              )}

              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>TIPO DE USUARIO</Form.Label>
                  <Form.Select 
                    value={tipoUsuario}
                    onChange={(e) => setTipoUsuario(e.target.value)}
                    size="lg"
                  >
                    <option value="estudiante">ESTUDIANTE</option>
                    <option value="docente">DOCENTE</option>
                    <option value="admin">ADMINISTRADOR</option>
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>NÚMERO DE DOCUMENTO</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Ingrese su número de documento"
                    value={documento}
                    onChange={(e) => setDocumento(e.target.value)}
                    required
                    size="lg"
                  />
                </Form.Group>

                <Form.Group className="mb-4">
                  <Form.Label>CONTRASEÑA</Form.Label>
                  <Form.Control
                    type="password"
                    placeholder="Ingrese su contraseña"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    size="lg"
                  />
                </Form.Group>

                <Button 
                  variant="primary" 
                  type="submit" 
                  size="lg"
                  className="w-100"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-2" />
                      INGRESANDO...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-box-arrow-in-right me-2"></i>
                      INGRESAR
                    </>
                  )}
                </Button>
              </Form>
            </Card.Body>
            <Card.Footer className="text-muted text-center">
              <small>Sistema de Gestión Educativa v1.0</small>
            </Card.Footer>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Login;