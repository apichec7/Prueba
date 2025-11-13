import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import "../styles/Tickets.css";
import { getTickets, createTicket, updateTicket } from "../api/api";

export default function Tickets() {
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [tickets, setTickets] = useState([]);
  const [ticket, setTicket] = useState({
    titulo: "",
    descripcion: "",
    prioridad: "Baja",
  });
  const [editTicket, setEditTicket] = useState({
    id: null,
    assigned_to: "",
    status: "pending",
  });

  const token = localStorage.getItem("token");

  // 🔹 Cargar tickets desde la API
  useEffect(() => {
    async function fetchTickets() {
      try {
        const data = await getTickets(token);
        setTickets(data);
      } catch (error) {
        console.error("Error al cargar tickets:", error);
      }
    }
    fetchTickets();
  }, [token]);

  const handleChange = (e) => {
    setTicket({ ...ticket, [e.target.name]: e.target.value });
  };

  const handleEditChange = (e) => {
    setEditTicket({ ...editTicket, [e.target.name]: e.target.value });
  };

  // 🔹 Crear ticket
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const createdTicket = await createTicket(ticket, token);
      setTickets((prev) => [...prev, createdTicket]);
      setTicket({ titulo: "", descripcion: "", prioridad: "Baja" });
      setShowModal(false);

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2500);
    } catch (error) {
      console.error("Error al crear ticket:", error);
      alert("Error al crear ticket");
    }
  };

  // 🔹 Guardar cambios del ticket editado
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        assigned_to: editTicket.assigned_to || null,
        status: editTicket.status,
      };
      const updatedTicket = await updateTicket(editTicket.id, payload, token);

      // Actualizar lista de tickets local
      setTickets((prev) =>
        prev.map((t) => (t.id === editTicket.id ? updatedTicket : t))
      );

      setShowEditModal(false);
    } catch (error) {
      console.error("Error al actualizar ticket:", error);
      alert("Error al actualizar ticket");
    }
  };

  // 🔹 Abrir modal de edición
  const openEditModal = (t) => {
    setEditTicket({
      id: t.id,
      assigned_to: t.assigned_to || "",
      status: t.status,
    });
    setShowEditModal(true);
  };

  // 🔹 Función para mostrar estado legible
  const getStatusLabel = (status) => {
    return status === "pending"
      ? "Pendiente"
      : status === "in_progress"
      ? "En curso"
      : status === "resolved"
      ? "Resuelto"
      : status === "closed"
      ? "Cerrado"
      : status;
  };

  return (
    <div className="tickets-page">
      <Navbar />

      <div className="tickets-container">
        <h2 className="mb-4">Tickets</h2>

        <div className="acciones mb-3">
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <i className="bi bi-plus-circle"></i> Nuevo Ticket
          </button>
        </div>

        <div className="tabla-container">
          <table className="table table-striped table-hover">
            <thead>
              <tr>
                <th>ID</th>
                <th>Título</th>
                <th>Descripción</th>
                <th>Prioridad</th>
                <th>Asignado</th>
                <th>Estado</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {tickets.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center">
                    No hay tickets
                  </td>
                </tr>
              ) : (
                tickets.map((t) => (
                  <tr key={t.id}>
                    <td>{t.id}</td>
                    <td>{t.title}</td>
                    <td>{t.description}</td>
                    <td>{t.priority}</td>
                    <td>{t.assigned_to || "No asignado"}</td>
                    <td>{getStatusLabel(t.status)}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-warning"
                        onClick={() => openEditModal(t)}
                      >
                        Modificar
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal para crear ticket */}
      {showModal && (
        <div className="modal fade show" style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Crear nuevo ticket</h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Título</label>
                    <input type="text" className="form-control" name="titulo" value={ticket.titulo} onChange={handleChange} required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Descripción</label>
                    <textarea className="form-control" name="descripcion" value={ticket.descripcion} onChange={handleChange} required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Prioridad</label>
                    <select className="form-select" name="prioridad" value={ticket.prioridad} onChange={handleChange}>
                      <option value="Baja">Baja</option>
                      <option value="Media">Media</option>
                      <option value="Alta">Alta</option>
                    </select>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
                  <button type="submit" className="btn btn-primary">Guardar</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal de edición */}
      {showEditModal && (
        <div className="modal fade show" style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Modificar ticket</h5>
                <button type="button" className="btn-close" onClick={() => setShowEditModal(false)}></button>
              </div>
              <form onSubmit={handleEditSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Asignar a (ID)</label>
                    <input type="number" className="form-control" name="assigned_to" value={editTicket.assigned_to} onChange={handleEditChange} />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Estado</label>
                    <select className="form-select" name="status" value={editTicket.status} onChange={handleEditChange}>
                      <option value="pending">Pendiente</option>
                      <option value="in_progress">En curso</option>
                      <option value="resolved">Resuelto</option>
                    </select>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowEditModal(false)}>Cancelar</button>
                  <button type="submit" className="btn btn-primary">Guardar</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal de éxito */}
      {showSuccess && (
        <div className="modal fade show" style={{ display: "block", backgroundColor: "rgba(0,0,0,0.3)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content text-center p-3">
              <h5 className="text-success">¡Ticket creado exitosamente!</h5>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
