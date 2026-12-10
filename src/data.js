export const corePoints = [
  {
    n: 1,
    code: '19.4.1',
    scope: 'Core',
    title: 'Population',
    syllabus: 'Describe a population as a group of organisms of one species, living in the same area, at the same time.',
    text: 'A population is one species, in one place, at one moment. All the wildebeest in the Serengeti in 2026 are a population; so are all the yeast cells in one flask. The three words that matter are <em>one species</em>, <em>same area</em> and <em>same time</em>. A herd of wildebeest and zebras together is not one population, because it contains two species.',
    example: 'All the rabbits in one meadow on 1 June are a population. All the rabbits in the meadow plus all the foxes are not a population — together they are part of a community.',
    images: [
      { src: '/ppt-assets/wildebeest_herd_web.jpg', alt: 'A large herd of wildebeest moving across a savanna', caption: 'Wildebeest · one species in one area at one time' }
    ],
    questions: [
      ['Are all the birds in a woodland a population?', 'No. “Birds” includes many species. A population must be one species.'],
      ['Are all the oak trees on one hillside a population?', 'Yes — one species, same area, same time.'],
      ['Why does “same time” matter?', 'Populations change. A count from ten years ago describes a different population from the one there today.']
    ]
  },
  {
    n: 2,
    code: '19.4.2',
    scope: 'Core',
    title: 'Community',
    syllabus: 'Describe a community as all of the populations of different species in an ecosystem.',
    text: 'A community is every population living together in an ecosystem: the plants, animals, fungi and bacteria. It is not just the animals you can see. A woodland community includes the oak trees, bluebells, deer, owls, beetles, fungi in the soil and the bacteria decomposing dead leaves. Each species is one population; together they make the community.',
    example: 'Every oak, bluebell, deer, owl and soil bacterium belongs to a different population. Together, all those populations make the woodland community.',
    images: [
      { src: '/ppt-assets/woodland_community_web.jpg', alt: 'Sunlight streaming through a lush woodland', caption: 'A woodland community · many populations, one place' }
    ],
    questions: [
      ['Does a community include the soil and the water?', 'No. Those are part of the environment. The community is the living part; the ecosystem includes both.'],
      ['All the red foxes in a wood — is that a community?', 'No. That is one population. A community needs all the different species.'],
      ['Name two populations that could be in a pond community.', 'For example: water lilies and pond snails. Any two different species living in the pond.']
    ]
  },
  {
    n: 3,
    code: '19.4.3',
    scope: 'Core',
    title: 'Ecosystem',
    syllabus: 'Describe an ecosystem as a unit containing the community of organisms and their environment, interacting together.',
    text: 'An ecosystem = the community + the non-living environment, interacting. The environment includes light, water, temperature, air, soil and pH. The word <em>interacting</em> is important: plants take up water and change the soil; animals breathe and change the air; decomposers return nutrients to the soil. An ecosystem is not just a place — it is a system of connections.',
    example: 'A pond is an ecosystem: the water, light, temperature, dissolved oxygen and mud interact with the water lilies, insects, fish and microorganisms. Remove the water and the whole community changes.',
    images: [
      { src: '/ppt-assets/pond_ecosystem_web.jpg', alt: 'A dragonfly resting on reeds beside a pond', caption: 'A pond ecosystem · community and environment interacting' },
      { src: '/ppt-assets/levels_organisation.png', alt: 'Nested diagram showing population inside community inside ecosystem', caption: 'Population → community → ecosystem' }
    ],
    questions: [
      ['Is a community alone an ecosystem?', 'No. An ecosystem also includes the non-living environment and the interactions between organisms and that environment.'],
      ['Give two non-living parts of a pond ecosystem.', 'For example: water, light, temperature, dissolved oxygen, pH or mud.'],
      ['Why is “interacting” an important word in the definition?', 'It shows that the organisms and the environment affect each other, not just sit side by side.']
    ]
  },
  {
    n: 4,
    code: '19.4.4',
    scope: 'Core',
    title: 'Factors affecting population growth',
    syllabus: 'Identify and state the factors affecting the rate of population growth for a population of an organism, limited to food supply, competition, predation and disease.',
    text: 'The syllabus names exactly four factors: <em>food supply</em>, <em>competition</em>, <em>predation</em> and <em>disease</em>. Each one changes the birth rate, the death rate, or both. More food usually means more survivors and more reproduction; a shortage raises deaths. Competition for food, water, space or light reduces the resources available. Predators remove individuals. Disease spreads faster when organisms are crowded. Population size changes when births and deaths are not equal.',
    example: 'A barn owl hunting mice is predation. A fungal infection spreading through a dense colony is disease. Two plants competing for light is competition. A shortage of grass is a food-supply limit.',
    images: [
      { src: '/ppt-assets/barn_owl_web.jpg', alt: 'A barn owl in flight over a field', caption: 'Predation · a barn owl hunting small mammals' },
      { src: '/ppt-assets/diseased_leaf_web.jpg', alt: 'A green leaf with yellow and brown disease spots', caption: 'Disease · infection can raise the death rate' }
    ],
    widget: 'factor-balance',
    widgetTitle: 'Try the balance · move the four factors',
    questions: [
      ['Name the four factors in the syllabus.', 'Food supply, competition, predation and disease.'],
      ['A disease spreads quickly through a crowded colony. Which factor is this?', 'Disease. Crowding makes transmission easier.'],
      ['How can competition change a population?', 'It reduces access to limited resources, which can lower the birth rate and/or raise the death rate.']
    ]
  },
  {
    n: 5,
    code: '19.4.5',
    scope: 'Core',
    title: 'The sigmoid growth curve',
    syllabus: 'Identify the lag, exponential (log), stationary and death phases in the sigmoid curve of population growth for a population growing in an environment with limited resources.',
    text: 'When a population grows in an environment with limited resources, its size often follows a sigmoid (S-shaped) curve. The <em>lag phase</em> is slow: the population is small and organisms are acclimatising or maturing. The <em>exponential (log) phase</em> is fast: resources are plentiful, so births far exceed deaths. The <em>stationary phase</em> is flat: limiting factors have caught up, and births approximately equal deaths. The <em>death phase</em> is a decline: deaths exceed births as resources run out, waste accumulates or disease spreads.',
    example: 'A yeast culture in a closed flask: slow start → rapid growth → plateau → decline as sugar is used up and ethanol accumulates.',
    images: [
      { src: '/ppt-assets/sigmoid_labelled.png', alt: 'Labelled sigmoid population growth curve showing lag, exponential, stationary and death phases', caption: 'The four phases of a sigmoid curve' },
      { src: '/ppt-assets/petri_dish_web.jpg', alt: 'Bacterial colonies growing on an agar plate', caption: 'Bacterial colonies · a closed culture can follow the same curve' }
    ],
    widget: 'curve-explorer',
    widgetTitle: 'Explore the curve · click a phase or play the growth',
    questions: [
      ['Which phase has the fastest growth?', 'The exponential (log) phase.'],
      ['What is happening to birth rate and death rate in the stationary phase?', 'They are approximately equal, so the population size stays stable.'],
      ['Why does a closed culture eventually enter the death phase?', 'Food is used up, waste accumulates and other limiting factors become stronger, so deaths exceed births.']
    ]
  },
  {
    n: 6,
    code: '19.4.6',
    scope: 'Core',
    title: 'Interpreting population graphs',
    syllabus: 'Interpret graphs and diagrams of population growth.',
    text: 'The gradient of a population curve is the rate of population change. A steep rise means fast growth; a flat line means zero net growth; a falling line means the population is shrinking. Rate = change in population ÷ change in time. If births exceed deaths, the population grows. If deaths exceed births, it falls. If they are equal, it is stable (ignoring immigration and emigration). Always read the axes and units before calculating.',
    example: 'Yeast data: 2,400 cells per ml at 36 h and 1,800 cells per ml at 48 h. Change = 1,800 − 2,400 = −600 cells per ml. Rate = −600 ÷ 12 = −50 cells per ml per hour.',
    images: [
      { src: '/ppt-assets/yeast_graph.png', alt: 'Line graph of yeast population density against time', caption: 'Yeast population data · read the gradient' },
      { src: '/ppt-assets/yeast_cells_web.jpg', alt: 'Microscope view of many yeast cells', caption: 'Yeast cells · a closed culture can show all four phases' }
    ],
    widget: 'yeast-gradient',
    widgetTitle: 'Read the gradient · move the time slider',
    questions: [
      ['What does a flat section of a population curve mean?', 'The population is stable: the birth rate and death rate are approximately equal.'],
      ['Calculate the rate of change between 36 h and 48 h using 2,400 → 1,800 cells per ml.', '−600 ÷ 12 = −50 cells per ml per hour.'],
      ['Between 0 h and 12 h, the yeast count rises from 10 to 160. What is the average rate of change?', '150 ÷ 12 = 12.5 cells per ml per hour.']
    ]
  }
];

export const extendedPoints = [
  {
    n: 7,
    code: '19.4.7',
    scope: 'Extended (Supplement)',
    title: 'Explaining each phase',
    syllabus: 'Explain the factors that lead to each phase in the sigmoid curve of population growth, making reference, where appropriate, to the role of limiting factors.',
    text: 'Extended answers explain <em>why</em> the curve changes shape. In the lag phase, numbers are low and organisms are still acclimatising or maturing, so growth is slow. In the exponential phase, resources are abundant and limiting factors are weak, so birth rate is high and death rate is low. In the stationary phase, limiting factors such as food shortage, competition, predation, disease and waste accumulation become stronger; birth rate falls and death rate rises until they are equal. In the death phase, limiting factors overwhelm the population, so death rate exceeds birth rate. A <em>limiting factor</em> is a factor that restricts growth when it is in short supply. <em>Carrying capacity</em> is the maximum population size an environment can sustain.',
    example: 'In a yeast culture, sugar is a food supply and ethanol is a waste product. As sugar falls and ethanol rises, the birth rate falls and the death rate rises. The plateau is the stationary phase; if the culture is left sealed, the death phase follows.',
    images: [
      { src: '/ppt-assets/sigmoid_gradient.png', alt: 'Sigmoid curve with a tangent showing the rate of population growth', caption: 'Explain the gradient · birth rate versus death rate' },
      { src: '/ppt-assets/fermentation_flask_web.jpg', alt: 'A fermentation flask with a fermentation lock', caption: 'A closed culture · resources and waste both change' }
    ],
    widget: 'phase-tabs',
    widgetTitle: 'Explain the phase · birth rate, death rate and limiting factors',
    questions: [
      ['Why is growth slow in the lag phase?', 'The population is small, and organisms may be acclimatising, synthesising enzymes or maturing before they reproduce.'],
      ['What happens to birth rate and death rate as a population approaches carrying capacity?', 'Birth rate falls and death rate rises until they are approximately equal.'],
      ['Name three limiting factors that can cause the death phase in a closed culture.', 'For example: food depletion, waste accumulation (such as ethanol), and disease or competition.']
    ]
  }
];

export const glossary = [
  {
    en: 'Population',
    zh: '種群',
    def: 'All the organisms of one species living in the same area at the same time.',
    example: 'All the rabbits in one meadow in 2026.'
  },
  {
    en: 'Community',
    zh: '群落',
    def: 'All the populations of different species in an ecosystem.',
    example: 'The trees, insects, birds and fungi in a wood.'
  },
  {
    en: 'Ecosystem',
    zh: '生態系統',
    def: 'A unit containing the community of organisms and their environment, interacting together.',
    example: 'A pond with its water, light, soil and organisms.'
  },
  {
    en: 'Habitat',
    zh: '棲息地',
    def: 'The place where an organism lives.',
    example: 'A hedgerow is a habitat for a wood mouse.',
    supporting: true
  },
  {
    en: 'Species',
    zh: '物種',
    def: 'A group of organisms that can breed together to produce fertile offspring.',
    example: 'Homo sapiens; Oryctolagus cuniculus (the European rabbit).'
  },
  {
    en: 'Birth rate',
    zh: '出生率',
    def: 'The number of births per unit time, often per 1,000 individuals per year.',
    example: '20 births per 1,000 individuals per year.'
  },
  {
    en: 'Death rate',
    zh: '死亡率',
    def: 'The number of deaths per unit time, often per 1,000 individuals per year.',
    example: '12 deaths per 1,000 individuals per year.'
  },
  {
    en: 'Competition',
    zh: '競爭',
    def: 'When organisms need the same limited resources, such as food, water, space or light.',
    example: 'Trees competing for light in a wood.'
  },
  {
    en: 'Predation',
    zh: '捕食',
    def: 'When one organism kills and eats another organism.',
    example: 'An owl eating a mouse.'
  },
  {
    en: 'Disease',
    zh: '疾病',
    def: 'A disorder caused by a pathogen; it can spread faster in crowded populations.',
    example: 'A fungal infection spreading through a dense crop.'
  },
  {
    en: 'Limiting factor',
    zh: '限制因子',
    def: 'A factor that restricts population growth when it is in short supply.',
    example: 'Food, water, space, oxygen, predators or disease.'
  },
  {
    en: 'Carrying capacity',
    zh: '環境承載力',
    def: 'The maximum population size an environment can sustain over time.',
    example: 'A pond may support about 200 water fleas.'
  }
];

export const phases = {
  lag: {
    name: 'Lag phase',
    zh: '遲滯期',
    short: 'Lag',
    color: '#7a8f6e',
    birth: 'Slightly exceed deaths, but numbers are low.',
    death: 'Low, because the population is small.',
    explanation: 'The population is small, so each generation adds only a few individuals. Organisms may be acclimatising to the habitat, making enzymes or maturing before they reproduce. Growth is slow.',
    factors: ['Small population', 'Acclimatisation', 'Maturation'],
    fieldNote: 'Yeast pitched into fresh wort: the cells need time to adjust before rapid budding begins.',
    chart: { birth: 72, death: 24, marker: 8 }
  },
  exponential: {
    name: 'Exponential (log) phase',
    zh: '指數期',
    short: 'Exponential',
    color: '#3f7a5d',
    birth: 'Far exceed deaths; resources are plentiful.',
    death: 'Low because limiting factors are weak.',
    explanation: 'Food, water and space are abundant, and competition, predation and disease are low. The birth rate is high and the death rate is low, so the population grows faster and faster. Each generation adds more individuals than the one before.',
    factors: ['Abundant food', 'Weak competition', 'Low predation', 'Low disease'],
    fieldNote: 'Bacteria in a fresh culture with plenty of glucose: the population can double at a steady, rapid rate.',
    chart: { birth: 92, death: 14, marker: 34 }
  },
  stationary: {
    name: 'Stationary phase',
    zh: '穩定期',
    short: 'Stationary',
    color: '#b78a45',
    birth: 'Fall as resources become limited.',
    death: 'Rise as competition, disease and waste increase.',
    explanation: 'Limiting factors have caught up. Food may be in short supply, competition is stronger, predators may be more numerous and disease spreads more easily in a crowded population. Waste products may also accumulate. Birth rate and death rate become approximately equal, so the population size is stable at the carrying capacity.',
    factors: ['Food shortage', 'Competition', 'Predation', 'Disease', 'Waste'],
    fieldNote: 'A yeast culture at about 48 hours: sugar is limited and ethanol has accumulated, so the population levels off.',
    chart: { birth: 58, death: 58, marker: 62 }
  },
  death: {
    name: 'Death phase',
    zh: '衰退期',
    short: 'Death',
    color: '#bd624e',
    birth: 'Low because resources are exhausted.',
    death: 'High; deaths exceed births.',
    explanation: 'Limiting factors now overwhelm the population. Food may be used up, toxic waste may have accumulated, disease may be spreading and predation may be high. The death rate exceeds the birth rate, so the population declines. In a closed culture, the population may eventually die out.',
    factors: ['Exhausted food', 'Toxic waste', 'Disease', 'Predation'],
    fieldNote: 'A sealed yeast flask left for days: ethanol and low pH kill cells faster than they can divide.',
    chart: { birth: 20, death: 86, marker: 88 }
  }
};

export const quizQuestions = [
  {
    tag: 'Core 19.4.1 · Population',
    question: 'Which of these describes a population?',
    options: [
      'All the rabbits in one meadow at one time',
      'All the organisms in one meadow at one time',
      'The soil, water and air in a meadow',
      'All the different species in a meadow'
    ],
    answer: 0,
    explanation: 'A population is all the organisms of one species in the same area at the same time. “All the organisms” describes the community, not one population.'
  },
  {
    tag: 'Core 19.4.2 · Community',
    question: 'A community is best described as…',
    options: [
      'all the populations of different species in an ecosystem',
      'all the organisms of one species in one area',
      'the non-living parts of a habitat',
      'one individual organism and its surroundings'
    ],
    answer: 0,
    explanation: 'A community includes every population of every species living in the ecosystem. It is the living part; the ecosystem also includes the non-living environment.'
  },
  {
    tag: 'Core 19.4.3 · Ecosystem',
    question: 'Which statement describes an ecosystem?',
    options: [
      'The community of organisms and their environment, interacting together',
      'All the populations of different species in one area',
      'All the organisms of one species in one area',
      'The place where an organism lives'
    ],
    answer: 0,
    explanation: 'An ecosystem is the community plus the non-living environment, interacting. “The place where an organism lives” is a habitat.'
  },
  {
    tag: 'Core 19.4.4 · Growth factors',
    question: 'Which of these is one of the four factors named in syllabus 19.4.4?',
    options: ['Competition', 'Temperature', 'Light intensity', 'Soil pH'],
    answer: 0,
    explanation: 'The syllabus limits the list to food supply, competition, predation and disease. Temperature, light and soil pH affect ecosystems, but they are not the four named factors in this statement.'
  },
  {
    tag: 'Core 19.4.5 · Sigmoid curve',
    question: 'In which phase are the birth rate and death rate approximately equal?',
    options: ['Stationary phase', 'Lag phase', 'Exponential phase', 'Death phase'],
    answer: 0,
    explanation: 'In the stationary phase, the birth rate and death rate balance, so the population size stays approximately constant at the carrying capacity.'
  },
  {
    tag: 'Core 19.4.6 · Graph interpretation',
    question: 'A population curve is steepest between 10 and 20 hours. What does this mean?',
    options: [
      'The population is growing at its fastest rate',
      'The population is stable',
      'The death rate is greater than the birth rate',
      'The population has reached carrying capacity'
    ],
    answer: 0,
    explanation: 'The gradient of a population curve is the rate of change. A steep rise means the population is increasing quickly. A flat line would mean zero net growth.'
  },
  {
    tag: 'Extended 19.4.7 · Explaining the plateau',
    question: 'Why does the exponential phase slow down as a population approaches carrying capacity?',
    options: [
      'Limiting factors become stronger, so births fall and/or deaths rise',
      'Births stop completely',
      'The organisms stop reproducing because they are old',
      'Predators disappear from the habitat'
    ],
    answer: 0,
    explanation: 'As density rises, food becomes limiting, competition increases, disease spreads more easily and waste accumulates. Birth rate falls and death rate rises until the two balance.'
  },
  {
    tag: 'Extended 19.4.7 · Explaining the death phase',
    question: 'A yeast culture stops growing at 48 hours, but some cells are still dividing. Which explanation is best?',
    options: [
      'Birth rate equals death rate because food is limited and waste has accumulated',
      'The birth rate is zero',
      'The yeast has changed into a different species',
      'There is unlimited food and no waste'
    ],
    answer: 0,
    explanation: 'At carrying capacity, births still happen. The population is stable because deaths balance births. Sugar limitation and ethanol accumulation raise the death rate and reduce the birth rate.'
  }
];

export const starterFeedback = {
  rise: {
    title: 'Not forever — but you have spotted the exponential phase.',
    text: 'A population can grow rapidly while resources are plentiful. That steep rise is the exponential (log) phase. It cannot continue indefinitely, because food, space and other resources are limited.',
    path: 'M46,148 C100,146 150,140 220,124 C300,104 360,60 500,20'
  },
  plateau: {
    title: 'Possible — if births and deaths balance.',
    text: 'A population can level off at its carrying capacity. That flat section is the stationary phase: limiting factors have caught up, so the birth rate and death rate are approximately equal.',
    path: 'M46,148 C100,146 150,142 200,132 C260,118 270,48 350,38 C420,30 460,36 500,38'
  },
  crash: {
    title: 'A classic boom-bust.',
    text: 'Locusts can strip the vegetation, then starve or disperse. The population overshoots its resources and enters the death phase: the death rate exceeds the birth rate.',
    path: 'M46,148 C100,146 150,142 200,130 C260,114 280,36 350,30 C420,24 450,60 470,110 C480,135 490,144 500,146'
  }
};

export const levelInfo = {
  species: {
    kicker: 'SPECIES · 物種',
    definition: 'A group of organisms that can breed together to produce fertile offspring.',
    detail: 'One rabbit is an individual of a species. A species is not the same as a population: the population is all the individuals of that species in one place at one time.'
  },
  population: {
    kicker: 'POPULATION · 種群',
    definition: 'All the organisms of one species living in the same area at the same time.',
    detail: 'The rabbits in this wood are one population. Another population could be all the oak trees. A population is one species only.'
  },
  community: {
    kicker: 'COMMUNITY · 群落',
    definition: 'All the populations of different species in an ecosystem.',
    detail: 'The rabbits, oaks, foxes, birds, flowers and fungi together make the community. It includes every population, not just the animals.'
  },
  ecosystem: {
    kicker: 'ECOSYSTEM · 生態系統',
    definition: 'A unit containing the community of organisms and their environment, interacting together.',
    detail: 'Add sunlight, water, soil, air and temperature to the community, and you have the ecosystem. The organisms and the non-living environment affect each other.'
  }
};

export const labPresets = {
  balanced: { food: 80, predation: 12, disease: 10, waste: 90, unlimited: false },
  rich: { food: 100, predation: 2, disease: 2, waste: 50, unlimited: false },
  predator: { food: 75, predation: 75, disease: 15, waste: 80, unlimited: false },
  disease: { food: 85, predation: 5, disease: 85, waste: 90, unlimited: false },
  closed: { food: 90, predation: 0, disease: 5, waste: 100, unlimited: false }
};

export const phaseNotes = {
  lag: '<strong>Lag phase.</strong> The population is small, so each generation adds only a few individuals. Births slightly exceed deaths — growth is slow.',
  exponential: '<strong>Exponential phase.</strong> Food is plentiful and limiting factors are weak. Births far exceed deaths, so the population grows faster and faster.',
  stationary: '<strong>Stationary phase.</strong> Limiting factors have caught up. Births and deaths are approximately equal, so the population is stable at its carrying capacity.',
  death: '<strong>Death phase.</strong> Deaths now exceed births. Food may be depleted, waste may have accumulated, or disease and predation may be high. The population is declining.'
};
