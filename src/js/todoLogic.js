/**
 * TodoApp Class
 * =============
 * Core business logic for managing projects and todos
 * Handles all CRUD operations (Create, Read, Update, Delete)
 */

import StorageManager from "./storageManager.js";
import { generateId, getCurrentDate } from "./utils.js";

class TodoApp {
  constructor() {
    // Initialize with empty projects array
    this.projects = [];

    // Load data from localStorage if exists
    this.loadFromStorage();
  }

  // ========== PROJECT OPERATIONS ==========

  /**
   * Create a new project
   * @param {string} name - Project name
   * @returns {Object} - The created project
   *
   * Q: Kyun unique ID?
   * A: Later jab update/delete karni ho to identify karna padta hai
   */
  createProject(name) {
    // Input validation
    if (!name || name.trim() === "") {
      throw new Error("Project name cannot be empty");
    }

    const trimmedName = name.trim();

    if (
      this.projects.some(
        (project) => project.name.toLowerCase() === trimmedName.toLowerCase(),
      )
    ) {
      throw new Error("A project with this name already exists");
    }

    const project = {
      id: generateId(),
      name: trimmedName,
      todos: [],
      createdAt: getCurrentDate(),
      updatedAt: getCurrentDate(),
    };

    this.projects.push(project);
    this.saveToStorage();

    console.log(`✅ Project created: "${project.name}"`);
    return project;
  }

  /**
   * Get all projects
   * @returns {Array}
   */
  getProjects() {
    return this.projects;
  }

  /**
   * Get a specific project by ID
   * @param {string} projectId
   * @returns {Object|null}
   */
  getProjectById(projectId) {
    return this.projects.find((p) => p.id === projectId) || null;
  }

  /**
   * Update project name
   * @param {string} projectId
   * @param {string} newName
   * @returns {Object}
   */
  updateProject(projectId, newName) {
    const project = this.getProjectById(projectId);

    if (!project) {
      throw new Error("Project not found");
    }

    const trimmedName = newName.trim();

    if (!trimmedName) {
      throw new Error("Project name cannot be empty");
    }

    if (
      this.projects.some(
        (existingProject) =>
          existingProject.id !== projectId &&
          existingProject.name.toLowerCase() === trimmedName.toLowerCase(),
      )
    ) {
      throw new Error("A project with this name already exists");
    }

    project.name = trimmedName;
    project.updatedAt = getCurrentDate();
    this.saveToStorage();

    return project;
  }

  /**
   * Delete a project
   * @param {string} projectId
   *
   * Q: Kyun warning confirm?
   * A: Project delete karte waqt all todos bhi delete ho jaate hain
   */
  deleteProject(projectId) {
    const projectIndex = this.projects.findIndex((p) => p.id === projectId);

    if (projectIndex === -1) {
      throw new Error("Project not found");
    }

    const project = this.projects[projectIndex];
    const todoCount = project.todos.length;

    // Remove project from array
    this.projects.splice(projectIndex, 1);
    this.saveToStorage();

    console.log(
      `✅ Project deleted: "${project.name}" (${todoCount} todos removed)`,
    );
    return project;
  }

  // ========== TODO OPERATIONS ==========

  /**
   * Add a todo to a project
   * @param {string} projectId
   * @param {Object} todoData - { title, description, dueDate, priority, notes, checklist }
   * @returns {Object} - The created todo
   *
   * Q: Kyun checklist array banani?
   * A: Alag alag items ko track karna asan ho jaata hai
   */
  addTodo(projectId, todoData) {
    const project = this.getProjectById(projectId);

    if (!project) {
      throw new Error("Project not found");
    }

    // Validate required fields
    if (!todoData.title || todoData.title.trim() === "") {
      throw new Error("Todo title is required");
    }

    const todo = {
      id: generateId(),
      title: todoData.title.trim(),
      description: todoData.description || "",
      dueDate: todoData.dueDate || null,
      priority: todoData.priority || "medium", // low, medium, high
      notes: todoData.notes || "",
      checklist: todoData.checklist || [],
      completed: false,
      completedAt: null,
      createdAt: getCurrentDate(),
      updatedAt: getCurrentDate(),
    };

    project.todos.push(todo);
    project.updatedAt = getCurrentDate();
    this.saveToStorage();

    console.log(`✅ Todo added: "${todo.title}"`);
    return todo;
  }

  /**
   * Get all todos from a project
   * @param {string} projectId
   * @returns {Array}
   */
  getTodosForProject(projectId) {
    const project = this.getProjectById(projectId);

    if (!project) {
      throw new Error("Project not found");
    }

    return project.todos;
  }

  /**
   * Get a specific todo
   * @param {string} projectId
   * @param {string} todoId
   * @returns {Object|null}
   */
  getTodo(projectId, todoId) {
    const project = this.getProjectById(projectId);

    if (!project) {
      throw new Error("Project not found");
    }

    return project.todos.find((t) => t.id === todoId) || null;
  }

  /**
   * Update a todo
   * @param {string} projectId
   * @param {string} todoId
   * @param {Object} updates - Partial updates
   * @returns {Object} - Updated todo
   *
   * Q: Kyun Object.assign?
   * A: Sirf provided fields update ho, baki unchanged rahe
   */
  updateTodo(projectId, todoId, updates) {
    const project = this.getProjectById(projectId);

    if (!project) {
      throw new Error("Project not found");
    }

    const todo = project.todos.find((t) => t.id === todoId);

    if (!todo) {
      throw new Error("Todo not found");
    }

    // Merge updates with existing todo
    Object.assign(todo, updates, {
      updatedAt: getCurrentDate(),
    });

    project.updatedAt = getCurrentDate();
    this.saveToStorage();

    console.log(`✅ Todo updated: "${todo.title}"`);
    return todo;
  }

  /**
   * Mark todo as completed/incomplete
   * @param {string} projectId
   * @param {string} todoId
   * @returns {Object} - Updated todo
   */
  toggleTodoComplete(projectId, todoId) {
    const todo = this.getTodo(projectId, todoId);

    if (!todo) {
      throw new Error("Todo not found");
    }

    todo.completed = !todo.completed;
    todo.completedAt = todo.completed ? getCurrentDate() : null;
    todo.updatedAt = getCurrentDate();

    this.saveToStorage();

    console.log(
      `✅ Todo ${todo.completed ? "completed" : "incomplete"}: "${todo.title}"`,
    );
    return todo;
  }

  /**
   * Delete a todo
   * @param {string} projectId
   * @param {string} todoId
   * @returns {Object} - Deleted todo
   */
  deleteTodo(projectId, todoId) {
    const project = this.getProjectById(projectId);

    if (!project) {
      throw new Error("Project not found");
    }

    const todoIndex = project.todos.findIndex((t) => t.id === todoId);

    if (todoIndex === -1) {
      throw new Error("Todo not found");
    }

    const deletedTodo = project.todos[todoIndex];
    project.todos.splice(todoIndex, 1);
    project.updatedAt = getCurrentDate();
    this.saveToStorage();

    console.log(`✅ Todo deleted: "${deletedTodo.title}"`);
    return deletedTodo;
  }

  // ========== CHECKLIST OPERATIONS ==========

  /**
   * Add item to todo's checklist
   * @param {string} projectId
   * @param {string} todoId
   * @param {string} item - Checklist item text
   * @returns {Array} - Updated checklist
   */
  addChecklistItem(projectId, todoId, item) {
    const todo = this.getTodo(projectId, todoId);

    if (!todo) {
      throw new Error("Todo not found");
    }

    const checklistItem = {
      id: generateId(),
      text: item.trim(),
      done: false,
      createdAt: getCurrentDate(),
    };

    todo.checklist.push(checklistItem);
    todo.updatedAt = getCurrentDate();
    this.saveToStorage();

    return todo.checklist;
  }

  /**
   * Toggle checklist item completion
   * @param {string} projectId
   * @param {string} todoId
   * @param {string} itemId
   * @returns {Object} - Updated checklist item
   */
  toggleChecklistItem(projectId, todoId, itemId) {
    const todo = this.getTodo(projectId, todoId);

    if (!todo) {
      throw new Error("Todo not found");
    }

    const item = todo.checklist.find((ci) => ci.id === itemId);

    if (!item) {
      throw new Error("Checklist item not found");
    }

    item.done = !item.done;
    todo.updatedAt = getCurrentDate();
    this.saveToStorage();

    return item;
  }

  /**
   * Delete checklist item
   * @param {string} projectId
   * @param {string} todoId
   * @param {string} itemId
   * @returns {Array} - Updated checklist
   */
  deleteChecklistItem(projectId, todoId, itemId) {
    const todo = this.getTodo(projectId, todoId);

    if (!todo) {
      throw new Error("Todo not found");
    }

    const itemIndex = todo.checklist.findIndex((ci) => ci.id === itemId);

    if (itemIndex === -1) {
      throw new Error("Checklist item not found");
    }

    todo.checklist.splice(itemIndex, 1);
    todo.updatedAt = getCurrentDate();
    this.saveToStorage();

    return todo.checklist;
  }

  // ========== STATISTICS ==========

  /**
   * Get project statistics
   * @param {string} projectId
   * @returns {Object}
   */
  getProjectStats(projectId) {
    const project = this.getProjectById(projectId);

    if (!project) {
      throw new Error("Project not found");
    }

    const todos = project.todos;
    const completed = todos.filter((t) => t.completed).length;
    const highPriority = todos.filter((t) => t.priority === "high").length;
    const overdue = todos.filter((t) => {
      if (!t.dueDate || t.completed) return false;
      return new Date(t.dueDate) < new Date();
    }).length;

    return {
      total: todos.length,
      completed,
      pending: todos.length - completed,
      highPriority,
      overdue,
      completionPercentage:
        todos.length > 0 ? Math.round((completed / todos.length) * 100) : 0,
    };
  }

  // ========== STORAGE OPERATIONS ==========

  /**
   * Save app state to localStorage
   *
   * Q: Kyun baar baar save?
   * A: Data lose nahi hona chahiye, har change ke baad save karna zaroori hai
   */
  saveToStorage() {
    const dataToSave = {
      projects: this.projects,
      lastSaved: getCurrentDate(),
    };

    StorageManager.saveData(dataToSave);
  }

  /**
   * Load app state from localStorage
   *
   * Q: Kyun hydrateTodos function?
   * A: localStorage se data string format mein ata hai, methods add karne padenge
   */
  loadFromStorage() {
    const data = StorageManager.loadData();

    if (data && data.projects) {
      this.projects = data.projects;
      console.log(`✅ Loaded ${this.projects.length} projects from storage`);
    } else {
      // Agar pehli baar app open ho raha hai to default project banao
      console.log("📝 First time app load. Creating default project...");
      this.createProject("My Tasks");
    }
  }

  /**
   * Reset all data
   * Warning: This is irreversible!
   */
  resetAllData() {
    if (confirm("Are you sure? This will delete all projects and todos!")) {
      this.projects = [];
      StorageManager.clearData();
      this.createProject("My Tasks");
      console.log("✅ All data reset");
      return true;
    }
    return false;
  }
}

// Export instance
export default new TodoApp();
