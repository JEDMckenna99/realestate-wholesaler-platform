#!/usr/bin/env python
"""Build frontend and deploy to Heroku"""

import subprocess
import sys
import os
from pathlib import Path

def run_command(cmd, description):
    """Run a command and handle errors"""
    print(f"🔧 {description}...")
    try:
        result = subprocess.run(cmd, shell=True, check=True, capture_output=True, text=True)
        print(f"✅ {description} completed")
        if result.stdout:
            print(f"   Output: {result.stdout.strip()}")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ {description} failed")
        print(f"   Error: {e.stderr}")
        return False

def build_and_deploy():
    print("🚀 BUILDING FRONTEND AND DEPLOYING TO HEROKU")
    print("=" * 60)
    
    # Step 1: Build the frontend
    os.chdir("frontend")
    if not run_command("npm run build", "Building React frontend"):
        return False
    
    os.chdir("..")
    
    # Step 2: Copy build files to Django staticfiles
    print("📁 Copying build files...")
    frontend_build = Path("frontend/build")
    backend_staticfiles = Path("backend/staticfiles")
    
    # Ensure staticfiles directory exists
    backend_staticfiles.mkdir(exist_ok=True)
    
    # Copy key files
    files_to_copy = ["favicon.ico", "favicon.svg", "manifest.json", "logo-rei-central.svg", "placeholder-house.svg"]
    for file_name in files_to_copy:
        src = frontend_build / file_name
        dest = backend_staticfiles / file_name
        if src.exists():
            import shutil
            shutil.copy2(src, dest)
            print(f"   ✅ Copied {file_name}")
    
    # Step 3: Git operations
    if not run_command("git add .", "Staging changes"):
        return False
    
    if not run_command('git commit -m "Fix blank page: Update static files and settings"', "Committing changes"):
        print("   ℹ️ No changes to commit or commit failed")
    
    # Step 4: Deploy to Heroku
    if not run_command("git push heroku master", "Deploying to Heroku"):
        return False
    
    print("\n🎉 BUILD AND DEPLOY COMPLETED!")
    print("🔗 Check your app at: https://realestate-wholesaler-platform-aa6d939fd8f0.herokuapp.com/")
    
    return True

if __name__ == '__main__':
    success = build_and_deploy()
    sys.exit(0 if success else 1)
