import React, { useEffect, useRef, useState } from 'react';
import { Wrapper, Status } from '@googlemaps/react-wrapper';

interface MapProps {
  center: google.maps.LatLngLiteral;
  zoom: number;
  onMapClick?: (location: google.maps.LatLngLiteral) => void;
  markers?: Array<{
    position: google.maps.LatLngLiteral;
    title?: string;
    icon?: string;
  }>;
  directions?: {
    origin: google.maps.LatLngLiteral;
    destination: google.maps.LatLngLiteral;
  };
  style?: React.CSSProperties;
}

const Map: React.FC<MapProps> = ({ 
  center, 
  zoom, 
  onMapClick, 
  markers = [], 
  directions,
  style = { height: '400px', width: '100%' }
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map>();
  const [directionsService, setDirectionsService] = useState<google.maps.DirectionsService>();
  const [directionsRenderer, setDirectionsRenderer] = useState<google.maps.DirectionsRenderer>();

  useEffect(() => {
    if (ref.current && !map) {
      const newMap = new window.google.maps.Map(ref.current, {
        center,
        zoom,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
        styles: [
          {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }]
          }
        ]
      });

      setMap(newMap);
      setDirectionsService(new google.maps.DirectionsService());
      setDirectionsRenderer(new google.maps.DirectionsRenderer({
        suppressMarkers: true, // Don't show default A/B markers since we have custom ones
        polylineOptions: {
          strokeColor: '#00d4ff', // Uber-style blue route line
          strokeWeight: 8,
          strokeOpacity: 1.0,
          geodesic: true,
          icons: [{
            icon: {
              path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
              scale: 3,
              fillColor: '#00d4ff',
              fillOpacity: 1,
              strokeColor: '#ffffff',
              strokeWeight: 1
            },
            offset: '50%',
            repeat: '200px'
          }]
        }
      }));

      if (onMapClick) {
        newMap.addListener('click', (e: google.maps.MapMouseEvent) => {
          if (e.latLng) {
            onMapClick({
              lat: e.latLng.lat(),
              lng: e.latLng.lng()
            });
          }
        });
      }
    }
  }, [ref, map, center, zoom, onMapClick]);

  // Update map center when center prop changes
  useEffect(() => {
    if (map && center) {
      console.log('GoogleMap - Updating map center to:', center);
      map.setCenter(center);
      map.panTo(center);
    }
  }, [map, center]);

  // Update markers
  useEffect(() => {
    if (map) {
      // Clear existing markers
      markers.forEach((markerData) => {
        new google.maps.Marker({
          position: markerData.position,
          map,
          title: markerData.title,
          icon: markerData.icon ? {
            url: markerData.icon,
            scaledSize: new google.maps.Size(32, 32)
          } : undefined
        });
      });
    }
  }, [map, markers]);

  // Handle directions
  useEffect(() => {
    if (map && directionsService && directionsRenderer && directions) {
      console.log('GoogleMap - Setting up directions:', directions);
      directionsRenderer.setMap(map);
      
      directionsService.route({
        origin: directions.origin,
        destination: directions.destination,
        travelMode: google.maps.TravelMode.DRIVING,
        avoidHighways: false,
        avoidTolls: false
      }, (result, status) => {
        console.log('GoogleMap - Directions result:', status, result);
        if (status === 'OK' && result) {
          directionsRenderer.setDirections(result);
          console.log('GoogleMap - Route displayed successfully');
        } else {
          console.error('GoogleMap - Directions failed:', status);
        }
      });
    } else if (map && directionsRenderer && !directions) {
      // Clear directions when no route is needed
      directionsRenderer.setMap(null);
    }
  }, [map, directionsService, directionsRenderer, directions]);

  return <div ref={ref} style={style} />;
};

const render = (status: Status): React.ReactElement => {
  console.log('GoogleMap render status:', status);
  
  switch (status) {
    case Status.LOADING:
      return (
        <div style={{ 
          height: '400px', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          background: 'var(--bg-secondary)',
          borderRadius: 'var(--border-radius)'
        }}>
          <div>Loading Google Maps...</div>
        </div>
      );
    case Status.FAILURE:
      return (
        <div style={{ 
          height: '400px', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          background: 'var(--bg-secondary)',
          borderRadius: 'var(--border-radius)',
          color: 'var(--error-color)',
          flexDirection: 'column',
          textAlign: 'center',
          padding: '2rem'
        }}>
          <div>🔑 Google Maps APIs Not Enabled</div>
          <div style={{ fontSize: '0.9rem', marginTop: '1rem', lineHeight: '1.4' }}>
            <strong>Enable these APIs in Google Cloud Console:</strong><br/>
            1. Go to APIs & Services → Library<br/>
            2. Search and enable: "Geocoding API"<br/>
            3. Search and enable: "Places API (New)"<br/>
            4. Search and enable: "Maps JavaScript API"<br/>
            5. Wait 2-3 minutes for activation
          </div>
        </div>
      );
    default:
      return (
        <div style={{ 
          height: '400px', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          background: 'var(--bg-secondary)',
          borderRadius: 'var(--border-radius)'
        }}>
          <div>Initializing Maps...</div>
        </div>
      );
  }
};

interface GoogleMapProps extends MapProps {
  apiKey: string;
}

const GoogleMap: React.FC<GoogleMapProps> = ({ apiKey, ...mapProps }) => {
  console.log('GoogleMap - API Key:', apiKey ? `${apiKey.substring(0, 10)}...` : 'Missing');
  console.log('GoogleMap - Props:', { center: mapProps.center, zoom: mapProps.zoom, markers: mapProps.markers?.length });
  
  if (!apiKey) {
    return (
      <div style={{ 
        height: '400px', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: 'var(--bg-secondary)',
        borderRadius: 'var(--border-radius)',
        color: 'var(--error-color)'
      }}>
        Google Maps API Key Required
      </div>
    );
  }

  return (
    <Wrapper 
      apiKey={apiKey} 
      render={render} 
      libraries={['places']}
      version="weekly"
    >
      <Map {...mapProps} />
    </Wrapper>
  );
};

export default GoogleMap;
