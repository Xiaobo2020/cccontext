import subprocess
import sys
import os
import time

# --- Installation ---
def install_package(package):
    """Installs a package using pip."""
    print(f"Installing {package}...")
    try:
        subprocess.check_call([sys.executable, "-m", "pip", "install", package])
        print(f"{package} installed successfully.")
    except subprocess.CalledProcessError as e:
        print(f"Failed to install {package}. Error: {e}")
        sys.exit(1)

def check_and_install_dependencies():
    """Checks if required packages are installed, and if not, installs them."""
    try:
        import pymilvus
        import milvus
        print("pymilvus and milvus are already installed.")
    except ImportError:
        print("Required packages not found.")
        install_package("pymilvus")
        install_package("milvus")

# --- Milvus Lite Server ---
def start_milvus_lite():
    """Starts a Milvus Lite server in the background."""
    print("Starting Milvus Lite server...")
    try:
        from milvus import default_server

        # Check if a server is already running to avoid conflicts
        if default_server.is_running():
            print("Milvus Lite server is already running.")
            print(f"Server URI: {default_server.uri}")
            return

        # Start the server. It will run in the background.
        default_server.start()

        # Wait a moment for the server to initialize
        timeout = 30  # seconds
        start_time = time.time()
        while not default_server.is_running():
            if time.time() - start_time > timeout:
                print("Error: Milvus Lite server failed to start within the timeout period.")
                sys.exit(1)
            time.sleep(1)

        print("Milvus Lite server started successfully!")
        print(f"Server URI: {default_server.uri}")
        print("You can now connect to this URI from your application.")
        print("The server will run in the background. To stop it, you can run 'milvus-server-cleanup' or kill the process.")

    except Exception as e:
        print(f"An error occurred while starting Milvus Lite: {e}")
        sys.exit(1)

if __name__ == "__main__":
    check_and_install_dependencies()
    start_milvus_lite()
