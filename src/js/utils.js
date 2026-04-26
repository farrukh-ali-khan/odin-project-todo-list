/**
 * Utils Module
 * ============
 * Helper functions used across the app
 */

import { format, parseISO } from "date-fns";

/**
 * Generate unique ID
 * Using timestamp + random string
 *
 * Q: Kyun unique ID?
 * A: Har todo/project ko identify karna padta hai
 * Q: Kyun Date.now()?
 * A: Har time different hoga, collision unlikely hai
 *
 * @returns {string}
 */
export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
  // Alternative: ya npm install uuid lagao
}

/**
 * Get current date in ISO format (YYYY-MM-DD)
 * @returns {string}
 */
export function getCurrentDate() {
  return new Date().toISOString().split("T")[0];
}

/**
 * Format date for display
 * @param {string} dateString - ISO date string (YYYY-MM-DD)
 * @returns {string} - Formatted date (e.g., "Jan 15, 2026")
 *
 * Q: Kyun date-fns?
 * A: Vanilla JavaScript mein date formatting complicated hai
 * Q: Kyun try-catch?
 * A: Invalid date ko handle karna zaroori hai
 */
export function formatDate(dateString) {
  if (!dateString) return "No date";

  try {
    const date =
      typeof dateString === "string"
        ? parseISO(dateString)
        : new Date(dateString);

    return format(date, "MMM dd, yyyy");
  } catch (error) {
    console.error("Error formatting date:", error);
    return "Invalid date";
  }
}

/**
 * Check if date is overdue
 * @param {string} dateString - ISO date string
 * @returns {boolean}
 */
export function isOverdue(dateString) {
  if (!dateString) return false;

  try {
    const date = parseISO(dateString);
    return (
      date < new Date() && new Date().toDateString() !== date.toDateString()
    );
  } catch (error) {
    return false;
  }
}

/**
 * Check if date is today
 * @param {string} dateString - ISO date string
 * @returns {boolean}
 */
export function isToday(dateString) {
  if (!dateString) return false;

  try {
    const date = parseISO(dateString);
    return date.toDateString() === new Date().toDateString();
  } catch (error) {
    return false;
  }
}

/**
 * Get relative time string
 * @param {string} dateString - ISO date string
 * @returns {string} - e.g., "Today", "Tomorrow", "in 3 days"
 */
export function getRelativeTime(dateString) {
  if (!dateString) return "";

  try {
    const date = parseISO(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return "Tomorrow";
    } else if (date < today) {
      return "Overdue";
    } else {
      const days = Math.ceil((date - today) / (1000 * 60 * 60 * 24));
      return `in ${days} days`;
    }
  } catch (error) {
    return "";
  }
}

/**
 * Debounce function
 * Useful for input events
 *
 * Q: Kyun debounce?
 * A: User typing karte waqt baar baar event fire hoti hai
 * Debounce se sirf final action execute hota hai
 *
 * @param {Function} func
 * @param {number} delay
 * @returns {Function}
 */
export function debounce(func, delay = 300) {
  let timeoutId;

  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      func.apply(this, args);
    }, delay);
  };
}

/**
 * Throttle function
 * Limit function execution frequency
 *
 * @param {Function} func
 * @param {number} limit
 * @returns {Function}
 */
export function throttle(func, limit = 1000) {
  let inThrottle;

  return function (...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * Sort todos by priority
 * @param {Array} todos
 * @returns {Array}
 */
export function sortByPriority(todos) {
  const priorityOrder = { high: 1, medium: 2, low: 3 };
  return [...todos].sort(
    (a, b) => priorityOrder[a.priority] - priorityOrder[b.priority],
  );
}

/**
 * Sort todos by due date
 * @param {Array} todos
 * @returns {Array}
 */
export function sortByDueDate(todos) {
  return [...todos].sort((a, b) => {
    if (!a.dueDate) return 1;
    if (!b.dueDate) return -1;
    return new Date(a.dueDate) - new Date(b.dueDate);
  });
}

/**
 * Filter todos by status
 * @param {Array} todos
 * @param {string} status - 'all', 'completed', 'pending'
 * @returns {Array}
 */
export function filterTodosByStatus(todos, status = "all") {
  switch (status) {
    case "completed":
      return todos.filter((t) => t.completed);
    case "pending":
      return todos.filter((t) => !t.completed);
    default:
      return todos;
  }
}

/**
 * Search todos
 * @param {Array} todos
 * @param {string} query
 * @returns {Array}
 */
export function searchTodos(todos, query) {
  const lowerQuery = query.toLowerCase();
  return todos.filter(
    (todo) =>
      todo.title.toLowerCase().includes(lowerQuery) ||
      todo.description.toLowerCase().includes(lowerQuery) ||
      todo.notes.toLowerCase().includes(lowerQuery),
  );
}
