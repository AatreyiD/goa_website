// Initialize map
const map = L.map('map').setView([15.2993, 74.1240], 10);

// Add base layer
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
}).addTo(map);

// Layer groups
const layers = {
    goa: L.layerGroup(),
    margao_buildings: L.layerGroup(),
    margao_roads: L.layerGroup()
};

// Add default layer
layers.goa.addTo(map);

// Generic GeoJSON loader
function loadGeoJSON(url, targetLayer, style = {}) {
    document.getElementById('loading').style.display = 'block';

    fetch(url)
        .then(res => res.json())
        .then(data => {
            targetLayer.clearLayers();

            L.geoJSON(data, {
                style: style,
                onEachFeature: function(feature, layer) {
                    if (feature.properties) {
                        let popupContent = '<div class="popup-content">';
                        for (let key in feature.properties) {
                            popupContent += `<strong>${key}:</strong> ${feature.properties[key]}<br>`;
                        }
                        popupContent += '</div>';
                        layer.bindPopup(popupContent);
                    }
                }
            }).addTo(targetLayer);

            if (targetLayer.getLayers().length > 0) {
                const group = new L.FeatureGroup(targetLayer.getLayers());
                map.fitBounds(group.getBounds());
            }

            document.getElementById('loading').style.display = 'none';
        });
}

// GeoJSON loaders
function loadGoaGeoJSON() {
    loadGeoJSON('layers/Goa.geojson', layers.goa, {
        color: '#0066cc',
        weight: 3,
        fillColor: '#3399ff',
        fillOpacity: 0.3,
        opacity: 0.8
    });
}

function loadMargaoBuildingsGeoJSON() {
    loadGeoJSON('layers/Margao_building.geojson', layers.margao_buildings, {
        color: '#cc0000',
        weight: 1,
        fillColor: '#ff6666',
        fillOpacity: 0.5,
        opacity: 0.8
    });
}

function loadMargaoRoadsGeoJSON() {
    loadGeoJSON('layers/Margao_road.geojson', layers.margao_roads, {
        color: '#00cc00',
        weight: 3,
        fillColor: '#66ff66',
        fillOpacity: 0.6,
        opacity: 0.8
    });
}

// Sidebar layer switching
const layerItems = document.querySelectorAll('.layer-item');
let activeLayer = 'goa';

layerItems.forEach(item => {
    item.addEventListener('click', function() {
        layerItems.forEach(i => i.classList.remove('active'));
        this.classList.add('active');

        layers[activeLayer].removeFrom(map);

        const newLayer = this.getAttribute('data-layer');
        layers[newLayer].addTo(map);

        switch(newLayer) {
            case 'goa':
                if (layers.goa.getLayers().length === 0) loadGoaGeoJSON();
                break;
            case 'margao_buildings':
                if (layers.margao_buildings.getLayers().length === 0) loadMargaoBuildingsGeoJSON();
                break;
            case 'margao_roads':
                if (layers.margao_roads.getLayers().length === 0) loadMargaoRoadsGeoJSON();
                break;
        }

        activeLayer = newLayer;
    });
});

// Controls
document.getElementById('zoomIn').addEventListener('click', () => map.zoomIn());
document.getElementById('zoomOut').addEventListener('click', () => map.zoomOut());
document.getElementById('resetView').addEventListener('click', () => map.setView([15.2993, 74.1240], 10));


// Load default Goa layer
loadGoaGeoJSON();