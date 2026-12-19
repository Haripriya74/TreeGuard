import React, { useMemo, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import { Trees, MapPin, User, Activity, ExternalLink, Compass } from 'lucide-react';

// Custom Colored Leaflet Marker Icons with Tree ID Badge
const createTreeIcon = (treeCode, healthStatus, survivalStatus) => {
  let color = '#16a34a'; // Green (Healthy)
  const healthUpper = (healthStatus || '').toUpperCase();
  const survivalUpper = (survivalStatus || '').toUpperCase();

  if (survivalUpper === 'DEAD' || healthUpper === 'DEAD') {
    color = '#64748b'; // Gray
  } else if (healthUpper === 'UNHEALTHY' || survivalUpper === 'AT_RISK') {
    color = '#dc2626'; // Red
  } else if (healthUpper === 'STRESSED') {
    color = '#ea580c'; // Orange
  } else if (healthUpper === 'UNKNOWN' || (!healthStatus && !survivalStatus)) {
    color = '#0284c7'; // Blue for Unknown / Active baseline
  }

  const label = treeCode || 'TREE';

  const html = `
    <div style="
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      cursor: pointer;
      user-select: none;
      transform: translate(-50%, -100%);
      filter: drop-shadow(0 3px 6px rgba(0,0,0,0.3));
    ">
      <div style="
        background: #0f172a;
        color: #ffffff;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.02em;
        padding: 2px 7px;
        border-radius: 6px;
        white-space: nowrap;
        border: 1.5px solid ${color};
        margin-bottom: 2px;
        display: flex;
        align-items: center;
        gap: 5px;
        box-shadow: 0 2px 5px rgba(0,0,0,0.25);
      ">
        <span style="width: 7px; height: 7px; border-radius: 50%; background-color: ${color}; display: inline-block;"></span>
        <span>${label}</span>
      </div>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 36" width="26" height="38">
        <path d="M12 0C5.373 0 0 5.373 0 12c0 9 12 24 12 24s12-15 12-24c0-6.627-5.373-12-12-12z" fill="${color}" stroke="#ffffff" stroke-width="1.8"/>
        <circle cx="12" cy="12" r="5" fill="#ffffff"/>
        <circle cx="12" cy="12" r="3" fill="${color}"/>
      </svg>
    </div>
  `;

  return L.divIcon({
    className: 'tree-map-custom-pin',
    html: html,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
    popupAnchor: [0, -42]
  });
};

// Map Recenter & Auto-Fit Helper Component
const ChangeMapView = ({ dispersedTrees, center, zoom }) => {
  const map = useMap();
  useEffect(() => {
    if (dispersedTrees && dispersedTrees.length > 0) {
      if (dispersedTrees.length === 1) {
        map.setView([dispersedTrees[0].renderedLat, dispersedTrees[0].renderedLng], zoom || 15);
      } else {
        const latLngs = dispersedTrees.map((t) => [t.renderedLat, t.renderedLng]);
        const bounds = L.latLngBounds(latLngs);
        if (bounds.isValid()) {
          map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 });
        }
      }
    } else if (center && center[0] && center[1]) {
      map.setView(center, zoom || 13);
    }
  }, [dispersedTrees, center, zoom, map]);
  return null;
};

const LeafletTreeMap = ({ trees = [], height = '450px', center = [12.9716, 77.5946], zoom = 12 }) => {
  // Disperse duplicate/overlapping coordinates so every single tree has a distinct, clickable pin
  const dispersedTrees = useMemo(() => {
    const valid = trees.filter(
      (t) => t.latitude != null && t.longitude != null && !isNaN(Number(t.latitude)) && !isNaN(Number(t.longitude))
    );

    // Group by coordinates rounded to 4 decimals (~11 meters)
    const groups = new Map();
    valid.forEach((tree) => {
      const lat = Number(tree.latitude);
      const lng = Number(tree.longitude);
      const key = `${lat.toFixed(4)},${lng.toFixed(4)}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push({ ...tree, latitude: lat, longitude: lng });
    });

    const result = [];
    groups.forEach((group) => {
      const count = group.length;
      if (count === 1) {
        result.push({
          ...group[0],
          renderedLat: group[0].latitude,
          renderedLng: group[0].longitude,
          hasOverlap: false,
          clusterIndex: 1,
          clusterTotal: 1,
        });
      } else {
        // Disperse clustered pins using sunflower / golden spiral distribution
        group.forEach((tree, idx) => {
          const radius = 0.00022 * Math.sqrt(idx + 1); // ~25m to ~100m radius
          const angle = idx * 2.3999632; // golden angle in radians (~137.5 deg)
          const latRad = (tree.latitude * Math.PI) / 180;
          const dLat = radius * Math.cos(angle);
          const dLng = (radius * Math.sin(angle)) / Math.max(0.1, Math.cos(latRad));
          result.push({
            ...tree,
            renderedLat: tree.latitude + dLat,
            renderedLng: tree.longitude + dLng,
            hasOverlap: true,
            clusterIndex: idx + 1,
            clusterTotal: count,
          });
        });
      }
    });

    return result;
  }, [trees]);

  const defaultCenter = dispersedTrees.length > 0
    ? [dispersedTrees[0].renderedLat, dispersedTrees[0].renderedLng]
    : center;

  return (
    <div style={{ height, width: '100%', borderRadius: '16px', overflow: 'hidden', border: '1px solid #cbd5e1', position: 'relative' }}>
      <MapContainer center={defaultCenter} zoom={zoom} scrollWheelZoom={true} style={{ height: '100%', width: '100%' }}>
        <ChangeMapView dispersedTrees={dispersedTrees} center={defaultCenter} zoom={zoom} />
        {/* OpenStreetMap Tile Layer - NO Google Maps */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {dispersedTrees.map((tree) => {
          const icon = createTreeIcon(tree.treeCode, tree.latestHealthStatus, tree.latestSurvivalStatus);
          const healthStatusUpper = (tree.latestHealthStatus || 'UNKNOWN').toUpperCase();

          const healthBg = healthStatusUpper === 'HEALTHY'
            ? '#dcfce7'
            : healthStatusUpper === 'STRESSED'
            ? '#ffedd5'
            : healthStatusUpper === 'DEAD'
            ? '#f1f5f9'
            : healthStatusUpper === 'UNHEALTHY'
            ? '#fee2e2'
            : '#e0f2fe';

          const healthTextColor = healthStatusUpper === 'HEALTHY'
            ? '#15803d'
            : healthStatusUpper === 'STRESSED'
            ? '#c2410c'
            : healthStatusUpper === 'DEAD'
            ? '#475569'
            : healthStatusUpper === 'UNHEALTHY'
            ? '#b91c1c'
            : '#0369a1';

          return (
            <Marker key={tree.id} position={[tree.renderedLat, tree.renderedLng]} icon={icon}>
              <Popup>
                <div style={{ padding: '6px', minWidth: '220px', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
                  {/* Tree ID Badge & Health Status */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '8px' }}>
                    <span style={{ fontWeight: 800, fontSize: '0.82rem', color: '#166534', backgroundColor: '#dcfce7', padding: '3px 8px', borderRadius: '6px' }}>
                      {tree.treeCode}
                    </span>
                    <span style={{
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      backgroundColor: healthBg,
                      color: healthTextColor
                    }}>
                      {tree.latestHealthStatus || 'ACTIVE'}
                    </span>
                  </div>

                  {/* Tree Name & Species */}
                  <div style={{ fontWeight: 800, fontSize: '0.98rem', color: '#0f172a', marginBottom: '2px' }}>
                    {tree.treeName || 'Tree Sapling'}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#15803d', fontWeight: 600, fontStyle: 'italic', marginBottom: '8px' }}>
                    Species: {tree.species || 'Unable to determine'}
                  </div>

                  {/* Required Detailed Attributes Card */}
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '5px',
                    fontSize: '0.78rem',
                    color: '#334155',
                    backgroundColor: '#f8fafc',
                    padding: '8px 10px',
                    borderRadius: '8px',
                    marginBottom: '10px',
                    border: '1px solid #e2e8f0'
                  }}>
                    <div>
                      <strong style={{ color: '#475569' }}>Health Status:</strong>{' '}
                      <span style={{ fontWeight: 700, color: healthTextColor }}>
                        {tree.latestHealthStatus || 'UNKNOWN'}
                      </span>
                    </div>

                    <div>
                      <strong style={{ color: '#475569' }}>Assigned Caretaker:</strong>{' '}
                      <span style={{ fontWeight: 600, color: tree.assignedCaretakerName ? '#0f172a' : '#64748b' }}>
                        {tree.assignedCaretakerName || 'Not Assigned'}
                      </span>
                    </div>

                    <div>
                      <strong style={{ color: '#475569' }}>Location:</strong>{' '}
                      <span>
                        {tree.locationAddress ? `${tree.locationAddress} ` : ''}
                        <span style={{ color: '#64748b', fontSize: '0.72rem' }}>
                          (GPS: {tree.latitude?.toFixed(4)}, {tree.longitude?.toFixed(4)})
                        </span>
                      </span>
                    </div>

                    {tree.hasOverlap && (
                      <div style={{ fontSize: '0.7rem', color: '#64748b', fontStyle: 'italic', borderTop: '1px dashed #cbd5e1', paddingTop: '4px', marginTop: '2px' }}>
                        Pin {tree.clusterIndex} of {tree.clusterTotal} at this site (dispersed for visibility)
                      </div>
                    )}
                  </div>

                  <Link 
                    to={`/admin/trees/${tree.id}`} 
                    style={{
                      display: 'block',
                      textAlign: 'center',
                      backgroundColor: '#15803d',
                      color: '#ffffff',
                      padding: '7px 12px',
                      borderRadius: '6px',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      textDecoration: 'none'
                    }}
                  >
                    View Tree Details →
                  </Link>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default LeafletTreeMap;
