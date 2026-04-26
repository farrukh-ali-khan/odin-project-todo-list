# Odin Project Todo List

A modern **Todo List web application** built with **JavaScript, Webpack, HTML, CSS, and localStorage** as part of **The Odin Project JavaScript course**. This project helps users organize daily tasks into separate projects, manage priorities, track due dates, and keep data saved in the browser.

The app is designed around clean separation of concerns: **application logic**, **DOM rendering**, **utility helpers**, and **browser storage** all live in separate modules. It is a strong beginner-to-intermediate example of a **vanilla JavaScript CRUD app** with persistent state.

## Live Project Summary

This project allows users to:

- Create and manage multiple todo projects
- Add, edit, complete, and delete todos
- Set todo title, description, due date, notes, and priority
- Use checklist items inside each todo
- View expanded todo details in a modal
- Persist all project and todo data with `localStorage`
- Automatically load saved data on refresh

## Features

- Default project is created automatically for first-time users
- Multiple project support for better task organization
- Priority-based todo sorting
- Due date formatting with `date-fns`
- Overdue todo highlighting
- Todo completion tracking
- Checklist progress display
- Modal-based create, edit, and detail workflows
- Duplicate project name protection
- Safe HTML escaping for user-entered content
- Responsive single-page layout

## Tech Stack

- HTML5
- CSS3
- JavaScript (ES Modules)
- Webpack
- Webpack Dev Server
- date-fns
- Web Storage API (`localStorage`)

## Project Structure

```text
odin-project-todo-list/
├── index.html
├── package.json
├── webpack.config.js
└── src/
    ├── css/
    │   └── styles.css
    └── js/
        ├── index.js
        ├── domHandler.js
        ├── todoLogic.js
        ├── storageManager.js
        └── utils.js
```

## How It Works

### `todoLogic.js`

Contains the core business logic for:

- creating projects
- adding and updating todos
- deleting projects and todos
- toggling completion state
- updating checklist items
- calculating simple project statistics

### `domHandler.js`

Controls the UI layer:

- renders projects and todos
- opens and closes modals
- handles form submissions
- updates the interface after user actions

### `storageManager.js`

Handles browser persistence with `localStorage`:

- saves app state after every important change
- restores saved projects and todos on app load
- prevents crashes when no saved data exists

### `utils.js`

Provides helper functions for:

- generating IDs
- formatting dates
- checking overdue tasks
- sorting todos by priority

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/farrukh-ali-khan/odin-project-todo-list.git
cd odin-project-todo-list
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm start
```

The app will open in your browser through Webpack Dev Server.

### 4. Create a production build

```bash
npm run build
```

## Available Scripts

- `npm start` runs the development server and opens the app
- `npm run dev` starts Webpack in development mode
- `npm run build` creates a production bundle

## Learning Goals

This project demonstrates practical understanding of:

- object-based data modeling for todos and projects
- modular JavaScript architecture
- DOM manipulation without frameworks
- event-driven UI updates
- localStorage persistence
- reusable utility functions
- bundling assets with Webpack

## Why This Project Matters

Todo list projects are common in frontend learning, but they are valuable because they combine many real-world frontend concepts in one place. This repository goes beyond a basic list and includes **multiple projects, detailed todos, checklist support, due dates, modal forms, and persistent storage**, making it a useful practice project for students building their frontend portfolio.

## SEO-Friendly Keywords

These are naturally relevant to this repository and can help with discoverability in search and GitHub:

- todo list app
- javascript todo list
- vanilla javascript project
- odin project todo list
- localStorage todo app
- webpack javascript app
- frontend CRUD project
- task management app
- beginner JavaScript portfolio project
- multi project todo list

## Suggested GitHub About

Use this in the repository About section:

> A vanilla JavaScript Todo List app built for The Odin Project, featuring multiple projects, due dates, priorities, checklists, and localStorage persistence.

## Suggested GitHub Topics

Use these GitHub topics for better categorization:

`javascript`, `todo-app`, `todo-list`, `the-odin-project`, `webpack`, `localstorage`, `frontend-project`, `vanilla-javascript`, `date-fns`, `task-manager`

## Future Improvements

- Add project rename support in the UI
- Add search and filter controls to the interface
- Add drag-and-drop todo ordering
- Add dark mode or theme customization
- Add unit tests for logic modules
- Add accessibility improvements for keyboard navigation

## Repository

GitHub URL:

`https://github.com/farrukh-ali-khan/odin-project-todo-list`

## License

This project is available for learning and portfolio use. Add a formal license if you want to define reuse permissions clearly.
