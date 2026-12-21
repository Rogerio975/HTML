const loginForm = document.querySelector("#login-form");
const formMessage = document.querySelector("#form-message");
const passwordInput = document.querySelector("#password");
const passwordToggle = document.querySelector("#password-toggle");

passwordToggle.addEventListener("click", () => {
  const isPasswordHidden = passwordInput.type === "password";
  passwordInput.type = isPasswordHidden ? "text" : "password";
  passwordToggle.setAttribute("aria-pressed", String(isPasswordHidden));
  passwordToggle.setAttribute(
    "aria-label",
    isPasswordHidden ? "Ocultar senha" : "Mostrar senha"
  );
});

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formMessage.textContent =
    "Esta é uma demonstração da tela. Conecte o formulário ao serviço de autenticação da empresa para entrar.";
  formMessage.classList.add("is-visible");
});

document.querySelectorAll("[data-help]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    formMessage.textContent =
      link.dataset.help === "recovery"
        ? "Para redefinir sua senha, entre em contato com o suporte de TI da Embasa."
        : "Para solicitar acesso, entre em contato com o responsável pelo sistema na sua unidade.";
    formMessage.classList.add("is-visible");
  });
});
