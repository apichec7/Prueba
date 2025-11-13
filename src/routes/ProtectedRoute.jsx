import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children, allowedRoles }) {
  const role = localStorage.getItem("userRole");

  // Si el usuario no ha iniciado sesión
  if (!role) {
    return <Navigate to="/" replace />;
  }

  // Si se especificaron roles permitidos y el del usuario no está en la lista
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/dashboard" replace />;
  }

  // Si pasa todas las validaciones, muestra el contenido
  return children;
}
