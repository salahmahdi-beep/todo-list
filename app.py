from flask import Flask, render_template, request, jsonify, redirect, url_for
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import os

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///tasks.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = 'your-secret-key-here'

db = SQLAlchemy(app)

# Database Models
class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=True)
    task_type = db.Column(db.String(50), nullable=False, default='Personal')
    priority = db.Column(db.String(20), nullable=False, default='Medium')
    date = db.Column(db.String(20), nullable=True)
    time = db.Column(db.String(20), nullable=True)
    completed = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'task_type': self.task_type,
            'priority': self.priority,
            'date': self.date,
            'time': self.time,
            'completed': self.completed,
            'created_at': self.created_at.strftime('%Y-%m-%d %H:%M:%S')
        }

class TaskType(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50), nullable=False, unique=True)
    color = db.Column(db.String(20), nullable=False, default='#6c757d')
    icon = db.Column(db.String(50), nullable=False, default='fa-circle')
    is_default = db.Column(db.Boolean, default=False)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'color': self.color,
            'icon': self.icon,
            'is_default': self.is_default
        }

# Create database tables
with app.app_context():
    db.create_all()
    
    # Add default task types if they don't exist
    default_types = [
        {'name': 'Study', 'color': '#4A90E2', 'icon': 'fa-book', 'is_default': True},
        {'name': 'Work', 'color': '#F39C12', 'icon': 'fa-briefcase', 'is_default': True},
        {'name': 'Personal', 'color': '#9B59B6', 'icon': 'fa-user', 'is_default': True},
        {'name': 'Health', 'color': '#E74C3C', 'icon': 'fa-heartbeat', 'is_default': True},
        {'name': 'Shopping', 'color': '#1ABC9C', 'icon': 'fa-shopping-cart', 'is_default': True},
        {'name': 'Finance', 'color': '#27AE60', 'icon': 'fa-dollar-sign', 'is_default': True},
        {'name': 'Others', 'color': '#95A5A6', 'icon': 'fa-circle', 'is_default': True}
    ]
    
    for type_data in default_types:
        if not TaskType.query.filter_by(name=type_data['name']).first():
            task_type = TaskType(**type_data)
            db.session.add(task_type)
    
    db.session.commit()

# Routes
@app.route('/')
def landing():
    return render_template('landing.html')

@app.route('/dashboard')
def dashboard():
    return render_template('dashboard.html')

# API Endpoints
@app.route('/api/tasks', methods=['GET'])
def get_tasks():
    tasks = Task.query.order_by(Task.created_at.desc()).all()
    return jsonify([task.to_dict() for task in tasks])

@app.route('/api/tasks', methods=['POST'])
def create_task():
    data = request.json
    task = Task(
        title=data['title'],
        description=data.get('description', ''),
        task_type=data.get('task_type', 'Personal'),
        priority=data.get('priority', 'Medium'),
        date=data.get('date', ''),
        time=data.get('time', '')
    )
    db.session.add(task)
    db.session.commit()
    return jsonify(task.to_dict()), 201

@app.route('/api/tasks/<int:task_id>', methods=['PUT'])
def update_task(task_id):
    task = Task.query.get_or_404(task_id)
    data = request.json
    
    task.title = data.get('title', task.title)
    task.description = data.get('description', task.description)
    task.task_type = data.get('task_type', task.task_type)
    task.priority = data.get('priority', task.priority)
    task.date = data.get('date', task.date)
    task.time = data.get('time', task.time)
    task.completed = data.get('completed', task.completed)
    
    db.session.commit()
    return jsonify(task.to_dict())

@app.route('/api/tasks/<int:task_id>', methods=['DELETE'])
def delete_task(task_id):
    task = Task.query.get_or_404(task_id)
    db.session.delete(task)
    db.session.commit()
    return jsonify({'message': 'Task deleted successfully'})

@app.route('/api/task-types', methods=['GET'])
def get_task_types():
    task_types = TaskType.query.all()
    return jsonify([tt.to_dict() for tt in task_types])

@app.route('/api/task-types', methods=['POST'])
def create_task_type():
    data = request.json
    task_type = TaskType(
        name=data['name'],
        color=data.get('color', '#6c757d'),
        icon=data.get('icon', 'fa-circle'),
        is_default=False
    )
    db.session.add(task_type)
    db.session.commit()
    return jsonify(task_type.to_dict()), 201

@app.route('/api/task-types/<int:type_id>', methods=['PUT'])
def update_task_type(type_id):
    task_type = TaskType.query.get_or_404(type_id)
    data = request.json
    
    task_type.name = data.get('name', task_type.name)
    task_type.color = data.get('color', task_type.color)
    task_type.icon = data.get('icon', task_type.icon)
    
    db.session.commit()
    return jsonify(task_type.to_dict())

@app.route('/api/task-types/<int:type_id>', methods=['DELETE'])
def delete_task_type(type_id):
    task_type = TaskType.query.get_or_404(type_id)
    
    if task_type.is_default:
        return jsonify({'error': 'Cannot delete default task type'}), 400
    
    # Update tasks with this type to 'Others'
    tasks = Task.query.filter_by(task_type=task_type.name).all()
    for task in tasks:
        task.task_type = 'Others'
    
    db.session.delete(task_type)
    db.session.commit()
    return jsonify({'message': 'Task type deleted successfully'})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)