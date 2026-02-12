import { useEffect, useState } from 'react';
import { geocodePostalCode } from 'src/utils/geocode.ts';
import { Button } from 'flowbite-react';
import {
  DirectionsRenderer,
  GoogleMap,
  Marker
} from '@react-google-maps/api';
import { useAuth } from 'src/context/AuthProvider.tsx';

interface ErrorState {
  message: string;
  type: 'API_NOT_LOADED' | 'INVALID_POSTAL_CODE' | 'GEOCODING_ERROR' | 'INVALID_API_KEY' | 'QUOTA_EXCEEDED' | 'UNKNOWN';
}

const LocationMapWithDirections = ({ postalCode }: { postalCode: number }) => {
  const [schoolCoords, setSchoolCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [error, setError] = useState<ErrorState | null>(null);
  const [transportationMode, setTransportationMode] = useState<google.maps.TravelMode | null>(null);
  const [travelTimes, setTravelTimes] = useState<Record<google.maps.TravelMode, string>>({
    DRIVING: '',
    WALKING: '',
    TRANSIT: '',
    BICYCLING: '',
  });
  const [allDirections, setAllDirections] = useState<Partial<Record<google.maps.TravelMode, google.maps.DirectionsResult>>>({});
  const [routes, setRoutes] = useState<google.maps.DirectionsRoute[]>([]);
  const [selectedRouteIndex, setSelectedRouteIndex] = useState(0);
  const [directionsResult, setDirectionsResult] = useState<google.maps.DirectionsResult | null>(null);
  const { isLoggedIn } = useAuth();

  //Step 1: Geocode's School Postal Code
  const handleSchoolGeocode = async () => {
    console.log('Geocoding school postal code:', postalCode);
    const result = await geocodePostalCode(postalCode.toString());

    if (result.success) {
      console.log('School geocoding successful:', result.data);
      setSchoolCoords(result.data);
      setError(null);
    } else {
      console.error('School geocoding failed:', result.error);
      setSchoolCoords(null);
      setError({
        message: result.error.message,
        type: result.error.type,
      });
    }
  };

  //Step 2: Geocode's User Postal Code
  const handleUserGeocode = async () => {
    const userPostalCode = localStorage.getItem('postalCode');
    if (!userPostalCode) return setUserCoords(null);

    console.log('Geocoding user postal code:', userPostalCode);
    const result = await geocodePostalCode(userPostalCode.toString());

    if (result.success) {
      console.log('User geocoding successful:', result.data);
      setUserCoords(result.data);
    } else {
      console.error('User geocoding failed:', result.error);
      setUserCoords(null);
    }
  };

  const handleTransportationModeChange = (mode: google.maps.TravelMode) => {
    setTransportationMode(mode);
    setSelectedRouteIndex(0);
  };

  // Helper function that returns a promise
  const fetchDirections = (
    origin: google.maps.LatLngLiteral,
    destination: google.maps.LatLngLiteral,
    mode: google.maps.TravelMode
  ): Promise<{ mode: google.maps.TravelMode; text: string; result: google.maps.DirectionsResult }> => {
    return new Promise((resolve, reject) => {
      const service = new window.google.maps.DirectionsService();
      service.route(
        { origin, destination, travelMode: mode, provideRouteAlternatives: true },
        (result, status) => {
          if (status === 'OK' && result?.routes[0]?.legs[0]?.duration?.text) {
            resolve({ mode, text: result.routes[0].legs[0].duration!.text, result });
          } else {
            reject(new Error(`Failed to fetch directions for ${mode}: ${status}`));
          }
        }
      );
    });
  };

  useEffect(() => {
    handleSchoolGeocode();
    handleUserGeocode();
  }, [postalCode]);


  //Step 3: Using Promise.allSettled to parallel call APIs for directions
  useEffect(() => {
    if (!userCoords || !schoolCoords) return;

    const modes = [
      google.maps.TravelMode.DRIVING, 
      google.maps.TravelMode.WALKING,
      google.maps.TravelMode.TRANSIT, 
      google.maps.TravelMode.BICYCLING,
    ];

    Promise.allSettled(
      modes.map((mode) => fetchDirections(userCoords, schoolCoords, mode))
    ).then((results) => {
      const timeUpdates: Partial<Record<google.maps.TravelMode, string>> = {};
      const dirUpdates: Partial<Record<google.maps.TravelMode, google.maps.DirectionsResult>> = {};
      results.forEach((r) => {
        if (r.status === 'fulfilled') {
          timeUpdates[r.value.mode] = r.value.text;
          dirUpdates[r.value.mode] = r.value.result;
        } else {
          console.error(r.reason);
        }
      });
      setTravelTimes((prev) => ({ ...prev, ...timeUpdates }));
      setAllDirections(dirUpdates);
    });
  }, [userCoords, schoolCoords]);

  //Swapping between Transport Modes
  useEffect(() => {
    if (!transportationMode) return;

    const cached = allDirections[transportationMode];
    if (cached) {
      setRoutes(cached.routes);
      setSelectedRouteIndex(0);
      setDirectionsResult(cached);
    } else {
      setRoutes([]);
      setDirectionsResult(null);
    }
  }, [transportationMode, allDirections]);

  const getErrorDisplay = () => {
    if (!error) return null;

    const errorStyles: Record<string, string> = {
      API_NOT_LOADED: 'bg-red-100 border-red-400 text-red-700',
      INVALID_API_KEY: 'bg-red-100 border-red-400 text-red-700',
      QUOTA_EXCEEDED: 'bg-orange-100 border-orange-400 text-orange-700',
      INVALID_POSTAL_CODE: 'bg-yellow-100 border-yellow-400 text-yellow-700',
      GEOCODING_ERROR: 'bg-gray-100 border-gray-400 text-gray-700',
      UNKNOWN: 'bg-gray-100 border-gray-400 text-gray-700',
    };

    return (
      <div className={`border-l-4 p-4 ${errorStyles[error.type]}`} role="alert">
        <div className="flex items-start">
          <div>
            <p className="font-bold">
              {error.type === 'API_NOT_LOADED' && 'Google Maps API Not Loaded'}
              {error.type === 'INVALID_API_KEY' && 'Invalid API Key'}
              {error.type === 'QUOTA_EXCEEDED' && 'API Quota Exceeded'}
              {error.type === 'INVALID_POSTAL_CODE' && 'Invalid Postal Code'}
              {error.type === 'GEOCODING_ERROR' && 'Geocoding Error'}
              {error.type === 'UNKNOWN' && 'Unknown Error'}
            </p>
            <p className="text-sm mt-1">{error.message}</p>
            <details className="mt-2 text-xs">
              <summary className="cursor-pointer hover:underline">Troubleshooting Tips</summary>
              <ul className="mt-2 ml-4 list-disc">
                {error.type === 'API_NOT_LOADED' && (
                  <>
                    <li>Check if Google Maps API script is loaded in your HTML</li>
                    <li>Verify your internet connection</li>
                    <li>Open browser console (F12) to check for loading errors</li>
                  </>
                )}
                {error.type === 'INVALID_API_KEY' && (
                  <>
                    <li>Verify your Google Maps API key is correct</li>
                    <li>Check if Geocoding API is enabled in Google Cloud Console</li>
                    <li>Ensure billing is set up for your Google Cloud project</li>
                    <li>Check API key restrictions (HTTP referrers, IP addresses)</li>
                  </>
                )}
                {error.type === 'QUOTA_EXCEEDED' && (
                  <>
                    <li>You've exceeded your daily API quota</li>
                    <li>Check your usage in Google Cloud Console</li>
                    <li>Consider upgrading your plan or waiting until quota resets</li>
                  </>
                )}
                {error.type === 'INVALID_POSTAL_CODE' && (
                  <>
                    <li>Verify the postal code is a valid 6-digit Singapore postal code</li>
                    <li>Postal code: {postalCode}</li>
                    <li>Try searching online to confirm this postal code exists</li>
                  </>
                )}
              </ul>
            </details>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div style={{ height: '600px', width: '100%' }}>
      {schoolCoords ? (
        <div>
          <GoogleMap
            mapContainerStyle={{ width: '100%', height: '500px' }}
            center={schoolCoords}
            zoom={12}
          >
            {/* Step 4: Rendering Directions */}
            {routes.length > 0 && directionsResult && (
              <DirectionsRenderer
                directions={{
                  ...directionsResult,
                  routes: [routes[selectedRouteIndex]],
                }}
                options={{ preserveViewport: true }}
              />
            )}

            {schoolCoords && <Marker position={schoolCoords} />}
            {userCoords && <Marker position={userCoords} />}
          </GoogleMap>

          <div className="flex gap-2 mt-3">
            { !isLoggedIn || !localStorage.getItem('postalCode') || localStorage.getItem('postalCode')?.length === 0 ? <p>Login and update your postal code to calculate travel times.</p> : null }
            <Button className={ isLoggedIn && localStorage.getItem("postalCode") ? "bg-blue-700" : "bg-gray-400 hover:bg-gray-400 cursor-not-allowed"} onClick={() => handleTransportationModeChange(google.maps.TravelMode.DRIVING)}>Drive: {travelTimes.DRIVING}</Button>
            <Button className={ isLoggedIn && localStorage.getItem("postalCode") ? "bg-blue-700" : "bg-gray-400 hover:bg-gray-400 cursor-not-allowed"} onClick={() => handleTransportationModeChange(google.maps.TravelMode.BICYCLING)}>Cycle: {travelTimes.BICYCLING}</Button>
            <Button className={ isLoggedIn && localStorage.getItem("postalCode") ? "bg-blue-700" : "bg-gray-400 hover:bg-gray-400 cursor-not-allowed"} onClick={() => handleTransportationModeChange(google.maps.TravelMode.TRANSIT)}>Public Transport: {travelTimes.TRANSIT}</Button>
            <Button className={ isLoggedIn && localStorage.getItem("postalCode") ? "bg-blue-700" : "bg-gray-400 hover:bg-gray-400 cursor-not-allowed"} onClick={() => handleTransportationModeChange(google.maps.TravelMode.WALKING)}>Walk: {travelTimes.WALKING}</Button>
          </div>
          {routes.length > 1 && (
            <div className="flex gap-2 mt-3">
              {routes.map((route, idx) => {
                const duration = route.legs[0]?.duration?.text ?? 'N/A';
                return (
                  <Button
                    key={idx}
                    color={selectedRouteIndex === idx ? 'blue' : 'gray'}
                    onClick={() => setSelectedRouteIndex(idx)}
                  >
                    Route {idx + 1}: {duration}
                  </Button>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        getErrorDisplay()
      )}
    </div>
  );
};

export default LocationMapWithDirections;