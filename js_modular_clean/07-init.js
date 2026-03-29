// ============================================================
// ==================== INITIALIZATION ====================
// ============================================================

// displayAdminUnitsOnMap();

// function initializeCharts(features) {
// 	renderTable();
// 	wasteByCategoryChart(features);
// 	wastePerYearChart(features);
// 	surveysPerYearChart(features);
// 	wastePerSurveyChart(features);
// 	wastePerCountryChart(features);
//     wastePerMaterialChart(features);
// 	drawSankeyChart(features);
// }

// function initializeFilters(features) {
// 	setupYearFilter(features, 'wasteByCategory');
// 	setupYearFilter(features, 'wastePerCountry');
// 	setupYearFilter( features, 'wastePerSurvey');
//     setupYearFilter(features, 'wastePerMaterial');

// 	setupCategoryFilter(features, 'wastePerCountry');
// 	setupCategoryFilter(features, 'wastePerYear');
// 	setupCategoryFilter(features, 'surveysPerYear');
// 	setupCategoryFilter(features, 'wastePerSurvey');

// 	setupSourceFilter(features, 'wastePerCountry');
// 	setupSourceFilter(features, 'wasteByCategory');
// 	setupSourceFilter(features, 'wastePerYear');
// 	setupSourceFilter(features, 'surveysPerYear');
//     setupSourceFilter(features, 'wastePerMaterial');
// 	setupSourceFilter(features, 'wastePerSurvey');
// 	setupSourceFilter(features, 'table');

//     setupCountryFilter(features, 'wastePerYear');
//     setupCountryFilter(features, 'surveysPerYear');
//     setupCountryFilter(features, 'wasteByCategory');
//     setupCountryFilter(features, 'wastePerSurvey');
//     setupCountryFilter(features, 'wastePerMaterial');
//     setupCountryFilter(features, 'table');


// 	setupBboxFilter(features, 'wastePerYear');
// 	setupBboxFilter(features, 'surveysPerYear');
// 	setupBboxFilter(features, 'wasteByCategory');
// 	setupBboxFilter(features, 'wastePerSurvey');
//     setupBboxFilter(features, 'wastePerMaterial');
//     setupBboxFilter(features, 'table');
	
//     setupTextFilter(features, 'table');

// }

// function bindMapEvents() {
// 	map.on('zoomend', async () => {
// 		await handleZoom();
// 	});
// 	map.on('moveend', async () => {
// 		await refreshGeonamesInView();
// 	});
// }

function initializeComponents(features) {
    Object.values(componentsConfig).forEach(config => {
        if (config.draw) {
            config.draw(features);
        }
    });
}

function initializeFilters(features) {
    Object.keys(componentsConfig).forEach(componentName => {
        const config = componentsConfig[componentName];

        if (!config || !config.filters) {
            console.log('No filters defined for component:', componentName);
            return;
        }

        if (config.filters.year) {
            setupYearFilter(features, componentName);
        }
        if (config.filters.category) {
            setupCategoryFilter(features, componentName);
        }
        if (config.filters.source) {
            setupSourceFilter(features, componentName);
        }
        if (config.filters.country) {
            setupCountryFilter(features, componentName);
        }
        if (config.filters.bbox) {
            setupBboxFilter(features, componentName);
        }
        if (config.filters.textFilters) {
            setupTextFilter(features, componentName);
        }
    });
}

async function bootstrapApp() {
	try {
		const features = await loadAndDisplaySurveys();
		await loadGeonamesLayer();
		initializeComponents(features);
		initializeFilters(features);
	} catch (error) {
		console.error('Error loading surveys:', error);
	}
}

// bindMapEvents();
void bootstrapApp();
