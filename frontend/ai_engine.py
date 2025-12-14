def classify_file(filename: str):
    name = filename.lower()

    if name.endswith((".jpg", ".png", ".jpeg", ".gif")):
        return "Images"
    elif name.endswith((".pdf", ".doc", ".docx", ".txt")):
        return "Documents"
    elif name.endswith((".mp4", ".mkv", ".avi")):
        return "Videos"
    elif name.endswith((".mp3", ".wav")):
        return "Audio"
    elif name.endswith((".py", ".js", ".cpp", ".java")):
        return "Code"
    else:
        return "Others"
