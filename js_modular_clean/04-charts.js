const CATEGORY_LABELS = {
    'plastic_polystyrene_pieces_gt_2_5_cm': 'Plastic and Eps Pieces (> 2.5 cm)',
    'plastic_polystyrene_pieces_lt_2_5_cm': 'Plastic and Eps Pieces (0.5 - 2.5 cm)',
    'drinks_bottles_containers_and_drums': 'Drinks bottles, Containers and Drums',
    'food_package_and_assorted_jugs_and_containers': 'Food Package and Assorted Jugs and Containers',
    'caps_lids': 'Caps/Lids',
    'cigarettes_and_buds': 'Cigarettes and Buds',
    'cigarette_lighters': 'Cigarette Lighters',
    'other_tobaco_related': 'Other Tobacco Products',
    '4_6_pack_yokes': '4/6 Pack Yokes',
    'plastic_bags': 'Plastic Bags',
    'plastic_rope_string_small_nets': 'Plastic rope, string, small nets',
    'floats_buoys_fishing_lures_and_lines': 'Floats, Buoys, Fishing Lures and Lines',
    'disposable_tableware': 'Disposable Tableware',
    'balloons': 'Ballons',
    'personal_care_products': 'Personal care products',
    'other_plastic': 'Other Plastic Items',
    'aluminum_tin_cans': 'Aluminum/Tin Cans',
    'aerosol_spray_cans': 'Aerosol/Spray Cans',
    'other_metal': 'Other Metal',
    'glass_bottles': 'Glass Bottles',
    'other_glass': 'Other Glass',
    'gloves': 'Gloves',
    'tires_and_belts': 'Tires and Belts',
    'other_rubber': 'Other Rubber',
    'cardboard_cartons': 'Cardboard Cartons',
    'other_paper_and_cardboard': 'Other Paper and Cardboard',
    'paper_bags': 'Paper Bags',
    'processed_wood': 'Processed wood',
    'clothing_and_shoes': 'Clothing and shoes',
    'other_textiles': 'Other Textiles',
    'construction_materials': 'Construction Materials',
    'electronic_waste': 'Electronic Waste',
    'other': 'Other'
};

const MATERIAL_LABELS = {
    'material_cloth_fabric': 'Cloth/Fabric',
    'material_glass': 'Glass',
    'material_metal': 'Metal',
    'material_plastic': 'Plastic',
    'material_processed_lumber': 'Processed Lumber',
    'material_rubber': 'Rubber',
    'material_other': 'Other'
};

const TOTAL_WASTE_COLOR_PALETTE = [
	'#E6194B', '#3CB44B', '#FFE119', '#0082C8', '#F58231', '#911EB4', '#46F0F0', '#F032E6',
	'#D2F53C', '#FABEBE', '#008080', '#E6BEFF', '#AA6E28', '#FFFAC8', '#800000', '#AAFFC3',
	'#808000', '#FFD8B1', '#000080', '#808080', '#1B9E77', '#D95F02', '#7570B3', '#E7298A',
	'#66A61E', '#E6AB02', '#A6761D', '#666666', '#A6CEE3', '#B2DF8A', '#FB9A99', '#FDBF6F',
	'#CAB2D6', '#6A3D9A', '#B15928', '#17BECF', '#BCBD22', '#7F7F7F', '#FF1493', '#00CED1'
];

let wasteByCategoryChartInstance;
let wastePerCountryChartInstance;
let wastePerYearChartInstance;
let surveysPerYearChartInstance;
let wastePerSurveyChartInstance;
let wastePerMaterialChartInstance;



// ============================================================
// ==================== CHART RENDERING ====================
// ============================================================

function wasteByCategoryChart(features) {
	let sum = {};
	const keys = Object.keys(CATEGORY_LABELS);

    // 2. Inicjalizujemy sumy zerami
    keys.forEach(k => sum[k] = 0);

    // 3. Sumujemy dane po wszystkich widocznych ankietach
    features.forEach(f => {
        keys.forEach(k => {
            // Zabezpieczamy się Number(), żeby uniknąć błędów przy dodawaniu null/string
            sum[k] += (Number(f.properties[k]) || 0); 
        });
    });

    // 4. Bierzemy gotowe, ładne etykiety prosto ze słownika
    const labels = keys.map(key => CATEGORY_LABELS[key]);
    const values = keys.map(key => sum[key]);
	const barColors = keys.map((_, index) => TOTAL_WASTE_COLOR_PALETTE[index % TOTAL_WASTE_COLOR_PALETTE.length]);

	const ctx = document.getElementById('wasteByCategory').getContext('2d');
	const scaleSelect = document.getElementById('scaleTypeWasteByCategory');
	const selectedScale = scaleSelect ? scaleSelect.value : 'linear';

	if (wasteByCategoryChartInstance) {
		wasteByCategoryChartInstance.destroy();
	}

	wasteByCategoryChartInstance = new Chart(ctx, {
		type: 'bar',
		data: {
			labels: labels,
			datasets: [{
				label: 'Waste Items',
				data: values,
				backgroundColor: barColors,
				borderColor: barColors,
				borderWidth: 1
			}]
		},
		options: {
			indexAxis: 'x',
			responsive: true,
			maintainAspectRatio: false,
			plugins: {
				legend: {
					display: false
				}
			},
			scales: {
				y: {
					type: selectedScale,
					beginAtZero: true,
					title: {
						display: true,
						text: 'Count'
					}
				}
			}
		}
	});

	if (scaleSelect && !scaleSelect.dataset.boundWasteByCategory) {
		scaleSelect.addEventListener('change', () => {
			if (wasteByCategoryChartInstance) {
				wasteByCategoryChartInstance.options.scales.y.type = scaleSelect.value;
				wasteByCategoryChartInstance.update();
			}
		});
		scaleSelect.dataset.boundWasteByCategory = 'true';
	}
}

function wastePerYearChart(features) {
	const yearData = {};
	features.forEach(f => {
		if (!f.properties.survey_date) return; // Pomija puste daty
		const year = new Date(f.properties.survey_date).getFullYear();
		if (!yearData[year]) {
			yearData[year] = 0;
		}
		yearData[year] += f.properties.total || 0;
	});

	const labels = Object.keys(yearData);
	const values = Object.values(yearData);

	const ctx = document.getElementById('wastePerYearChart').getContext('2d');

	if (wastePerYearChartInstance) {
		wastePerYearChartInstance.destroy();
	}

	wastePerYearChartInstance = new Chart(ctx, {
		type: 'line',
		data: {
			labels: labels,
			datasets: [{
				label: 'Waste Items',
				data: values,
				backgroundColor: '#041537',
				borderColor: '#041537',
				borderWidth: 1
			}]
		},
		options: {
			responsive: true,
			maintainAspectRatio: false,
			plugins: {
				legend: {
					display: false
				}
			},
			scales: {
				x: {
					title: {
						display: true,
						text: 'Year'
					}
				},
				y: {
					beginAtZero: true,
					title: {
						display: true,
						text: 'Count'
					}
				}
			}
		}
	});
}

function surveysPerYearChart(features) {
	const yearData = {};
	features.forEach(f => {
		if (!f.properties.survey_date) return; // Pomija puste daty
		const year = new Date(f.properties.survey_date).getFullYear();
		if (!yearData[year]) {
			yearData[year] = 0;
		}
		yearData[year] += 1;
	});

	const labels = Object.keys(yearData);
	const values = Object.values(yearData);

	const ctx = document.getElementById('surveysPerYearChart').getContext('2d');

	if (surveysPerYearChartInstance) {
		surveysPerYearChartInstance.destroy();
	}

	surveysPerYearChartInstance = new Chart(ctx, {
		type: 'line',
		data: {
			labels: labels,
			datasets: [{
				label: 'Number of Surveys',
				data: values,
				backgroundColor: '#041537',
				borderColor: '#041537',
				borderWidth: 1
			}]
		},
		options: {
			responsive: true,
			maintainAspectRatio: false,
			plugins: {
				legend: {
					display: false
				}
			},
			scales: {
				x: {
					title: {
						display: true,
						text: 'Year'
					}
				},
				y: {
					beginAtZero: true,
					title: {
						display: true,
						text: 'Count'
					}
				}
			}
		}
	});
}

function wastePerCountryChart(features) {
	const countryData = {};
	features.forEach(f => {
		const country = f.properties.country || 'Unknown';
		if (!countryData[country]) {
			countryData[country] = 0;
		}
		countryData[country] += f.properties.total || 0;
	});

	const labels = Object.keys(countryData);
	const values = Object.values(countryData);
	const ctx = document.getElementById('wastePerCountry').getContext('2d');

	if (wastePerCountryChartInstance) {
		wastePerCountryChartInstance.destroy();
	}

	wastePerCountryChartInstance = new Chart(ctx, {
		type: 'pie',
		data: {
			labels: labels,
			datasets: [{
				label: 'Waste Items',
				data: values,
				backgroundColor:["#01295f","#437f97","#849324","#ffb30f","#fd151b"],
				borderWidth: 0
			}]
		},
		options: {
			responsive: true,
			maintainAspectRatio: false
		}
	});
}

function wastePerMaterialChart(features) {
    let sum = {};
    
    // Pobieramy same klucze ze słownika
    const keys = Object.keys(MATERIAL_LABELS);

    // 1. Inicjalizujemy sumy zerami
    keys.forEach(k => sum[k] = 0);

    // 2. Sumujemy dane po wszystkich widocznych ankietach
    features.forEach(f => {
        keys.forEach(k => {
            sum[k] += (Number(f.properties[k]) || 0);
        });
    });

    // 3. Filtrujemy, żeby zostawić tylko te materiały, których jest więcej niż 0
    const activeKeys = keys.filter(k => sum[k] > 0);
    
    // 4. Pobieramy gotowe etykiety i wartości dla wykresu
    const labels = activeKeys.map(key => MATERIAL_LABELS[key]);
    const values = activeKeys.map(key => sum[key]);

    const ctx = document.getElementById('wastePerMaterial').getContext('2d');

    if (wastePerMaterialChartInstance) {
        wastePerMaterialChartInstance.destroy();
    }

    wastePerMaterialChartInstance = new Chart(ctx, {
		type: 'bar', 
        data: {
            labels: labels,
            datasets: [{
                label: 'Waste Items',
                data: values,
				backgroundColor: ['#01295f', '#437f97', '#64895e', '#849324', '#ffb30f', '#fe6415', '#fd151b'],
				borderColor: ['#01295f', '#437f97', '#64895e', '#849324', '#ffb30f', '#fe6415', '#fd151b'],
				borderWidth: 1
            }]
        },
        options: {
			indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
					display: false
                }
			},
			scales: {
				x: {
					beginAtZero: true,
					type: 'logarithmic',
					title: {
						display: true,
						text: 'Count'
					}
				}
            }
        }
    });
}

function wastePerSurveyChart(features) {
	const totals = features
		.map(feature => Number(feature.properties.total) || 0)
		.filter(total => Number.isFinite(total));

	const chartElement = document.getElementById('wastePerSurveyChart');
	if (!chartElement) {
		return;
	}

	if (wastePerSurveyChartInstance) {
		wastePerSurveyChartInstance.destroy();
	}

	const bins = [
		{label: '= 0', start: 0, end: 0},
		{label: '1 - 10', start: 1, end: 10},
		{label: '11 - 100', start: 11, end: 100},
		{label: '101 - 1000', start: 101, end: 1000},
		{label: '1001 - 10000', start: 1001, end: 10000},
		{label: '> 10000', start: 10001, end: Infinity}
	];

	const histogramBins = bins.map(bin => ({...bin, count: 0}));

	totals.forEach(value => {
		const bin = histogramBins.find(bin => value >= bin.start && value <= bin.end);
		if (bin) {
			bin.count += 1;
		}
	});

	const labels = histogramBins.map(bin => bin.label);
	const values = histogramBins.map(bin => bin.count);

	const select = document.getElementById('scaleTypeWastePerSurvey');

	wastePerSurveyChartInstance = new Chart(chartElement.getContext('2d'), {
		type: 'bar',
		data: {
			labels: labels,
			datasets: [{
				label: 'Number of Surveys',
				data: values,
				backgroundColor: '#041537',
				borderColor: 'white',
				borderWidth: 1,
				barPercentage: 1,
				categoryPercentage: 1
			}]
		},
		options: {
			responsive: true,
			maintainAspectRatio: false,
			plugins: {
				legend: {
					display: false
				},
				tooltip: {
					callbacks: {
						title(items) {
							return `Total items: ${items[0].label}`;
						}
					}
				}
			},
			scales: {
				x: {
					title: {
						display: true,
						text: 'Total waste items in a survey'
					}
				},
				y: {
					type: select.value,
					title: {
						display: true,
						text: 'Number of surveys'
					},
					ticks: {
						callback: value => Number.isInteger(value) ? value : null,
						autoSkip: true,
						maxTicksLimit: 10
					}
				}
			}
		}
	});

	select.addEventListener('change', () => {
		if (wastePerSurveyChartInstance) {
			wastePerSurveyChartInstance.options.scales.y.type = select.value;
			wastePerSurveyChartInstance.update();
		}
	});
}

// function drawSankeyChart(features) {
//     const aggregated = {};
//     const chartData = [];

//     features.forEach(feature => {
//         const country = feature.properties.country || 'Nieznany kraj';
//         const dateString = feature.properties.survey_date;
        
//         let timePeriod = 'Nieznany okres';
        
//         if (dateString) {
//             const dateObj = new Date(dateString);
//             if (!isNaN(dateObj)) {
//                 const year = dateObj.getFullYear();
//                 const startYear = Math.floor(year / 5) * 5;
//                 const endYear = startYear + 4;
//                 timePeriod = `${startYear} - ${endYear}`;
//             }
//         }

//         const flowValue = feature.properties.total || 0;

//         if (!aggregated[timePeriod]) aggregated[timePeriod] = {};
//         if (!aggregated[timePeriod][country]) aggregated[timePeriod][country] = 0;

//         aggregated[timePeriod][country] += flowValue;
//     });

//     for (const period in aggregated) {
//         for (const country in aggregated[period]) {
//             chartData.push({
//                 from: period,
//                 to: country,
//                 flow: aggregated[period][country]
//             });
//         }
//     }

//     const existingChart = Chart.getChart('sankeyChart');
//     if (existingChart) existingChart.destroy();

//     const ctx = document.getElementById('sankeyChart').getContext('2d');

//     new Chart(ctx, {
//         type: 'sankey',
//         data: {
//             datasets: [{
//                 label: 'Wysiłek badawczy (okresy 5-letnie -> Kraj)',
//                 data: chartData,
//                 colorFrom: '#041537',
//                 colorTo: '#2c853f',
//                 colorMode: 'gradient',
//                 nodePadding: 40,
//                 borderWidth: 0
//             }]
//         },
//         options: {
//             responsive: true,
//             maintainAspectRatio: false,
//             plugins: {
//                 tooltip: {
//                     callbacks: {
//                         label: context => `${context.raw.from} → ${context.raw.to}: ${context.raw.flow} ankiet`
//                     }
//                 }
//             }
//         }
//     });
// }

