let currentlyOpenSurveyId = null;

function closeSidebar() {
	const sidebar = document.getElementById('survey-sidebar');
	sidebar.classList.remove('open');
	currentlyOpenSurveyId = null;
}

async function getSurveySourceCategories(surveyId) {
	try {
		// const response = await fetch(`http://127.0.0.1:8000/api/surveys/${surveyId}/source-categories`);
		const response = await fetch(`./data/source_results.json`);
		if (!response.ok) {
			throw new Error(`HTTP error! status: ${response.status}`);
		}

		const allCategories = await response.json();
		const filredCategories = allCategories.filter(category => category.survey_id === surveyId);
		console.log('Source categories for survey ID', surveyId, ':', filredCategories);
		return filredCategories;
	} catch (error) {
		console.error('Error fetching source categories:', error);
		return [];
	}
}

function buildPanelHeaderHtml(survey) {
	return `
<div class="panel-header">
	<h2>${survey.properties.survey_name}</h2>

	<div class="meta">
		<div><span>Source:</span> ${survey.properties.source_name}</div>
		<div><span>Date:</span> ${survey.properties.survey_date || '-'}</div>
		<div><span>Total Waste Items:</span> ${survey.properties.total || '0'}</div>
	</div>
</div>
`;
}

function buildSourceDataHtml(survey) {
	let htmlContent = `
<div class="panel-section">
<h3>Source Survey Information</h3>
<div class="source-box">
`;

	const raw = survey.properties.source_data;
	if (raw && typeof raw === 'object') {
		Object.keys(raw).forEach(key => {
			htmlContent += `
		<div class="source-row">
			<span class="meta-label">${key}: </span>
			<span class="meta-value">${raw[key]}</span>
		</div>
		`;
		});
	} else {
		htmlContent += '<div class="source-row"><i>No raw data available</i></div>';
	}

	htmlContent += '</div></div>';
	return htmlContent;
}

function buildWasteRowsHtml(sourceCategories) {
	if (!sourceCategories || sourceCategories.length === 0) {
		return '<p>No waste data available</p>';
	}

	const sortedCategories = [...sourceCategories].sort((a, b) => b.item_count - a.item_count);
	const maxValue = Math.max(...sortedCategories.map(c => c.item_count));

	let rowsHtml = '';
	sortedCategories.forEach(category => {
		const percent = maxValue > 0 ? (category.item_count / maxValue) * 100 : 0;
		rowsHtml += `
		<div class="waste-row">
			<div class="waste-header">
				<span>${category.category_label}</span>
				<span class="value">${category.item_count}</span>
			</div>
			<div class="bar">
				<div style="width:${percent}%"></div>
			</div>
		</div>
		`;
	});

	return rowsHtml;
}

function buildWasteSectionHtml(sourceCategories) {
	return `
<div class="panel-section">
	<h3>Found Waste Items by Source Category</h3>
	${buildWasteRowsHtml(sourceCategories)}
</div>
`;
}

async function showSurveyDetails(surveyId) {
	const sidebar = document.getElementById('survey-sidebar');
	const content = document.getElementById('survey-sidebar-content');

    const survey = surveyData.find(feature => feature.properties.survey_id === surveyId);
	if (!survey) {
		console.warn(`Survey with ID ${surveyId} not found.`);
		return;
	}

	currentlyOpenSurveyId = surveyId;

	content.innerHTML = buildPanelHeaderHtml(survey) + buildSourceDataHtml(survey);
	const sourceCategories = await getSurveySourceCategories(surveyId);
	if (currentlyOpenSurveyId !=surveyId) {
		return;
	}
	content.innerHTML += buildWasteSectionHtml(sourceCategories);
	sidebar.classList.add('open');
}