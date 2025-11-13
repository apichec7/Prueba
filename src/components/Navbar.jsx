import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Navbar.css";

export default function Navbar() {
  const navigate = useNavigate();
  const role = localStorage.getItem("userRole");
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  return (
    <>
      <button className="menu-toggle" onClick={toggleMenu}>
        <i className="bi bi-list"></i>
      </button>

      <div className={`sidebar ${isOpen ? "open" : ""}`}>
        

        <ul className="sidebar-menu">
          <li>
            <Link to="/dashboard" onClick={() => setIsOpen(false)}>
              <i className="bi bi-house-door"></i> Inicio
            </Link>
          </li>
          <li>
            <Link to="/tickets" onClick={() => setIsOpen(false)}>
              <i className="bi bi-ticket-detailed"></i> Tickets
            </Link>
          </li>

          {role === "admin" && (
            <li>
              <Link to="/usuarios" onClick={() => setIsOpen(false)}>
                <i className="bi bi-people"></i> Usuarios
              </Link>
            </li>
          )}

          {role === "soporte" && (
            <li>
              <Link to="/mis-tickets" onClick={() => setIsOpen(false)}>
                <i className="bi bi-wrench"></i> Mis Tickets
              </Link>
            </li>
          )}

          {role === "usuario" && (
            <li>
              <Link to="/nuevo-ticket" onClick={() => setIsOpen(false)}>
                <i className="bi bi-plus-circle"></i> Crear Ticket
              </Link>
            </li>
          )}
        </ul>

        <div className="sidebar-footer">
          <p className="mb-1">
            Rol: <strong>{role}</strong>
          </p>
          <button className="btn btn-sm btn-outline-light" onClick={handleLogout}>
            <i className="bi bi-box-arrow-right"></i> Salir
          </button>
        </div>
      </div>
    </>
  );
}
