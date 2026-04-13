function getToken() {
  return localStorage.getItem("token");
}

function getRole() {
  return localStorage.getItem("role");
}

function authHeaders() {
  return {
    Authorization: "Bearer " + getToken(),
    "Content-Type": "application/json",
  };
}

function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  window.location.href = "login.html";
}
