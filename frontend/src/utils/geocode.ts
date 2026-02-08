import toast from 'react-hot-toast';

export interface GeocodeResult {
  lat: number;
  lng: number;
}

export interface GeocodeError {
  type: 'API_NOT_LOADED' | 'INVALID_POSTAL_CODE' | 'GEOCODING_ERROR' | 'INVALID_API_KEY' | 'QUOTA_EXCEEDED' | 'UNKNOWN';
  message: string;
  status?: google.maps.GeocoderStatus;
}

export const geocodePostalCode = async (
  postalCode: string
): Promise<{ success: true; data: GeocodeResult } | { success: false; error: GeocodeError }> => {
  return new Promise((resolve) => {
    // Check if Google Maps API is loaded
    if (typeof window === 'undefined' || !window.google || !window.google.maps) {
      console.error('❌ Google Maps API not loaded');
      resolve({
        success: false,
        error: {
          type: 'API_NOT_LOADED',
          message: 'Google Maps API is not loaded. Check your internet connection and API key configuration.',
        },
      });
      return;
    }

    console.log(`🔍 Geocoding postal code: ${postalCode}`);
    const geocoder = new google.maps.Geocoder();

    geocoder.geocode(
      {
        address: postalCode.toString(),
        componentRestrictions: { country: 'SG' },
      },
      (results, status) => {
        console.log(`📍 Geocoding status: ${status}`, results);

        // Handle different status codes
        if (status === 'REQUEST_DENIED') {
          console.error('❌ Google Maps API key is invalid or request was denied');
          resolve({
            success: false,
            error: {
              type: 'INVALID_API_KEY',
              message: 'Google Maps API key is invalid or the request was denied. Check your API key and billing settings.',
              status,
            },
          });
          return;
        }

        if (status === 'OVER_QUERY_LIMIT') {
          console.error('❌ Google Maps API quota exceeded');
          resolve({
            success: false,
            error: {
              type: 'QUOTA_EXCEEDED',
              message: 'Google Maps API quota exceeded. Check your API usage limits.',
              status,
            },
          });
          return;
        }

        if (status === 'OK' && results && results[0]) {
          const formattedAddress = results[0].formatted_address;
          const postalCodeMatch = formattedAddress.match(/\b\d{6}\b/);

          console.log(`✅ Geocoding successful: ${formattedAddress}`);

          if (postalCodeMatch && postalCodeMatch[0] === postalCode) {
            const location = results[0].geometry.location;
            toast.dismiss();
            resolve({
              success: true,
              data: { lat: location.lat(), lng: location.lng() },
            });
          } else {
            console.warn('⚠️ Postal code mismatch in results');
            resolve({
              success: false,
              error: {
                type: 'INVALID_POSTAL_CODE',
                message: `Postal code "${postalCode}" not found or is invalid for Singapore.`,
                status,
              },
            });
          }
        } else {
          console.error(`❌ Geocoding failed with status: ${status}`);
          resolve({
            success: false,
            error: {
              type: status === 'ZERO_RESULTS' ? 'INVALID_POSTAL_CODE' : 'GEOCODING_ERROR',
              message:
                status === 'ZERO_RESULTS'
                  ? `Postal code "${postalCode}" not found.`
                  : `Geocoding failed with status: ${status}`,
              status,
            },
          });
        }
      }
    );
  });
};