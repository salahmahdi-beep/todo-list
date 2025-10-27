# To-Do List Web Application

⋆｡°✩ A modern, feature-rich task management application with multiple theme modes ✩°｡⋆

![Python](https://img.shields.io/badge/Python-3.8+-blue.svg)
![Flask](https://img.shields.io/badge/Flask-3.0.0-green.svg)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3.2-purple.svg)
![License](https://img.shields.io/badge/License-MIT-yellow.svg)

## 🎯 Overview

A comprehensive To-Do List web application built with Flask, SQLAlchemy, and Bootstrap 5. Features include task management, custom task types, priority levels, multiple theme modes (Light, Dark, and Eye-Comfort), and a beautiful, responsive interface.

## ✨ Features

### Core Functionality
- ✅ **Add Tasks** - Create tasks with title, description, type, priority, date, and time
- ✏️ **Edit Tasks** - Update any task detail at any time
- 🗑️ **Delete Tasks** - Remove tasks with confirmation
- ✔️ **Mark Complete** - Toggle task completion status with animations
- 🔍 **Filter Tasks** - View all, pending, completed, or high-priority tasks
- 📊 **Statistics Dashboard** - Real-time task statistics and progress tracking

### Task Type Management
- ➕ **Add Custom Types** - Create new categories (e.g., University, Projects, Coding, Fitness)
- ✏️ **Edit Types** - Rename and change colors/icons
- 🎨 **Color Coding** - Assign custom colors to each task type
- 🔄 **Change Task Types** - Easily switch task categories
- ❌ **Delete Custom Types** - Remove user-created categories (default types protected)

### Theme Modes
- 🌞 **Light Mode** - Clean, simple layout for daytime usage
- 🌙 **Dark Mode** - Modern dark UI to reduce eye strain at night
- 👁️ **Eye-Comfort Mode** - Soft, warm colors to reduce eye fatigue during long sessions
  - Perfect for students and developers working extended hours
  - Reduces blue light exposure
  - Warm color palette with soft contrasts

### Additional Features
- 💾 **Auto-Save** - All tasks saved to SQLite database
- 🎨 **Smooth Animations** - Beautiful AOS animations throughout
- 📱 **Responsive Design** - Works perfectly on mobile, tablet, and desktop
- 🔔 **Smart Notifications** - SweetAlert2 for elegant user feedback
- 🎯 **Priority System** - Low, Medium, and High priority levels

## 🛠️ Technologies Used

### Backend
- **Python 3.8+**
- **Flask 3.0.0** - Web framework
- **SQLAlchemy** - Database ORM
- **SQLite** - Database storage

### Frontend
- **HTML5**
- **CSS3** - Custom styling with CSS variables for theming
- **JavaScript (ES6+)** - Modern async/await patterns
- **Bootstrap 5.3.2** - Responsive framework
- **Font Awesome 6.4.2** - Icons
- **AOS 2.3.1** - Scroll animations
- **SweetAlert2** - Beautiful alerts

## 📦 Installation

### Prerequisites
- Python 3.8 or higher
- pip (Python package manager)

### Step 1: Clone or Download
Download the project files to your local machine.

### Step 2: Install Dependencies
```bash
# Navigate to project directory
cd todo-app

# Install Python packages
pip install -r requirements.txt
```

### Step 3: Run the Application
```bash
# Run the Flask application
python app.py
```

### Step 4: Access the Application
Open your web browser and go to:
```
http://localhost:5000
```

## 📖 Usage Guide

### Getting Started
1. **Landing Page** - Click "Start Now" to access the dashboard
2. **Add Your First Task** - Click the "Add Task" button in the navbar
3. **Fill Task Details**:
   - Enter a title (required)
   - Add description (optional)
   - Select task type
   - Set priority level
   - Choose date and time (optional)
4. **Save Task** - Click "Save Task" to create

### Managing Tasks
- **Complete Task** - Click the ✓ button on any task card
- **Edit Task** - Click the ✏️ button to modify task details
- **Delete Task** - Click the 🗑️ button to remove (requires confirmation)
- **Filter Tasks** - Use the filter buttons to view specific task groups

### Customizing Task Types
1. Click the ⚙️ (settings) button in the navbar
2. **Add New Type**:
   - Enter type name
   - Pick a color
   - Choose an icon
   - Click the + button
3. **Delete Type**:
   - Click the trash icon next to any custom type
   - Default types (Study, Work, Personal, etc.) cannot be deleted

### Switching Themes
Click any of the three theme buttons in the navbar:
- ☀️ **Sun icon** - Light Mode
- 🌙 **Moon icon** - Dark Mode
- 👁️ **Eye icon** - Eye-Comfort Mode

Your theme preference is automatically saved and will persist across sessions.

## 🎨 Theme Details

### Light Mode
- Clean white backgrounds
- High contrast for clarity
- Perfect for bright environments

### Dark Mode
- Deep blue/navy color scheme
- Reduced screen brightness
- Ideal for low-light conditions

### Eye-Comfort Mode (Recommended for Extended Use)
- Warm beige/cream backgrounds
- Reduced blue light
- Soft, muted colors
- Lower contrast to reduce eye strain
- Earth-tone palette
- **Best for**: Long study sessions, coding, late-night work

## 📊 Database Structure

### Tasks Table
- `id` - Primary key
- `title` - Task title (required)
- `description` - Task description (optional)
- `task_type` - Category (default: Personal)
- `priority` - Low/Medium/High (default: Medium)
- `date` - Scheduled date (optional)
- `time` - Scheduled time (optional)
- `completed` - Boolean status (default: False)
- `created_at` - Timestamp

### TaskTypes Table
- `id` - Primary key
- `name` - Type name (unique)
- `color` - Hex color code
- `icon` - Font Awesome icon class
- `is_default` - Boolean (default types cannot be deleted)

## 🔌 API Endpoints

### Tasks
- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/<id>` - Update task
- `DELETE /api/tasks/<id>` - Delete task

### Task Types
- `GET /api/task-types` - Get all task types
- `POST /api/task-types` - Create new task type
- `PUT /api/task-types/<id>` - Update task type
- `DELETE /api/task-types/<id>` - Delete task type

## 📁 Project Structure

```
todo-app/
├── app.py                 # Flask application & API
├── requirements.txt       # Python dependencies
├── tasks.db              # SQLite database (auto-created)
├── static/
│   ├── css/
│   │   ├── landing.css   # Landing page styles
│   │   └── dashboard.css # Dashboard styles with themes
│   └── js/
│       └── dashboard.js  # Dashboard functionality
└── templates/
    ├── landing.html      # Welcome/landing page
    └── dashboard.html    # Main task dashboard
```

## 🎯 Key Features Explained

### Auto-Save
All changes are instantly saved to the SQLite database. No manual save needed!

### Smart Task Types
- 7 default types included (Study, Work, Personal, Health, Shopping, Finance, Others)
- Create unlimited custom types
- Each type has unique color and icon
- Color-coded task cards for easy identification

### Priority System
- **High** - Red badge, for urgent tasks
- **Medium** - Yellow badge, for normal tasks
- **Low** - Green badge, for less urgent tasks

### Task Statistics
Real-time dashboard showing:
- Total tasks count
- Pending tasks
- Completed tasks
- Progress percentage

### Responsive Design
Optimized for all screen sizes:
- **Desktop** - Full multi-column layout
- **Tablet** - Two-column layout
- **Mobile** - Single-column layout with touch-friendly buttons

## 🔒 Security Features
- SQL injection protection via SQLAlchemy ORM
- XSS protection with HTML escaping
- CSRF protection (Flask built-in)

## 🚀 Future Enhancements (Possible)
- User authentication system
- Task sharing and collaboration
- Recurring tasks
- Task reminders and notifications
- Export tasks (CSV, PDF)
- Task search functionality
- Drag-and-drop task reordering
- Calendar view integration
- Mobile app (React Native/Flutter)

## 👥 Credits

**Designed & Developed by:**
- **Salah Mahdi Qasem Saeed**
- **Albaraa Nasr Abdullah**

**Academic Details:**
- B.Sc Information Technology, 2nd Year
- GYP College, MGM University

## 📄 License

This project is open source and available for educational purposes.

## 🤝 Contributing

This is an academic project. Suggestions and improvements are welcome!

## 📞 Support

For issues or questions, please contact the developers through your institution.

---

**Made with ❤️ by Salah Mahdi Qasem Saeed  IT Students at MGM University**

## 🎓 Learning Outcomes

This project demonstrates proficiency in:
- Full-stack web development
- RESTful API design
- Database design and ORM
- Responsive UI/UX design
- JavaScript async programming
- Theme implementation with CSS variables
- Modern web development best practices

---

**Organize • Focus • Achieve** ✨
