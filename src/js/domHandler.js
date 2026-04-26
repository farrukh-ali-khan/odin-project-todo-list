/**
 * DOMHandler Module
 * =================
 * Manages all UI rendering and user interactions
 * Handles events, modal management, and DOM manipulation
 */

import TodoApp from "./todoLogic.js";
import { formatDate, isOverdue, sortByPriority } from "./utils.js";

class DOMHandler {
  constructor() {
    // DOM Elements
    this.projectsList = document.getElementById("projectsList");
    this.todosList = document.getElementById("todosList");
    this.addProjectBtn = document.getElementById("addProjectBtn");
    this.addTodoBtn = document.getElementById("addTodoBtn");
    this.currentProjectName = document.getElementById("currentProjectName");

    // Modals
    this.projectModal = document.getElementById("projectModal");
    this.todoModal = document.getElementById("todoModal");
    this.detailsModal = document.getElementById("detailsModal");

    // Forms
    this.projectForm = document.getElementById("projectForm");
    this.todoForm = document.getElementById("todoForm");

    // Current selection
    this.currentProjectId = null;
    this.currentTodoId = null;
    this.editingTodoId = null;

    // Initialize
    this.setupEventListeners();
    this.renderProjects();
    this.selectInitialProject();
  }

  // ========== EVENT LISTENERS ==========

  /**
   * Setup all event listeners
   *
   * Q: Kyun addEventListener?
   * A: User ke actions ko respond karna zaroori hai
   * Q: Kyun arrow functions?
   * A: 'this' context properly maintain ho
   */
  setupEventListeners() {
    // Project events
    this.addProjectBtn.addEventListener("click", () => this.openProjectModal());
    this.projectForm.addEventListener("submit", (e) =>
      this.handleCreateProject(e),
    );

    // Todo events
    this.addTodoBtn.addEventListener("click", () => this.openTodoModal());
    this.todoForm.addEventListener("submit", (e) => this.handleCreateTodo(e));

    // Modal close buttons
    document
      .getElementById("closeProjectModalBtn")
      .addEventListener("click", () => this.closeProjectModal());
    document
      .getElementById("closeModalBtn")
      .addEventListener("click", () => this.closeTodoModal());
    document
      .getElementById("closeDetailsModalBtn")
      .addEventListener("click", () => this.closeDetailsModal());

    // Modal cancel buttons
    document
      .getElementById("cancelProjectBtn")
      .addEventListener("click", () => this.closeProjectModal());
    document
      .getElementById("cancelTodoBtn")
      .addEventListener("click", () => this.closeTodoModal());

    // Checklist
    document
      .getElementById("addChecklistBtn")
      .addEventListener("click", (e) => {
        e.preventDefault();
        this.addChecklistInput();
      });

    // Close modals on background click
    this.projectModal.addEventListener("click", (e) => {
      if (e.target === this.projectModal) this.closeProjectModal();
    });
    this.todoModal.addEventListener("click", (e) => {
      if (e.target === this.todoModal) this.closeTodoModal();
    });
    this.detailsModal.addEventListener("click", (e) => {
      if (e.target === this.detailsModal) this.closeDetailsModal();
    });

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        this.closeAllModals();
      }
    });
  }

  // ========== PROJECT RENDERING ==========

  /**
   * Render all projects in sidebar
   *
   * Q: Kyun innerHTML = ''?
   * A: Naye projects add karte waqt old render remove karna padta hai
   * Q: Kyun currentProjectId check?
   * A: Current selected project ko highlight karna zaroori hai
   */
  renderProjects() {
    const projects = TodoApp.getProjects();
    this.projectsList.innerHTML = "";

    if (projects.length === 0) {
      this.projectsList.innerHTML =
        '<li class="empty-state">No projects yet</li>';
      return;
    }

    projects.forEach((project) => {
      const li = document.createElement("li");
      li.className = `project-item ${project.id === this.currentProjectId ? "active" : ""}`;
      li.innerHTML = `
                <span class="project-name">${this.escapeHtml(project.name)}</span>
                <div class="project-actions">
                    <button class="delete-project-btn" data-id="${project.id}">Delete</button>
                </div>
            `;

      // Click anywhere on the project row to select it
      li.addEventListener("click", () => {
        this.selectProject(project.id);
      });

      // Delete project
      li.querySelector(".delete-project-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        this.handleDeleteProject(project.id);
      });

      this.projectsList.appendChild(li);
    });
  }

  selectInitialProject() {
    const projects = TodoApp.getProjects();

    if (projects.length > 0) {
      this.selectProject(this.currentProjectId || projects[0].id);
    }
  }

  // ========== PROJECT OPERATIONS ==========

  /**
   * Select a project and show its todos
   * @param {string} projectId
   */
  selectProject(projectId) {
    this.currentProjectId = projectId;
    const project = TodoApp.getProjectById(projectId);

    if (project) {
      this.currentProjectName.textContent = project.name;
      this.addTodoBtn.style.display = "block";
      this.renderProjects(); // Highlight selected
      this.renderTodos(project.todos);
    }
  }

  /**
   * Open project creation modal
   */
  openProjectModal() {
    document.getElementById("projectModalTitle").textContent = "New Project";
    this.projectForm.reset();
    this.projectModal.classList.add("active");
    document.getElementById("projectName").focus();
  }

  /**
   * Close project modal
   */
  closeProjectModal() {
    this.projectModal.classList.remove("active");
    this.projectForm.reset();
  }

  /**
   * Handle project creation
   * @param {Event} e
   */
  handleCreateProject(e) {
    e.preventDefault();
    const name = document.getElementById("projectName").value.trim();

    if (!name) {
      alert("Please enter a project name");
      return;
    }

    try {
      const project = TodoApp.createProject(name);
      this.renderProjects();
      this.selectProject(project.id);
      this.closeProjectModal();
    } catch (error) {
      alert(`Error: ${error.message}`);
    }
  }

  /**
   * Handle project deletion
   * @param {string} projectId
   */
  handleDeleteProject(projectId) {
    const project = TodoApp.getProjectById(projectId);

    if (confirm(`Delete project "${project.name}" and all its todos?`)) {
      try {
        TodoApp.deleteProject(projectId);

        // If deleted project was selected, deselect it
        if (this.currentProjectId === projectId) {
          const remainingProjects = TodoApp.getProjects();

          if (remainingProjects.length > 0) {
            this.selectProject(remainingProjects[0].id);
          } else {
            this.currentProjectId = null;
            this.currentProjectName.textContent = "Select a Project";
            this.addTodoBtn.style.display = "none";
            this.todosList.innerHTML =
              '<li class="empty-state">Select a project to get started</li>';
          }
        }

        this.renderProjects();
      } catch (error) {
        alert(`Error: ${error.message}`);
      }
    }
  }

  // ========== TODO RENDERING ==========

  /**
   * Render todos in main area
   * @param {Array} todos
   *
   * Q: Kyun sortByPriority?
   * A: User ko important todos pehle dikhne chahiye
   * Q: Kyun dataset?
   * A: HTML element mein data attach karna (data-id, data-priority)
   */
  renderTodos(todos) {
    this.todosList.innerHTML = "";

    if (todos.length === 0) {
      this.todosList.innerHTML =
        '<li class="empty-state">No todos yet. Add one to get started!</li>';
      return;
    }

    // Sort by priority
    const sortedTodos = sortByPriority(todos);

    sortedTodos.forEach((todo) => {
      const li = document.createElement("li");
      li.className = `todo-item priority-${todo.priority} ${todo.completed ? "completed" : ""}`;
      li.dataset.id = todo.id;

      const dueDateText = todo.dueDate ? formatDate(todo.dueDate) : "";
      const isOverdueClass =
        isOverdue(todo.dueDate) && !todo.completed ? "overdue" : "";

      li.innerHTML = `
                <input type="checkbox" class="todo-checkbox" ${todo.completed ? "checked" : ""}>
                <div class="todo-content">
                    <div class="todo-title">${this.escapeHtml(todo.title)}</div>
                    <div class="todo-meta">
                        ${dueDateText ? `<span class="todo-meta-item ${isOverdueClass}">📅 ${dueDateText}</span>` : ""}
                        <span class="priority-badge ${todo.priority}">${todo.priority}</span>
                        ${todo.checklist.length > 0 ? `<span class="todo-meta-item">✓ ${todo.checklist.filter((ci) => ci.done).length}/${todo.checklist.length}</span>` : ""}
                    </div>
                </div>
                <div class="todo-actions">
                    <button class="btn-icon edit-todo-btn" title="Edit">✏️</button>
                    <button class="btn-icon delete-todo-btn" title="Delete">🗑️</button>
                </div>
            `;

      // Toggle completion
      li.querySelector(".todo-checkbox").addEventListener("change", () => {
        this.handleToggleTodo(todo.id);
      });

      // Expand/view details
      li.querySelector(".todo-content").addEventListener("click", () => {
        this.showTodoDetails(todo.id);
      });

      // Edit todo
      li.querySelector(".edit-todo-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        this.openTodoModal(todo.id);
      });

      // Delete todo
      li.querySelector(".delete-todo-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        this.handleDeleteTodo(todo.id);
      });

      this.todosList.appendChild(li);
    });
  }

  // ========== TODO OPERATIONS ==========

  /**
   * Open todo creation/edit modal
   * @param {string|null} todoId - null for create, id for edit
   *
   * Q: Kyun ternary operator?
   * A: Same modal ko create aur edit dono ke liye use karna
   * Q: Kyun getElementById multiple times?
   * A: Form fields ko clear aur populate karna padta hai
   */
  openTodoModal(todoId = null) {
    const modalTitle = document.getElementById("modalTitle");
    const titleInput = document.getElementById("todoTitle");
    const descriptionInput = document.getElementById("todoDescription");
    const dueDateInput = document.getElementById("todoDueDate");
    const priorityInput = document.getElementById("todoPriority");
    const notesInput = document.getElementById("todoNotes");

    // Clear previous state
    this.todoForm.reset();
    document.getElementById("checklistItems").innerHTML = "";

    if (todoId) {
      // Edit mode
      const todo = TodoApp.getTodo(this.currentProjectId, todoId);

      if (!todo) {
        alert("Todo not found");
        return;
      }

      modalTitle.textContent = "Edit Todo";
      this.editingTodoId = todoId;
      titleInput.value = todo.title;
      descriptionInput.value = todo.description;
      dueDateInput.value = todo.dueDate || "";
      priorityInput.value = todo.priority;
      notesInput.value = todo.notes;

      // Populate checklist
      todo.checklist.forEach((item) => {
        this.renderChecklistItem(item);
      });
    } else {
      // Create mode
      modalTitle.textContent = "Add Todo";
      this.editingTodoId = null;
      priorityInput.value = "medium";
    }

    this.todoModal.classList.add("active");
    titleInput.focus();
  }

  /**
   * Close todo modal
   */
  closeTodoModal() {
    this.todoModal.classList.remove("active");
    this.todoForm.reset();
    this.editingTodoId = null;
    document.getElementById("checklistItems").innerHTML = "";
  }

  /**
   * Handle todo creation/update
   * @param {Event} e
   */
  handleCreateTodo(e) {
    e.preventDefault();

    const title = document.getElementById("todoTitle").value.trim();
    const description = document.getElementById("todoDescription").value.trim();
    const dueDate = document.getElementById("todoDueDate").value;
    const priority = document.getElementById("todoPriority").value;
    const notes = document.getElementById("todoNotes").value.trim();

    // Collect checklist
    const checklistInputs = document.querySelectorAll(
      '#checklistItems .checklist-item input[type="text"]',
    );
    const checklist = Array.from(checklistInputs)
      .map((input) => {
        const checkbox = input
          .closest(".checklist-item")
          ?.querySelector('input[type="checkbox"]');

        return {
          text: input.value.trim(),
          done: checkbox ? checkbox.checked : false,
        };
      })
      .filter((item) => item.text !== "");

    if (!title) {
      alert("Please enter a title");
      return;
    }

    try {
      if (this.editingTodoId) {
        // Update existing todo
        TodoApp.updateTodo(this.currentProjectId, this.editingTodoId, {
          title,
          description,
          dueDate: dueDate || null,
          priority,
          notes,
          checklist,
        });
      } else {
        // Create new todo
        TodoApp.addTodo(this.currentProjectId, {
          title,
          description,
          dueDate: dueDate || null,
          priority,
          notes,
          checklist,
        });
      }

      // Re-render and close
      const project = TodoApp.getProjectById(this.currentProjectId);
      this.renderTodos(project.todos);
      this.closeTodoModal();
    } catch (error) {
      alert(`Error: ${error.message}`);
    }
  }

  /**
   * Handle todo completion toggle
   * @param {string} todoId
   */
  handleToggleTodo(todoId) {
    try {
      TodoApp.toggleTodoComplete(this.currentProjectId, todoId);
      const project = TodoApp.getProjectById(this.currentProjectId);
      this.renderTodos(project.todos);
    } catch (error) {
      alert(`Error: ${error.message}`);
    }
  }

  /**
   * Handle todo deletion
   * @param {string} todoId
   */
  handleDeleteTodo(todoId) {
    const todo = TodoApp.getTodo(this.currentProjectId, todoId);

    if (confirm(`Delete "${todo.title}"?`)) {
      try {
        TodoApp.deleteTodo(this.currentProjectId, todoId);
        const project = TodoApp.getProjectById(this.currentProjectId);
        this.renderTodos(project.todos);
      } catch (error) {
        alert(`Error: ${error.message}`);
      }
    }
  }

  // ========== CHECKLIST MANAGEMENT ==========

  /**
   * Render a checklist item in the form
   * @param {Object} item
   */
  renderChecklistItem(item) {
    const container = document.getElementById("checklistItems");
    const div = document.createElement("div");
    div.className = "checklist-item";
    div.innerHTML = `
            <input type="checkbox" ${item.done ? "checked" : ""}>
            <input type="text" value="${this.escapeHtml(item.text || "")}" placeholder="Checklist item">
            <button type="button" class="delete-item-btn">✕</button>
        `;

    div.querySelector(".delete-item-btn").addEventListener("click", (e) => {
      e.preventDefault();
      div.remove();
    });

    container.appendChild(div);
  }

  /**
   * Add empty checklist input
   */
  addChecklistInput() {
    this.renderChecklistItem({ text: "", done: false });
  }

  // ========== TODO DETAILS VIEW ==========

  /**
   * Show detailed view of a todo
   * @param {string} todoId
   *
   * Q: Kyun separate details modal?
   * A: Zyada information dikhana hai, modal mein render karna clean hai
   */
  showTodoDetails(todoId) {
    const todo = TodoApp.getTodo(this.currentProjectId, todoId);

    if (!todo) {
      alert("Todo not found");
      return;
    }

    this.currentTodoId = todoId;
    const detailsContent = document.getElementById("detailsContent");

    // Build details HTML
    let html = '<div class="details-view">';

    // Title and status
    html += `
            <div class="detail-section">
                <h4>Title</h4>
                <div class="detail-content">
                    <strong>${this.escapeHtml(todo.title)}</strong>
                    ${todo.completed ? '<span style="margin-left: 10px; color: #27ae60;">✓ Completed</span>' : ""}
                </div>
            </div>
        `;

    // Description
    if (todo.description) {
      html += `
                <div class="detail-section">
                    <h4>Description</h4>
                    <div class="detail-content">${this.escapeHtml(todo.description)}</div>
                </div>
            `;
    }

    // Due Date
    if (todo.dueDate) {
      html += `
                <div class="detail-section">
                    <h4>Due Date</h4>
                    <div class="detail-content">${formatDate(todo.dueDate)}</div>
                </div>
            `;
    }

    // Priority
    html += `
            <div class="detail-section">
                <h4>Priority</h4>
                <div class="detail-content">
                    <span class="priority-badge ${todo.priority}">${todo.priority.toUpperCase()}</span>
                </div>
            </div>
        `;

    // Notes
    if (todo.notes) {
      html += `
                <div class="detail-section">
                    <h4>Notes</h4>
                    <div class="detail-content">${this.escapeHtml(todo.notes)}</div>
                </div>
            `;
    }

    // Checklist
    if (todo.checklist.length > 0) {
      html += `
                <div class="detail-section">
                    <h4>Checklist (${todo.checklist.filter((ci) => ci.done).length}/${todo.checklist.length})</h4>
                    <ul class="checklist-view">
            `;

      todo.checklist.forEach((item, index) => {
        html += `
                    <li>
                        <input type="checkbox" ${item.done ? "checked" : ""} 
                               data-index="${index}">
                        <span>${this.escapeHtml(item.text)}</span>
                    </li>
                `;
      });

      html += `
                    </ul>
                </div>
            `;
    }

    // Timestamps
    html += `
            <div class="detail-section">
                <h4>Timestamps</h4>
                <div class="detail-content">
                    <div>Created: ${formatDate(todo.createdAt)}</div>
                    <div>Last Updated: ${formatDate(todo.updatedAt)}</div>
                    ${todo.completedAt ? `<div>Completed: ${formatDate(todo.completedAt)}</div>` : ""}
                </div>
            </div>
        `;

    // Action buttons
    html += `
            <div class="details-actions">
                <button class="btn btn-primary edit-details-btn">✏️ Edit</button>
                <button class="btn btn-secondary delete-details-btn">🗑️ Delete</button>
            </div>
        `;

    html += "</div>";

    detailsContent.innerHTML = html;

    // Setup checklist toggles in details
    detailsContent
      .querySelectorAll('.checklist-view input[type="checkbox"]')
      .forEach((checkbox) => {
        checkbox.addEventListener("change", (e) => {
          const index = parseInt(e.target.dataset.index);
          this.handleChecklistToggle(index);
        });
      });

    // Setup action buttons
    detailsContent
      .querySelector(".edit-details-btn")
      .addEventListener("click", () => {
        this.closeDetailsModal();
        this.openTodoModal(todoId);
      });

    detailsContent
      .querySelector(".delete-details-btn")
      .addEventListener("click", () => {
        this.closeDetailsModal();
        this.handleDeleteTodo(todoId);
      });

    this.detailsModal.classList.add("active");
  }

  /**
   * Handle checklist item toggle in details view
   * @param {number} index
   */
  handleChecklistToggle(index) {
    const todo = TodoApp.getTodo(this.currentProjectId, this.currentTodoId);

    if (todo && todo.checklist[index]) {
      todo.checklist[index].done = !todo.checklist[index].done;
      TodoApp.updateTodo(this.currentProjectId, this.currentTodoId, {
        checklist: todo.checklist,
      });

      // Refresh details view
      this.showTodoDetails(this.currentTodoId);

      // Refresh todos list
      const project = TodoApp.getProjectById(this.currentProjectId);
      this.renderTodos(project.todos);
    }
  }

  /**
   * Close details modal
   */
  closeDetailsModal() {
    this.detailsModal.classList.remove("active");
    this.currentTodoId = null;
  }

  // ========== HELPER METHODS ==========

  /**
   * Close all modals
   */
  closeAllModals() {
    this.closeProjectModal();
    this.closeTodoModal();
    this.closeDetailsModal();
  }

  /**
   * Escape HTML special characters
   * Prevents XSS attacks
   *
   * Q: Kyun escape?
   * A: Agar user "<script>" type kare to execute nahi hona chahiye
   *
   * @param {string} text
   * @returns {string}
   */
  escapeHtml(text) {
    if (text === null || text === undefined) {
      return "";
    }

    const map = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return String(text).replace(/[&<>"']/g, (m) => map[m]);
  }
}

export default DOMHandler;
