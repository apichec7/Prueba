import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import "../styles/Dashboard.css";
import { getTickets } from "../api/api";

export default function Dashboard() {
  const role = localStorage.getItem("userRole");
  const token = localStorage.getItem("token");

  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        // Obtener tickets desde la API
        const ticketItems = await getTickets(token);

        // Contar tickets por estado
        const counts = {
          pending: 0,
          in_progress: 0,
          resolved: 0,
        };

        ticketItems.forEach((t) => {
          if (counts.hasOwnProperty(t.status)) {
            counts[t.status]++;
          }
        });

        // Definir tarjetas según rol
        let dashboardCards = [];
        if (role === "admin" || role === "soporte") {
          dashboardCards = [
            { title: "Tickets Pendientes", value: counts.pending },
            { title: "Tickets En Curso", value: counts.in_progress },
            { title: "Tickets Resueltos", value: counts.resolved },
          ];
        } else if (role === "usuario") {
          const createdTickets = ticketItems.filter(
            (t) => t.created_by === parseInt(localStorage.getItem("userId"))
          ).length;
          dashboardCards = [
            { title: "Tickets Creados", value: createdTickets },
            { title: "Pendientes", value: counts.pending },
            { title: "Resueltos", value: counts.resolved },
          ];
        }

        setCards(dashboardCards);
      } catch (error) {
        console.error("Error al cargar datos del dashboard:", error);
        alert("Error al cargar datos del dashboard");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [role, token]);

  return (
    <div className="dashboard-layout">
      <Navbar />
      <div className="dashboard-content">
        <h1>Bienvenido al Dashboard</h1>
        <p>
          Tu rol actual es: <strong>{role}</strong>
        </p>

        {loading ? (
          <p>Cargando datos...</p>
        ) : (
          <div className="cards-container">
            {cards.map((card, index) => (
              <div key={index} className="card">
                <h3>{card.title}</h3>
                <p>{card.value}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
