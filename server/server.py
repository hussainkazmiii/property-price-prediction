from flask import Flask, request, jsonify
import util
from flask_cors import CORS  # Import CORS

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

@app.route('/get_location_names', methods=['GET'])
def get_location_names():
    try:
        locations = util.get_location_names()
        response = jsonify({
            'status': 'success',
            'locations': locations
        })
        return response
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 500

@app.route('/predict_home_price', methods=['POST'])
def predict_home_price():
    try:
        # Get data from form (works with both form-data and json)
        data = request.get_json() if request.is_json else request.form
        
        total_sqft = float(data.get('total_sqft'))
        location = data.get('location')
        bhk = int(data.get('bhk'))
        bath = int(data.get('bath'))

        # Validate inputs
        if not all([total_sqft, location, bhk, bath]):
            return jsonify({
                'status': 'error',
                'message': 'Missing required parameters'
            }), 400

        estimated_price = util.get_estimated_price(location, total_sqft, bhk, bath)

        return jsonify({
            'status': 'success',
            'estimated_price': estimated_price,
            'currency': 'INR',
            'parameters': {
                'location': location,
                'total_sqft': total_sqft,
                'bhk': bhk,
                'bath': bath
            }
        })

    except ValueError as e:
        return jsonify({
            'status': 'error',
            'message': 'Invalid input values',
            'details': str(e)
        }), 400
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': 'Prediction failed',
            'details': str(e)
        }), 500

if __name__ == "__main__":
    print("Starting Python Flask Server For Home Price Prediction...")
    util.load_saved_artifacts()
    app.run(host='0.0.0.0', port=5000, debug=True)