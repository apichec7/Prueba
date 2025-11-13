const API_URL = process.env.REACT_APP_API_URL;

export async function loginUser(credentials) {
  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });

    if (!response.ok) {
      throw new Error("Credenciales inválidas o error en el servidor");
    }

    const data = await response.json();
    return data; // Aquí recibes el token y demás datos del usuario
  } catch (error) {
    console.error("Error al iniciar sesión:", error);
    throw error;
  }
}

export async function registerUser(payload) {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Error al registrar usuario");
  }

  return response.json();
}

export async function getUsers() {
  try {
    const token = localStorage.getItem("token"); // tu JWT

    const response = await fetch(`${API_URL}/users`, {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      }
    });

    if (!response.ok) throw new Error("Error al obtener usuarios");
    return await response.json();
  } catch (error) {
    console.error("Error al obtener usuarios:", error);
    throw error;
  }
}

// Nueva función para eliminar usuarios
export async function deleteUser(id, token) {
  const response = await fetch(`http://localhost:4000/api/users/${id}`, {
    method: "DELETE",
    headers: {
      "Authorization": `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Error al eliminar usuario: ${response.statusText}`);
  }

  // Si la API no devuelve JSON, no hacemos res.json()
  return true;
}

// api.js
export async function updateUserRole(id, role, token) {
  try {
    const response = await fetch(`${process.env.REACT_APP_API_URL}/users/${id}/role`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify({ role }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || "Error al actualizar rol");
    }

    return await response.json();
  } catch (error) {
    console.error("Error en updateUserRole:", error);
    throw error;
  }
}

// 🔹 Obtener todos los tickets desde la API
export async function getTickets(token) {
  const API_URL = process.env.REACT_APP_API_URL;

  try {
    const response = await fetch(`${API_URL}/tickets`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Error HTTP ${response.status}`);
    }

    const data = await response.json();
    return data.items || [];
  } catch (error) {
    console.error("Error al obtener los tickets:", error);
    throw new Error("Error al obtener los tickets");
  }
}

export async function createTicket(ticketData, token) {
  const API_URL = process.env.REACT_APP_API_URL;

  // Transformar prioridad al valor que espera la API
  const prioridadMap = {
    Baja: "low",
    Media: "medium",
    Alta: "high",
  };

  const payload = {
    title: ticketData.titulo,
    description: ticketData.descripcion,
    priority: prioridadMap[ticketData.prioridad] || "low",
  };

  try {
    const response = await fetch(`${API_URL}/tickets`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Error al crear ticket: ${response.status}`);
    }

    const data = await response.json();
    return data; // Devuelve el ticket creado
  } catch (error) {
    console.error("Error al crear ticket:", error);
    throw error;
  }
}

// 🔹 Actualizar ticket por ID
export async function updateTicket(id, payload, token) {
  try {
    const response = await fetch(`${API_URL}/tickets/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || "Error al actualizar ticket");
    }

    return await response.json();
  } catch (error) {
    console.error("Error en updateTicket:", error);
    throw error;
  }
}
