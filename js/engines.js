(function (root, factory) {
    const presets = root && root.GeometryMacTutorModels
        ? root.GeometryMacTutorModels
        : (typeof require === 'function' ? require('./mactutor-models.js') : null);
    const registry = root && root.GeometryModels
        ? root.GeometryModels
        : (typeof require === 'function' ? require('./models.js') : null);
    const api = factory(presets, registry);
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
    if (root) {
        root.GeometryCurveEngines = api;
    }
}(typeof window !== 'undefined' ? window : globalThis, function (presetApi, registry) {
    const TAU = 2 * Math.PI;

    function param(name, label, value, min, max, step = 0.1, integer = false) {
        return { name, label, value, min, max, step, integer };
    }

    function point(x, y) {
        if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 1e6 || Math.abs(y) > 1e6) {
            return null;
        }
        return { x, y };
    }

    function sampleParametric(resolve, resolution, end) {
        const points = [];
        const count = Math.max(32, Math.floor(resolution));
        for (let index = 0; index <= count; index += 1) {
            const t = end * index / count;
            try {
                const value = resolve(t);
                points.push(value ? point(value.x, value.y) : null);
            } catch {
                points.push(null);
            }
        }
        return points;
    }

    function samplePolar(resolve, resolution, start, end) {
        const points = [];
        const count = Math.max(32, Math.floor(resolution));
        for (let index = 0; index <= count; index += 1) {
            const theta = start + (end - start) * index / count;
            try {
                const radius = resolve(theta);
                points.push(point(radius * Math.cos(theta), radius * Math.sin(theta)));
            } catch {
                points.push(null);
            }
        }
        return points;
    }

    const engineDefinitions = [
        {
            id: 'A',
            name: 'Roulettes',
            description: 'Hypotrochoïdes, épitrochoïdes, hypocycloïdes, épicycloïdes et cycloïde.',
            variable: 't',
            parameters: [
                param('R', 'R', 3, 1, 6),
                param('r', 'r', 1, 0.2, 3),
                param('d', 'd', 1, 0, 3),
                param('mode', 'Mode : 0 int., 1 ext., 2 droite', 0, 0, 2, 1, true),
                param('turns', 'Tours', 1, 0.5, 6, 0.5)
            ],
            refs: [
                'mactutor-Astroid', 'mactutor-Cardioid', 'mactutor-Cycloid',
                'mactutor-Epicycloid', 'mactutor-Epitrochoid', 'mactutor-Hypocycloid',
                'mactutor-Hypotrochoid', 'mactutor-Nephroid', 'mactutor-Tricuspoid',
                'mactutor-Plateau', 'mactutor-Freeths',
                'astroid', 'cardioid', 'deltoid', 'epicycloid'
            ],
            sample(values, resolution) {
                const end = values.turns * TAU;
                if (values.mode >= 1.5) {
                    return sampleParametric(t => ({
                        x: values.r * (t - Math.sin(t)),
                        y: values.r * (1 - Math.cos(t))
                    }), resolution, end);
                }
                const exterior = values.mode >= 0.5;
                const radius = exterior ? values.R + values.r : values.R - values.r;
                const ratio = radius / values.r;
                return sampleParametric(t => ({
                    x: radius * Math.cos(t) + (exterior ? -1 : 1) * values.d * Math.cos(ratio * t),
                    y: radius * Math.sin(t) + (exterior ? -1 : -1) * values.d * Math.sin(ratio * t)
                }), resolution, end);
            }
        },
        {
            id: 'B',
            name: 'Spirales polaires',
            description: 'Un moteur polaire avec sélecteur de forme et paramètres modulables.',
            variable: 'θ',
            parameters: [
                param('a', 'a', 1, 0.1, 5),
                param('b', 'b', 1, 0.2, 1.4, 0.05),
                param('p', 'p', 2, -2, 4, 0.5),
                param('shape', 'Forme : 0 à 6', 0, 0, 6, 1, true),
                param('turns', 'Tours', 1, 0.5, 6, 0.5)
            ],
            refs: [
                'mactutor-Spiral', 'mactutor-Equiangular', 'mactutor-Fermats',
                'mactutor-Hyperbolic', 'mactutor-Lituus', 'mactutor-Cochleoid',
                'mactutor-Sinusoidal', 'mactutor-Circle', 'mactutor-Lemniscate',
                'lemniscate', 'log-spiral'
            ],
            sample(values, resolution) {
                const end = values.turns * TAU;
                const shape = Math.round(values.shape);
                const start = shape >= 3 ? 0.05 : 0;
                return samplePolar(theta => {
                    switch (shape) {
                        case 1:
                            return values.a * Math.exp(theta / Math.tan(values.b));
                        case 2:
                            return values.a * Math.sqrt(Math.max(0, theta));
                        case 3:
                            return values.a / theta;
                        case 4:
                            return values.a / Math.sqrt(theta);
                        case 5:
                            return Math.abs(theta) < 1e-9 ? values.a : values.a * Math.sin(theta) / theta;
                        case 6: {
                            const cosine = Math.cos(values.p * theta);
                            return cosine < 0 ? NaN : values.a * Math.pow(cosine, 1 / values.p);
                        }
                        default:
                            return values.a * theta;
                    }
                }, resolution, start, end);
            }
        },
        {
            id: 'C',
            name: 'Constructions géométriques',
            description: 'Procédés de construction distincts et intégrations numériques.',
            variable: 'x, y',
            refs: [
                'mactutor-Cissoid', 'mactutor-Conchoid', 'mactutor-Right',
                'mactutor-Quadratrix', 'mactutor-Kampyle', 'mactutor-Durers',
                'mactutor-Involute', 'mactutor-Pursuit', 'mactutor-Conchoidsl',
                'mactutor-Tschirnhaus', 'clothoid', 'bezier-composite'
            ]
        },
        {
            id: 'D',
            name: 'Implicites algébriques',
            description: 'Courbes définies par P(x, y) = 0, tracées par recherche de contour.',
            variable: 'x, y',
            refs: [
                'mactutor-Bicorn', 'mactutor-Cartesian', 'mactutor-Cassinian',
                'mactutor-Cayleys', 'mactutor-Devils', 'mactutor-Double',
                'mactutor-Durers', 'mactutor-Eight', 'mactutor-Folium',
                'mactutor-Foliumd', 'mactutor-Kampyle', 'mactutor-Kappa',
                'mactutor-Lame', 'mactutor-Lemniscate', 'mactutor-Newtons',
                'mactutor-Pearls', 'mactutor-Pearshaped', 'mactutor-Spiric',
                'mactutor-Trident', 'mactutor-Trisectrix', 'mactutor-Watts',
                'mactutor-Witch', 'mactutor-Neiles', 'mactutor-Right',
                'mactutor-Cissoid', 'mactutor-Conchoid', 'mactutor-Conchoidsl',
                'mactutor-Hyperbola', 'mactutor-Limacon', 'mactutor-Serpentine',
                'mactutor-Talbots', 'mactutor-Trifolium', 'superellipse'
            ]
        },
        {
            id: 'E',
            name: 'Coniques et fondamentales',
            description: 'Droite, cercle, ellipse, parabole et hyperbole.',
            variable: 'x, y',
            refs: [
                'mactutor-Circle', 'mactutor-Ellipse', 'mactutor-Parabola',
                'mactutor-Hyperbola', 'mactutor-Straight'
            ]
        },
        {
            id: 'F',
            name: 'Mécanique et physique',
            description: 'Caténaire, tractrice, fréquence et courbes de poursuite.',
            variable: 'x, t',
            refs: [
                'mactutor-Catenary', 'mactutor-Tractrix', 'mactutor-Frequency',
                'mactutor-Pursuit', 'mactutor-Cycloid', 'mactutor-Involute',
                'catenary', 'tractrix'
            ]
        },
        {
            id: 'G',
            name: 'Périodiques composées',
            description: 'Lissajous, rosaces, limacons et modèles expérimentaux composites.',
            variable: 't, θ',
            parameters: [
                param('a', 'a', 1, 0.1, 5),
                param('b', 'b', 1, 0.1, 5),
                param('n', 'n', 2, 0.5, 8, 0.5),
                param('delta', 'δ', 0, -Math.PI, Math.PI, 0.1),
                param('shape', 'Forme : 0 Lissajous, 1 rosace, 2 limacon', 0, 0, 2, 1, true),
                param('turns', 'Tours', 1, 0.5, 6, 0.5)
            ],
            refs: [
                'mactutor-Lissajous', 'mactutor-Rhodonea', 'mactutor-Limacon',
                'rose', 'neroid', 'lissajous', 'composite-sine', 'beats',
                'modulated-parametric', 'weierstrass', 'superformula', 'harmonic-noise'
            ],
            sample(values, resolution) {
                const end = values.turns * TAU;
                const shape = Math.round(values.shape);
                if (shape === 1) {
                    return samplePolar(theta => values.a * Math.sin(values.n * theta), resolution, 0, end);
                }
                if (shape === 2) {
                    return samplePolar(theta => values.b + 2 * values.a * Math.cos(theta), resolution, 0, end);
                }
                return sampleParametric(t => ({
                    x: values.a * Math.sin(values.n * t + values.delta),
                    y: values.b * Math.sin(t)
                }), resolution, end);
            }
        }
    ];

    const rouletteParameters = {
        Astroid: { R: 4, r: 1, d: 1, mode: 0, turns: 1 },
        Tricuspoid: { R: 3, r: 1, d: 1, mode: 0, turns: 1 },
        Hypocycloid: { R: 3, r: 1, d: 1, mode: 0, turns: 1 },
        Hypotrochoid: { R: 3, r: 1, d: 1.5, mode: 0, turns: 1 },
        Cardioid: { R: 1, r: 1, d: 1, mode: 1, turns: 1 },
        Nephroid: { R: 2, r: 1, d: 1, mode: 1, turns: 1 },
        Freeths: { R: 2, r: 1, d: 1, mode: 1, turns: 1 },
        Epicycloid: { R: 2, r: 1, d: 1, mode: 1, turns: 1 },
        Epitrochoid: { R: 2, r: 1, d: 1.5, mode: 1, turns: 1 },
        Cycloid: { R: 1, r: 1, d: 1, mode: 2, turns: 1 },
        Plateau: { R: 2, r: 1, d: 1, mode: 1, turns: 1 },
        astroid: { R: 4, r: 1, d: 1, mode: 0, turns: 1 },
        deltoid: { R: 3, r: 1, d: 1, mode: 0, turns: 1 },
        cardioid: { R: 1, r: 1, d: 1, mode: 1, turns: 1 },
        epicycloid: { R: 2, r: 1, d: 1, mode: 1, turns: 1 }
    };

    function collectParameters(presets) {
        const definitions = [];
        presets.forEach(preset => {
            preset.model.parameters.forEach(definition => {
                if (!definitions.some(item => item.name === definition.name)) {
                    definitions.push({ ...definition });
                }
            });
        });
        return definitions.slice(0, 8);
    }

    const engines = engineDefinitions.map(definition => {
        const presets = definition.refs.map(ref => {
            const model = registry.getModel(ref);
            if (!model) {
                throw new Error(`Preset inconnu dans le moteur ${definition.id} : ${ref}`);
            }
            return { id: ref, name: model.name, model };
        });
        return {
            id: definition.id,
            name: definition.name,
            description: definition.description,
            variable: definition.variable,
            parameters: definition.parameters || collectParameters(presets),
            presets,
            sample: definition.sample
        };
    });

    const allFunctionIds = [...presetApi.models.map(model => model.id), ...registry.models.map(model => model.id)];
    const mappedFunctionIds = new Set(engines.flatMap(engine => engine.presets.map(preset => preset.id)));
    const unmappedFunctions = allFunctionIds.filter(id => !mappedFunctionIds.has(id));
    if (unmappedFunctions.length) {
        const presets = unmappedFunctions.map(id => {
            const model = registry.getModel(id);
            return { id, name: model.name, model };
        });
        engines.push({
            id: 'H',
            name: 'Autres / expérimentaux',
            description: 'Fonctions non rattachées aux moteurs A à G.',
            variable: 'x, y',
            parameters: collectParameters(presets),
            presets,
            sample: null
        });
    }

    const primaryEngineByCurve = {};
    engines.forEach(engine => {
        engine.presets.forEach(preset => {
            if (preset.id.startsWith('mactutor-') && !primaryEngineByCurve[preset.id]) {
                primaryEngineByCurve[preset.id] = engine.id;
            }
        });
    });
    Object.assign(primaryEngineByCurve, {
        'mactutor-Circle': 'E',
        'mactutor-Hyperbola': 'E',
        'mactutor-Lemniscate': 'D',
        'mactutor-Limacon': 'G',
        'mactutor-Pursuit': 'F'
    });
    const primaryEngineByFunction = {};
    engines.forEach(engine => {
        engine.presets.forEach(preset => {
            if (!primaryEngineByFunction[preset.id]) {
                primaryEngineByFunction[preset.id] = engine.id;
            }
        });
    });

    function getEngine(id) {
        return engines.find(engine => engine.id === id);
    }

    function getPreset(engineId, presetId) {
        const engine = getEngine(engineId);
        return engine && engine.presets.find(preset => preset.id === presetId);
    }

    function getPresetParameters(engineId, presetId) {
        const engine = getEngine(engineId);
        const preset = getPreset(engineId, presetId);
        if (!engine || !preset) {
            return {};
        }
        const curveId = preset.id.startsWith('mactutor-') ? preset.id.slice(9) : preset.id;
        if (engine.id === 'A' && rouletteParameters[curveId]) {
            return { ...rouletteParameters[curveId] };
        }
        if (!['A', 'B', 'G'].includes(engine.id)) {
            return Object.fromEntries(preset.model.parameters.map(parameter => [parameter.name, parameter.value]));
        }
        const values = {};
        engine.parameters.forEach(definition => {
            const modelParameter = preset.model.parameters.find(parameter => parameter.name === definition.name);
            values[definition.name] = modelParameter ? modelParameter.value : definition.value;
        });
        return values;
    }

    function sampleEnginePreset(engineId, presetId, resolution = 720) {
        const preset = getPreset(engineId, presetId);
        if (!preset) {
            throw new Error(`Preset ${presetId} absent du moteur ${engineId}.`);
        }
        return registry.sampleModel(preset.id, {}, resolution);
    }

    function hasDefaultParameters(engineId, presetId, values) {
        const defaults = getPresetParameters(engineId, presetId);
        return Object.entries(defaults).every(([name, expected]) => {
            const actual = values[name];
            if (typeof expected === 'number' && typeof actual === 'number') {
                return Math.abs(actual - expected) < 1e-9;
            }
            return actual === expected;
        });
    }

    function getGenericEquation(engineId, values) {
        if (engineId === 'A') {
            if (values.mode >= 1.5) {
                return 'x = r(t − sin(t)), y = r(1 − cos(t))';
            }
            const sign = values.mode >= 0.5 ? '+' : '−';
            const secondSign = values.mode >= 0.5 ? '−' : '+';
            return `x = (R ${sign} r)cos(t) ${secondSign} d cos(((R ${sign} r)/r)t), y = (R ${sign} r)sin(t) − d sin(((R ${sign} r)/r)t)`;
        }
        if (engineId === 'B') {
            const equations = [
                'r = aθ',
                'r = a exp(θ cot b)',
                'r = a√θ',
                'r = a/θ',
                'r = a/√θ',
                'r = a sin(θ)/θ',
                'rᵖ = aᵖ cos(pθ)'
            ];
            return equations[Math.round(values.shape)] || equations[0];
        }
        if (engineId === 'G') {
            const shape = Math.round(values.shape);
            if (shape === 1) {
                return 'r = a sin(nθ)';
            }
            if (shape === 2) {
                return 'r = b + 2a cos(θ)';
            }
            return 'x = a sin(nt + δ), y = b sin(t)';
        }
        return '';
    }

    function getEngineEquation(engineId, presetId = null, values = {}) {
        const engine = getEngine(engineId);
        if (!engine) {
            return '';
        }
        const preset = presetId ? getPreset(engineId, presetId) : engine.presets[0];
        if (preset && (!Object.keys(values).length || hasDefaultParameters(engineId, preset.id, values))) {
            return registry.getFormula(preset.id) || getGenericEquation(engineId, values);
        }
        return getGenericEquation(engineId, values) || (preset ? registry.getFormula(preset.id) : '');
    }

    function sampleEngine(engineId, values = {}, resolution = 720, presetId = null) {
        const engine = getEngine(engineId);
        if (!engine) {
            throw new Error(`Moteur inconnu : ${engineId}.`);
        }
        const preset = presetId ? getPreset(engineId, presetId) : engine.presets[0];
        if (preset && (!Object.keys(values).length || hasDefaultParameters(engineId, preset.id, values))) {
            return registry.sampleModel(preset.id, {}, resolution);
        }
        if (engine.sample) {
            return engine.sample(values, resolution, preset);
        }
        if (!preset) {
            throw new Error(`Aucun preset dans le moteur ${engineId}.`);
        }
        const allowed = new Set(preset.model.parameters.map(parameter => parameter.name));
        const overrides = Object.fromEntries(Object.entries(values).filter(([name]) => allowed.has(name)));
        return registry.sampleModel(preset.id, overrides, resolution);
    }

    function interpolateParameters(engineId, fromPresetId, toPresetId, progress) {
        const engine = getEngine(engineId);
        if (!engine) {
            throw new Error(`Moteur inconnu : ${engineId}.`);
        }
        const from = getPresetParameters(engineId, fromPresetId);
        const to = getPresetParameters(engineId, toPresetId);
        const amount = Math.max(0, Math.min(1, progress));
        const values = {};
        new Set([...Object.keys(from), ...Object.keys(to)]).forEach(name => {
            const start = from[name] ?? to[name] ?? 0;
            const end = to[name] ?? start;
            values[name] = typeof start === 'number' && typeof end === 'number'
                ? start + (end - start) * amount
                : (amount < 0.5 ? start : end);
        });
        return values;
    }

    function makeIndexEntry(model) {
        const engineId = primaryEngineByCurve[model.id] || primaryEngineByFunction[model.id];
        const engine = getEngine(engineId);
        const memberships = engines.filter(item => item.presets.some(preset => preset.id === model.id)).map(item => item.id);
        return {
            id: model.id,
            name: model.name,
            engineId,
            engineName: engine ? engine.name : '',
            memberships,
            source: model.source || null,
            license: model.curve ? 'CC BY-SA 4.0' : '© Praecursator - Tristan Mermoud',
            kind: model.curve ? 'mactutor' : 'interactive',
            family: model.equation ? model.equation.family : null
        };
    }

    function sortIndex(entries) {
        return entries.sort((first, second) => first.name.localeCompare(second.name, 'fr'));
    }

    function getNameIndex() {
        return sortIndex(presetApi.models.map(makeIndexEntry));
    }

    function getFunctionIndex() {
        return sortIndex([...presetApi.models, ...registry.models].map(makeIndexEntry));
    }

    return {
        engines,
        getEngine,
        getPreset,
        getPresetParameters,
        sampleEngine,
        sampleEnginePreset,
        getEngineEquation,
        interpolateParameters,
        getNameIndex,
        getFunctionIndex,
        primaryEngineByCurve,
        uncoveredFunctions: allFunctionIds.filter(id => !engines.some(engine => engine.presets.some(preset => preset.id === id))),
        stats: { engines: engines.length, macTutorPresets: presetApi.models.length, interactiveModels: registry.models.length }
    };
}));
