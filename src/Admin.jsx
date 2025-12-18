import { useState, useEffect } from 'react';

function Admin({ user, onBack }) {
  const [users, setUsers] = useState(() => {
    if (user.role !== 'admin') return [];
    return JSON.parse(localStorage.getItem('users')) || [];
  });

  useEffect(() => {
    if (user.role !== 'admin') {
      onBack(); // Si no es admin, volver
    }
  }, [user, onBack]);

  const handleDeleteUser = (email) => {
    if (email === user.email) {
      alert('No puedes eliminar tu propia cuenta.');
      return;
    }
    const updatedUsers = users.filter(u => u.email !== email);
    setUsers(updatedUsers);
    localStorage.setItem('users', JSON.stringify(updatedUsers));
  };

  const handleChangeRole = (email, newRole) => {
    const updatedUsers = users.map(u => u.email === email ? { ...u, role: newRole } : u);
    setUsers(updatedUsers);
    localStorage.setItem('users', JSON.stringify(updatedUsers));
  };

  return (
    <div className="admin-container">
      <header className="app-header">
        <h1>Gestión de Usuarios</h1>
        <button onClick={onBack} className="back-button">Volver al Conversor</button>
      </header>

      <div className="users-list">
        <h2>Lista de Usuarios</h2>
        <table className="users-table">
          <thead>
            <tr>
              <th>Correo</th>
              <th>Rol</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.email}>
                <td>{u.email}</td>
                <td>
                  <select
                    value={u.role}
                    onChange={(e) => handleChangeRole(u.email, e.target.value)}
                    disabled={u.email === user.email} // No cambiar su propio rol
                  >
                    <option value="user">Usuario</option>
                    <option value="admin">Administrador</option>
                  </select>
                </td>
                <td>
                  <button
                    onClick={() => handleDeleteUser(u.email)}
                    className="delete-button"
                    disabled={u.email === user.email}
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Admin;