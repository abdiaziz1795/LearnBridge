import os
from werkzeug.utils import secure_filename

UPLOAD_FOLDER = "uploads"

def save_file(file, subfolder=""):
    """Save uploaded file locally (can be extended to use S3)."""
    filename = secure_filename(file.filename)
    folder_path = os.path.join(UPLOAD_FOLDER, subfolder)
    os.makedirs(folder_path, exist_ok=True)
    file_path = os.path.join(folder_path, filename)
    file.save(file_path)
    return file_path
