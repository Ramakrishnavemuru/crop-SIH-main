#!/usr/bin/env python3
import http.server
import socketserver
import json
import os
import base64
from urllib.parse import urlparse, parse_qs
from google import genai
from google.genai import types

class DiseasePredictionHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        super().do_GET()
    
    def do_POST(self):
        if self.path == '/predict':
            try:
                # Need to read multipart/form-data
                content_type = self.headers.get('Content-Type')
                if not content_type or 'multipart/form-data' not in content_type:
                    raise ValueError("Content-Type must be multipart/form-data")

                content_length = int(self.headers['Content-Length'])
                post_data = self.rfile.read(content_length)
                
                # Extract the boundary from content-type
                boundary = content_type.split("=")[1].encode()
                parts = post_data.split(boundary)
                
                image_bytes = None
                
                # Process parts to find the file
                for part in parts:
                    if b'filename="' in part:
                        # Extract the actual file content
                        # A standard multipart format has headers, then \r\n\r\n, then content, then \r\n
                        header_end = part.find(b'\r\n\r\n')
                        if header_end != -1:
                            file_content = part[header_end + 4:]
                            # Remove trailing \r\n
                            if file_content.endswith(b'\r\n--'):
                                image_bytes = file_content[:-4]
                            elif file_content.endswith(b'\r\n'):
                                image_bytes = file_content[:-2]
                            else:
                                image_bytes = file_content
                        break
                        
                if not image_bytes:
                    raise ValueError("Could not extract image from request")
                
                # Check for Gemini API key
                api_key = os.environ.get("GEMINI_API_KEY")
                if not api_key:
                    raise ValueError("GEMINI_API_KEY environment variable not set. Please set it to use the AI prediction.")

                client = genai.Client(api_key=api_key)
                
                prompt = """
                You are an expert plant pathologist. Analyze this plant leaf image and identify any diseases present.
                If the plant is healthy, say so.
                
                Respond ONLY with a valid JSON object matching exactly this structure (no markdown, no backticks, just raw JSON):
                {
                  "disease": "Brief Name of Disease or '[CropName]___healthy'",
                  "confidence": 95,
                  "treatment": "Detailed treatment recommendation (2-3 sentences max)",
                  "severity": "low" | "medium" | "high"
                }
                
                Note: 'confidence' should be an integer between 0 and 100.
                """
                
                image_part = types.Part.from_bytes(data=image_bytes, mime_type='image/jpeg')
                
                response = client.models.generate_content(
                    model='gemini-2.5-flash',
                    contents=[image_part, prompt],
                )
                
                result_text = response.text.strip()
                if result_text.startswith("```json"):
                    result_text = result_text[7:]
                if result_text.endswith("```"):
                    result_text = result_text[:-3]
                
                prediction = json.loads(result_text.strip())
                
                # Ensure fields exist
                if 'confidence' not in prediction: prediction['confidence'] = 90
                if 'severity' not in prediction: prediction['severity'] = 'medium'
                
                # Send response
                self.send_response(200)
                self.send_header('Content-type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                
                response_payload = {
                    'status': 'success',
                    'prediction': prediction
                }
                
                self.wfile.write(json.dumps(response_payload).encode())
                
            except Exception as e:
                print(f"Error during prediction: {e}")
                self.send_response(500)
                self.send_header('Content-type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                error_response = {'status': 'error', 'message': str(e)}
                self.wfile.write(json.dumps(error_response).encode())
        else:
            self.send_error(404, "Endpoint not found")
    
    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

if __name__ == "__main__":
    PORT = 8000
    os.chdir('/Users/ramakrishnavemuru/Desktop/crop-SIH-main/Smart-Crop-Advisory-System-main/Agri')
    
    with socketserver.TCPServer(("", PORT), DiseasePredictionHandler) as httpd:
        print(f"Server running at http://localhost:{PORT}")
        print("Disease prediction endpoint: http://localhost:{PORT}/predict")
        print("Waiting for GEMINI_API_KEY environment variable to be set.")
        httpd.serve_forever()
