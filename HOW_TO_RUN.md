# 🚀 How to Run the Crop Disease Detection Website

## Step-by-Step Instructions

### Prerequisites
- Python 3.7 or higher installed on your computer
- Internet connection (for downloading packages)

---

## Method 1: Quick Start (Windows)

### Step 1: Open Command Prompt or PowerShell
- Press `Windows + R`
- Type `cmd` or `powershell` and press Enter
- Navigate to your project folder:
```bash
cd "D:\New folder (2)"
```

### Step 2: Install Python Dependencies
```bash
pip install -r requirements.txt
```

**Note:** If `pip` doesn't work, try:
```bash
python -m pip install -r requirements.txt
```
or
```bash
py -m pip install -r requirements.txt
```

### Step 3: Run the Application
```bash
python app.py
```

**Note:** If `python` doesn't work, try:
```bash
py app.py
```

### Step 4: Open in Browser
- You'll see a message like: `Running on http://127.0.0.1:5000`
- Open your web browser (Chrome, Firefox, Edge, etc.)
- Go to: **http://localhost:5000** or **http://127.0.0.1:5000**

---

## Method 2: Using the Batch File (Windows)

### Simply double-click `run.bat`
- This will automatically install dependencies and start the server

---

## Method 3: Using Terminal/Command Line (Mac/Linux)

### Step 1: Open Terminal
- Navigate to project folder:
```bash
cd "/path/to/your/project"
```

### Step 2: Install Dependencies
```bash
pip3 install -r requirements.txt
```

### Step 3: Run the Application
```bash
python3 app.py
```

### Step 4: Open in Browser
- Go to: **http://localhost:5000**

---

## What You Should See

### In Terminal/Command Prompt:
```
 * Serving Flask app 'app'
 * Debug mode: on
WARNING: This is a development server. Do not use it in a production deployment.
 * Running on http://127.0.0.1:5000
Press CTRL+C to quit
```

### In Browser:
- Beautiful homepage with:
  - Language selector (Hindi/Marathi)
  - Image upload area
  - Voice guide button

---

## Troubleshooting

### Problem: "pip is not recognized"
**Solution:**
```bash
python -m pip install -r requirements.txt
```

### Problem: "python is not recognized"
**Solution:**
- Install Python from https://www.python.org/downloads/
- Make sure to check "Add Python to PATH" during installation

### Problem: "ModuleNotFoundError: No module named 'flask'"
**Solution:**
```bash
pip install flask
pip install -r requirements.txt
```

### Problem: "Port 5000 already in use"
**Solution:**
- Close other applications using port 5000
- Or change port in `app.py` (last line):
  ```python
  app.run(debug=True, host='0.0.0.0', port=5001)  # Change to 5001
  ```

### Problem: "Permission denied" or "Access denied"
**Solution:**
- Run Command Prompt/PowerShell as Administrator
- Right-click → "Run as administrator"

---

## Stopping the Server

- Press `CTRL + C` in the terminal/command prompt
- This will stop the Flask server

---

## Testing the Website

1. **Select Language**: Choose Hindi or Marathi
2. **Upload Image**: Click or drag & drop a crop image
3. **View Results**: See disease detection, treatment, shops, and weather
4. **Voice Guide**: Click the voice button for audio instructions

---

## Optional: Enable Cloud AI Models (Better Accuracy)

By default, the app uses a simple local CNN model. For more accurate disease detection, you can enable:

- **Google Gemini Vision API**
- **OpenRouter multimodal model**

### Windows PowerShell

```powershell
$env:GEMINI_API_KEY="YOUR_GEMINI_KEY_HERE"
$env:OPENROUTER_API_KEY="YOUR_OPENROUTER_KEY_HERE"
python app.py
```

### macOS / Linux

```bash
export GEMINI_API_KEY="YOUR_GEMINI_KEY_HERE"
export OPENROUTER_API_KEY="YOUR_OPENROUTER_KEY_HERE"
python app.py
```

These keys are **not** stored in the code – they are read securely from environment variables when the `/upload` endpoint calls the AI models.

---

## Need Help?

If you encounter any issues:
1. Make sure Python is installed: `python --version`
2. Make sure all dependencies are installed
3. Check that port 5000 is not being used by another application
4. Try running as administrator (Windows)

---

**Enjoy using your Crop Disease Detection System! 🌾**

