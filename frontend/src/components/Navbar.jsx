import { Navbar, Nav, Container, NavDropdown, Button } from 'react-bootstrap';

const NavigationBar = ({ usuario, onLogout }) => {
  if (!usuario) return null;

  return (
    <Navbar bg="dark" variant="dark" expand="lg" className="shadow sticky-top">
      <Container>
        <Navbar.Brand>
          <i className="bi bi-mortarboard-fill me-2"></i>
          SISTEMA DE GESTIÓN EDUCATIVA
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto align-items-center">
            {usuario.tipo === 'admin' && (
              <>
                <NavDropdown title="INICIO BÁSICO" id="inicio-dropdown">
                  <NavDropdown.Item>
                    <i className="bi bi-globe me-2"></i>PAÍSES
                  </NavDropdown.Item>
                  <NavDropdown.Item>
                    <i className="bi bi-map me-2"></i>DEPARTAMENTOS
                  </NavDropdown.Item>
                  <NavDropdown.Item>
                    <i className="bi bi-geo-alt me-2"></i>MUNICIPIOS
                  </NavDropdown.Item>
                  <NavDropdown.Divider />
                  <NavDropdown.Item>
                    <i className="bi bi-person-plus me-2"></i>REGISTRAR PERSONAS
                  </NavDropdown.Item>
                  <NavDropdown.Item>
                    <i className="bi bi-building me-2"></i>INSTITUCIONES
                  </NavDropdown.Item>
                </NavDropdown>

                <NavDropdown title="MATRÍCULAS" id="matriculas-dropdown">
                  <NavDropdown.Item>
                    <i className="bi bi-file-earmark-plus me-2"></i>REGISTRAR MATRÍCULA
                  </NavDropdown.Item>
                  <NavDropdown.Item>
                    <i className="bi bi-person-badge me-2"></i>REGISTRAR ESTUDIANTE
                  </NavDropdown.Item>
                  <NavDropdown.Item>
                    <i className="bi bi-x-circle me-2"></i>CANCELAR MATRÍCULA
                  </NavDropdown.Item>
                </NavDropdown>

                <NavDropdown title="CONSULTAS" id="consultas-dropdown">
                  <NavDropdown.Item>
                    <i className="bi bi-list-check me-2"></i>MATRÍCULAS
                  </NavDropdown.Item>
                  <NavDropdown.Item>
                    <i className="bi bi-journal-text me-2"></i>NOTAS POR ESTUDIANTE
                  </NavDropdown.Item>
                  <NavDropdown.Item>
                    <i className="bi bi-bar-chart me-2"></i>NOTAS POR GRADO
                  </NavDropdown.Item>
                </NavDropdown>

                <NavDropdown title="REPORTES" id="reportes-dropdown">
                  <NavDropdown.Item>
                    <i className="bi bi-people me-2"></i>ESTUDIANTES MATRICULADOS
                  </NavDropdown.Item>
                  <NavDropdown.Item>
                    <i className="bi bi-graph-up me-2"></i>RENDIMIENTO ACADÉMICO
                  </NavDropdown.Item>
                </NavDropdown>
              </>
            )}

            <div className="vr mx-2 d-none d-lg-block" style={{height: '30px'}}></div>

            <Nav.Link className="text-light">
              <i className="bi bi-person-circle me-2"></i>
              {usuario.nombre}
            </Nav.Link>

            <Button 
              variant="outline-light" 
              size="sm"
              onClick={onLogout}
              className="ms-2"
            >
              <i className="bi bi-box-arrow-right me-2"></i>
              CERRAR SESIÓN
            </Button>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default NavigationBar;