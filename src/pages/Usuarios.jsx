import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import "../styles/Usuarios.css";
import { registerUser, deleteUser, updateUserRole } from "../api/api"; // Ajusta la ruta según tu proyecto
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL;

export default function Usuarios() {
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [usuariosTabla, setUsuariosTabla] = useState([]);

  const [nuevoUsuario, setNuevoUsuario] = useState({
    nombre: "",
    correo: "",
    password: "",
    rol: "user",
  });

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [usuarioAEliminar, setUsuarioAEliminar] = useState(null);

  const [showRoleModal, setShowRoleModal] = useState(false);
  const [usuarioAModificar, setUsuarioAModificar] = useState(null);
  const [nuevoRol, setNuevoRol] = useState("user");

  const token = localStorage.getItem("token");

  // Cargar usuarios desde la API
  useEffect(() => {
    async function fetchUsuarios() {
      try {
        const response = await axios.get(`${API_URL}/users`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUsuariosTabla(response.data.data || []);
      } catch (error) {
        console.error("Error al cargar usuarios:", error);
        setUsuariosTabla([]);
      }
    }

    fetchUsuarios();
  }, [token]);

  const handleChange = (e) => {
    setNuevoUsuario({ ...nuevoUsuario, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMessage("");

    try {
      const payload = {
        name: nuevoUsuario.nombre,
        email: nuevoUsuario.correo,
        password: nuevoUsuario.password,
        role: nuevoUsuario.rol,
      };

      const createdUser = await registerUser(payload);
      const usuario = createdUser.user || createdUser;

      // Mostrar mensaje de éxito
      setSuccessMessage(`Usuario ${usuario.name} creado con éxito`);

      // Limpiar formulario
      setNuevoUsuario({ nombre: "", correo: "", password: "", rol: "user" });

      // Agregar usuario nuevo a la tabla
      setUsuariosTabla((prev) => [...prev, usuario]);

      // Ocultar mensaje después de 3 segundos
      setTimeout(() => setSuccessMessage(""), 3000);

    } catch (error) {
      console.error("Error al registrar usuario:", error);
      alert(error.message || "Error al registrar usuario");
    } finally {
      setLoading(false);
    }
  };

  // Funciones para eliminar usuario con confirmación
  const confirmarEliminar = (id) => {
    setUsuarioAEliminar(id);
    setShowConfirmModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!usuarioAEliminar) return;

    try {
      await deleteUser(usuarioAEliminar, token);
      setUsuariosTabla((prev) => prev.filter((u) => u.id !== usuarioAEliminar));
      setShowConfirmModal(false);
      setUsuarioAEliminar(null);
    } catch (error) {
      console.error("Error al eliminar usuario:", error);
      alert(error.message || "Error al eliminar usuario");
    }
  };

  // Funciones para modificar rol
  const handleModificarRol = (usuario) => {
    setUsuarioAModificar(usuario);
    setNuevoRol(usuario.role);
    setShowRoleModal(true);
  };

  const handleConfirmRoleChange = async () => {
    if (!usuarioAModificar) return;

    try {
      await updateUserRole(usuarioAModificar.id, nuevoRol, token);

      // Actualizar tabla localmente
      setUsuariosTabla((prev) =>
        prev.map((u) =>
          u.id === usuarioAModificar.id ? { ...u, role: nuevoRol } : u
        )
      );

      setShowRoleModal(false);
      setUsuarioAModificar(null);
    } catch (error) {
      console.error("Error al actualizar rol:", error);
      alert(error.message || "Error al actualizar rol");
    }
  };

  return (
    <div className="usuarios-page">
      <Navbar />

      <div className="usuarios-container">
        <h2 className="mb-4">Gestión de Usuarios</h2>

        <div className="acciones">
          <button
            className="btn btn-primary"
            onClick={() => setShowModal(true)}
          >
            <i className="bi bi-person-plus"></i> Nuevo Usuario
          </button>
        </div>

        <div className="tabla-container mt-4">
          <table className="table table-striped table-hover">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Rol</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuariosTabla.map((usuario) => (
                <tr key={usuario.id}>
                  <td>{usuario.id}</td>
                  <td>{usuario.name}</td>
                  <td>{usuario.email}</td>
                  <td>{usuario.role}</td>
                  <td>
                    <button
                      className="btn btn-sm btn-warning me-2"
                      onClick={() => handleModificarRol(usuario)}
                    >
                      <i className="bi bi-pencil-square"></i> Modificar
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => confirmarEliminar(usuario.id)}
                    >
                      <i className="bi bi-trash"></i> Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal para crear nuevo usuario */}
      {showModal && (
        <div
          className="modal fade show"
          style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Crear nuevo usuario</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                  disabled={loading}
                ></button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  {successMessage && (
                    <div className="alert alert-success">{successMessage}</div>
                  )}

                  <div className="mb-3">
                    <label className="form-label">Nombre</label>
                    <input
                      type="text"
                      className="form-control"
                      name="nombre"
                      value={nuevoUsuario.nombre}
                      onChange={handleChange}
                      required
                      disabled={loading}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Correo</label>
                    <input
                      type="email"
                      className="form-control"
                      name="correo"
                      value={nuevoUsuario.correo}
                      onChange={handleChange}
                      required
                      disabled={loading}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Contraseña</label>
                    <input
                      type="password"
                      className="form-control"
                      name="password"
                      value={nuevoUsuario.password}
                      onChange={handleChange}
                      required
                      disabled={loading}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Rol</label>
                    <select
                      className="form-select"
                      name="rol"
                      value={nuevoUsuario.rol}
                      onChange={handleChange}
                      disabled={loading}
                    >
                      <option value="user">Usuario</option>
                      <option value="agent">Soporte</option>
                      <option value="admin">Administrador</option>
                    </select>
                  </div>
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowModal(false)}
                    disabled={loading}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? "Creando..." : "Guardar"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal de confirmación para eliminar usuario */}
      {showConfirmModal && (
        <div
          className="modal fade show"
          style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Confirmar eliminación</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowConfirmModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <p>¿Estás seguro de que deseas eliminar este usuario?</p>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowConfirmModal(false)}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleConfirmDelete}
                >
                  Eliminar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal para modificar rol */}
      {showRoleModal && (
        <div
          className="modal fade show"
          style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  Modificar rol de {usuarioAModificar?.name}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowRoleModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <select
                  className="form-select"
                  value={nuevoRol}
                  onChange={(e) => setNuevoRol(e.target.value)}
                >
                  <option value="user">Usuario</option>
                  <option value="agent">Soporte</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>
              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowRoleModal(false)}
                >
                  Cancelar
                </button>
                <button className="btn btn-primary" onClick={handleConfirmRoleChange}>
                  Guardar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
