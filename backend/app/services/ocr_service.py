import os
import re
from typing import Optional, Tuple
import pytesseract
from PIL import Image, ImageEnhance, ImageFilter
import logging

logger = logging.getLogger(__name__)

class OCRService:
    def __init__(self):
        # Configure Tesseract path if needed (for Windows/Docker deployment)
        # pytesseract.pytesseract.tesseract_cmd = r'/usr/bin/tesseract'
        pass
    
    def preprocess_image(self, image_path: str) -> Image.Image:
        """
        Preprocess the image to improve OCR accuracy
        """
        try:
            # Open the image
            image = Image.open(image_path)
            
            # Convert to RGB if necessary
            if image.mode != 'RGB':
                image = image.convert('RGB')
            
            # Resize if image is too large (keep aspect ratio)
            max_size = 2000
            if max(image.size) > max_size:
                ratio = max_size / max(image.size)
                new_size = tuple(int(dim * ratio) for dim in image.size)
                image = image.resize(new_size, Image.Resampling.LANCZOS)
            
            # Enhance the image for better OCR
            # Increase contrast
            enhancer = ImageEnhance.Contrast(image)
            image = enhancer.enhance(1.5)
            
            # Increase sharpness
            enhancer = ImageEnhance.Sharpness(image)
            image = enhancer.enhance(2.0)
            
            # Convert to grayscale for better OCR
            image = image.convert('L')
            
            return image
            
        except Exception as e:
            logger.error(f"Error preprocessing image {image_path}: {str(e)}")
            # Return original image if preprocessing fails
            return Image.open(image_path)
    
    def extract_text(self, image_path: str) -> str:
        """
        Extract text from image using Tesseract OCR
        """
        try:
            # Preprocess the image
            processed_image = self.preprocess_image(image_path)
            
            # Configure Tesseract for better receipt recognition
            custom_config = r'--oem 3 --psm 6 -c tessedit_char_whitelist=0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,-$€£¥₹ '
            
            # Extract text
            text = pytesseract.image_to_string(
                processed_image, 
                config=custom_config,
                lang='eng'
            )
            
            # Clean up the extracted text
            text = self.clean_text(text)
            
            logger.info(f"Successfully extracted text from {image_path}")
            return text
            
        except Exception as e:
            logger.error(f"Error extracting text from {image_path}: {str(e)}")
            return ""
    
    def clean_text(self, text: str) -> str:
        """
        Clean and normalize extracted text
        """
        if not text:
            return ""
        
        # Remove excessive whitespace
        text = re.sub(r'\s+', ' ', text)
        
        # Remove leading/trailing whitespace
        text = text.strip()
        
        # Fix common OCR errors
        text = text.replace('|', 'I')
        text = text.replace('0O', '00')
        text = text.replace('O0', '00')
        
        return text
    
    def extract_amount(self, text: str) -> Optional[float]:
        """
        Extract monetary amount from OCR text using pattern matching
        """
        if not text:
            return None
        
        # Common currency patterns
        currency_patterns = [
            r'\$\s*(\d+(?:\.\d{2})?)',  # $12.34 or $ 12.34
            r'(\d+(?:\.\d{2})?)\s*\$',  # 12.34$ or 12.34 $
            r'€\s*(\d+(?:\.\d{2})?)',   # €12.34
            r'(\d+(?:\.\d{2})?)\s*€',   # 12.34€
            r'£\s*(\d+(?:\.\d{2})?)',   # £12.34
            r'(\d+(?:\.\d{2})?)\s*£',   # 12.34£
            r'total[\s:]*\$?\s*(\d+(?:\.\d{2})?)',  # Total: $12.34 or Total 12.34
            r'amount[\s:]*\$?\s*(\d+(?:\.\d{2})?)', # Amount: $12.34
            r'(\d+\.\d{2})',            # Any decimal number like 12.34
        ]
        
        amounts = []
        
        # Search for all patterns
        for pattern in currency_patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            for match in matches:
                try:
                    amount = float(match)
                    if 0.01 <= amount <= 10000:  # Reasonable range for expenses
                        amounts.append(amount)
                except ValueError:
                    continue
        
        # Return the largest reasonable amount found (likely the total)
        if amounts:
            return max(amounts)
        
        return None
    
    def process_receipt(self, image_path: str) -> Tuple[str, Optional[float]]:
        """
        Full receipt processing: extract text and amount
        """
        try:
            # Extract text
            text = self.extract_text(image_path)
            
            # Extract amount
            amount = self.extract_amount(text)
            
            logger.info(f"Processed receipt {image_path}: extracted {len(text)} characters, amount: {amount}")
            
            return text, amount
            
        except Exception as e:
            logger.error(f"Error processing receipt {image_path}: {str(e)}")
            return "", None

