document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEY = "kanban_bootstrap_tasks_v1";
  const THEME_KEY = "kanban_bootstrap_theme_v1";

  // Dados iniciais caso o localStorage esteja vazio
  const defaultTasks = [
    {
      id: generateId(),
      title: "Configurar ambiente Bootstrap 5",
      description: "Separar HTML, CSS e JavaScript em arquivos independentes e validar responsividade.",
      status: "done",
      priority: "alta",
      tag: "Frontend",
      dueDate: getOffsetDate(-1),
    },
    {
      id: generateId(),
      title: "Implementar busca e filtro",
      description: "Permitir filtrar cartões em tempo real por título, tag e nível de prioridade.",
      status: "review",
      priority: "media",
      tag: "UI/UX",
      dueDate: getOffsetDate(0),
    },
    {
      id: generateId(),
      title: "Revisar validação do modal",
      description: "Garantir que o campo de título seja obrigatório usando needs-validation do Bootstrap.",
      status: "inprogress",
      priority: "media",
      tag: "Qualidade",
      dueDate: getOffsetDate(2),
    },
    {
      id: generateId(),
      title: "Documentar fluxo de uso",
      description: "Criar instruções rápidas de atalhos e uso do drag and drop para a equipe.",
      status: "todo",
      priority: "baixa",
      tag: "Docs",
      dueDate: getOffsetDate(5),
    },
  ];

  // Estado
  let tasks = loadTasks();
  let draggedTaskId = null;

  // Elementos do DOM
  const searchInput = document.getElementById("searchInput");
  const priorityFilter = document.getElementById("priorityFilter");
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");
  const newTaskBtn = document.getElementById("newTaskBtn");

  const taskModalEl = document.getElementById("taskModal");
  const taskModal = new bootstrap.Modal(taskModalEl);
  const taskForm = document.getElementById("taskForm");
  const taskModalLabel = document.getElementById("taskModalLabel");

  const taskIdInput = document.getElementById("taskId");
  const taskTitleInput = document.getElementById("taskTitle");
  const taskDescInput = document.getElementById("taskDesc");
  const taskStatusInput = document.getElementById("taskStatus");
  const taskPriorityInput = document.getElementById("taskPriority");
  const taskTagInput = document.getElementById("taskTag");
  const taskDueDateInput = document.getElementById("taskDueDate");
  const deleteTaskBtn = document.getElementById("deleteTaskBtn");

  const toastEl = document.getElementById("liveToast");
  const toastMessage = document.getElementById("toastMessage");
  const toastInstance = new bootstrap.Toast(toastEl, { delay: 2500 });

  const columns = {
    todo: document.getElementById("col-todo"),
    inprogress: document.getElementById("col-inprogress"),
    review: document.getElementById("col-review"),
    done: document.getElementById("col-done"),
  };

  const counts = {
    todo: document.getElementById("count-todo"),
    inprogress: document.getElementById("count-inprogress"),
    review: document.getElementById("count-review"),
    done: document.getElementById("count-done"),
  };

  // Inicialização
  initTheme();
  renderBoard();
  setupDragAndDrop();

  // Eventos de UI
  searchInput.addEventListener("input", renderBoard);
  priorityFilter.addEventListener("change", renderBoard);
  themeToggle.addEventListener("click", toggleTheme);

  newTaskBtn.addEventListener("click", () => openModal("todo"));

  document.querySelectorAll(".add-in-col").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn.dataset.status));
  });

  // Submissão do formulário com validação Bootstrap
  taskForm.addEventListener("submit", (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (!taskForm.checkValidity()) {
      taskForm.classList.add("was-validated");
      return;
    }

    const id = taskIdInput.value;
    const taskData = {
      title: taskTitleInput.value.trim(),
      description: taskDescInput.value.trim(),
      status: taskStatusInput.value,
      priority: taskPriorityInput.value,
      tag: taskTagInput.value.trim(),
      dueDate: taskDueDateInput.value,
    };

    if (id) {
      const index = tasks.findIndex((t) => t.id === id);
      if (index !== -1) {
        tasks[index] = { ...tasks[index], ...taskData };
        showToast("Tarefa atualizada com sucesso!");
      }
    } else {
      tasks.push({ id: generateId(), ...taskData });
      showToast("Nova tarefa criada!");
    }

    saveTasks();
    renderBoard();
    taskModal.hide();
  });

  // Excluir tarefa
  deleteTaskBtn.addEventListener("click", () => {
    const id = taskIdInput.value;
    if (!id) return;

    tasks = tasks.filter((t) => t.id !== id);
    saveTasks();
    renderBoard();
    taskModal.hide();
    showToast("Tarefa excluída.");
  });

  // Reset de validação ao fechar o modal
  taskModalEl.addEventListener("hidden.bs.modal", () => {
    taskForm.classList.remove("was-validated");
  });

  // Funções auxiliares
  function generateId() {
    return "task_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7);
  }

  function getOffsetDate(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().split("T")[0];
  }

  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : defaultTasks;
    } catch {
      return defaultTasks;
    }
  }

  function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  function showToast(msg) {
    toastMessage.textContent = msg;
    toastInstance.show();
  }

  function openModal(defaultStatus = "todo", task = null) {
    taskForm.classList.remove("was-validated");

    if (task) {
      taskModalLabel.textContent = "Editar Tarefa";
      taskIdInput.value = task.id;
      taskTitleInput.value = task.title;
      taskDescInput.value = task.description || "";
      taskStatusInput.value = task.status;
      taskPriorityInput.value = task.priority;
      taskTagInput.value = task.tag || "";
      taskDueDateInput.value = task.dueDate || "";
      deleteTaskBtn.classList.remove("d-none");
    } else {
      taskModalLabel.textContent = "Nova Tarefa";
      taskForm.reset();
      taskIdInput.value = "";
      taskStatusInput.value = defaultStatus;
      taskPriorityInput.value = "media";
      deleteTaskBtn.classList.add("d-none");
    }

    taskModal.show();
    setTimeout(() => taskTitleInput.focus(), 200);
  }

  function getPriorityBadge(priority) {
    const map = {
      alta: { label: "Alta", cls: "text-bg-danger" },
      media: { label: "Média", cls: "text-bg-warning" },
      baixa: { label: "Baixa", cls: "text-bg-success" },
    };
    return map[priority] || map.media;
  }

  function formatDueDate(dateStr, status) {
    if (!dateStr) return null;
    const todayStr = new Date().toISOString().split("T")[0];
    const [year, month, day] = dateStr.split("-");
    const formatted = `${day}/${month}/${year}`;

    if (status === "done") {
      return { text: formatted, cls: "text-success" };
    }
    if (dateStr < todayStr) {
      return { text: `Atrasada • ${formatted}`, cls: "text-danger fw-semibold" };
    }
    if (dateStr === todayStr) {
      return { text: `Hoje • ${formatted}`, cls: "text-warning fw-semibold" };
    }
    return { text: formatted, cls: "text-body-secondary" };
  }

  function renderBoard() {
    const query = searchInput.value.trim().toLowerCase();
    const prio = priorityFilter.value;

    // Limpa colunas
    Object.values(columns).forEach((col) => (col.innerHTML = ""));

    const filteredCounts = { todo: 0, inprogress: 0, review: 0, done: 0 };

    tasks
      .filter((task) => {
        const matchesPrio = prio === "all" || task.priority === prio;
        const matchesQuery =
          !query ||
          task.title.toLowerCase().includes(query) ||
          (task.description && task.description.toLowerCase().includes(query)) ||
          (task.tag && task.tag.toLowerCase().includes(query));
        return matchesPrio && matchesQuery;
      })
      .forEach((task) => {
        const colEl = columns[task.status];
        if (!colEl) return;

        filteredCounts[task.status]++;
        const card = createTaskCard(task);
        colEl.appendChild(card);
      });

    // Atualiza contadores e exibe estado vazio se necessário
    Object.keys(columns).forEach((status) => {
      counts[status].textContent = filteredCounts[status];
      if (filteredCounts[status] === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state text-center text-body-secondary p-3 my-1";
        empty.textContent = "Nenhuma tarefa aqui.";
        columns[status].appendChild(empty);
      }
    });
  }

  function createTaskCard(task) {
    const card = document.createElement("div");
    card.className = `card kanban-card priority-${task.priority} border-0 shadow-sm mb-2`;
    card.setAttribute("draggable", "true");
    card.dataset.id = task.id;

    const prioInfo = getPriorityBadge(task.priority);
    const dueInfo = formatDueDate(task.dueDate, task.status);

    card.innerHTML = `
      <div class="card-body p-3">
        <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
          <div class="d-flex flex-wrap gap-1">
            <span class="badge ${prioInfo.cls}">${prioInfo.label}</span>
            ${
              task.tag
                ? `<span class="badge text-bg-light border text-dark">${escapeHtml(task.tag)}</span>`
                : ""
            }
          </div>
          <button type="button" class="btn btn-sm btn-link text-body-secondary p-0 edit-btn" title="Editar tarefa">
            <i class="bi bi-pencil-square"></i>
          </button>
        </div>

        <h3 class="h6 fw-bold mb-1">${escapeHtml(task.title)}</h3>
        ${
          task.description
            ? `<p class="text-body-secondary task-desc mb-2">${escapeHtml(task.description)}</p>`
            : ""
        }

        ${
          dueInfo
            ? `<div class="small mt-2 ${dueInfo.cls}">
                 <i class="bi bi-calendar-event me-1"></i>${dueInfo.text}
               </div>`
            : ""
        }
      </div>
    `;

    // Editar ao clicar no ícone ou no cartão
    card.querySelector(".edit-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      openModal(task.status, task);
    });

    card.addEventListener("dblclick", () => openModal(task.status, task));

    // Eventos de Drag
    card.addEventListener("dragstart", () => {
      draggedTaskId = task.id;
      card.classList.add("dragging");
    });

    card.addEventListener("dragend", () => {
      draggedTaskId = null;
      card.classList.remove("dragging");
      document
        .querySelectorAll(".kanban-list")
        .forEach((list) => list.classList.remove("drag-over"));
    });

    return card;
  }

  function setupDragAndDrop() {
    Object.values(columns).forEach((colEl) => {
      colEl.addEventListener("dragover", (e) => {
        e.preventDefault();
        colEl.classList.add("drag-over");
      });

      colEl.addEventListener("dragleave", () => {
        colEl.classList.remove("drag-over");
      });

      colEl.addEventListener("drop", (e) => {
        e.preventDefault();
        colEl.classList.remove("drag-over");

        if (!draggedTaskId) return;
        const newStatus = colEl.dataset.status;
        const task = tasks.find((t) => t.id === draggedTaskId);

        if (task && task.status !== newStatus) {
          task.status = newStatus;
          saveTasks();
          renderBoard();
          showToast("Tarefa movida!");
        }
      });
    });
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY) || "light";
    applyTheme(saved);
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute("data-bs-theme");
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem(THEME_KEY, next);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-bs-theme", theme);
    if (theme === "dark") {
      themeIcon.className = "bi bi-sun-fill text-warning";
    } else {
      themeIcon.className = "bi bi-moon-stars-fill";
    }
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }
});