import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  APILoadingStatus,
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from "@vis.gl/react-google-maps";
import { Crosshair, LocateFixed, MapPin, Navigation, Search, X } from "lucide-react";
import { GlowButton } from "@/components/ui/premium";

const DEFAULT_CENTER: google.maps.LatLngLiteral = { lat: 20.5937, lng: 78.9629 };
const ATTRIBUTION_ID = "gmp_git_agentskills_v1";
const MAP_ID = "DEMO_MAP_ID";

type PickupRequestItem = {
  id: number;
  pgLocation: string;
  pgName: string;
};

type SelectedPlaceState = {
  position: google.maps.LatLngLiteral;
  name: string;
  address?: string;
};

type RouteSummary = {
  distanceMeters: number;
  durationMillis: number;
};

function getLocationErrorMessage(error: GeolocationPositionError) {
  if (error.code === error.PERMISSION_DENIED) {
    return "Location permission was denied. Search for a pickup area or enable location access in your browser.";
  }

  if (error.code === error.POSITION_UNAVAILABLE) {
    return "Your current location is unavailable right now. Search still works.";
  }

  return "Location lookup timed out. Search still works.";
}

function formatDistance(distanceMeters: number): string {
  if (distanceMeters < 1000) return `${Math.round(distanceMeters)} m`;
  return `${(distanceMeters / 1000).toFixed(1)} km`;
}

function formatDuration(durationMillis: number): string {
  const totalMinutes = Math.max(1, Math.round(durationMillis / 60000));
  if (totalMinutes < 60) return `${totalMinutes} min`;
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

function GoogleLocationMapContent({
  pickupRequests,
  onRouteOptimized,
  authFailed,
  loadError,
}: {
  pickupRequests: PickupRequestItem[];
  onRouteOptimized?: (orderedIds: number[]) => void;
  authFailed: boolean;
  loadError: string;
}) {
  const map = useMap();
  const loadingStatus = useApiLoadingStatus();
  const placesLib = useMapsLibrary("places");
  const routesLib = useMapsLibrary("routes");

  const [userMarkerRef, userMarker] = useAdvancedMarkerRef();
  const [selectedMarkerRef, selectedMarker] = useAdvancedMarkerRef();
  const [activeInfoWindow, setActiveInfoWindow] = useState<"user" | "selected" | null>(null);

  const [currentLocation, setCurrentLocation] = useState<google.maps.LatLngLiteral | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<SelectedPlaceState | null>(null);
  const [locationMessage, setLocationMessage] = useState("Requesting your current location...");
  const [error, setError] = useState("");
  const [isLocating, setIsLocating] = useState(false);

  // Places Autocomplete (New) state
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<google.maps.places.AutocompleteSuggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const sessionTokenRef = useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const searchContainerRef = useRef<HTMLDivElement | null>(null);
  const searchSeqRef = useRef(0);
  const skipNextFetchRef = useRef(false);
  const listboxId = useId();

  // Route state
  const [routeSummary, setRouteSummary] = useState<RouteSummary | null>(null);
  const onRouteOptimizedRef = useRef(onRouteOptimized);
  onRouteOptimizedRef.current = onRouteOptimized;

  const isMapReady = loadingStatus === APILoadingStatus.LOADED && !!map && !authFailed && !loadError;

  const effectiveError = authFailed
    ? "Google Maps authentication failed. Check GOOGLE_MAPS_API_KEY, HTTP referrer restrictions, billing, and enabled APIs (Maps JavaScript API, Places API (New), Routes API)."
    : loadError
      ? loadError
      : loadingStatus === APILoadingStatus.AUTH_FAILURE
        ? "Google Maps authentication failed. Check GOOGLE_MAPS_API_KEY, referrer restrictions, billing, and enabled APIs."
        : loadingStatus === APILoadingStatus.FAILED
          ? "Google Maps failed to load. Check your network and API configuration."
          : "";

  const requestLocation = useCallback(() => {
    if (!map) return;

    if (!navigator.geolocation) {
      setLocationMessage("Geolocation is not supported by this browser. Search still works.");
      return;
    }

    setIsLocating(true);
    setLocationMessage("Requesting your current location...");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const current = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        setCurrentLocation(current);
        setLocationMessage("Current location pinned.");
        setIsLocating(false);
        map.panTo(current);
        map.setZoom(15);
      },
      (geoError) => {
        setLocationMessage(getLocationErrorMessage(geoError));
        setIsLocating(false);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 60000,
        timeout: 12000,
      },
    );
  }, [map]);

  // Request user location once the map is loaded
  const hasRequestedInitialLocationRef = useRef(false);
  useEffect(() => {
    if (isMapReady && !hasRequestedInitialLocationRef.current) {
      hasRequestedInitialLocationRef.current = true;
      requestLocation();
    }
  }, [isMapReady, requestLocation]);

  const centerOnCurrentLocation = () => {
    if (currentLocation && map) {
      map.panTo(currentLocation);
      map.setZoom(15);
      setActiveInfoWindow("user");
      return;
    }
    requestLocation();
  };

  // Close autocomplete dropdown on outside click
  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
        setHighlightedIndex(-1);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  // Fetch Places API (New) Autocomplete suggestions with session token
  useEffect(() => {
    if (skipNextFetchRef.current) {
      skipNextFetchRef.current = false;
      return;
    }

    const trimmed = query.trim();
    if (!trimmed || !placesLib || !isMapReady) {
      setSuggestions([]);
      setIsSearching(false);
      setHighlightedIndex(-1);
      return;
    }

    const seq = ++searchSeqRef.current;
    const timer = window.setTimeout(async () => {
      try {
        setIsSearching(true);
        if (!sessionTokenRef.current) {
          sessionTokenRef.current = new placesLib.AutocompleteSessionToken();
        }

        const request: google.maps.places.AutocompleteRequest = {
          input: trimmed,
          sessionToken: sessionTokenRef.current,
          language: "en",
          region: "in",
          internalUsageAttributionIds: [ATTRIBUTION_ID],
          ...(currentLocation
            ? {
                locationBias: {
                  center: currentLocation,
                  radius: 10000,
                },
              }
            : {}),
        };

        const { suggestions: nextSuggestions } =
          await placesLib.AutocompleteSuggestion.fetchAutocompleteSuggestions(request);

        if (seq !== searchSeqRef.current) return;
        setSuggestions(nextSuggestions.filter((s) => !!s.placePrediction));
        setIsDropdownOpen(true);
        setHighlightedIndex(-1);
        setError("");
      } catch (err) {
        if (seq !== searchSeqRef.current) return;
        setSuggestions([]);
        setError(
          err instanceof Error
            ? `Place search unavailable: ${err.message}`
            : "Place search failed. Check that Places API (New) is enabled.",
        );
      } finally {
        if (seq === searchSeqRef.current) {
          setIsSearching(false);
        }
      }
    }, 220);

    return () => window.clearTimeout(timer);
  }, [query, placesLib, isMapReady, currentLocation]);

  const handleSelectSuggestion = useCallback(
    async (suggestion: google.maps.places.AutocompleteSuggestion) => {
      if (!suggestion.placePrediction || !map) return;

      try {
        setIsSearching(true);
        setIsDropdownOpen(false);
        setHighlightedIndex(-1);

        const place = suggestion.placePrediction.toPlace();
        await place.fetchFields({
          fields: ["displayName", "formattedAddress", "location", "viewport"],
        });

        // Reset session token immediately after fetchFields consumes the session
        sessionTokenRef.current = null;

        if (!place.location) {
          setError("We could not find coordinates for that place. Try a more specific search.");
          return;
        }

        const position: google.maps.LatLngLiteral = {
          lat: place.location.lat(),
          lng: place.location.lng(),
        };
        const label =
          place.displayName ||
          place.formattedAddress ||
          suggestion.placePrediction.text.text ||
          "Selected place";

        skipNextFetchRef.current = true;
        setQuery(label);
        setSuggestions([]);
        setError("");
        setSelectedPlace({
          position,
          name: label,
          address: place.formattedAddress ?? undefined,
        });
        setActiveInfoWindow("selected");

        if (place.viewport) {
          map.fitBounds(place.viewport);
        } else {
          map.panTo(position);
          map.setZoom(15);
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? `Could not load place details: ${err.message}`
            : "Could not load selected place details.",
        );
      } finally {
        setIsSearching(false);
      }
    },
    [map],
  );

  // Route optimization via modern Routes API (Route.computeRoutes)
  useEffect(() => {
    if (!isMapReady || !map || !routesLib || !currentLocation) {
      setRouteSummary(null);
      return;
    }

    if (pickupRequests.length === 0) {
      setRouteSummary(null);
      return;
    }

    let cancelled = false;
    let activePolylines: google.maps.Polyline[] = [];
    let activeMarkers: google.maps.marker.AdvancedMarkerElement[] = [];

    async function computeAndRenderRoute() {
      if (!map || !routesLib || !currentLocation) return;

      const hasIntermediates = pickupRequests.length > 1;
      const intermediates: google.maps.routes.Waypoint[] = hasIntermediates
        ? pickupRequests.slice(0, -1).map((req) => ({ location: req.pgLocation }))
        : [];
      const destination = pickupRequests[pickupRequests.length - 1].pgLocation;

      const request: google.maps.routes.ComputeRoutesRequest = {
        origin: currentLocation,
        destination,
        travelMode: routesLib.TravelMode.DRIVING,
        ...(hasIntermediates
          ? {
              intermediates,
              optimizeWaypointOrder: true,
              fields: [
                "path",
                "legs",
                "viewport",
                "distanceMeters",
                "durationMillis",
                "optimizedIntermediateWaypointIndices",
              ],
            }
          : {
              fields: ["path", "legs", "viewport", "distanceMeters", "durationMillis"],
            }),
        internalUsageAttributionIds: [ATTRIBUTION_ID],
      };

      try {
        const { routes } = await routesLib.Route.computeRoutes(request);
        if (cancelled || !routes || routes.length === 0) return;

        const primaryRoute = routes[0];

        // Render route polylines via modern Route.createPolylines()
        activePolylines = primaryRoute.createPolylines();
        activePolylines.forEach((polyline) => {
          polyline.setOptions({
            strokeColor: "#10b981",
            strokeWeight: 5,
            strokeOpacity: 0.9,
          });
          polyline.setMap(map);
        });

        // Render labeled waypoint markers via modern Route.createWaypointAdvancedMarkers()
        const waypointMarkers = await primaryRoute.createWaypointAdvancedMarkers();
        if (cancelled) {
          waypointMarkers.forEach((m) => {
            m.map = null;
          });
          return;
        }
        activeMarkers = waypointMarkers;
        activeMarkers.forEach((marker) => {
          marker.map = map;
        });

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport);
        }

        if (
          typeof primaryRoute.distanceMeters === "number" &&
          typeof primaryRoute.durationMillis === "number"
        ) {
          setRouteSummary({
            distanceMeters: primaryRoute.distanceMeters,
            durationMillis: primaryRoute.durationMillis,
          });
        }

        if (onRouteOptimizedRef.current) {
          if (pickupRequests.length === 1) {
            onRouteOptimizedRef.current([pickupRequests[0].id]);
          } else if (primaryRoute.optimizedIntermediateWaypointIndices) {
            const optimizedIds = primaryRoute.optimizedIntermediateWaypointIndices
              .map((idx) => pickupRequests[idx]?.id)
              .filter((id): id is number => typeof id === "number");
            optimizedIds.push(pickupRequests[pickupRequests.length - 1].id);
            onRouteOptimizedRef.current(optimizedIds);
          }
        }
      } catch (err) {
        if (cancelled) return;
        setRouteSummary(null);
        console.error("Routes API calculation failed:", err);
      }
    }

    void computeAndRenderRoute();

    return () => {
      cancelled = true;
      activePolylines.forEach((p) => p.setMap(null));
      activeMarkers.forEach((m) => {
        m.map = null;
      });
    };
  }, [isMapReady, map, routesLib, currentLocation, pickupRequests]);

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isDropdownOpen || suggestions.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === "Enter" && highlightedIndex >= 0) {
      e.preventDefault();
      void handleSelectSuggestion(suggestions[highlightedIndex]);
    } else if (e.key === "Escape") {
      setIsDropdownOpen(false);
      setHighlightedIndex(-1);
    }
  };

  return (
    <div className="overflow-hidden border border-[var(--border-strong)] bg-[var(--surface-primary)]" data-testid="card-google-map-view">
      <div className="flex flex-col gap-4 border-b border-[var(--border-strong)] bg-[var(--surface-secondary)] p-4 md:flex-row md:items-center md:justify-between md:p-5">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-[var(--text-primary)]">
            <MapPin size={16} className="text-[var(--brand-accent)]" />
            <span>Redistribution Mapping & Optimization</span>
          </h3>
          <p className="mt-1 text-xs font-medium text-[var(--text-secondary)]">
            Live Google Maps view with Places search and Routes API optimization for pickups.
          </p>
        </div>
        <GlowButton
          type="button"
          variant="outline"
          className="h-10 rounded-xl border-[var(--border-strong)] bg-[var(--surface-primary)] text-xs font-bold uppercase tracking-wider"
          onClick={centerOnCurrentLocation}
          disabled={!isMapReady || isLocating}
        >
          <LocateFixed size={15} />
          <span>{isLocating ? "Locating..." : "My Location"}</span>
        </GlowButton>
      </div>

      <div className="relative h-[360px] w-full md:h-[460px]">
        {/* Places API (New) Autocomplete Search Overlay */}
        <div
          ref={searchContainerRef}
          className="absolute left-3 right-3 top-3 z-10 md:left-5 md:right-auto md:w-[min(420px,calc(100%-2.5rem))]"
        >
          <div className="flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-primary)] px-3 py-2 shadow-lg focus-within:border-[var(--brand-accent)]">
            <Search size={16} className="shrink-0 text-[var(--text-muted)]" />
            <input
              type="text"
              role="combobox"
              aria-expanded={isDropdownOpen && suggestions.length > 0}
              aria-controls={listboxId}
              aria-activedescendant={
                highlightedIndex >= 0 ? `${listboxId}-option-${highlightedIndex}` : undefined
              }
              aria-autocomplete="list"
              aria-label="Search places or pickup addresses"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (!isDropdownOpen) setIsDropdownOpen(true);
              }}
              onFocus={() => {
                if (suggestions.length > 0) setIsDropdownOpen(true);
              }}
              onKeyDown={handleInputKeyDown}
              disabled={!isMapReady}
              className="h-9 min-w-0 flex-1 bg-transparent text-sm font-semibold text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
              placeholder="Search places or pickup addresses"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setQuery("");
                  setSuggestions([]);
                  setIsDropdownOpen(false);
                  sessionTokenRef.current = null;
                }}
                className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)]"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {isDropdownOpen && (suggestions.length > 0 || isSearching) && (
            <ul
              id={listboxId}
              role="listbox"
              aria-label="Place suggestions"
              className="mt-1.5 max-h-64 overflow-y-auto rounded-xl border border-[var(--border-strong)] bg-[var(--surface-primary)] p-1.5 shadow-xl"
            >
              {isSearching && suggestions.length === 0 ? (
                <li className="px-3 py-2 text-xs font-semibold text-[var(--text-muted)]">
                  Searching places...
                </li>
              ) : (
                suggestions.map((suggestion, idx) => {
                  const prediction = suggestion.placePrediction;
                  if (!prediction) return null;
                  const isHighlighted = idx === highlightedIndex;
                  return (
                    <li
                      key={prediction.placeId || idx}
                      id={`${listboxId}-option-${idx}`}
                      role="option"
                      aria-selected={isHighlighted}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        void handleSelectSuggestion(suggestion);
                      }}
                      onMouseEnter={() => setHighlightedIndex(idx)}
                      className={`flex cursor-pointer items-start gap-2.5 rounded-lg px-3 py-2 text-left transition-colors ${
                        isHighlighted
                          ? "bg-[var(--brand-accent)]/10 text-[var(--text-primary)]"
                          : "text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]"
                      }`}
                    >
                      <MapPin size={14} className="mt-0.5 shrink-0 text-[var(--brand-accent)]" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold">
                          {prediction.mainText?.text || prediction.text.text}
                        </p>
                        {prediction.secondaryText?.text && (
                          <p className="truncate text-[11px] font-medium text-[var(--text-secondary)]">
                            {prediction.secondaryText.text}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })
              )}
            </ul>
          )}
        </div>

        {/* Interactive Google Map with Explicit Container Dimensions */}
        <GoogleMap
          mapId={MAP_ID}
          defaultCenter={DEFAULT_CENTER}
          defaultZoom={5}
          gestureHandling="greedy"
          clickableIcons={true}
          fullscreenControl={true}
          mapTypeControl={false}
          streetViewControl={false}
          internalUsageAttributionIds={[ATTRIBUTION_ID]}
          style={{ width: "100%", height: "100%" }}
          aria-label="Interactive Google map"
        >
          {currentLocation && (
            <AdvancedMarker
              ref={userMarkerRef}
              position={currentLocation}
              title="Your current location"
              clickable={true}
              onClick={() => setActiveInfoWindow("user")}
            >
              <Pin background="#10b981" borderColor="#047857" glyphColor="#ffffff" />
            </AdvancedMarker>
          )}

          {selectedPlace && (
            <AdvancedMarker
              ref={selectedMarkerRef}
              position={selectedPlace.position}
              title={selectedPlace.name}
              clickable={true}
              onClick={() => setActiveInfoWindow("selected")}
            >
              <Pin background="#0ea5e9" borderColor="#0369a1" glyphColor="#ffffff" />
            </AdvancedMarker>
          )}

          {activeInfoWindow === "user" && userMarker && (
            <InfoWindow anchor={userMarker} onCloseClick={() => setActiveInfoWindow(null)}>
              <div className="text-xs font-semibold text-slate-900">
                <p className="font-bold">Your Current Location</p>
                {currentLocation && (
                  <p className="text-slate-600">
                    {currentLocation.lat.toFixed(4)}, {currentLocation.lng.toFixed(4)}
                  </p>
                )}
              </div>
            </InfoWindow>
          )}

          {activeInfoWindow === "selected" && selectedMarker && selectedPlace && (
            <InfoWindow anchor={selectedMarker} onCloseClick={() => setActiveInfoWindow(null)}>
              <div className="max-w-[220px] text-xs font-semibold text-slate-900">
                <p className="font-bold">{selectedPlace.name}</p>
                {selectedPlace.address && <p className="mt-0.5 text-slate-600">{selectedPlace.address}</p>}
              </div>
            </InfoWindow>
          )}
        </GoogleMap>

        {loadingStatus === APILoadingStatus.LOADING && !effectiveError && (
          <div className="absolute inset-0 flex items-center justify-center bg-[var(--surface-primary)]/80 backdrop-blur-sm">
            <div className="flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-primary)] px-4 py-3 text-xs font-black uppercase tracking-wider text-[var(--text-primary)]">
              <Crosshair size={15} className="text-[var(--brand-accent)]" />
              Loading map
            </div>
          </div>
        )}

        {effectiveError && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-[var(--surface-primary)] p-5 text-center">
            <div className="max-w-md rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-secondary)] p-5">
              <p className="text-sm font-black text-[var(--text-primary)]">Map unavailable</p>
              <p className="mt-2 text-xs font-semibold leading-relaxed text-[var(--text-secondary)]">
                {effectiveError}
              </p>
            </div>
          </div>
        )}
      </div>

      {(locationMessage || selectedPlace || routeSummary || error) && !effectiveError && (
        <div className="flex flex-col gap-2 border-t border-[var(--border-subtle)] bg-[var(--surface-secondary)] px-4 py-3 text-xs font-semibold text-[var(--text-secondary)] md:flex-row md:flex-wrap md:items-center md:justify-between">
          <span>{locationMessage}</span>
          <div className="flex flex-wrap items-center gap-3">
            {routeSummary && (
              <span className="inline-flex items-center gap-1.5 text-[var(--text-primary)]">
                <Navigation size={12} className="text-[var(--brand-accent)]" />
                Route: {formatDistance(routeSummary.distanceMeters)} ·{" "}
                {formatDuration(routeSummary.durationMillis)}
              </span>
            )}
            {selectedPlace && (
              <span className="text-[var(--brand-accent)]">Selected: {selectedPlace.name}</span>
            )}
            {error && <span className="text-[var(--status-danger)]">{error}</span>}
          </div>
        </div>
      )}
    </div>
  );
}

export function GoogleLocationMap({
  pickupRequests = [],
  onRouteOptimized,
}: {
  pickupRequests?: PickupRequestItem[];
  onRouteOptimized?: (orderedIds: number[]) => void;
}) {
  const apiKey = typeof __GOOGLE_MAPS_API_KEY__ !== "undefined" ? __GOOGLE_MAPS_API_KEY__ : "";
  const [authFailed, setAuthFailed] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const prevHandler = window.gm_authFailure;
    window.gm_authFailure = () => {
      setAuthFailed(true);
      prevHandler?.();
    };
    return () => {
      window.gm_authFailure = prevHandler;
    };
  }, []);

  if (!apiKey) {
    return (
      <div
        className="overflow-hidden border border-[var(--border-strong)] bg-[var(--surface-primary)]"
        data-testid="card-google-map-view"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-strong)] bg-[var(--surface-secondary)] p-4 md:p-5">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-[var(--text-primary)]">
              <MapPin size={16} className="text-[var(--brand-accent)]" />
              <span>Redistribution Mapping & Optimization</span>
            </h3>
            <p className="mt-1 text-xs font-medium text-[var(--text-secondary)]">
              Live Google Maps view with Places search and Routes API optimization for pickups.
            </p>
          </div>
        </div>
        <div className="flex min-h-[360px] items-center justify-center p-5 text-center md:min-h-[460px]">
          <div className="max-w-md rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-secondary)] p-5">
            <p className="text-sm font-black text-[var(--text-primary)]">Map unavailable</p>
            <p className="mt-2 text-xs font-semibold leading-relaxed text-[var(--text-secondary)]">
              Google Maps is not configured. Set GOOGLE_MAPS_API_KEY in the environment and restart
              the app.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <APIProvider
      apiKey={apiKey}
      version="weekly"
      libraries={["places", "marker", "routes"]}
      language="en"
      region="IN"
      onError={(err) => {
        setLoadError(
          err instanceof Error
            ? err.message
            : "Google Maps could not be initialized. Check your network and API configuration.",
        );
      }}
    >
      <GoogleLocationMapContent
        pickupRequests={pickupRequests}
        onRouteOptimized={onRouteOptimized}
        authFailed={authFailed}
        loadError={loadError}
      />
    </APIProvider>
  );
}
