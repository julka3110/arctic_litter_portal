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

void bootstrapApp();
