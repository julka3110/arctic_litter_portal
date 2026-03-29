// ============================================================
// ==================== ADMIN UNITS ======================
// ============================================================

let adminUnitsLayer;

async function getAdminUnits() {
    try {
        const response = await fetch('http://127.0.0.1:8000/api/adminunits');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching admin units:', error);
        return null;
    }
}

function createAdminUnitsLayer(features) {
    return L.geoJSON(features, {
        pointToLayer: (feature, latlng) => {
            const name = feature.properties?.name;

            const marker = L.circleMarker(latlng, {
                radius: 2,
                fillColor: '#af890d',
                color: '#af890d',
                weight: 1,
                fillOpacity: 0.8
            });

            if (name) {
                marker.bindTooltip(name, {
                    permanent: true,
                    direction: 'top',
                    offset: [0, -5],
                    className: 'admin-unit-label'
                });
            }

            return marker;
        }
    });
}

async function loadAdminUnitsLayer() {
    const adminUnits = await getAdminUnits();
    if (!adminUnits || !adminUnits.features) {
        console.warn('Brak poprawnych danych z serwera. Przerwano rysowanie na mapie.');
        return;
    }

    if (adminUnitsLayer) {
        map.removeLayer(adminUnitsLayer);
        layerControl.removeLayer(adminUnitsLayer);
    }

    adminUnitsLayer = createAdminUnitsLayer(adminUnits.features);
    adminUnitsLayer.addTo(map);
    layerControl.addOverlay(adminUnitsLayer, 'Administrative Units');
}

