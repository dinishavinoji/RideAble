import React, { useState, useEffect } from 'react';
import GoogleMap from './GoogleMap';
import LocationSearch from './LocationSearch';
import { MapPin, Navigation, Clock, DollarSign, Users } from 'lucide-react';
import { useAccessibility } from '../contexts/AccessibilityContext';
interface Location {
  address: string;
  coordinates: google.maps.LatLngLiteral;
  placeId?: string;
}

interface RideMapBookingProps {
  onBookRide: (rideData: {
    pickup: Location;
    destination: Location;
    estimatedDistance: number;
    estimatedDuration: number;
    estimatedFare: number;
    rideType: string;
  }) => void;
  apiKey: string;
}

const RideMapBooking: React.FC<RideMapBookingProps> = ({ onBookRide, apiKey }) => {
  const { settings } = useAccessibility();
  const [pickup, setPickup] = useState<Location | null>(null);
  const [destination, setDestination] = useState<Location | null>(null);
  const [mapCenter, setMapCenter] = useState<google.maps.LatLngLiteral>({ lat: 28.6139, lng: 77.2090 }); // Delhi
  const [estimatedDistance, setEstimatedDistance] = useState<number>(0);
  const [estimatedDuration, setEstimatedDuration] = useState<number>(0);
  const [estimatedFare, setEstimatedFare] = useState<number>(0);
  const [rideType, setRideType] = useState<string>('standard');
  const [isCalculating, setIsCalculating] = useState(false);

  // Get user's current location on component mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setMapCenter(coords);
        },
        (error) => {
          console.log('Could not get current location:', error);
        },
        { timeout: 10000 }
      );
    }
  }, []);

  // Calculate route when both locations are set
  useEffect(() => {
    if (pickup && destination && window.google) {
      setIsCalculating(true);
      const directionsService = new google.maps.DirectionsService();
      
      directionsService.route({
        origin: pickup.coordinates,
        destination: destination.coordinates,
        travelMode: google.maps.TravelMode.DRIVING,
        avoidHighways: false,
        avoidTolls: false,
        unitSystem: google.maps.UnitSystem.METRIC
      }, (result, status) => {
        setIsCalculating(false);
        if (status === 'OK' && result && result.routes[0]) {
          const route = result.routes[0].legs[0];
          const distance = route.distance?.value || 0; // in meters
          const duration = route.duration?.value || 0; // in seconds
          
          setEstimatedDistance(distance / 1000); // convert to km
          setEstimatedDuration(duration / 60); // convert to minutes
          
          // Calculate fare based on distance and ride type
          calculateFare(distance / 1000, rideType);
        }
      });
    }
  }, [pickup, destination, rideType]);

  const calculateFare = (distanceKm: number, type: string) => {
    const baseFare = 50; // Base fare in INR
    const perKmRate = type === 'premium' ? 25 : type === 'shared' ? 12 : 18;
    const fare = baseFare + (distanceKm * perKmRate);
    setEstimatedFare(Math.round(fare));
  };

  const handlePickupSelect = (location: Location) => {
    console.log('RideMapBooking - Pickup selected:', location);
    setPickup(location);
    setMapCenter(location.coordinates);
    console.log('RideMapBooking - Map center updated to:', location.coordinates);
  };

  const handleDestinationSelect = (location: Location) => {
    console.log('RideMapBooking - Destination selected:', location);
    setDestination(location);
    // Always center map on destination when selected
    setMapCenter(location.coordinates);
    console.log('RideMapBooking - Map center updated to destination:', location.coordinates);
  };

  const handleMapClick = (location: google.maps.LatLngLiteral) => {
    // Reverse geocode the clicked location to get address
    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ location }, (results, status) => {
      if (status === 'OK' && results && results[0]) {
        const address = results[0].formatted_address;
        const newLocation: Location = {
          address,
          coordinates: location,
          placeId: results[0].place_id
        };
        
        // If no pickup is set, set this as pickup
        if (!pickup) {
          setPickup(newLocation);
          setMapCenter(location);
        } 
        // If pickup is set but no destination, set this as destination
        else if (!destination) {
          setDestination(newLocation);
        }
        // If both are set, replace destination with new location
        else {
          setDestination(newLocation);
        }
      }
    });
  };

  const reverseGeocode = (location: Location) => {
    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ location: location.coordinates }, (results, status) => {
      if (status === 'OK' && results && results[0]) {
        setDestination({
          address: results[0].formatted_address,
          coordinates: location.coordinates,
          placeId: results[0].place_id
        });
      }
    });
  };


  const handleBookRide = () => {
    if (pickup && destination) {
      onBookRide({
        pickup,
        destination,
        estimatedDistance,
        estimatedDuration,
        estimatedFare,
        rideType
      });
    }
  };

  const clearLocations = () => {
    setPickup(null);
    setDestination(null);
    setEstimatedDistance(0);
    setEstimatedDuration(0);
    setEstimatedFare(0);
  };

  // Generate random nearby drivers
  const generateNearbyDrivers = () => {
    const drivers = [];
    const baseLocation = pickup?.coordinates || mapCenter;
    
    for (let i = 0; i < 3; i++) {
      // Generate random positions within 2km radius
      const randomLat = baseLocation.lat + (Math.random() - 0.5) * 0.02;
      const randomLng = baseLocation.lng + (Math.random() - 0.5) * 0.02;
      
      drivers.push({
        position: { lat: randomLat, lng: randomLng },
        title: `Driver ${i + 1}`,
        icon: 'data:image/svg+xml;base64,' + btoa(`
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- Drop shadow -->
            <ellipse cx="20" cy="35" rx="16" ry="3" fill="#000000" opacity="0.2"/>
            
            <!-- Car body main -->
            <path d="M 6 18 C 6 16 7 14 9 13 L 12 11 C 13 10 14 10 15 10 L 25 10 C 26 10 27 10 28 11 L 31 13 C 33 14 34 16 34 18 L 34 26 C 34 27 33 28 32 28 L 31 28 C 31 30 29 32 27 32 C 25 32 23 30 23 28 L 17 28 C 17 30 15 32 13 32 C 11 32 9 30 9 28 L 8 28 C 7 28 6 27 6 26 Z" fill="#1a1a1a"/>
            
            <!-- Car body highlight -->
            <path d="M 7 18 C 7 16.5 8 15 9.5 14.2 L 12.2 12.5 C 13 12 13.8 12 14.5 12 L 25.5 12 C 26.2 12 27 12 27.8 12.5 L 30.5 14.2 C 32 15 33 16.5 33 18 L 33 25 C 33 25.5 32.5 26 32 26 L 31.5 26 C 31.3 27.7 29.8 29 28 29 C 26.2 29 24.7 27.7 24.5 26 L 15.5 26 C 15.3 27.7 13.8 29 12 29 C 10.2 29 8.7 27.7 8.5 26 L 8 26 C 7.5 26 7 25.5 7 25 Z" fill="#2d2d2d"/>
            
            <!-- Windshield -->
            <path d="M 10 15 C 11 13.5 12.5 12.5 14 12.5 L 26 12.5 C 27.5 12.5 29 13.5 30 15 L 30 19 C 30 19.5 29.5 20 29 20 L 11 20 C 10.5 20 10 19.5 10 19 Z" fill="#4a90e2" opacity="0.8"/>
            
            <!-- Side windows -->
            <path d="M 8 16 L 10 14.5 L 10 19.5 L 8 21 Z" fill="#4a90e2" opacity="0.6"/>
            <path d="M 32 16 L 30 14.5 L 30 19.5 L 32 21 Z" fill="#4a90e2" opacity="0.6"/>
            
            <!-- Door lines -->
            <line x1="20" y1="14" x2="20" y2="26" stroke="#404040" stroke-width="0.5"/>
            
            <!-- Headlights -->
            <ellipse cx="8" cy="20" rx="1.5" ry="2" fill="#ffffff" opacity="0.9"/>
            <ellipse cx="32" cy="20" rx="1.5" ry="2" fill="#ffffff" opacity="0.9"/>
            
            <!-- Wheels -->
            <circle cx="13" cy="28" r="4" fill="#1a1a1a"/>
            <circle cx="27" cy="28" r="4" fill="#1a1a1a"/>
            <circle cx="13" cy="28" r="2.5" fill="#333333"/>
            <circle cx="27" cy="28" r="2.5" fill="#333333"/>
            <circle cx="13" cy="28" r="1" fill="#666666"/>
            <circle cx="27" cy="28" r="1" fill="#666666"/>
            
            <!-- Uber-style top light indicator -->
            <rect x="18" y="8" width="4" height="2" rx="1" fill="#00d4ff" opacity="0.9"/>
          </svg>
        `)
      });
    }
    return drivers;
  };

  const markers = [];
  
  // Add pickup marker
  if (pickup) {
    markers.push({
      position: pickup.coordinates,
      title: 'Pickup Location',
      icon: 'data:image/svg+xml;base64,' + btoa(`
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- Drop shadow -->
          <ellipse cx="16" cy="28" rx="12" ry="2" fill="#000000" opacity="0.3"/>
          <!-- Pin body -->
          <path d="M16 4C11.6 4 8 7.6 8 12C8 18 16 26 16 26S24 18 24 12C24 7.6 20.4 4 16 4Z" fill="#00d4ff"/>
          <!-- Pin highlight -->
          <path d="M16 6C12.7 6 10 8.7 10 12C10 16.5 16 23 16 23S22 16.5 22 12C22 8.7 19.3 6 16 6Z" fill="#00b8e6"/>
          <!-- Inner circle -->
          <circle cx="16" cy="12" r="4" fill="#ffffff"/>
          <!-- Center dot -->
          <circle cx="16" cy="12" r="2" fill="#00d4ff"/>
        </svg>
      `)
    });
  }
  
  // Add destination marker
  if (destination) {
    markers.push({
      position: destination.coordinates,
      title: 'Destination',
      icon: 'data:image/svg+xml;base64,' + btoa(`
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- Drop shadow -->
          <ellipse cx="16" cy="28" rx="12" ry="2" fill="#000000" opacity="0.3"/>
          <!-- Pin body -->
          <path d="M16 4C11.6 4 8 7.6 8 12C8 18 16 26 16 26S24 18 24 12C24 7.6 20.4 4 16 4Z" fill="#ff4757"/>
          <!-- Pin highlight -->
          <path d="M16 6C12.7 6 10 8.7 10 12C10 16.5 16 23 16 23S22 16.5 22 12C22 8.7 19.3 6 16 6Z" fill="#ff3742"/>
          <!-- Inner circle -->
          <circle cx="16" cy="12" r="4" fill="#ffffff"/>
          <!-- Center dot -->
          <circle cx="16" cy="12" r="2" fill="#ff4757"/>
        </svg>
      `)
    });
  }
  
  // Add nearby drivers
  const nearbyDrivers = generateNearbyDrivers();
  markers.push(...nearbyDrivers);

  return (
    <div className="ride-map-booking fade-in" style={{ padding: '0' }}>
      <div className="booking-header mb-4">
        <h2 className="gradient-text" style={{ 
          fontSize: settings.largeText ? '2.5rem' : '2rem',
          fontWeight: '800',
          marginBottom: '0.5rem',
          textAlign: 'center',
          letterSpacing: '-0.02em'
        }}>
          Book Your Ride
        </h2>
        <p style={{
          textAlign: 'center',
          color: 'var(--text-secondary)',
          fontSize: '1.1rem',
          marginBottom: '2rem'
        }}>
          Choose your pickup and destination to get started
        </p>
      </div>

      {/* Location Inputs */}
      <div className="card glass-effect slide-up" style={{ marginBottom: '2rem' }}>
        <h3 style={{ 
          fontSize: '1.3rem', 
          fontWeight: '600', 
          marginBottom: '1.5rem',
          color: 'var(--text-color)'
        }}>
          Trip Details
        </h3>
        <div className="location-inputs">
          <div className="form-group">
            <label className="input-label text-primary" style={{ 
              display: 'flex', 
              alignItems: 'center',
              fontSize: '1rem',
              fontWeight: '600',
              marginBottom: '0.75rem'
            }}>
              <MapPin size={20} style={{ marginRight: '0.75rem', color: 'var(--success-color)' }} />
              Pickup Location
            </label>
            <LocationSearch
              placeholder="Where are you?"
              onLocationSelect={handlePickupSelect}
              value={pickup?.address || ''}
            />
          </div>

          <div className="form-group">
            <label className="input-label text-primary" style={{ 
              display: 'flex', 
              alignItems: 'center',
              fontSize: '1rem',
              fontWeight: '600',
              marginBottom: '0.75rem'
            }}>
              <Navigation size={20} style={{ marginRight: '0.75rem', color: 'var(--error-color)' }} />
              Destination
            </label>
            <LocationSearch
              placeholder="Where to?"
              onLocationSelect={handleDestinationSelect}
              value={destination?.address || ''}
            />
          </div>
        </div>
      </div>

      {/* Ride Type Selection */}
      <div className="card glass-effect scale-in" style={{ marginBottom: '2rem' }}>
        <label className="input-label text-primary" style={{ 
          display: 'flex', 
          alignItems: 'center',
          fontSize: '1.3rem',
          fontWeight: '600',
          marginBottom: '1.5rem'
        }}>
          <Users size={24} style={{ marginRight: '0.75rem', color: 'var(--primary-color)' }} />
          Choose Your Ride
        </label>
        <div className="ride-type-options grid grid-3" style={{ gap: '1rem' }}>
          {[
            { value: 'shared', label: 'Shared', description: '₹12/km', icon: '👥', color: 'var(--info-color)' },
            { value: 'standard', label: 'Standard', description: '₹18/km', icon: '🚗', color: 'var(--primary-color)' },
            { value: 'premium', label: 'Premium', description: '₹25/km', icon: '✨', color: 'var(--accent-color)' }
          ].map((type) => (
            <button
              key={type.value}
              onClick={() => setRideType(type.value)}
              className={`btn ${rideType === type.value ? 'btn-primary pulse' : 'btn-secondary'}`}
              style={{
                padding: '1.5rem',
                fontSize: settings.largeText ? '1rem' : '0.9rem',
                flexDirection: 'column',
                gap: '0.5rem',
                minHeight: '120px',
                border: rideType === type.value ? `2px solid ${type.color}` : '2px solid transparent',
                background: rideType === type.value ? 'var(--gradient-primary)' : 'rgba(255, 255, 255, 0.8)'
              }}
            >
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{type.icon}</div>
              <div style={{ fontWeight: '600', fontSize: '1.1rem' }}>{type.label}</div>
              <div style={{ fontSize: '0.9rem', opacity: 0.8, fontWeight: '500' }}>{type.description}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Map */}
      <div className="card glass-effect" style={{ padding: '1rem', marginBottom: '2rem' }}>
        <h3 style={{ 
          fontSize: '1.3rem', 
          fontWeight: '600', 
          marginBottom: '1rem',
          color: 'var(--text-color)',
          textAlign: 'center'
        }}>
          📍 Interactive Map
        </h3>
        <div className="map-container" style={{ 
          borderRadius: 'var(--border-radius-lg)', 
          overflow: 'hidden',
          boxShadow: 'var(--shadow-lg)'
        }}>
          <GoogleMap
            apiKey={apiKey}
            center={mapCenter}
            zoom={13}
            markers={markers}
            onMapClick={handleMapClick}
            directions={pickup && destination ? {
              origin: pickup.coordinates,
              destination: destination.coordinates
            } : undefined}
            style={{ height: '400px', width: '100%' }}
          />
        </div>
      </div>

      {/* Route Information */}
      {(pickup && destination) && (
        <div className="route-info card glass-effect slide-up" style={{ 
          background: 'var(--gradient-success)',
          color: 'white',
          textAlign: 'center'
        }}>
          <h3 style={{ 
            fontSize: settings.largeText ? '1.5rem' : '1.3rem',
            fontWeight: '700',
            marginBottom: '1.5rem'
          }}>
            🚀 Your Trip Summary
          </h3>
          
          {isCalculating ? (
            <div className="flex-center" style={{ padding: '3rem' }}>
              <div className="loading shimmer" style={{ 
                width: '40px', 
                height: '40px',
                border: '4px solid rgba(255, 255, 255, 0.3)',
                borderTopColor: 'white'
              }}></div>
              <span style={{ marginLeft: '1rem', fontSize: '1.1rem' }}>Calculating your perfect route...</span>
            </div>
          ) : (
            <div className="trip-details grid grid-3" style={{ gap: '1.5rem' }}>
              <div className="detail-card" style={{ 
                background: 'rgba(255, 255, 255, 0.2)',
                padding: '1.5rem',
                borderRadius: 'var(--border-radius-lg)',
                backdropFilter: 'blur(10px)'
              }}>
                <Navigation size={32} style={{ marginBottom: '0.75rem', opacity: 0.9 }} />
                <div style={{ fontSize: '0.9rem', opacity: 0.8, marginBottom: '0.5rem' }}>Distance</div>
                <div style={{ fontSize: '1.8rem', fontWeight: '700' }}>
                  {estimatedDistance.toFixed(1)} km
                </div>
              </div>
              
              <div className="detail-card" style={{ 
                background: 'rgba(255, 255, 255, 0.2)',
                padding: '1.5rem',
                borderRadius: 'var(--border-radius-lg)',
                backdropFilter: 'blur(10px)'
              }}>
                <Clock size={32} style={{ marginBottom: '0.75rem', opacity: 0.9 }} />
                <div style={{ fontSize: '0.9rem', opacity: 0.8, marginBottom: '0.5rem' }}>Duration</div>
                <div style={{ fontSize: '1.8rem', fontWeight: '700' }}>
                  {Math.round(estimatedDuration)} mins
                </div>
              </div>
              
              <div className="detail-card" style={{ 
                background: 'rgba(255, 255, 255, 0.2)',
                padding: '1.5rem',
                borderRadius: 'var(--border-radius-lg)',
                backdropFilter: 'blur(10px)'
              }}>
                <DollarSign size={32} style={{ marginBottom: '0.75rem', opacity: 0.9 }} />
                <div style={{ fontSize: '0.9rem', opacity: 0.8, marginBottom: '0.5rem' }}>Estimated Fare</div>
                <div style={{ fontSize: '2rem', fontWeight: '800' }}>
                  ₹{estimatedFare}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="action-buttons flex gap-3" style={{ marginTop: '2rem' }}>
        <button
          onClick={clearLocations}
          className="btn btn-secondary scale-in"
          style={{
            flex: '1',
            padding: settings.largeText ? '1.25rem 2rem' : '1rem 1.5rem',
            fontSize: settings.largeText ? '1.1rem' : '1rem',
            fontWeight: '600'
          }}
        >
          🗑️ Clear All
        </button>
        
        <button
          onClick={handleBookRide}
          disabled={!pickup || !destination || isCalculating}
          className={`btn btn-primary ${!pickup || !destination || isCalculating ? '' : 'pulse'}`}
          style={{
            flex: '2',
            padding: settings.largeText ? '1.25rem 2rem' : '1rem 1.5rem',
            fontSize: settings.largeText ? '1.1rem' : '1rem',
            fontWeight: '700',
            background: !pickup || !destination || isCalculating ? 'var(--text-muted)' : 'var(--gradient-primary)'
          }}
        >
          {isCalculating ? (
            <>
              <div className="loading" style={{ marginRight: '0.5rem' }}></div>
              Calculating...
            </>
          ) : (
            <>
              🚀 Book Ride - ₹{estimatedFare}
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default RideMapBooking;
