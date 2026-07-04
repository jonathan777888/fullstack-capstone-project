import React, { useState } from "react";

function RegisterPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    location: ""
  });

  async function handleSubmit(event) {
    event.preventDefault();

    const response = await fetch("http://localhost:5000/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(formData)
    });

    const data = await response.json();

    if (data.token) {
      localStorage.setItem("token", data.token);
    }

    console.log(data);
  }

  return (
    <form onSubmit={handleSubmit}>
      <input placeholder="Name" onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
      <input placeholder="Email" onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
      <input placeholder="Password" type="password" onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
      <input placeholder="Location" onChange={(e) => setFormData({ ...formData, location: e.target.value })} />
      <button type="submit">Register</button>
    </form>
  );
}

export default RegisterPage;
