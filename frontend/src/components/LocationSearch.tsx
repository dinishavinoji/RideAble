import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Search, X } from 'lucide-react';

interface LocationSearchProps {
  placeholder?: string;
  onLocationSelect: (location: {
    address: string;
    coordinates: google.maps.LatLngLiteral;
    placeId?: string;
  }) => void;
  value?: string;
  className?: string;
  disabled?: boolean;
}

const LocationSearch: React.FC<LocationSearchProps> = ({
  placeholder = "Enter location",
  onLocationSelect,
  value = "",
  className = "",
  disabled = false
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [inputValue, setInputValue] = useState(value);
  const [autocomplete, setAutocomplete] = useState<google.maps.places.Autocomplete>();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (inputRef.current && window.google && window.google.maps && window.google.maps.places) {
      const autocompleteService = new google.maps.places.Autocomplete(inputRef.current, {
        types: ['establishment', 'geocode'],
        componentRestrictions: { country: 'in' }, // Restrict to India
        fields: ['place_id', 'geometry', 'name', 'formatted_address']
      });

      setAutocomplete(autocompleteService);

      const handlePlaceChanged = () => {
        const place = autocompleteService.getPlace();
        console.log('LocationSearch - Place selected:', place);
        
        if (place.geometry && place.geometry.location) {
          const location = {
            address: place.formatted_address || place.name || '',
            coordinates: {
              lat: place.geometry.location.lat(),
              lng: place.geometry.location.lng()
            },
            placeId: place.place_id
          };
          
          console.log('LocationSearch - Calling onLocationSelect with:', location);
          setInputValue(location.address);
          
          // Add a small delay to ensure state updates properly
          setTimeout(() => {
            onLocationSelect(location);
          }, 100);
        } else {
          console.log('LocationSearch - No geometry found for place');
        }
      };

      autocompleteService.addListener('place_changed', handlePlaceChanged);
      
      // Cleanup function
      return () => {
        if (autocompleteService) {
          google.maps.event.clearInstanceListeners(autocompleteService);
        }
      };
    }
  }, [onLocationSelect]);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  const handleCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by this browser.');
      return;
    }

    setIsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };

        // Reverse geocoding to get address
        const geocoder = new google.maps.Geocoder();
        geocoder.geocode({ location: coords }, (results, status) => {
          setIsLoading(false);
          if (status === 'OK' && results && results[0]) {
            const location = {
              address: results[0].formatted_address,
              coordinates: coords,
              placeId: results[0].place_id
            };
            setInputValue(location.address);
            onLocationSelect(location);
          }
        });
      },
      (error) => {
        setIsLoading(false);
        console.error('Error getting location:', error);
        alert('Unable to get your current location. Please enter manually.');
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000
      }
    );
  };

  const clearInput = () => {
    setInputValue('');
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  return (
    <div className={`location-search ${className}`} style={{ position: 'relative' }}>
      <div className="input-wrapper" style={{ position: 'relative' }}>
        <Search 
          size={20} 
          className="text-secondary"
          style={{ 
            position: 'absolute', 
            left: '12px', 
            top: '50%', 
            transform: 'translateY(-50%)',
            zIndex: 1
          }} 
        />
        <input
          ref={inputRef}
          type="text"
          className="input"
          placeholder={placeholder}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          disabled={disabled}
          style={{ 
            paddingLeft: '45px',
            paddingRight: inputValue ? '80px' : '45px'
          }}
        />
        {inputValue && (
          <button
            type="button"
            onClick={clearInput}
            className="text-secondary"
            style={{
              position: 'absolute',
              right: '45px',
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '4px'
            }}
          >
            <X size={16} />
          </button>
        )}
        <button
          type="button"
          onClick={handleCurrentLocation}
          disabled={isLoading || disabled}
          className="text-primary"
          style={{
            position: 'absolute',
            right: '12px',
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '4px'
          }}
          title="Use current location"
        >
          {isLoading ? (
            <div className="loading" style={{ width: '16px', height: '16px' }}></div>
          ) : (
            <MapPin size={16} />
          )}
        </button>
      </div>
    </div>
  );
};

export default LocationSearch;
