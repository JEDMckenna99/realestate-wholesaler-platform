#!/usr/bin/env python3
"""
Setup script for Real Estate Wholesaler Platform
Run this script to set up the development environment
"""

import os
import subprocess
import sys
from pathlib import Path

def run_command(command, cwd=None, description=""):
    """Run a shell command and handle errors"""
    print(f"\n{'='*50}")
    print(f"🔧 {description}")
    print(f"{'='*50}")
    print(f"Running: {command}")
    
    try:
        result = subprocess.run(
            command, 
            shell=True, 
            cwd=cwd, 
            check=True,
            capture_output=False
        )
        print(f"✅ {description} completed successfully!")
        return result
    except subprocess.CalledProcessError as e:
        print(f"❌ Error: {description} failed!")
        print(f"Command: {command}")
        print(f"Exit code: {e.returncode}")
        return None

def check_requirements():
    """Check if required tools are installed"""
    print("🔍 Checking requirements...")
    
    requirements = {
        'python': 'python --version',
        'pip': 'pip --version',
        'node': 'node --version',
        'npm': 'npm --version'
    }
    
    missing = []
    for tool, command in requirements.items():
        try:
            subprocess.run(command, shell=True, check=True, capture_output=True)
            print(f"✅ {tool} is installed")
        except subprocess.CalledProcessError:
            print(f"❌ {tool} is not installed")
            missing.append(tool)
    
    if missing:
        print(f"\n❌ Missing requirements: {', '.join(missing)}")
        print("Please install the missing tools and try again.")
        return False
    
    return True

def setup_backend():
    """Set up Django backend"""
    backend_dir = Path("backend")
    
    # Create virtual environment
    venv_command = "python -m venv venv"
    if not run_command(venv_command, cwd=backend_dir, description="Creating virtual environment"):
        return False
    
    # Determine activation script based on OS
    if os.name == 'nt':  # Windows
        activate_script = "venv\\Scripts\\activate"
        pip_command = f"{activate_script} && pip install -r requirements.txt"
    else:  # Unix/Linux/MacOS
        activate_script = "source venv/bin/activate"
        pip_command = f"{activate_script} && pip install -r requirements.txt"
    
    # Install Python dependencies
    if not run_command(pip_command, cwd=backend_dir, description="Installing Python dependencies"):
        return False
    
    # Run migrations
    migrate_command = f"{activate_script} && python manage.py makemigrations"
    if not run_command(migrate_command, cwd=backend_dir, description="Creating database migrations"):
        return False
    
    migrate_command = f"{activate_script} && python manage.py migrate"
    if not run_command(migrate_command, cwd=backend_dir, description="Running database migrations"):
        return False
    
    # Collect static files
    collectstatic_command = f"{activate_script} && python manage.py collectstatic --noinput"
    if not run_command(collectstatic_command, cwd=backend_dir, description="Collecting static files"):
        return False
    
    return True

def setup_frontend():
    """Set up React frontend"""
    frontend_dir = Path("frontend")
    
    # Install Node.js dependencies
    if not run_command("npm install", cwd=frontend_dir, description="Installing Node.js dependencies"):
        return False
    
    # Build frontend for production
    if not run_command("npm run build", cwd=frontend_dir, description="Building frontend for production"):
        return False
    
    return True

def create_env_file():
    """Create environment file from template"""
    backend_dir = Path("backend")
    env_example = backend_dir / "env.example"
    env_file = backend_dir / ".env"
    
    if env_example.exists() and not env_file.exists():
        print("📝 Creating .env file from template...")
        with open(env_example, 'r') as f:
            content = f.read()
        
        with open(env_file, 'w') as f:
            f.write(content)
        
        print("✅ Created .env file")
        print("⚠️  Please update the .env file with your actual configuration values!")
    else:
        print("ℹ️  .env file already exists or template not found")

def main():
    """Main setup function"""
    print("🚀 Real Estate Wholesaler Platform Setup")
    print("="*50)
    
    # Check requirements
    if not check_requirements():
        sys.exit(1)
    
    # Create environment file
    create_env_file()
    
    # Set up backend
    print("\n🔧 Setting up Django backend...")
    if not setup_backend():
        print("❌ Backend setup failed!")
        sys.exit(1)
    
    # Set up frontend
    print("\n🔧 Setting up React frontend...")
    if not setup_frontend():
        print("❌ Frontend setup failed!")
        sys.exit(1)
    
    print("\n" + "="*50)
    print("🎉 Setup completed successfully!")
    print("="*50)
    print("\n📋 Next steps:")
    print("1. Update backend/.env with your configuration")
    print("2. Create a superuser: cd backend && python manage.py createsuperuser")
    print("3. Start development server: cd backend && python manage.py runserver")
    print("4. In another terminal, start frontend: cd frontend && npm start")
    print("\n🌐 Access the application:")
    print("- Frontend: http://localhost:3000")
    print("- Backend API: http://localhost:8000/api/")
    print("- Admin Panel: http://localhost:8000/admin/")

if __name__ == "__main__":
    main()