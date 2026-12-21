const recoveryForm = document.querySelector("#recovery-form");
const recoveryMessage = document.querySelector("#recovery-message");

recoveryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  recoveryMessage.textContent =
    "Esta é uma demonstração. O envio de instruções exige integração com o serviço de recuperação de senha da empresa.";
  recoveryMessage.classList.add("is-visible");
});
