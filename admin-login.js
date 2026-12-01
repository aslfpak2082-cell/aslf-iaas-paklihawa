
import { supabase } from "./supabase.js";

const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    message.textContent = "Logging in...";
    message.style.color = "#198754";

    const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password
    });

    if (error) {
        message.textContent = "Login failed: " + error.message;
        message.style.color = "red";
        return;
    }

    if (data.session) {
        message.textContent = "Login successful! Redirecting...";
        message.style.color = "green";

        window.location.href = "admin.html";
    }
});
