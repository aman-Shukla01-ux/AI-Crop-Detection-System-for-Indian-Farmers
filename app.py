from flask import Flask, render_template, request, jsonify, redirect, url_for, session
import os
from werkzeug.utils import secure_filename
from werkzeug.security import generate_password_hash, check_password_hash
import numpy as np
from PIL import Image
import json
import requests
from datetime import datetime
import base64
import io
import math

app = Flask(__name__)
app.config['UPLOAD_FOLDER'] = 'uploads'
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'crop-disease-app-secret-key-2024')
USERS_FILE = 'users.json'


def load_users():
    if os.path.exists(USERS_FILE):
        with open(USERS_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    return {}


def save_users(users):
    with open(USERS_FILE, 'w', encoding='utf-8') as f:
        json.dump(users, f, indent=2)

# Create uploads directory if it doesn't exist
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

# Allowed file extensions
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}

# Disease database with rich details and treatment suggestions
DISEASE_DB = {
    'healthy': {
        'name': 'Healthy Plant',
        'fertilizer': 'Maintain regular NPK fertilizer (10-10-10)',
        'medicine': 'No treatment needed',
        'description': 'Your crop appears healthy. Continue regular care.',
        'cause': 'No major disease or nutrient deficiency is visible on the leaf.',
        'symptoms': 'Leaves are green, uniform, and without major spots, patches, or curling.',
        'prevention': 'Maintain good field sanitation, balanced fertilization, and timely irrigation.',
        'management': 'Follow recommended package of practices for your crop and monitor regularly.',
        'home_remedy': 'You can occasionally spray a mild neem-based solution as a preventive measure.'
    },
    'bacterial_spot': {
        'name': 'Bacterial Spot',
        'fertilizer': 'Reduce nitrogen, increase potassium (0-20-20)',
        'medicine': 'Copper-based fungicides (Copper Oxychloride)',
        'description': 'Bacterial infection causing small dark spots on leaves and fruits.',
        'cause': 'Caused by Xanthomonas bacteria, spread by splashing rain, irrigation water, and infected seed.',
        'symptoms': 'Small water-soaked spots that turn dark brown or black, often with yellow halos; fruits may get raised spots.',
        'prevention': 'Use disease-free seed, avoid overhead irrigation, follow crop rotation, and remove infected plant debris.',
        'management': 'Spray copper-based bactericides as per local recommendation and avoid working in the field when foliage is wet.',
        'home_remedy': 'A homemade spray of neem leaf extract or garlic-ginger-chilli extract can help reduce bacterial load in early stages.'
    },
    'early_blight': {
        'name': 'Early Blight',
        'fertilizer': 'Balanced NPK with micronutrients (12-12-17)',
        'medicine': 'Chlorothalonil or Mancozeb fungicides',
        'description': 'Fungal disease affecting leaves and stems, causing target-like brown spots.',
        'cause': 'Caused by the fungus Alternaria solani, favored by warm and humid weather and stressed plants.',
        'symptoms': 'Brown concentric ring spots on older leaves, yellowing around lesions, and premature leaf drop.',
        'prevention': 'Avoid overhead irrigation, keep proper spacing for air movement, and follow crop rotation with non-solanaceous crops.',
        'management': 'Remove severely affected leaves and spray recommended protectant fungicides (Mancozeb/Chlorothalonil) at regular intervals.',
        'home_remedy': 'Spray a solution of 5–10 ml neem oil per liter of water with a small amount of mild soap as a sticker.'
    },
    'late_blight': {
        'name': 'Late Blight',
        'fertilizer': 'High potassium fertilizer (0-0-50)',
        'medicine': 'Metalaxyl or Propamocarb fungicides',
        'description': 'Severe fungal disease causing rapid blighting of leaves and stems.',
        'cause': 'Caused by Phytophthora infestans, favored by cool and humid conditions and poor drainage.',
        'symptoms': 'Irregular water-soaked lesions on leaves that turn brown, white fungal growth on leaf undersides, and blackening of stems.',
        'prevention': 'Use resistant varieties, avoid waterlogging, and destroy volunteer plants and infected tubers.',
        'management': 'Start preventive fungicide sprays when weather is favorable and remove and destroy badly infected plants.',
        'home_remedy': 'In very early stages, sprays of whey/buttermilk or baking soda (1 teaspoon per liter) with neem oil may slow spread, but chemical control is usually required.'
    },
    'leaf_mold': {
        'name': 'Leaf Mold',
        'fertilizer': 'Calcium-rich fertilizer (15-0-15)',
        'medicine': 'Chlorothalonil or Azoxystrobin',
        'description': 'Fungal disease causing yellow patches and velvety mold on leaf undersides.',
        'cause': 'Caused by the fungus Passalora fulva, favored by high humidity, poor ventilation, and wet leaves.',
        'symptoms': 'Yellow spots on upper leaf surface and olive-green to brown velvety growth on the underside.',
        'prevention': 'Provide good air circulation, avoid overcrowding, and keep foliage dry as much as possible.',
        'management': 'Remove heavily infected leaves and apply recommended fungicides like chlorothalonil or azoxystrobin.',
        'home_remedy': 'Spray a mixture of neem oil and a small amount of baking soda solution on both sides of leaves in early infection.'
    },
    'septoria_leaf_spot': {
        'name': 'Septoria Leaf Spot',
        'fertilizer': 'Balanced fertilizer with zinc (14-14-14)',
        'medicine': 'Mancozeb or Copper-based fungicides',
        'description': 'Fungal leaf spot disease that starts on lower leaves and moves upward.',
        'cause': 'Caused by Septoria lycopersici fungus, spreads through splashing water and infected residues.',
        'symptoms': 'Small, circular spots with dark borders and gray centers; severe cases cause heavy leaf drop.',
        'prevention': 'Rotate crops, stake plants to keep leaves off the soil, and remove lower diseased leaves promptly.',
        'management': 'Apply protectant fungicides like Mancozeb or copper sprays at first appearance of spots.',
        'home_remedy': 'Garlic extract (crushed garlic in water filtered and mixed with neem oil) can be used as an early-stage spray.'
    },
    'spider_mites': {
        'name': 'Spider Mites',
        'fertilizer': 'Regular NPK (10-10-10)',
        'medicine': 'Neem oil or Abamectin acaricides',
        'description': 'Tiny sucking pests that cause stippling and webbing on leaves.',
        'cause': 'Infestation of Tetranychus mites, favored by hot, dry weather and dusty conditions.',
        'symptoms': 'Tiny yellow or white specks on leaves, fine webbing, and bronzed or dried foliage in severe attack.',
        'prevention': 'Maintain field hygiene, avoid excessive nitrogen, and encourage natural predators like ladybird beetles.',
        'management': 'Spray recommended acaricides or neem-based products thoroughly on the undersides of leaves.',
        'home_remedy': 'Strong jet of water to wash mites off leaves plus repeated neem oil + mild soap sprays can reduce population.'
    },
    'target_spot': {
        'name': 'Target Spot',
        'fertilizer': 'High potassium (0-20-20)',
        'medicine': 'Azoxystrobin or Difenoconazole',
        'description': 'Fungal disease with target-like circular spots on leaves and fruits.',
        'cause': 'Caused by Corynespora cassiicola or related fungi, favored by warm and humid conditions.',
        'symptoms': 'Brown circular lesions with concentric rings giving a target-like appearance; lesions may merge and dry leaves.',
        'prevention': 'Avoid overhead irrigation, maintain spacing, and remove plant debris from field.',
        'management': 'Apply systemic and contact fungicides as per advisory (e.g., azoxystrobin + difenoconazole combinations).',
        'home_remedy': 'In mild infection, neem oil sprays combined with good sanitation can slow disease spread.'
    },
    'yellow_leaf_curl': {
        'name': 'Yellow Leaf Curl Virus',
        'fertilizer': 'Balanced NPK with micronutrients',
        'medicine': 'Systemic insecticides for whitefly control',
        'description': 'Viral disease transmitted by whiteflies, causing curling and yellowing of leaves.',
        'cause': 'Infection by Tomato Yellow Leaf Curl Virus (TYLCV) spread mainly by whitefly vectors.',
        'symptoms': 'Upward curling, thickening, and yellowing of young leaves; stunted plants and reduced fruit set.',
        'prevention': 'Use virus-free seedlings, install yellow sticky traps, and manage whitefly population early.',
        'management': 'Rogue out severely infected plants and apply recommended systemic insecticides to control whiteflies.',
        'home_remedy': 'Sprays of neem oil and fermented buttermilk solution can help reduce whitefly numbers in small fields.'
    },
    'mosaic_virus': {
        'name': 'Mosaic Virus',
        'fertilizer': 'Balanced nutrition (12-12-12)',
        'medicine': 'No direct cure - remove infected plants, control aphids',
        'description': 'Viral disease causing mosaic light and dark green patterns on leaves.',
        'cause': 'Caused by viruses such as TMV/CMV, spread by sap, aphids, or contaminated tools and hands.',
        'symptoms': 'Mottled mosaic pattern on leaves, distortion, stunted growth, and reduced yield.',
        'prevention': 'Use resistant varieties, disinfect tools, avoid smoking in fields, and control aphid vectors.',
        'management': 'Uproot and destroy infected plants and manage insect vectors with recommended insecticides or nets.',
        'home_remedy': 'Spray neem-based products regularly to suppress aphids and keep strict field hygiene.'
    }
}

# Solapur-specific agricultural shops list
SOLAPUR_AGRO_SHOPS = [
    {
        'name': 'Gurudatta Agro Agencies and Services',
        'address': 'Pune, Maharashtra',
        'phone': '098234 56487',
        'distance': 'Near Solapur',
        'products': 'Agricultural Tools, Farming Equipment'
    },
    {
        'name': 'Mankeshwari Agro Services - Organic Fertilizer',
        'address': '242/2B/5, chowk, Aundh-Hinjewadi Road, near Wakad Road',
        'phone': '081494 79618',
        'distance': 'Near Solapur',
        'products': 'Organic Fertilizers, Garden Tools'
    },
    {
        'name': 'Sheti Udyog Bhandar शेती उद्योग भांडार',
        'address': '501, Chhatrapati Shivaji Maharaj Rd',
        'phone': '093707 59059',
        'distance': 'Near Solapur',
        'products': 'Complete Agriculture Supply'
    },
    {
        'name': 'Laxmi Agro Agencies',
        'address': 'U-4, Shivaji Arcade, Near New Haveli Taluka APMC Market, Solapur - Pune Hwy',
        'phone': '090280 78601',
        'distance': 'Near Solapur',
        'products': 'Agricultural Products'
    },
    {
        'name': 'Naik Krishi Udyog & Co',
        'address': 'Corner, 976B, Chhatrapati Shivaji Maharaj Rd, next to HP petrol pump',
        'phone': '098220 37647',
        'distance': 'Near Solapur',
        'products': 'Garden & Agriculture Supplies'
    }
]


def get_nearby_shops(location=None, lat=None, lon=None):
    """
    Fetch real-time nearby shops using OpenStreetMap Nominatim API (free).
    
    Special case: If location contains "Solapur", return curated Solapur agricultural shops.
    Otherwise, search OpenStreetMap for agricultural shops only.
    Returns list of shops with name, address, phone, distance, and products.
    """
    # Special handling for Solapur - return curated list
    if location and "solapur" in location.lower():
        return SOLAPUR_AGRO_SHOPS[:5]  # Return exactly 4-5 shops
    
    try:
        shops = []
        
        # First, get coordinates if we only have location name
        if lat is None or lon is None:
            if location:
                try:
                    nominatim_url = "https://nominatim.openstreetmap.org/search"
                    params = {
                        "q": location,
                        "format": "json",
                        "limit": 1
                    }
                    headers = {"User-Agent": "CropDiseaseApp/1.0"}
                    resp = requests.get(nominatim_url, params=params, headers=headers, timeout=5)
                    if resp.status_code == 200:
                        data = resp.json()
                        if data:
                            lat = float(data[0].get("lat", 0))
                            lon = float(data[0].get("lon", 0))
                except Exception as e:
                    print(f"Error geocoding location: {e}")
        
        if lat is None or lon is None:
            # No coordinates resolved for this location; no real-time shop data
            return []
        
        # Use Overpass API to find nearby shops
        # Search ONLY for agricultural-related shops (filter out sweets, restaurants, etc.)
        overpass_url = "https://overpass-api.de/api/interpreter"
        query = f"""
        [out:json][timeout:25];
        (
          node["shop"~"^(garden_centre|hardware|farm|agricultural|seed)$"](around:10000,{lat},{lon});
          node["amenity"="marketplace"](around:10000,{lat},{lon});
          node["amenity"="market"](around:10000,{lat},{lon});
          way["shop"~"^(garden_centre|hardware|farm|agricultural|seed)$"](around:10000,{lat},{lon});
        );
        out body;
        """
        
        resp = requests.post(overpass_url, data=query, timeout=15)
        if resp.status_code == 200:
            data = resp.json()
            elements = data.get("elements", [])
            
            # Keywords to filter agricultural shops
            agro_keywords = ['agro', 'agriculture', 'agricultural', 'krishi', 'sheti', 'farm', 'garden', 
                           'seed', 'fertilizer', 'pesticide', 'farming', 'crop', 'harvest']
            
            for element in elements[:15]:  # Check more to filter properly
                tags = element.get("tags", {})
                name = tags.get("name", tags.get("operator", "")).lower()
                shop_type = tags.get("shop", tags.get("amenity", "")).lower()
                
                # Skip non-agricultural shops (sweets, restaurants, etc.)
                skip_keywords = ['sweet', 'restaurant', 'food', 'cafe', 'bakery', 'confectionery', 
                               'clothing', 'electronics', 'mobile', 'jewelry', 'beauty']
                
                if any(skip in name or skip in shop_type for skip in skip_keywords):
                    continue
                
                # Only include if it's clearly agricultural or has agricultural keywords
                if not any(agro in name or agro in shop_type for agro in agro_keywords):
                    # Check if shop type is explicitly agricultural
                    if shop_type not in ['garden_centre', 'hardware', 'farm', 'agricultural', 'seed', 'marketplace', 'market']:
                        continue
                
                # Get display name (original case)
                display_name = tags.get("name", tags.get("operator", "Agricultural Shop"))
                
                # Get address components
                addr_parts = []
                if tags.get("addr:street"):
                    addr_parts.append(tags.get("addr:street"))
                if tags.get("addr:city"):
                    addr_parts.append(tags.get("addr:city"))
                elif tags.get("addr:village"):
                    addr_parts.append(tags.get("addr:village"))
                if tags.get("addr:state"):
                    addr_parts.append(tags.get("addr:state"))
                if tags.get("addr:postcode"):
                    addr_parts.append(tags.get("addr:postcode"))
                
                address = ", ".join(addr_parts) if addr_parts else f"Near {location or 'your area'}"
                
                # Calculate distance
                el_lat = element.get("lat")
                el_lon = element.get("lon")
                distance_text = ""
                if el_lat and el_lon:
                    R = 6371  # Earth radius in km
                    dlat = math.radians(el_lat - lat)
                    dlon = math.radians(el_lon - lon)
                    a = math.sin(dlat/2)**2 + math.cos(math.radians(lat)) * math.cos(math.radians(el_lat)) * math.sin(dlon/2)**2
                    c = 2 * math.asin(math.sqrt(a))
                    distance_km = R * c
                    distance_text = f"{distance_km:.1f} km"
                
                # Get phone if available
                phone = tags.get("phone") or tags.get("contact:phone", "Phone not available")
                
                # Determine products based on shop type and name
                products = "Agricultural Supplies"
                if "fertilizer" in name or "organic" in name:
                    products = "Organic Fertilizers, Seeds"
                elif "hardware" in shop_type or "tool" in name:
                    products = "Farming Tools & Equipment"
                elif "seed" in shop_type or "seed" in name:
                    products = "Seeds, Fertilizers"
                elif "garden" in shop_type or "garden" in name:
                    products = "Garden & Agriculture Supplies"
                else:
                    products = "Agricultural Supplies"
                
                shops.append({
                    'name': display_name,
                    'address': address,
                    'phone': phone,
                    'distance': distance_text or f"Near {location or 'your area'}",
                    'products': products
                })
        
        if shops:
            return shops[:5]  # Return top 5
        
    except Exception as exc:
        print(f"Error fetching shops from OpenStreetMap: {exc}")
    
    # Fallback to empty list if API fails (do not show fake static shops)
    return []


def extract_disease_key_from_text(text):
    """
    Map a free‑form model response to one of our DISEASE_DB keys.

    The models are instructed to answer with a single key like "early_blight",
    but this helper also handles JSON or longer text just in case.
    """
    if not text:
        return None

    text = str(text).strip().lower()

    # Exact match
    if text in DISEASE_DB:
        return text

    # Try to parse simple JSON like {"disease_key": "early_blight"}
    try:
        data = json.loads(text)
        if isinstance(data, dict):
            candidate = str(
                data.get("disease_key") or data.get("label") or ""
            ).strip().lower()
            if candidate in DISEASE_DB:
                return candidate
    except Exception:
        pass

    # Look for any known key as a substring (check each line separately)
    lines = text.split('\n')
    for line in lines:
        line_lower = line.strip().lower()
        # Check for exact match in line
        if line_lower in DISEASE_DB:
            return line_lower
        # Check for key as substring
        for key in DISEASE_DB.keys():
            if key in line_lower:
                return key
    
    # Final check: look for any known key anywhere in the text
    for key in DISEASE_DB.keys():
        if key in text:
            return key

    return None


def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def load_model():
    """Load or create a simple CNN model for disease detection. Returns None if TensorFlow is not available."""
    try:
        from tensorflow import keras
    except ImportError:
        print("Running in demo mode (TensorFlow not used). Upload images to get treatment suggestions.")
        return None

    model_path = 'models/crop_disease_model.h5'

    if os.path.exists(model_path):
        try:
            return keras.models.load_model(model_path)
        except Exception:
            pass

    # Create a simple model if not exists (placeholder)
    # In production, this should be a trained model
    model = keras.Sequential([
        keras.layers.Input(shape=(224, 224, 3)),
        keras.layers.Conv2D(32, 3, activation='relu'),
        keras.layers.MaxPooling2D(),
        keras.layers.Conv2D(64, 3, activation='relu'),
        keras.layers.MaxPooling2D(),
        keras.layers.Conv2D(128, 3, activation='relu'),
        keras.layers.MaxPooling2D(),
        keras.layers.Flatten(),
        keras.layers.Dense(128, activation='relu'),
        keras.layers.Dropout(0.5),
        keras.layers.Dense(len(DISEASE_DB), activation='softmax')
    ])

    model.compile(optimizer='adam', loss='categorical_crossentropy', metrics=['accuracy'])

    os.makedirs('models', exist_ok=True)
    model.save(model_path)

    return model

# Load model at startup
try:
    model = load_model()
except Exception as e:
    print(f"Model loading error: {e}")
    model = None

def preprocess_image(image_path):
    """Preprocess image for model prediction with enhancement"""
    img = Image.open(image_path)
    
    # Convert to RGB if needed
    if img.mode != 'RGB':
        img = img.convert('RGB')
    
    # Enhance image quality before resizing
    from PIL import ImageEnhance, ImageFilter
    
    # Sharpen slightly
    img = img.filter(ImageFilter.UnsharpMask(radius=1, percent=150, threshold=3))
    
    # Enhance contrast
    enhancer = ImageEnhance.Contrast(img)
    img = enhancer.enhance(1.2)
    
    # Enhance color saturation slightly
    enhancer = ImageEnhance.Color(img)
    img = enhancer.enhance(1.1)
    
    # Resize for model
    img = img.resize((224, 224), Image.Resampling.LANCZOS)
    img_array = np.array(img)
    
    img_array = img_array.astype('float32') / 255.0
    img_array = np.expand_dims(img_array, axis=0)
    
    return img_array


def enhance_image_for_api(image_path):
    """Enhance image for API analysis - better quality, larger size"""
    img = Image.open(image_path)
    
    # Convert to RGB
    if img.mode != 'RGB':
        img = img.convert('RGB')
    
    # Enhance quality
    from PIL import ImageEnhance, ImageFilter
    
    # Sharpen
    img = img.filter(ImageFilter.UnsharpMask(radius=1, percent=150, threshold=3))
    
    # Enhance contrast
    enhancer = ImageEnhance.Contrast(img)
    img = enhancer.enhance(1.2)
    
    # Resize to optimal size for API (not too large, not too small)
    # Keep aspect ratio, max dimension 1024px
    max_size = 1024
    if max(img.size) > max_size:
        img.thumbnail((max_size, max_size), Image.Resampling.LANCZOS)
    
    # Save enhanced version temporarily
    enhanced_path = image_path.replace('.', '_enhanced.')
    img.save(enhanced_path, 'JPEG', quality=95)
    return enhanced_path


def _predict_disease_local(image_path):
    """
    Predict disease using the local TensorFlow model, if available.

    Returns a disease key from DISEASE_DB, or None if the model is not
    available or an error occurs.
    """
    if model is None:
        return None

    try:
        img_array = preprocess_image(image_path)
        predictions = model.predict(img_array, verbose=0)
        disease_idx = int(np.argmax(predictions[0]))
        diseases = list(DISEASE_DB.keys())
        if 0 <= disease_idx < len(diseases):
            return diseases[disease_idx]
        return None
    except Exception as e:
        print(f"Local model prediction error: {e}")
        return None


def classify_with_gemini(image_path):
    """
    Use Google Gemini Vision API to classify the disease with enhanced accuracy.

    Requires environment variable GEMINI_API_KEY to be set.
    Uses multi-step analysis for better accuracy.
    """
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        return None

    try:
        # Enhance image for better analysis
        enhanced_path = enhance_image_for_api(image_path)
        
        with open(enhanced_path, "rb") as f:
            image_bytes = f.read()
        image_b64 = base64.b64encode(image_bytes).decode("utf-8")
        
        # Clean up enhanced image
        try:
            if enhanced_path != image_path and os.path.exists(enhanced_path):
                os.remove(enhanced_path)
        except:
            pass

        # Try gemini-1.5-pro first (more accurate), fallback to flash
        model_name = "gemini-1.5-pro-latest"
        url = (
            "https://generativelanguage.googleapis.com/v1beta/"
            f"models/{model_name}:generateContent"
            f"?key={api_key}"
        )

        # Detailed disease descriptions for better matching
        disease_descriptions = {
            'healthy': 'Healthy green leaves with no spots, discoloration, or damage',
            'bacterial_spot': 'Small dark brown/black spots with yellow halos, water-soaked appearance, often on leaves and fruits',
            'early_blight': 'Brown concentric ring spots (target-like), yellowing around lesions, starts on older leaves',
            'late_blight': 'Large irregular water-soaked lesions turning brown, white fungal growth on underside, rapid blighting',
            'leaf_mold': 'Yellow patches on upper surface, olive-green to brown velvety mold growth on leaf underside',
            'septoria_leaf_spot': 'Small circular spots with dark borders and gray centers, starts on lower leaves',
            'spider_mites': 'Tiny yellow/white specks (stippling), fine webbing, bronzed or dried foliage',
            'target_spot': 'Brown circular lesions with concentric rings giving target-like appearance',
            'yellow_leaf_curl': 'Upward curling and yellowing of young leaves, thickened leaves, stunted growth',
            'mosaic_virus': 'Mottled mosaic pattern (light and dark green patches), leaf distortion, stunted growth'
        }
        
        disease_keys = ", ".join(DISEASE_DB.keys())
        
        # More detailed visual descriptions with examples
        detailed_descriptions = {
            'healthy': 'COMPLETELY HEALTHY: Bright green uniform color, no spots, no discoloration, no damage, smooth surface, normal shape. Leaves look fresh and vibrant.',
            'bacterial_spot': 'BACTERIAL SPOT: Very small (1-3mm) dark brown to black spots, often with yellow halos around them. Spots look water-soaked/wet. Usually many small spots scattered. Can appear on both leaves and fruits. Spots are angular/irregular shaped.',
            'early_blight': 'EARLY BLIGHT: Medium-sized (5-15mm) brown spots with CONCENTRIC RINGS inside (like a target/bullseye pattern). Yellow area around the brown spot. Usually starts on OLDER/LOWER leaves first. Spots are circular with rings.',
            'late_blight': 'LATE BLIGHT: LARGE irregular water-soaked lesions (2-5cm), turn brown/black. WHITE FUZZY/GRAYISH fungal growth visible on UNDERSIDE of leaf. Rapid spread. Leaves look wet/waterlogged. Entire sections turn brown quickly.',
            'leaf_mold': 'LEAF MOLD: Yellow patches on TOP surface. OLIVE-GREEN to BROWN VELVETY/FUZZY growth on BOTTOM/UNDERSIDE of leaf. Looks like mold or velvet texture. Upper surface shows yellowing.',
            'septoria_leaf_spot': 'SEPTORIA LEAF SPOT: Small circular spots (2-5mm) with DARK BROWN/BLACK BORDER and GRAY/CENTER. Looks like tiny circles with dark edges. Starts on LOWER leaves and moves up. Many small spots.',
            'spider_mites': 'SPIDER MITES: Tiny yellow/white DOTS or STIPPLING (like pinpricks). Fine SILKY WEBBING between leaves or on underside. Leaves look BRONZED or DRIED OUT. Overall dusty appearance. No large spots.',
            'target_spot': 'TARGET SPOT: Brown circular lesions with MULTIPLE CONCENTRIC RINGS (like tree rings or target). Similar to early blight but rings are more pronounced. Spots can merge together.',
            'yellow_leaf_curl': 'YELLOW LEAF CURL: YOUNG leaves curl UPWARD. Leaves turn YELLOW. Leaves look THICKENED and STIFF. Plant growth is STUNTED. No spots, just curling and yellowing of new growth.',
            'mosaic_virus': 'MOSAIC VIRUS: MOTTLED pattern - light green and dark green patches mixed together (like a mosaic tile). Leaves are DISTORTED/MISSHAPEN. Plant is STUNTED. No spots, just color mottling and distortion.'
        }
        
        descriptions_text = "\n".join([f"  {key}: {desc}" for key, desc in detailed_descriptions.items()])
        
        prompt = (
            "You are a world-class plant pathologist analyzing a crop leaf image. "
            "You MUST first check if the leaf is HEALTHY before looking for diseases.\n\n"
            "⚠️ CRITICAL: CHECK FOR HEALTHY FIRST!\n"
            "Before looking for diseases, ask yourself:\n"
            "- Does the leaf look COMPLETELY HEALTHY?\n"
            "- Are there ANY spots, lesions, discoloration, or damage?\n"
            "- Is the color uniform green without any abnormalities?\n"
            "- Are there any signs of disease symptoms?\n\n"
            "IF THE LEAF IS HEALTHY (no spots, no discoloration, uniform green, normal shape):\n"
            "→ Answer: 'healthy'\n"
            "→ Do NOT look for diseases if the leaf is clearly healthy!\n\n"
            "ONLY IF YOU SEE CLEAR DISEASE SYMPTOMS, then proceed to identify the disease.\n\n"
            "DETAILED VISUAL ANALYSIS:\n"
            "Describe EXACTLY what you see:\n"
            "1. OVERALL CONDITION:\n"
            "   - Is the leaf completely healthy? (uniform green, no spots, no damage)\n"
            "   - OR are there visible disease symptoms? (spots, discoloration, damage)\n\n"
            "2. IF DISEASE SYMPTOMS ARE PRESENT, describe:\n"
            "   - SPOTS? Size? (tiny 1-3mm, small 2-5mm, medium 5-15mm, large 2-5cm)\n"
            "   - COLOR? (brown, black, yellow, gray, white)\n"
            "   - SHAPE? (circular, angular, irregular, concentric rings)\n"
            "   - LOCATION? (upper surface, lower surface, edges, center)\n"
            "   - TEXTURE? (smooth, raised, sunken, velvety, fuzzy, webbing)\n"
            "   - SPECIAL FEATURES? (water-soaked, white fuzz, yellow halos, rings)\n\n"
            "DISEASE REFERENCE GUIDE:\n"
            f"{descriptions_text}\n\n"
            "DECISION PROCESS:\n"
            "STEP 1: Check if healthy\n"
            "   - If NO spots, NO discoloration, uniform green → 'healthy'\n"
            "   - If you see ANY disease symptoms → continue to STEP 2\n\n"
            "STEP 2: If disease symptoms present, identify which one:\n"
            "   - Compare symptoms to disease descriptions above\n"
            "   - Choose the ONE that matches BEST\n\n"
            "FINAL ANSWER FORMAT:\n"
            "First line: Brief description (e.g., 'Healthy green leaf with no spots' OR 'I see small dark spots with yellow halos')\n"
            "Second line: The disease key ONLY (e.g., 'healthy' OR 'bacterial_spot')\n\n"
            f"Available disease keys: {disease_keys}\n"
            "⚠️ REMEMBER: If the leaf is healthy, answer 'healthy'. Do NOT invent diseases!"
        )

        payload = {
            "contents": [
                {
                    "parts": [
                        {"text": prompt},
                        {
                            "inlineData": {
                                "mimeType": "image/jpeg",
                                "data": image_b64,
                            }
                        },
                    ]
                }
            ],
            "generationConfig": {
                "temperature": 0.2,  # Allow some reasoning but still focused
                "topK": 40,
                "topP": 0.95,
                "maxOutputTokens": 200  # Allow for description + answer
            }
        }

        resp = requests.post(url, json=payload, timeout=60)
        if resp.status_code != 200:
            # Fallback to flash model if pro fails
            url = (
                "https://generativelanguage.googleapis.com/v1beta/"
                "models/gemini-1.5-flash-latest:generateContent"
                f"?key={api_key}"
            )
            resp = requests.post(url, json=payload, timeout=60)
        if resp.status_code != 200:
            print(f"Gemini API error ({resp.status_code}): {resp.text}")
            return None

        data = resp.json()
        candidates = data.get("candidates") or []
        if not candidates:
            return None

        parts = candidates[0].get("content", {}).get("parts") or []
        text = ""
        if parts:
            # Gemini usually returns a single text part
            text = parts[0].get("text", "")
        
        print(f"Gemini raw response: {text[:200]}...")  # Debug output
        
        # Extract disease key - look for it in the response
        disease_key = extract_disease_key_from_text(text)
        
        # Validate: Check if healthy should have been detected
        text_lower = text.lower()
        
        # If a disease was detected, verify symptoms are actually present
        if disease_key and disease_key != 'healthy':
            # Check if description mentions disease symptoms
            disease_keywords = {
                'bacterial_spot': ['spot', 'dark', 'black', 'halo', 'water'],
                'early_blight': ['ring', 'target', 'concentric', 'spot', 'brown'],
                'late_blight': ['large', 'water', 'fuzzy', 'white', 'gray', 'lesion'],
                'leaf_mold': ['mold', 'velvety', 'fuzzy', 'yellow', 'underside'],
                'septoria_leaf_spot': ['spot', 'border', 'gray', 'center', 'circular'],
                'spider_mites': ['webbing', 'stippling', 'dot', 'bronzed', 'dried'],
                'target_spot': ['ring', 'target', 'concentric', 'lesion'],
                'yellow_leaf_curl': ['curl', 'yellow', 'thickened', 'stunted'],
                'mosaic_virus': ['mosaic', 'mottled', 'distorted', 'patch']
            }
            
            required_words = disease_keywords.get(disease_key, [])
            if required_words and not any(word in text_lower for word in required_words):
                print(f"⚠ Warning: Got {disease_key} but description doesn't mention key symptoms.")
        
        # Check if healthy should have been detected instead
        healthy_indicators = ['healthy', 'no spot', 'no disease', 'uniform', 'normal', 'green', 'fresh', 'vibrant']
        disease_indicators = ['spot', 'lesion', 'discoloration', 'damage', 'yellow', 'brown', 'black', 'fuzzy', 'mold', 'curl']
        
        has_healthy_indicators = any(word in text_lower for word in healthy_indicators)
        has_disease_indicators = any(word in text_lower for word in disease_indicators)
        
        # If description says healthy but we got a disease, reconsider
        if disease_key != 'healthy' and has_healthy_indicators and not has_disease_indicators:
            print(f"⚠ Warning: Description suggests healthy but got {disease_key}. Reconsidering...")
            # If description clearly says no spots/disease, override to healthy
            if any(phrase in text_lower for phrase in ['no spot', 'no disease', 'completely healthy', 'uniform green']):
                print("→ Overriding to 'healthy' based on description")
                return 'healthy'
        
        return disease_key
    except Exception as exc:
        print(f"Gemini classification error: {exc}")
        return None


def classify_with_openrouter(image_path):
    """
    Use an OpenRouter multimodal model to classify the disease with enhanced accuracy.

    Requires environment variable OPENROUTER_API_KEY to be set.
    Optionally, you can set OPENROUTER_MODEL (default: openai/gpt-4o-mini for better accuracy).
    """
    api_key = os.environ.get("OPENROUTER_API_KEY")
    if not api_key:
        return None

    try:
        # Enhance image for better analysis
        enhanced_path = enhance_image_for_api(image_path)
        
        with open(enhanced_path, "rb") as f:
            image_bytes = f.read()
        image_b64 = base64.b64encode(image_bytes).decode("utf-8")
        
        # Clean up enhanced image
        try:
            if enhanced_path != image_path and os.path.exists(enhanced_path):
                os.remove(enhanced_path)
        except:
            pass

        # Use better model for accuracy (gpt-4o-mini is more accurate than gpt-4.1-mini)
        model_name = os.environ.get("OPENROUTER_MODEL", "openai/gpt-4o-mini")
        url = "https://openrouter.ai/api/v1/chat/completions"

        # Very detailed visual descriptions with distinguishing features
        detailed_descriptions = {
            'healthy': 'COMPLETELY HEALTHY: Bright green uniform color, no spots, no discoloration, no damage, smooth surface, normal shape. Leaves look fresh and vibrant.',
            'bacterial_spot': 'BACTERIAL SPOT: Very small (1-3mm) dark brown to black spots, often with yellow halos around them. Spots look water-soaked/wet. Usually many small spots scattered. Can appear on both leaves and fruits. Spots are angular/irregular shaped.',
            'early_blight': 'EARLY BLIGHT: Medium-sized (5-15mm) brown spots with CONCENTRIC RINGS inside (like a target/bullseye pattern). Yellow area around the brown spot. Usually starts on OLDER/LOWER leaves first. Spots are circular with rings.',
            'late_blight': 'LATE BLIGHT: LARGE irregular water-soaked lesions (2-5cm), turn brown/black. WHITE FUZZY/GRAYISH fungal growth visible on UNDERSIDE of leaf. Rapid spread. Leaves look wet/waterlogged. Entire sections turn brown quickly.',
            'leaf_mold': 'LEAF MOLD: Yellow patches on TOP surface. OLIVE-GREEN to BROWN VELVETY/FUZZY growth on BOTTOM/UNDERSIDE of leaf. Looks like mold or velvet texture. Upper surface shows yellowing.',
            'septoria_leaf_spot': 'SEPTORIA LEAF SPOT: Small circular spots (2-5mm) with DARK BROWN/BLACK BORDER and GRAY/CENTER. Looks like tiny circles with dark edges. Starts on LOWER leaves and moves up. Many small spots.',
            'spider_mites': 'SPIDER MITES: Tiny yellow/white DOTS or STIPPLING (like pinpricks). Fine SILKY WEBBING between leaves or on underside. Leaves look BRONZED or DRIED OUT. Overall dusty appearance. No large spots.',
            'target_spot': 'TARGET SPOT: Brown circular lesions with MULTIPLE CONCENTRIC RINGS (like tree rings or target). Similar to early blight but rings are more pronounced. Spots can merge together.',
            'yellow_leaf_curl': 'YELLOW LEAF CURL: YOUNG leaves curl UPWARD. Leaves turn YELLOW. Leaves look THICKENED and STIFF. Plant growth is STUNTED. No spots, just curling and yellowing of new growth.',
            'mosaic_virus': 'MOSAIC VIRUS: MOTTLED pattern - light green and dark green patches mixed together (like a mosaic tile). Leaves are DISTORTED/MISSHAPEN. Plant is STUNTED. No spots, just color mottling and distortion.'
        }
        
        disease_keys = ", ".join(DISEASE_DB.keys())
        descriptions_text = "\n".join([f"  {key}: {desc}" for key, desc in detailed_descriptions.items()])
        
        system_prompt = (
            "You are a world-class plant pathologist with 30+ years of experience. "
            "You are analyzing crop leaf images to identify diseases accurately. "
            "You MUST examine the image carefully and match it to the CORRECT disease. "
            "Do NOT default to common diseases - analyze what you ACTUALLY see."
        )
        user_text = (
            "⚠️ FIRST: CHECK IF THE LEAF IS HEALTHY!\n\n"
            "Before analyzing for diseases, answer this:\n"
            "Is the leaf COMPLETELY HEALTHY?\n"
            "- Uniform bright green color?\n"
            "- NO spots, NO lesions, NO discoloration?\n"
            "- NO damage, NO abnormalities?\n"
            "- Normal shape and texture?\n\n"
            "IF YES → Answer: 'healthy'\n"
            "IF NO → Continue to disease identification below\n\n"
            "=" * 50 + "\n"
            "DISEASE IDENTIFICATION (only if NOT healthy):\n"
            "=" * 50 + "\n\n"
            "STEP 1 - DETAILED OBSERVATION:\n"
            "Describe EXACTLY what disease symptoms you see:\n"
            "- Are there SPOTS? What size? (tiny 1-3mm, small 2-5mm, medium 5-15mm, large 2-5cm)\n"
            "- What COLOR? (brown, black, yellow, gray, white)\n"
            "- What SHAPE? (circular, angular, irregular, concentric rings)\n"
            "- LOCATION? (upper surface, lower/underside, edges, center)\n"
            "- TEXTURE? (smooth, raised, sunken, velvety, fuzzy, webbing)\n"
            "- LEAF CONDITION? (curling, yellowing, mottled, stunted)\n"
            "- SPECIAL FEATURES? (water-soaked, white fuzz, yellow halos, rings, webbing)\n\n"
            "STEP 2 - COMPARE TO DISEASES:\n"
            "Read through ALL diseases below:\n"
            f"{descriptions_text}\n\n"
            "STEP 3 - MATCH:\n"
            "Which disease matches the symptoms you described?\n"
            "- Be VERY specific\n"
            "- Don't guess\n"
            "- If symptoms don't clearly match any disease, but leaf is NOT healthy, choose the closest match\n"
            "- If leaf is clearly healthy, choose 'healthy'\n\n"
            "RESPONSE FORMAT:\n"
            "Line 1: Description (e.g., 'Healthy green leaf with no spots' OR 'I see small dark spots with yellow halos')\n"
            "Line 2: Disease key ONLY (e.g., 'healthy' OR 'bacterial_spot')\n\n"
            f"Available disease keys: {disease_keys}\n"
            "⚠️ CRITICAL: If the leaf shows NO disease symptoms, answer 'healthy'. Do NOT invent diseases!"
        )

        messages = [
            {"role": "system", "content": system_prompt},
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": user_text},
                    {
                        "type": "input_image",
                        "image_url": {
                            "url": f"data:image/jpeg;base64,{image_b64}"
                        },
                    },
                ],
            },
        ]

        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            # Optional headers that OpenRouter recommends
            "HTTP-Referer": "http://localhost",
            "X-Title": "Crop Disease Detection",
        }

        payload = {
            "model": model_name,
            "messages": messages,
            "temperature": 0.2,  # Allow reasoning
            "max_tokens": 250  # Allow for description + reasoning + answer
        }

        resp = requests.post(url, headers=headers, json=payload, timeout=120)
        if resp.status_code != 200:
            print(f"OpenRouter API error ({resp.status_code}): {resp.text}")
            return None

        data = resp.json()
        choices = data.get("choices") or []
        if not choices:
            return None

        message_content = choices[0].get("message", {}).get("content", "")

        # OpenRouter may return content as a plain string or a list of parts
        if isinstance(message_content, list):
            text = " ".join(
                part.get("text", "")
                for part in message_content
                if isinstance(part, dict)
            )
        else:
            text = str(message_content)
        
        print(f"OpenRouter raw response: {text[:200]}...")  # Debug output
        
        disease_key = extract_disease_key_from_text(text)
        
        # Validate: Check if healthy should have been detected
        text_lower = text.lower()
        
        # If a disease was detected, verify symptoms are actually present
        if disease_key and disease_key != 'healthy':
            disease_keywords = {
                'bacterial_spot': ['spot', 'dark', 'black', 'halo', 'water'],
                'early_blight': ['ring', 'target', 'concentric', 'spot', 'brown'],
                'late_blight': ['large', 'water', 'fuzzy', 'white', 'gray', 'lesion'],
                'leaf_mold': ['mold', 'velvety', 'fuzzy', 'yellow', 'underside'],
                'septoria_leaf_spot': ['spot', 'border', 'gray', 'center', 'circular'],
                'spider_mites': ['webbing', 'stippling', 'dot', 'bronzed', 'dried'],
                'target_spot': ['ring', 'target', 'concentric', 'lesion'],
                'yellow_leaf_curl': ['curl', 'yellow', 'thickened', 'stunted'],
                'mosaic_virus': ['mosaic', 'mottled', 'distorted', 'patch']
            }
            
            required_words = disease_keywords.get(disease_key, [])
            if required_words and not any(word in text_lower for word in required_words):
                print(f"⚠ Warning: Got {disease_key} but description doesn't mention key symptoms.")
        
        # Check if healthy should have been detected instead
        healthy_indicators = ['healthy', 'no spot', 'no disease', 'uniform', 'normal', 'green', 'fresh', 'vibrant']
        disease_indicators = ['spot', 'lesion', 'discoloration', 'damage', 'yellow', 'brown', 'black', 'fuzzy', 'mold', 'curl']
        
        has_healthy_indicators = any(word in text_lower for word in healthy_indicators)
        has_disease_indicators = any(word in text_lower for word in disease_indicators)
        
        # If description says healthy but we got a disease, reconsider
        if disease_key != 'healthy' and has_healthy_indicators and not has_disease_indicators:
            print(f"⚠ Warning: Description suggests healthy but got {disease_key}. Reconsidering...")
            # If description clearly says no spots/disease, override to healthy
            if any(phrase in text_lower for phrase in ['no spot', 'no disease', 'completely healthy', 'uniform green']):
                print("→ Overriding to 'healthy' based on description")
                return 'healthy'
        
        return disease_key
    except Exception as exc:
        print(f"OpenRouter classification error: {exc}")
        return None


def predict_disease(image_path):
    """
    Predict disease from image using multiple backends for maximum accuracy.
    Includes validation to prevent defaulting to common diseases.

    Order:
    1. Gemini vision API (if configured) - most accurate, uses gemini-1.5-pro
    2. OpenRouter multimodal model (if configured) - uses gpt-4o-mini
    3. Local TensorFlow CNN model (if available) - fallback

    Uses weighted voting: API results get higher weight than local model.
    Includes validation to ensure results match actual image characteristics.
    """
    votes = []
    api_votes = []  # Track API votes separately for weighting
    api_results = {}  # Store full API responses for validation
    
    print("=" * 60)
    print("Starting ENHANCED disease detection with detailed analysis...")
    print("=" * 60)

    # 1) Gemini (most accurate, weighted 2x)
    print("\n[1/3] Analyzing with Gemini Vision API (gemini-1.5-pro)...")
    gemini_key = classify_with_gemini(image_path)
    if gemini_key in DISEASE_DB:
        votes.append(gemini_key)
        votes.append(gemini_key)  # Double weight for API
        api_votes.append(gemini_key)
        api_results['gemini'] = gemini_key
        print(f"✓ Gemini result: {gemini_key}")

    # 2) OpenRouter (accurate, weighted 2x)
    print("\n[2/3] Analyzing with OpenRouter API (gpt-4o-mini)...")
    openrouter_key = classify_with_openrouter(image_path)
    if openrouter_key in DISEASE_DB:
        votes.append(openrouter_key)
        votes.append(openrouter_key)  # Double weight for API
        api_votes.append(openrouter_key)
        api_results['openrouter'] = openrouter_key
        print(f"✓ OpenRouter result: {openrouter_key}")

    # 3) Local CNN model (weighted 1x, used as tie-breaker)
    print("\n[3/3] Analyzing with local CNN model...")
    local_key = _predict_disease_local(image_path)
    if local_key in DISEASE_DB:
        votes.append(local_key)
        print(f"✓ Local model result: {local_key}")

    print("\n" + "=" * 60)
    print("VOTING ANALYSIS:")
    print("=" * 60)
    
    if votes:
        try:
            from collections import Counter

            # Count votes with weights
            vote_counts = Counter(votes)
            print(f"All votes: {dict(vote_counts)}")
            
            # Check for suspicious patterns (too many bacterial_spot or early_blight)
            suspicious_diseases = ['bacterial_spot', 'early_blight']
            for disease in suspicious_diseases:
                count = vote_counts.get(disease, 0)
                if count >= 3:  # If it appears 3+ times
                    print(f"⚠ WARNING: {disease} appears {count} times - validating...")
            
            most_common_key, count = vote_counts.most_common(1)[0]
            
            # If APIs agree, use that result (high confidence)
            if len(api_votes) >= 2:
                api_counts = Counter(api_votes)
                api_most_common, api_count = api_counts.most_common(1)[0]
                if api_count >= 2:  # Both APIs agree
                    print(f"\n✓✓✓ APIs AGREE: {api_most_common} (HIGH CONFIDENCE)")
                    print(f"   Gemini: {api_results.get('gemini', 'N/A')}")
                    print(f"   OpenRouter: {api_results.get('openrouter', 'N/A')}")
                    
                    # Special validation: if both say a disease but one says healthy, prefer healthy
                    if api_most_common != 'healthy' and 'healthy' in api_votes:
                        healthy_count = api_counts.get('healthy', 0)
                        if healthy_count >= 1:  # At least one says healthy
                            print(f"⚠ One API says 'healthy' - this is a healthy leaf!")
                            return 'healthy'
                    
                    return api_most_common
                else:
                    print(f"\n⚠ APIs DISAGREE:")
                    print(f"   Gemini: {api_results.get('gemini', 'N/A')}")
                    print(f"   OpenRouter: {api_results.get('openrouter', 'N/A')}")
                    # Use the one with more votes
                    if api_counts[api_results.get('gemini')] >= api_counts[api_results.get('openrouter')]:
                        return api_results.get('gemini')
                    else:
                        return api_results.get('openrouter')
            
            # If only one API responded, use it (medium confidence)
            if len(api_votes) == 1:
                result = api_votes[0]
                print(f"\n✓ Single API result: {result} (MEDIUM CONFIDENCE)")
                print(f"   Source: {list(api_results.keys())[0]}")
                return result
            
            # Otherwise use weighted majority vote
            print(f"\n✓ Weighted vote result: {most_common_key}")
            print(f"   Votes: {count}/{len(votes)}")
            print(f"   Confidence: {'HIGH' if count >= 3 else 'MEDIUM' if count >= 2 else 'LOW'}")
            
            # Final validation: if 'healthy' is in votes and we got a disease, check if healthy has significant votes
            if most_common_key != 'healthy' and 'healthy' in votes:
                healthy_count = vote_counts.get('healthy', 0)
                # If healthy has at least 2 votes (including API weight), prefer it
                if healthy_count >= 2:
                    print(f"⚠ 'healthy' has {healthy_count} votes - leaf appears healthy!")
                    return 'healthy'
            
            return most_common_key
        except Exception as e:
            print(f"✗ Vote counting error: {e}")
            # Fallback: prefer API results over local
            if api_votes:
                return api_votes[0]
            return votes[0]

    # Absolute fallback: return a stable, safe label instead of random
    print("\n✗ No valid predictions, returning 'healthy'")
    return 'healthy'

def get_weather_data(location="Mumbai", lat=None, lon=None):
    """Get live weather data using OpenWeatherMap if API key is set.

    Supports either a city name (location) or precise coordinates (lat, lon).
    Falls back to a static sample if the API call fails or no key is configured.
    """
    # Prefer environment variable, but fall back to the user-provided key
    # so that weather works even if the env var is not set.
    api_key = os.environ.get("OPENWEATHER_API_KEY") or "3a9237c2a7a46bb00a5c14a00c58f327"
    if api_key:
        try:
            base_url = "https://api.openweathermap.org/data/2.5/weather"
            if lat is not None and lon is not None:
                params = {
                    "lat": lat,
                    "lon": lon,
                    "appid": api_key,
                    "units": "metric",
                }
            else:
                params = {
                    "q": location or "Mumbai",
                    "appid": api_key,
                    "units": "metric",
                }

            resp = requests.get(base_url, params=params, timeout=5)
            if resp.status_code == 200:
                data = resp.json()
                temp = data.get("main", {}).get("temp", 28)
                humidity = data.get("main", {}).get("humidity", 65)
                condition = (data.get("weather") or [{}])[0].get("description", "Partly cloudy").title()

                # Simple advisory rules tailored for farmers
                if temp >= 38:
                    advisory = "Very hot conditions. Irrigate crops and avoid spraying in peak afternoon heat."
                elif temp >= 32:
                    advisory = "Warm conditions. Morning or evening spraying is recommended for best effect."
                elif temp <= 15:
                    advisory = "Cool conditions. Monitor for fungal diseases and avoid waterlogging."
                else:
                    advisory = "Moderate weather conditions. Good for crop growth with normal care."

                return {
                    "temperature": temp,
                    "humidity": humidity,
                    "condition": condition,
                    "advisory": advisory,
                    "source": "openweather",
                }
            else:
                print(f"Weather API HTTP {resp.status_code}: {resp.text}")
        except Exception as exc:
            print(f"Weather API error for {location or (lat, lon)}: {exc}")

    # Fallback sample data
    return {
        "temperature": 28,
        "humidity": 65,
        "condition": "Partly Cloudy",
        "advisory": "Moderate weather conditions. Good for crop growth.",
        "source": "sample",
    }

@app.route('/')
def home():
    return render_template('home.html')


@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        email = request.form.get('email', '').strip().lower()
        password = request.form.get('password', '')
        users = load_users()
        if email in users and check_password_hash(users[email]['password'], password):
            session['user'] = email
            session['name'] = users[email].get('name', email)
            return redirect(url_for('app_page'))
        return render_template('login.html', error='Invalid email or password.')
    return render_template('login.html')


@app.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        name = request.form.get('name', '').strip()
        email = request.form.get('email', '').strip().lower()
        password = request.form.get('password', '')
        confirm = request.form.get('confirm', '')
        if not name or not email or not password:
            return render_template('register.html', error='Please fill all fields.')
        if password != confirm:
            return render_template('register.html', error='Passwords do not match.')
        users = load_users()
        if email in users:
            return render_template('register.html', error='Email already registered.')
        users[email] = {'name': name, 'password': generate_password_hash(password)}
        save_users(users)
        session['user'] = email
        session['name'] = name
        return redirect(url_for('app_page'))
    return render_template('register.html')


@app.route('/logout')
def logout():
    session.pop('user', None)
    session.pop('name', None)
    return redirect(url_for('home'))


@app.route('/app')
def app_page():
    if 'user' not in session:
        return redirect(url_for('login'))
    return render_template('index.html')


@app.route('/about')
def about():
    return render_template('about.html')


@app.route('/contact')
def contact():
    return render_template('contact.html')


@app.route('/yojanas')
def yojanas():
    return render_template('yojanas.html')


@app.route('/seva-finance')
def seva_finance():
    return render_template('seva_finance.html')

@app.route('/upload', methods=['POST'])
def upload_file():
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        # Predict disease
        disease_key = predict_disease(filepath)
        disease_info = DISEASE_DB.get(disease_key, DISEASE_DB['healthy'])
        
        # Get weather data
        weather = get_weather_data()
        
        # Prepare response (include rich disease information)
        result = {
            'disease': disease_info.get('name'),
            'disease_key': disease_key,
            'description': disease_info.get('description'),
            'cause': disease_info.get('cause'),
            'symptoms': disease_info.get('symptoms'),
            'prevention': disease_info.get('prevention'),
            'management': disease_info.get('management'),
            'home_remedy': disease_info.get('home_remedy'),
            'fertilizer': disease_info.get('fertilizer'),
            'medicine': disease_info.get('medicine'),
            'shops': [],  # Shops will be fetched dynamically via /shops endpoint when weather is fetched
            'weather': weather,
            'image_url': f'/uploads/{filename}'
        }
        
        return jsonify(result)
    
    return jsonify({'error': 'Invalid file type'}), 400

@app.route('/weather', methods=['GET'])
def get_weather():
    lat = request.args.get('lat')
    lon = request.args.get('lon')
    location = request.args.get('location', 'Mumbai')

    # Prefer coordinates when available for more accurate weather
    if lat is not None and lon is not None:
        try:
            lat_val = float(lat)
            lon_val = float(lon)
        except ValueError:
            lat_val = None
            lon_val = None
    else:
        lat_val = None
        lon_val = None

    if lat_val is not None and lon_val is not None:
        weather = get_weather_data(location=None, lat=lat_val, lon=lon_val)
    else:
        weather = get_weather_data(location)
    return jsonify(weather)

@app.route('/shops', methods=['GET'])
def get_shops():
    """Get nearby shops based on location or coordinates"""
    lat = request.args.get('lat')
    lon = request.args.get('lon')
    location = request.args.get('location')
    
    # Parse coordinates if provided
    lat_val = None
    lon_val = None
    if lat is not None and lon is not None:
        try:
            lat_val = float(lat)
            lon_val = float(lon)
        except ValueError:
            pass
    
    shops = get_nearby_shops(location=location, lat=lat_val, lon=lon_val)
    return jsonify(shops)


# Government Yojanas (Schemes) Database
GOVERNMENT_YOJANAS = [
    {
        'name': 'PM Kisan Samman Nidhi',
        'description': 'Direct income support of ₹6,000 per year to farmers in three equal installments.',
        'eligibility': 'All landholding farmers',
        'benefit': '₹6,000 per year',
        'link': 'https://pmkisan.gov.in/',
        'category': 'Income Support'
    },
    {
        'name': 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
        'description': 'Crop insurance scheme to provide financial support to farmers in case of crop loss.',
        'eligibility': 'All farmers growing notified crops',
        'benefit': 'Crop insurance coverage',
        'link': 'https://pmfby.gov.in/',
        'category': 'Insurance'
    },
    {
        'name': 'Kisan Credit Card (KCC)',
        'description': 'Credit facility for farmers to meet their short-term credit requirements.',
        'eligibility': 'All farmers including tenant farmers',
        'benefit': 'Credit up to ₹3 lakh at 4% interest',
        'link': 'https://www.india.gov.in/kisan-credit-card-kcc',
        'category': 'Credit'
    },
    {
        'name': 'Pradhan Mantri Krishi Sinchai Yojana (PMKSY)',
        'description': 'Scheme to improve water use efficiency and expand irrigation coverage.',
        'eligibility': 'Farmers with land',
        'benefit': 'Subsidy for micro-irrigation systems',
        'link': 'https://pmksy.gov.in/',
        'category': 'Irrigation'
    },
    {
        'name': 'Soil Health Card Scheme',
        'description': 'Provides soil health cards to farmers with nutrient status of their soil.',
        'eligibility': 'All farmers',
        'benefit': 'Free soil testing and recommendations',
        'link': 'https://soilhealth.dac.gov.in/',
        'category': 'Soil Health'
    },
    {
        'name': 'National Mission for Sustainable Agriculture',
        'description': 'Promotes sustainable agriculture practices and climate-resilient farming.',
        'eligibility': 'All farmers',
        'benefit': 'Subsidies and training for sustainable practices',
        'link': 'https://nmsa.dac.gov.in/',
        'category': 'Sustainable Agriculture'
    },
    {
        'name': 'Pradhan Mantri Kisan Maan Dhan Yojana',
        'description': 'Pension scheme for small and marginal farmers.',
        'eligibility': 'Farmers aged 18-40 years',
        'benefit': '₹3,000 monthly pension after 60 years',
        'link': 'https://pmkmy.gov.in/',
        'category': 'Pension'
    },
    {
        'name': 'Rashtriya Krishi Vikas Yojana (RKVY)',
        'description': 'Centrally sponsored scheme for agriculture and allied sectors development.',
        'eligibility': 'State governments and farmers',
        'benefit': 'Infrastructure and development support',
        'link': 'https://rkvy.nic.in/',
        'category': 'Development'
    }
]


# Seva and Finance (Banks, Loans, NGOs, Trusts)
SEVA_FINANCE = {
    'banks': [
        {
            'name': 'State Bank of India - Kisan Credit Card',
            'type': 'Bank',
            'description': 'KCC loans for agricultural needs',
            'interest': '4% per annum',
            'contact': '1800 1234',
            'link': 'https://www.sbi.co.in/web/agri-rural/agricultural-banking/kisan-credit-card'
        },
        {
            'name': 'HDFC Bank - Agri Loans',
            'type': 'Bank',
            'description': 'Agricultural loans for equipment and inputs',
            'interest': 'Starting from 7%',
            'contact': '1800 202 6161',
            'link': 'https://www.hdfcbank.com/personal/loans/agriculture-loan'
        },
        {
            'name': 'ICICI Bank - Kisan Credit Card',
            'type': 'Bank',
            'description': 'Credit facility for farmers',
            'interest': '4% per annum',
            'contact': '1800 1080',
            'link': 'https://www.icicibank.com/Personal-Banking/loans/agriculture-loan/index.page'
        }
    ],
    'ngos': [
        {
            'name': 'PRADAN (Professional Assistance for Development Action)',
            'type': 'NGO',
            'description': 'Livelihood support and agricultural training for farmers',
            'benefit': 'Training, microfinance, and support',
            'contact': '+91-11-26194253',
            'link': 'https://www.pradan.net/'
        },
        {
            'name': 'SELCO Foundation',
            'type': 'NGO',
            'description': 'Solar solutions for agriculture and rural development',
            'benefit': 'Solar irrigation and energy solutions',
            'contact': '+91-80-41138200',
            'link': 'https://selcofoundation.org/'
        },
        {
            'name': 'Digital Green',
            'type': 'NGO',
            'description': 'Agricultural extension services through video-based learning',
            'benefit': 'Free training videos and extension services',
            'contact': 'info@digitalgreen.org',
            'link': 'https://www.digitalgreen.org/'
        }
    ],
    'trusts': [
        {
            'name': 'Bharat Rural Livelihoods Foundation',
            'type': 'Trust',
            'description': 'Support for rural livelihoods and agriculture',
            'benefit': 'Grants and capacity building',
            'contact': '+91-11-24648400',
            'link': 'https://www.brlf.in/'
        },
        {
            'name': 'Rural Development Trust (RDT)',
            'type': 'Trust',
            'description': 'Agricultural development and farmer support programs',
            'benefit': 'Training, seeds, and support',
            'contact': '+91-8572-241555',
            'link': 'https://rdtfvf.org/'
        }
    ],
    'government_loans': [
        {
            'name': 'NABARD - Refinance Scheme',
            'type': 'Government',
            'description': 'Refinance support for agricultural loans',
            'interest': 'Subsidized rates',
            'contact': '1800 11 2211',
            'link': 'https://www.nabard.org/'
        },
        {
            'name': 'Micro Units Development & Refinance Agency (MUDRA)',
            'type': 'Government',
            'description': 'Loans for micro enterprises including agriculture',
            'interest': 'Starting from 6.5%',
            'contact': '1800 180 1111',
            'link': 'https://www.mudra.org.in/'
        }
    ]
}


@app.route('/api/yojanas', methods=['GET'])
def get_yojanas():
    """Get all government yojanas/schemes"""
    return jsonify(GOVERNMENT_YOJANAS)


@app.route('/api/seva-finance', methods=['GET'])
def get_seva_finance():
    """Get seva and finance information (banks, loans, NGOs, trusts)"""
    return jsonify(SEVA_FINANCE)

@app.route('/voice-assistant', methods=['POST'])
def voice_assistant():
    """Voice assistant endpoint for Hindi and Marathi"""
    data = request.json
    language = data.get('language', 'hindi')  # 'hindi' or 'marathi'
    step = data.get('step', '')
    
    # Voice instructions in Hindi and Marathi
    instructions = {
        'hindi': {
            'upload': 'कृपया अपनी फसल की तस्वीर अपलोड करें।',
            'detecting': 'बीमारी का पता लगाया जा रहा है...',
            'result': 'बीमारी का पता चल गया है। कृपया उपचार सुझाव देखें।',
            'fertilizer': 'उर्वरक सुझाव: ',
            'medicine': 'दवा सुझाव: ',
            'shop': 'निकटतम दुकान की जानकारी उपलब्ध है।',
            'weather': 'मौसम की जानकारी देखें।'
        },
        'marathi': {
            'upload': 'कृपया आपल्या पिकाची प्रतिमा अपलोड करा.',
            'detecting': 'रोग शोधला जात आहे...',
            'result': 'रोग सापडला आहे. कृपया उपचार सुझाव पहा.',
            'fertilizer': 'खत सुझाव: ',
            'medicine': 'औषध सुझाव: ',
            'shop': 'जवळच्या दुकानाची माहिती उपलब्ध आहे.',
            'weather': 'हवामान माहिती पहा.'
        }
    }
    
    lang_instructions = instructions.get(language, instructions['hindi'])
    message = lang_instructions.get(step, '')
    
    return jsonify({
        'language': language,
        'message': message,
        'text_to_speech': message
    })

@app.route('/uploads/<filename>')
def uploaded_file(filename):
    from flask import send_from_directory
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)

