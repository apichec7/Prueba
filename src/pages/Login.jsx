import { useState } from "react";
import { useNavigate , Link} from "react-router-dom";
import { loginUser } from "../api/api"; // 

export default function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const data = await loginUser(formData);

      console.log("Respuesta del backend:", data);

      // Guarda el token y datos del usuario
      localStorage.setItem("token", data.accessToken);
      localStorage.setItem("refreshToken", data.refreshToken);
      localStorage.setItem("userRole", data.user.role);
      localStorage.setItem("userName", data.user.name);

      console.log("Datos guardados:", {
        token: data.token,
        role: data.role,
        name: data.name,
      });

      // Redirige según el rol
      switch (data.role) {
        case "admin":
          navigate("/dashboard");
          break;
        case "soporte":
          navigate("/mis-tickets");
          break;
        case "usuario":
          navigate("/nuevo-ticket");
          break;
        default:
          navigate("/dashboard");
      }
    } catch (err) {
      setError("Error al iniciar sesión. Verifica tus credenciales.");
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <h2>Iniciar Sesión</h2>
        <img
          src="https://cdn-icons-png.flaticon.com/256/14678/14678257.png"
          alt="login-icon"
        />
        <form
          onSubmit={handleSubmit}
          className="p-4 border rounded shadow bg-white"
        >
          <div className="mb-3">
            <input
              type="email"
              name="email"
              placeholder="Correo electrónico"
              value={formData.email}
              onChange={handleChange}
              className="form-control"
              required
            />
          </div>

          <div className="mb-3">
            <input
              type="password"
              name="password"
              placeholder="Contraseña"
              value={formData.password}
              onChange={handleChange}
              className="form-control"
              required
            />
          </div>

          {error && (
            <div className="alert alert-danger py-2 text-center">{error}</div>
          )}

          <button type="submit" className="btn btn-primary w-100">
            Entrar
          </button>
        </form>

        <p className="mt-3 text-center">
          ¿No tienes cuenta?{" "}
          <Link to="/register" className="text-primary">
            Registrarse
          </Link>
        </p>
      </div>
    </div>
  );
}
