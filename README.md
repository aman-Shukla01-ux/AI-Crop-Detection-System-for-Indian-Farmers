<<<<<<< HEAD
# 🌾 AI Crop Disease Detection System

A comprehensive web application that uses AI to detect crop diseases early, providing farmers with treatment suggestions, nearby shop information, weather advisories, and voice assistance in Hindi and Marathi.

## Features

- **🔍 AI Disease Detection**: Upload crop images to detect diseases using deep learning
- **💊 Treatment Suggestions**: Get fertilizer and medicine recommendations based on detected diseases
- **🏪 Nearby Shops**: Find agricultural supply shops near you
- **🌤️ Weather Advisory**: Get weather information and farming advisories
- **🎤 Voice Assistant**: Step-by-step guidance in Hindi and Marathi

## Installation

1. **Clone or download this repository**

2. **Install Python dependencies**:
```bash
pip install -r requirements.txt
```

3. **Create necessary directories**:
```bash
mkdir uploads
mkdir models
```

## Running the Application

1. **Start the Flask server**:
```bash
python app.py
```

2. **Open your browser** and navigate to:
```
http://localhost:5000
```

## Usage

1. **Select Language**: Choose Hindi or Marathi for voice assistance
2. **Upload Image**: Click or drag and drop a crop image
3. **View Results**: Get disease detection, treatment suggestions, shop info, and weather data
4. **Voice Guide**: Click the voice button for step-by-step audio guidance

## Project Structure

```
.
├── app.py                 # Flask backend application
├── templates/
│   └── index.html        # Frontend HTML
├── static/
│   ├── style.css         # Styling
│   └── script.js         # Frontend JavaScript
├── uploads/              # Uploaded images (created automatically)
├── models/               # ML models (created automatically)
├── requirements.txt      # Python dependencies
└── README.md            # This file
```

## ML Model

The application includes a placeholder CNN model. For production use:

1. **Train a model** on a crop disease dataset (e.g., PlantVillage dataset)
2. **Save the trained model** as `models/crop_disease_model.h5`
3. **Update disease classes** in `DISEASE_DB` to match your model's output

## Supported Diseases

- Healthy Plant
- Bacterial Spot
- Early Blight
- Late Blight
- Leaf Mold
- Septoria Leaf Spot
- Spider Mites
- Target Spot
- Yellow Leaf Curl Virus
- Mosaic Virus

## Voice Assistant

The voice assistant provides guidance in:
- **Hindi (हिंदी)**: Complete instructions in Hindi
- **Marathi (मराठी)**: Complete instructions in Marathi

Uses browser's Web Speech API for text-to-speech functionality.

## Weather API Integration

Currently uses placeholder data. To integrate real weather data:

1. Get an API key from [OpenWeatherMap](https://openweathermap.org/api)
2. Set the `OPENWEATHER_API_KEY` environment variable before running the app

On Windows PowerShell (example):
```powershell
$env:OPENWEATHER_API_KEY="YOUR_OPENWEATHER_KEY_HERE"
python app.py
```

On macOS/Linux (example):
```bash
export OPENWEATHER_API_KEY="YOUR_OPENWEATHER_KEY_HERE"
python app.py
```

## AI API Integration (Gemini + OpenRouter)

The disease detection can use multiple AI backends for better accuracy:

- **Google Gemini Vision** (via `GEMINI_API_KEY`)
- **OpenRouter multimodal model** (via `OPENROUTER_API_KEY`)
- **Local TensorFlow CNN** model (fallback)

To enable the cloud models, set these environment variables **before** starting the app:

- `GEMINI_API_KEY` – your Gemini API key
- `OPENROUTER_API_KEY` – your OpenRouter API key
- `OPENROUTER_MODEL` *(optional)* – OpenRouter model name (default: `openai/gpt-4.1-mini`)

On Windows PowerShell (example):
```powershell
$env:GEMINI_API_KEY="YOUR_GEMINI_KEY_HERE"
$env:OPENROUTER_API_KEY="YOUR_OPENROUTER_KEY_HERE"
python app.py
```

On macOS/Linux (example):
```bash
export GEMINI_API_KEY="YOUR_GEMINI_KEY_HERE"
export OPENROUTER_API_KEY="YOUR_OPENROUTER_KEY_HERE"
python app.py
```

> **Security note**: Never commit API keys into source control. Always use environment variables or a secure secrets manager.

## Future Enhancements

- Real-time weather API integration
- GPS-based shop location services
- Mobile app version
- Offline model support
- Multi-language expansion
- Historical disease tracking

## License

This project is open source and available for educational and commercial use.

## Support

For issues or questions, please create an issue in the repository.

---

**Built with ❤️ for farmers**

=======
# AI-Crop-Detection-System-for-Indian-Farmers
AI-powered crop detection system for Indian farmers using machine learning.
>>>>>>> 1269f16a02e7a77519314f5d37d06d6694a3b60d
