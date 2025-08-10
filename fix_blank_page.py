#!/usr/bin/env python
"""Fix the blank page issue by ensuring proper static file setup"""

import os
import shutil
from pathlib import Path

def fix_blank_page():
    print("🔧 FIXING BLANK PAGE ISSUE")
    print("=" * 50)
    
    # Paths
    frontend_build = Path("frontend/build")
    backend_staticfiles = Path("backend/staticfiles")
    backend_templates = Path("backend/templates")
    
    print(f"Frontend build exists: {frontend_build.exists()}")
    print(f"Backend staticfiles exists: {backend_staticfiles.exists()}")
    print(f"Backend templates exists: {backend_templates.exists()}")
    
    # Step 1: Ensure staticfiles directory exists
    backend_staticfiles.mkdir(exist_ok=True)
    print("✅ Staticfiles directory ready")
    
    # Step 2: Copy all frontend build files to staticfiles
    if frontend_build.exists():
        try:
            # Copy static directory
            if (frontend_build / "static").exists():
                static_dest = backend_staticfiles / "static"
                if static_dest.exists():
                    shutil.rmtree(static_dest)
                shutil.copytree(frontend_build / "static", static_dest)
                print("✅ Static files copied")
            
            # Copy individual files (favicon, manifest, etc.)
            for file_path in frontend_build.glob("*"):
                if file_path.is_file():
                    dest_path = backend_staticfiles / file_path.name
                    shutil.copy2(file_path, dest_path)
                    print(f"   📄 Copied {file_path.name}")
            
            # Copy images directory if it exists
            if (frontend_build / "images").exists():
                images_dest = backend_staticfiles / "images"
                if images_dest.exists():
                    shutil.rmtree(images_dest)
                shutil.copytree(frontend_build / "images", images_dest)
                print("✅ Images directory copied")
                
        except Exception as e:
            print(f"❌ Error copying files: {e}")
    
    # Step 3: Ensure templates directory has the right index.html
    backend_templates.mkdir(exist_ok=True)
    
    if (frontend_build / "index.html").exists():
        shutil.copy2(frontend_build / "index.html", backend_templates / "index.html")
        print("✅ Template index.html updated")
    
    # Step 4: List what we have now
    print("\n📁 STATICFILES CONTENTS:")
    if backend_staticfiles.exists():
        for item in backend_staticfiles.rglob("*"):
            if item.is_file():
                rel_path = item.relative_to(backend_staticfiles)
                print(f"   📄 {rel_path}")
    
    print("\n📁 TEMPLATES CONTENTS:")
    if backend_templates.exists():
        for item in backend_templates.glob("*"):
            if item.is_file():
                print(f"   📄 {item.name}")
    
    print("\n🔧 BLANK PAGE FIX COMPLETED")
    print("Next step: Deploy to Heroku")

if __name__ == '__main__':
    fix_blank_page()
