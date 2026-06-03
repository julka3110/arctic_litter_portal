const legendSymbols = {
    "GeoNames": "layer-symbol-geonames",
    "Surveys Locations": "layer-symbol-surveys-points",
    "Surveys Areas": "layer-symbol-surveys-areas",
    "Surveys Heatmap": "layer-symbol-surveys-heat"
};

const ZOOM_THRESHOLD = 7;
const GEONAME_MIN_ZOOM = 7;
const GEONAME_LABEL_ZOOM_THRESHOLD = 10;

let surveyData = [];
let pointLayer;
let realGeomLayer;
let geonameLayer;
let heatLayer;
let allGeonamesData = null;
const markersBySurveyId = {};


const osmLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
});

const esriLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    attribution: 'Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community'
});

const baseMaps = {
    "OpenStreetMap": osmLayer,
    "Esri World Imagery": esriLayer
};

const map = L.map('map', {
    worldCopyJump: true,
    center: [73.0, -50.0],
    zoom: 2,
    layers: [osmLayer]
});

const layerControl = L.control.layers(baseMaps, {}).addTo(map);



function refreshGeonamesInView() {
    if (!geonameLayer || !allGeonamesData) return;

    const currentZoom = map.getZoom();
    const mapContainer = map.getContainer();

    if (currentZoom >= GEONAME_LABEL_ZOOM_THRESHOLD) {
        mapContainer.classList.add('show-geoname-labels');
    } else {
        mapContainer.classList.remove('show-geoname-labels');
    }

    if (currentZoom >= GEONAME_MIN_ZOOM) {
        geonameLayer.clearLayers();
        
        const bounds = map.getBounds();
        const visibleFeatures = allGeonamesData.features.filter(feature => {
            const coords = feature.geometry?.coordinates;
            return coords && bounds.contains([coords[1], coords[0]]);
        });

        geonameLayer.addData(visibleFeatures);
    } else {
        geonameLayer.clearLayers();
    }
}

async function loadGeonamesLayer() {
    geonameLayer = L.geoJSON(null, {
        pointToLayer: (feature, latlng) => {
            const name = feature.properties?.name;

            const marker = L.circleMarker(latlng, {
                radius: 2,
                fillColor: '#0f766e',
                color: '#0f766e',
                weight: 1,
                fillOpacity: 0.8
            });

            if (name) {
                marker.bindTooltip(name, {
                    permanent: true,
                    direction: 'top',
                    offset: [0, -5],
                    className: 'geoname-label'
                });
            }

            return marker;
        }
    });

    layerControl.addOverlay(geonameLayer, createLegendName('GeoNames'));

    try {
        const response = await fetch('./data/geonames.geojson');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        allGeonamesData = await response.json();
        refreshGeonamesInView();
    } catch (error) {
        console.error('Error loading geonames:', error);
        return null;
    }
}


function createHeatmap(features) {
if (!features || features.length === 0) return;

    if (heatLayer) {
        if (map.hasLayer(heatLayer)) map.removeLayer(heatLayer);
        layerControl.removeLayer(heatLayer);
    }

    const heatPoints = [];
    let maxTotal = 0;

    features.forEach(feature => {
        const center = L.geoJSON(feature).getBounds().getCenter();
        const total = Number(feature?.properties?.total) || 1;

        maxTotal = Math.max(maxTotal, total);
        heatPoints.push([center.lat, center.lng, total]);
    });

    heatLayer = L.heatLayer(heatPoints, {
        radius: 28,
        blur: 22,
        max: 100,
        gradient: {
            0.1: '#0000aa',
            0.3: '#00bfff',
            0.5: '#00ff00',
            0.7: '#ffff00',
            0.9: '#ff0000',
            1.0: '#ffffff'
        }
    });
    layerControl.addOverlay(heatLayer, createLegendName('Surveys Heatmap'));
}

function createSurveyAreasLayer(features) {
    return L.geoJSON(features, {
        filter: feature => feature.geometry.type !== 'Point',
        style: { color: '#f6051d', weight: 3, fillOpacity: 0.5 }
    });
}

function createSurveyPointLayer(features) {
    const clusterGroup = L.markerClusterGroup({disableClusteringAtZoom: 18});
    const grouped = {};

    L.geoJSON(features).eachLayer(feature => {
        const center = feature.getBounds ? feature.getBounds().getCenter() : feature.getLatLng();
        
        const coordKey = `${center.lat.toFixed(5)},${center.lng.toFixed(5)}`;

        if (!grouped[coordKey]) grouped[coordKey] = { center, surveys: [] };
        grouped[coordKey].surveys.push(feature.feature.properties);
    });

    Object.values(grouped).forEach(({ center, surveys }) => {
        const defaultColor = '#1f77b4';
        const defaultMarkerStyle = {
            radius: 5,
            fillColor: defaultColor,
            color: defaultColor,
            weight: 1,
            fillOpacity: 0.8
        };

        const marker = L.circleMarker(center, defaultMarkerStyle);
        marker.defaultStyle = { ...defaultMarkerStyle };

        surveys.forEach(s => markersBySurveyId[s.survey_id] = marker);

        let popupHTML = '<div style="max-height: 150px; overflow-y: auto;"><b>Surveys at this location:</b><ul>';
        surveys.forEach(s => {
            popupHTML += `
                <li>
                    <b>${s.survey_name}</b><br>
                    Date: ${s.survey_date}<br>
                    Total Items: ${s.total}<br>
                    <button class="popup-btn" id="tableBtn_${s.survey_id}">Show in Table</button>
                    <button class="popup-btn" id="detailsBtn_${s.survey_id}">Show Details</button>
                </li><hr>`;
        });
        popupHTML += '</ul></div>';

        marker.bindPopup(popupHTML);

        marker.on('popupopen', () => {
            surveys.forEach(s => {
                document.getElementById(`tableBtn_${s.survey_id}`)?.addEventListener('click', () => showSurveyinTable(s.survey_id));
                document.getElementById(`detailsBtn_${s.survey_id}`)?.addEventListener('click', () => showSurveyDetails(s.survey_id));
            });
        });

        clusterGroup.addLayer(marker);
    });

    return clusterGroup;
}

async function getSureysData() {
    try {
        const response = await fetch('./data/surveys.geojson');
        if (!response.ok) throw new Error(`Błąd sieci: ${response.status}`);
        
        const data = await response.json();
        return data.features || [];

    } catch (error) {
        console.error('Błąd podczas pobierania danych ankiet:', error);
        return { features: [] };

    }
}

function updateMapWithSurveys(features) {
    if (pointLayer) {
        map.removeLayer(pointLayer);
        layerControl.removeLayer(pointLayer);
    }

    if (realGeomLayer) {
        map.removeLayer(realGeomLayer);
        layerControl.removeLayer(realGeomLayer);
    }

    if (heatLayer) {
        map.removeLayer(heatLayer);
        layerControl.removeLayer(heatLayer);
    }

    realGeomLayer = createSurveyAreasLayer(features);
    pointLayer = createSurveyPointLayer(features);
    createHeatmap(features);

    pointLayer.addTo(map);
    layerControl.addOverlay(pointLayer, createLegendName('Surveys Locations'));
    layerControl.addOverlay(realGeomLayer, createLegendName('Surveys Areas'));
}

async function loadAndDisplaySurveys() {
    const features = await getSureysData();

    if (features.length === 0) {
        console.warn('No survey data available to display on the map.');
    } else {
        updateMapWithSurveys(features);
    }

    surveyData = features;
    return surveyData;
}
 
async function handleZoom() {
    if (!realGeomLayer || !surveyData) return;

    const currentZoom = map.getZoom();
    realGeomLayer.clearLayers();    

    if (currentZoom >= ZOOM_THRESHOLD) {
        realGeomLayer.addData(surveyData);
    } else {
        return;
    }

    
    
}

function createLegendName(layerName) { 
    const symbolClass = legendSymbols[layerName] || '';

    return `<span class="layer-legend-item">
                <span class="layer-legend-symbol ${symbolClass}"></span>
                <span>${layerName}</span>
            </span>`; 
}

map.on('moveend', refreshGeonamesInView);
map.on('zoomend', handleZoom);