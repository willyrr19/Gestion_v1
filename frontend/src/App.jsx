import { useState } from 'react';
import NavigationBar from './components/Navbar';
import Login from './components/Login';
import DashboardEstudiante from './components/DashboardEstudiante';
import DashboardDocente from './components/DashboardDocente';
import DashboardAdmin from './components/DashboardAdmin';
import FormularioMatricula from './components/FormularioMatricula';
import ListaMatriculas from './components/ListaMatriculas';
import GestionRoles from './components/admin/GestionRoles';
import GestionPermisos from './components/admin/GestionPermisos';
import GestionUsuarios from './components/admin/GestionUsuarios';
import Configuracion from './components/admin/Configuracion';

function App() {
  const [usuario, setUsuario] = useState(null);
  const [vista, setVista] = useState('login');

  const handleLogin = (usuarioData) => {
    setUsuario(usuarioData);
    setVista(`dashboard-${usuarioData.tipo}`);
  };

  const handleLogout = () => {
    if (window.confirm('¿Está seguro de cerrar sesión?')) {
      setUsuario(null);
      setVista('login');
    }
  };

  const handleChangeView = (newView) => {
    setVista(newView);
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
      <NavigationBar usuario={usuario} onLogout={handleLogout} />
      
      {vista === 'login' && <Login onLogin={handleLogin} />}
      
      {vista === 'dashboard-estudiante' && (
        <DashboardEstudiante usuario={usuario} />
      )}
      
      {vista === 'dashboard-docente' && (
        <DashboardDocente usuario={usuario} />
      )}
      
      {vista === 'dashboard-admin' && (
        <DashboardAdmin usuario={usuario} onChangeView={handleChangeView} />
      )}
      
      {vista === 'matriculas' && (
        <FormularioMatricula onBack={() => setVista('dashboard-admin')} />
      )}
      
      {vista === 'consultas' && (
        <ListaMatriculas onBack={() => setVista('dashboard-admin')} />
      )}
      
      {/* Módulos de Administración */}
      {vista === 'admin-roles' && (
        <GestionRoles onBack={() => setVista('dashboard-admin')} />
      )}
      
      {vista === 'admin-permisos' && (
        <GestionPermisos onBack={() => setVista('dashboard-admin')} />
      )}
      
      {vista === 'admin-usuarios' && (
        <GestionUsuarios onBack={() => setVista('dashboard-admin')} />
      )}
      
      {vista === 'admin-configuracion' && (
        <Configuracion onBack={() => setVista('dashboard-admin')} />
      )}
    </div>
  );
}

export default App;