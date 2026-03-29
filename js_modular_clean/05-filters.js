// ============================================================
// ==================== FILTER FUNCTIONS ====================
// ============================================================

function filterFeaturesByYear(features, yearValue) {
	if (!yearValue) {
		return features;
	}

	const selectedYear = parseInt(yearValue, 10);

	return features.filter(feature => {
        if (!feature.properties.survey_date) return false; // Odfiltrowuje puste daty
		const year = new Date(feature.properties.survey_date).getFullYear();
		return year === selectedYear;
	});
}

function filterFeaturesByCategory(features, categoryValue) {
	if (!categoryValue) {
		return features;
	}

	return features
		.filter(feature => Number(feature.properties[categoryValue] || 0) > 0)
		.map(feature => ({
			...feature,
			properties: {
				...feature.properties,
				total: Number(feature.properties[categoryValue] || 0)
			}
		}));
}

function filterFeaturesBySource(features, sourceValue) {
	if (!sourceValue) {
		return features;
	}

	return features.filter(feature => feature.properties.source_name === sourceValue);
}

function filterFeaturesByCountry(features, countryValue) {
	if (!countryValue) {
		return features;
	}
	return features.filter(feature => feature.properties.country === countryValue);
}

function filterFeaturesByBBox(features, bboxValue) {
	if (!bboxValue || !map) {
		return features;
	}

	const bounds = map.getBounds();

	return features.filter(feature => {
		if (!feature || !feature.geometry) {
			return false;
		}

		const surveyId = feature.properties ? feature.properties.survey_id : null;
		if (surveyId !== null && markersBySurveyId[surveyId]) {
			const markerLatLng = markersBySurveyId[surveyId].getLatLng();
			return bounds.contains(markerLatLng);
		}

		if (feature.geometry.type === 'Point') {
			const [lng, lat] = feature.geometry.coordinates || [];
			if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
				return false;
			}
			return bounds.contains([lat, lng]);
		}

		const featureLayer = L.geoJSON(feature);
		const featureBounds = featureLayer.getBounds();
		return featureBounds.isValid() && bounds.intersects(featureBounds);
	});
}

function filterFeaturesByText(features, textValue, propertyName) {
	if (!textValue) return features;

	const lowerText = textValue.toLowerCase().trim();

	return features.filter(feature => {
		const value = String(feature?.properties?.[propertyName] ?? '').toLowerCase();
		return value.includes(lowerText);
	});
}


function applyFilters(features, componentName) {
	const config = componentsConfig[componentName];
	let filtered = features;

	if (config.filters.year) {
		const yearSelect = document.getElementById(config.filters.year);
		filtered = filterFeaturesByYear(filtered, yearSelect ? yearSelect.value : '');
	}

	if (config.filters.category) {
		const categorySelect = document.getElementById(config.filters.category);
		const categoryKey = categorySelect ? categorySelect.value : '';
		filtered = filterFeaturesByCategory(filtered, categoryKey);
	}

	if (config.filters.source) {
		const sourceSelect = document.getElementById(config.filters.source);
		const sourceValue = sourceSelect ? sourceSelect.value : '';
		filtered = filterFeaturesBySource(filtered, sourceValue);
	}

	if (config.filters.country) {
		const countrySelect = document.getElementById(config.filters.country);
		const countryValue = countrySelect ? countrySelect.value : '';
		filtered = filterFeaturesByCountry(filtered, countryValue);
	}

	if (config.filters.bbox) {
		const bboxCheckbox = document.getElementById(config.filters.bbox);
		const bboxValue = bboxCheckbox ? bboxCheckbox.checked : false;
		filtered = filterFeaturesByBBox(filtered, bboxValue);
	}

	if (config.filters.textFilters) {
		config.filters.textFilters.forEach(filter => {
			const textInput = document.getElementById(filter.id);
			const textValue = textInput ? textInput.value : '';
			filtered = filterFeaturesByText(filtered, textValue, filter.property);
		});
	}


	config.draw(filtered);
}

// ============================================================
// ==================== FILTER SETUP =======================
// ============================================================

function setupYearFilter(features, componentName) {
	const config = componentsConfig[componentName];
	if (!config || !config.filters.year) {
		return;
	}
	const selectId = componentsConfig[componentName].filters.year;

	const select = document.getElementById(selectId);
	if (!select) {
		return;
	}

	const yearSet = new Set();
	for (const {properties} of features) {
		if (!properties.survey_date) continue; // Pomija puste daty
		const year = new Date(properties.survey_date).getFullYear();
		yearSet.add(year);
	}

	const years = [...yearSet].sort((a, b) => a - b);

	years.forEach(year => {
		const option = document.createElement('option');
		option.value = year;
		option.textContent = year;
		select.appendChild(option);
	});

	select.addEventListener('change', () => {
		applyFilters(features, componentName);
	});
}

function setupCategoryFilter( features, componentName) {
	const config = componentsConfig[componentName];
	if (!config || !config.filters.category) {
		return;
	}
	const selectId = componentsConfig[componentName].filters.category;
	
	const select = document.getElementById(selectId);
	if (!select) {
		return;
	}

	const categoriesSet = new Set();
	const categoryKeys = Object.keys(CATEGORY_LABELS);
	
	for (const {properties} of features) {
		for (const key of categoryKeys) {
			if (Number(properties[key] || 0) > 0) {
				categoriesSet.add(key);
			}
		}
	}
	const categories = [...categoriesSet]

	categories.forEach(category => {
		const option = document.createElement('option');
		option.value = category;
		option.textContent = CATEGORY_LABELS[category] || category.replace(/_/g, ' ');
		select.appendChild(option);
	});

	select.addEventListener('change', () => {
		applyFilters(features, componentName);
	});
}

function setupSourceFilter( features, componentName) {
	const config = componentsConfig[componentName];
	if (!config || !config.filters.source) {
		return;
	}
	const selectId = componentsConfig[componentName].filters.source;

	const select = document.getElementById(selectId);
	if (!select) {
		return;
	}

	const sourcesSet = new Set();
	for (const feature of features) {
		const source = feature.properties.source_name || 'Unknown';
		sourcesSet.add(source);
	}

	const sources = [...sourcesSet]

	sources.forEach(source => {
		const option = document.createElement('option');
		option.value = source;
		option.textContent = source;
		select.appendChild(option);
	});

	select.addEventListener('change', () => {
		applyFilters(features, componentName);
	});
}

function setupCountryFilter( features, componentName) {
	const config = componentsConfig[componentName];	if (!config || !config.filters.country) {
		return;
	}
	const selectId = componentsConfig[componentName].filters.country;

	const select = document.getElementById(selectId);
	if (!select) {
		return;
	}

	const countriesSet = new Set();
	for (const feature of features) {
		const country = feature.properties.country || 'Unknown';
		countriesSet.add(country);
	}

	const countries = [...countriesSet]

	countries.forEach(country => {
		const option = document.createElement('option');
		option.value = country;
		option.textContent = country;
		select.appendChild(option);
	});

	select.addEventListener('change', () => {
		applyFilters(features, componentName);
	});
}


function setupBboxFilter( features, componentName) {
	const config = componentsConfig[componentName];
	if (!config || !config.filters.bbox) {
		return;
	}
	const checkboxId = componentsConfig[componentName].filters.bbox;

	const checkbox = document.getElementById(checkboxId);
	if (!checkbox) {
		return;
	}

	checkbox.addEventListener('change', () => {
		applyFilters(features, componentName);
	});

	map.on('moveend', () => {
		if (checkbox.checked) {
			applyFilters(features, componentName);
		}
	});
}

function setupTextFilter( features, componentName) {
	const config = componentsConfig[componentName];
	if (!config || !config.filters.textFilters) {
		return;
	}

	let timeout;

	config.filters.textFilters.forEach(filter => {
		const input = document.getElementById(filter.id);

		if (!input) {
			return;
		}

		input.addEventListener('input', () => {
			clearTimeout(timeout);
			timeout = setTimeout(() => {
				applyFilters(features, componentName);
			}, 300);
		});
	});
}

