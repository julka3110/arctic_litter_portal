const rowsPerPage = 10;
let currentPage = 1;
let highlightedMarker = null;
let filteredData = null;

function getSurveyColumns(props) {
	return [
		props.source_name,
		props.survey_name,
		props.survey_date,
		props.country,
		props.admin_unit_name,
		props.geoname,
		(props.geoname_dist).toFixed(2),
		props.total,
		props.plastic_polystyrene_pieces_gt_2_5_cm,
		props.plastic_polystyrene_pieces_lt_2_5_cm,
		props.drinks_bottles_containers_and_drums,
		props.food_package_and_assorted_jugs_and_containers,
		props.caps_lids,
		props.cigarettes_and_buds,
		props.cigarette_lighters,
		props.other_tobaco_related,
		props['4_6_pack_yokes'],
		props.plastic_bags,
		props.plastic_rope_string_small_nets,
		props.floats_buoys_fishing_lures_and_lines,
		props.disposable_tableware,
		props.balloons,
		props.personal_care_products,
		props.other_plastic,
		props.aluminum_tin_cans,
		props.aerosol_spray_cans,
		props.other_metal,
		props.glass_bottles,
		props.other_glass,
		props.gloves,
		props.tires_and_belts,
		props.other_rubber,
		props.cardboard_cartons,
		props.other_paper_and_cardboard,
		props.paper_bags,
		props.processed_wood,
		props.clothing_and_shoes,
		props.other_textiles,
		props.construction_materials,
		props.electronic_waste,
		props.other
	];
}

function createSurveyRow(feature) {
	const props = feature.properties;
	const tr = document.createElement('tr');

	tr.id = `row-${props.survey_id}`;
	tr.addEventListener('dblclick', () => {
		void zoomToMarker(props.survey_id);
	});

	getSurveyColumns(props).forEach(col => {
		const td = document.createElement('td');
		td.textContent = col !== null ? col : 'No data';
		tr.appendChild(td);
	});

	return tr;
}

function getCurrentPageFeatures() {
	if (!Array.isArray(filteredData)) {
		return [];
	}

	const start = (currentPage - 1) * rowsPerPage;
	const end = start + rowsPerPage;
	return filteredData.slice(start, end);
}

function updatePaginationControls() {
	const totalRows = Array.isArray(filteredData) ? filteredData.length : 0;
	const totalPages = Math.max(1, Math.ceil(totalRows / rowsPerPage));
	const clampedPage = Math.min(currentPage, totalPages);
	currentPage = Math.max(1, clampedPage);

	document.getElementById('page-info').textContent = `Page ${currentPage} of ${totalPages}`;
	document.getElementById('prev-btn').disabled = currentPage === 1;
	document.getElementById('next-btn').disabled = currentPage >= totalPages;
}

function renderTable() {
    // Auto-initialize filteredData only once on first render.
    if (!Array.isArray(filteredData)) {
        filteredData = Array.isArray(surveyData) ? [...surveyData] : [];
    }

    const tbody = document.getElementById('survey-table-body');
	tbody.innerHTML = '';

	const pageFeatures = getCurrentPageFeatures();

	if (pageFeatures.length === 0) {
		const tr = document.createElement('tr');
		const td = document.createElement('td');
		td.colSpan = document.querySelectorAll('#table-section thead th').length || 1;
		td.textContent = 'No surveys match current filters.';
		tr.appendChild(td);
		tbody.appendChild(tr);
	} else {
		pageFeatures.forEach(feature => {
			tbody.appendChild(createSurveyRow(feature));
		});
	}

    updatePaginationControls();
}

function prevPage() {
	if (currentPage > 1) {
		currentPage--;
		renderTable();
	}
}

function nextPage() {
	if (currentPage < Math.ceil(filteredData.length / rowsPerPage)) {
		currentPage++;
		renderTable();
	}
}


async function zoomToMarker(id) {
	const targetMarker = markersBySurveyId[id];

	if (!targetMarker) {
		console.warn(`No marker found for survey ID: ${id}`);
		return;
	}

	if (highlightedMarker && highlightedMarker !== targetMarker) {
		highlightedMarker.setStyle(highlightedMarker.defaultStyle);
	}

	targetMarker.setStyle({
		fillColor: 'red',
		color: 'red',
		radius: 10,
		weight: 3
	});
	pointLayer.zoomToShowLayer(targetMarker);
	highlightedMarker = targetMarker;

	setTimeout(() => {
		if (highlightedMarker===targetMarker) {
			targetMarker.setStyle(targetMarker.defaultStyle);
			highlightedMarker = null;
		}
	}, 2000);
}

async function showSurveyinTable(surveyId) {
	// const index = surveyData.findIndex(feature => feature.properties.survey_id === surveyId);
	const index = filteredData.findIndex(feature => feature.properties.survey_id === surveyId);
	
	//jesli ukryte przez bieżące filtry
	if (index === -1) {
		const existInOriginal = surveyData.some(feature => feature.properties.survey_id === surveyId);
		if (!existInOriginal) {
			console.warn(`Survey with ID ${surveyId} not found in original data.`);
			return;
		}
			
		const tbody = document.getElementById('survey-table-body');
		tbody.innerHTML = '';
		const tr = document.createElement('tr');
		const td = document.createElement('td');
		td.colSpan = document.querySelectorAll('#table-section thead th').length || 1;
		td.textContent = 'Survey hidden by current filters. Please adjust filters to see it in the table.';
		tr.appendChild(td);
		tbody.appendChild(tr);
		return;

	}

	const page = Math.floor(index / rowsPerPage) + 1;
	if (page !== currentPage) {
		currentPage = page;
		renderTable();
	}

	const row = document.getElementById(`row-${surveyId}`);
	if (!row) return;

	const originalBgColor = row.style.backgroundColor;
	row.scrollIntoView({
		behavior: 'smooth',
		block: 'center'
	});
	row.style.backgroundColor = '#ffeb3b';

	setTimeout(() => {
			row.style.backgroundColor = originalBgColor;
		}, 2000);

}

// function filterTable() {
// 	const sourceFilter = document.getElementById('filterSource').value.toLowerCase();
// 	const surveyNameFilter = document.getElementById('filterSurveyName').value.toLowerCase();
// 	const dateFilter = document.getElementById('filterDate').value.toLowerCase();
// 	const adminUnitFilter = document.getElementById('filterAdminUnit').value.toLowerCase();
// 	const geonameFilter = document.getElementById('filterGeoname').value.toLowerCase();

// 	filteredData = surveyData.filter(feature => {
// 		const props = feature.properties;
// 		return (
// 			(props.source_name?.toLowerCase() || '').includes(sourceFilter) &&
// 			(props.survey_name?.toLowerCase() || '').includes(surveyNameFilter) &&
// 			(props.survey_date?.toLowerCase() || '').includes(dateFilter) &&
// 			(props.admin_unit_name?.toLowerCase() || '').includes(adminUnitFilter) &&
// 			(props.geoname?.toLowerCase() || '').includes(geonameFilter)
// 		);
// 	});
// 	currentPage = 1;
// 	renderTable();
// }