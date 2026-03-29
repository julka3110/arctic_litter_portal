// ============================================================
// ==================== COMPONENTS CONFIG =======================
// ============================================================

const componentsConfig = {
	wastePerYear: {
		filters: {
			category: 'categoryFilterWastePerYear',
			source: 'sourceFilterWastePerYear',
            year: 'yearFilterWastePerYear',
            country: 'countryFilterWastePerYear',
			bbox: 'bboxFilterWastePerYear'
		},
		draw: (data) => wastePerYearChart(data)
	},

	surveysPerYear: {
		filters: {
			category: 'categoryFilterSurveysPerYear',
			source: 'sourceFilterSurveysPerYear',
            year: 'yearFilterSurveysPerYear',
            country: 'countryFilterSurveysPerYear',
			bbox: 'bboxFilterSurveysPerYear'
		},
		draw: (data) => surveysPerYearChart(data)
	},

	wasteByCategory: {
		filters: {
			year: 'yearFilterWasteByCategory',
			source: 'sourceFilterWasteByCategory',
            country: 'countryFilterWasteByCategory',
			bbox: 'bboxFilterWasteByCategory'
		},
		draw: (data) => wasteByCategoryChart(data)
	},

	wastePerCountry: {
		filters: {
			year: 'yearFilterWastePerCountry',
			category: 'categoryFilterWastePerCountry',
			source: 'sourceFilterWastePerCountry'
		},
		draw: (data) => wastePerCountryChart(data)
	},

    wastePerMaterial: {
        filters: {
            year: 'yearFilterWastePerMaterial',
            source: 'sourceFilterWastePerMaterial',
            country: 'countryFilterWastePerMaterial',
            bbox: 'bboxFilterWastePerMaterial'
        },
        draw: (data) => wastePerMaterialChart(data)
    },

	wastePerSurvey: {
		filters: {
			year: 'yearFilterWastePerSurvey',
			category: 'categoryFilterWastePerSurvey',
			source: 'sourceFilterWastePerSurvey',
            country: 'countryFilterWastePerSurvey',
			bbox: 'bboxFilterWastePerSurvey'
		},
		draw: (data) => wastePerSurveyChart(data)
 	},

    table: {
        filters: {
            source: 'sourceFilterTable', 
            country: 'countryFilterTable', 
            bbox: 'bboxFilterTable', 
            textFilters: [
                { id: 'filterSurveyName', property: 'survey_name' },
                { id: 'filterDate', property: 'survey_date' },
				{ id: 'filterAdminUnit', property: 'admin_unit_name' },
                { id: 'filterGeoname', property: 'geoname' }
            ]
        },
        draw: (filteredFeatures) => {
            filteredData = filteredFeatures;
            currentPage = 1;
            renderTable();
        }
    }
};