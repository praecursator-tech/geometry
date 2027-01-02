(function (root, factory) {
    const api = factory();
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
    if (root) {
        root.GeometryModels = api;
    }
}(typeof window !== 'undefined' ? window : globalThis, function () {
    const TAU = 2 * Math.PI;

    function param(name, label, value, min, max, step, integer = false) {
        return { name, label, value, min, max, step, integer };
    }

    function point(x, y) {
        if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 1e6 || Math.abs(y) > 1e6) {
            return null;
        }
        return { x, y };
    }

    function polarPoint(radius, theta) {
        return point(radius * Math.cos(theta), radius * Math.sin(theta));
    }

    function samplePolar(resolve, resolution, end = TAU) {
        const points = [];
        for (let index = 0; index <= resolution; index += 1) {
            const theta = end * index / resolution;
            points.push(polarPoint(resolve(theta), theta));
        }
        return points;
    }

    function sampleCartesian(resolve, resolution, range) {
        const points = [];
        for (let index = 0; index <= resolution; index += 1) {
            const x = -range + 2 * range * index / resolution;
            points.push(point(x, resolve(x)));
        }
        return points;
    }

    function sampleParametric(resolve, resolution, turns) {
        const points = [];
        const end = turns * TAU;
        for (let index = 0; index <= resolution; index += 1) {
            const t = end * index / resolution;
            const value = resolve(t);
            points.push(point(value.x, value.y));
        }
        return points;
    }

    function signedPower(value, power) {
        return Math.sign(value) * Math.pow(Math.abs(value), power);
    }

    function cubicBezier(p0, p1, p2, p3, t) {
        const inverse = 1 - t;
        return {
            x: inverse ** 3 * p0.x + 3 * inverse ** 2 * t * p1.x + 3 * inverse * t ** 2 * p2.x + t ** 3 * p3.x,
            y: inverse ** 3 * p0.y + 3 * inverse ** 2 * t * p1.y + 3 * inverse * t ** 2 * p2.y + t ** 3 * p3.y
        };
    }

    function seededRandom(seed) {
        let state = seed >>> 0;
        return function () {
            state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
            return state / 4294967296;
        };
    }

    const models = [
        {
            id: 'lemniscate',
            name: 'Lemniscate de Bernoulli',
            category: 'Formes organiques et végétales',
            variable: 'θ',
            parameters: [param('a', 'a', 1, 0.1, 5, 0.1)],
            sample(parameters, resolution) {
                return samplePolar(theta => {
                    const cosine = Math.cos(2 * theta);
                    return cosine < 0 ? NaN : 2 * parameters.a * Math.sqrt(cosine);
                }, resolution);
            }
        },
        {
            id: 'cardioid',
            name: 'Cardioïde',
            category: 'Formes organiques et végétales',
            variable: 'θ',
            parameters: [param('a', 'a', 1, 0.1, 5, 0.1)],
            sample(parameters, resolution) {
                return samplePolar(theta => parameters.a * (1 + Math.cos(theta)), resolution);
            }
        },
        {
            id: 'rose',
            name: 'Rosace à k pétales',
            category: 'Formes organiques et végétales',
            variable: 'θ',
            parameters: [param('a', 'a', 1, 0.1, 5, 0.1), param('k', 'k', 3, 0.5, 12, 0.5)],
            sample(parameters, resolution) {
                return samplePolar(theta => parameters.a * Math.cos(parameters.k * theta), resolution);
            }
        },
        {
            id: 'neroid',
            name: 'Nééroïde',
            category: 'Formes organiques et végétales',
            variable: 'θ',
            parameters: [param('a', 'a', 1, 0.1, 5, 0.1)],
            sample(parameters, resolution) {
                return samplePolar(theta => parameters.a * (1 + Math.tan(4 * theta) / 8), resolution);
            }
        },
        {
            id: 'log-spiral',
            name: 'Spirale logarithmique',
            category: 'Formes organiques et végétales',
            variable: 'θ',
            parameters: [
                param('a', 'a', 1, 0.1, 3, 0.1),
                param('b', 'b', 0.2, -1, 1, 0.05),
                param('turns', 'Tours', 3, 1, 6, 0.5)
            ],
            sample(parameters, resolution) {
                return samplePolar(theta => parameters.a * Math.exp(parameters.b * theta), resolution, parameters.turns * TAU);
            }
        },
        {
            id: 'lissajous',
            name: 'Courbe de Lissajous',
            category: 'Formes organiques et végétales',
            variable: 't',
            parameters: [
                param('a', 'a', 1, 0.1, 8, 0.1),
                param('b', 'b', 2, 0.1, 8, 0.1),
                param('delta', 'δ', 0, -Math.PI, Math.PI, 0.1),
                param('turns', 'Tours', 1, 1, 8, 0.5)
            ],
            sample(parameters, resolution) {
                return sampleParametric(t => ({
                    x: Math.sin(parameters.a * t + parameters.delta),
                    y: Math.sin(parameters.b * t)
                }), resolution, parameters.turns);
            }
        },
        {
            id: 'astroid',
            name: 'Astroïde',
            category: 'Formes architecturales et cristallines',
            variable: 't',
            parameters: [param('a', 'a', 1, 0.1, 5, 0.1)],
            sample(parameters, resolution) {
                return sampleParametric(t => ({
                    x: parameters.a * Math.cos(t) ** 3,
                    y: parameters.a * Math.sin(t) ** 3
                }), resolution, 1);
            }
        },
        {
            id: 'deltoid',
            name: 'Hypocycloïde de Deltoïde',
            category: 'Formes architecturales et cristallines',
            variable: 't',
            parameters: [param('a', 'a', 1, 0.1, 5, 0.1)],
            sample(parameters, resolution) {
                return sampleParametric(t => ({
                    x: 2 * parameters.a * Math.cos(t) + parameters.a * Math.cos(2 * t),
                    y: 2 * parameters.a * Math.sin(t) - parameters.a * Math.sin(2 * t)
                }), resolution, 1);
            }
        },
        {
            id: 'epicycloid',
            name: 'Épicycloïde',
            category: 'Formes architecturales et cristallines',
            variable: 't',
            parameters: [
                param('R', 'R', 2, 0.5, 5, 0.1),
                param('r', 'r', 1, 0.2, 3, 0.1),
                param('turns', 'Tours', 1, 1, 8, 0.5)
            ],
            sample(parameters, resolution) {
                const ratio = (parameters.R + parameters.r) / parameters.r;
                return sampleParametric(t => ({
                    x: (parameters.R + parameters.r) * Math.cos(t) - parameters.r * Math.cos(ratio * t),
                    y: (parameters.R + parameters.r) * Math.sin(t) - parameters.r * Math.sin(ratio * t)
                }), resolution, parameters.turns);
            }
        },
        {
            id: 'superellipse',
            name: 'Super-ellipse de Piet Hein',
            category: 'Formes architecturales et cristallines',
            variable: 't',
            parameters: [
                param('a', 'a', 1, 0.1, 5, 0.1),
                param('b', 'b', 1, 0.1, 5, 0.1),
                param('n', 'n', 2, 0.5, 8, 0.1)
            ],
            sample(parameters, resolution) {
                return sampleParametric(t => ({
                    x: parameters.a * signedPower(Math.cos(t), 2 / parameters.n),
                    y: parameters.b * signedPower(Math.sin(t), 2 / parameters.n)
                }), resolution, 1);
            }
        },
        {
            id: 'superformula',
            name: 'Superformule de Gielis',
            category: 'Formes architecturales et cristallines',
            variable: 'θ',
            parameters: [
                param('m', 'm', 6, 0, 20, 1, true),
                param('a', 'a', 1, 0.1, 5, 0.1),
                param('b', 'b', 1, 0.1, 5, 0.1),
                param('n1', 'n₁', 1, 0.1, 8, 0.1),
                param('n2', 'n₂', 1, 0.1, 8, 0.1),
                param('n3', 'n₃', 1, 0.1, 8, 0.1)
            ],
            sample(parameters, resolution) {
                return samplePolar(theta => {
                    const cosine = Math.abs(Math.cos(parameters.m * theta / 4)) / parameters.a;
                    const sine = Math.abs(Math.sin(parameters.m * theta / 4)) / parameters.b;
                    const sum = Math.pow(cosine, parameters.n2) + Math.pow(sine, parameters.n3);
                    return Math.pow(sum, -1 / parameters.n1);
                }, resolution);
            }
        },
        {
            id: 'composite-sine',
            name: 'Sinusoïde composée',
            category: 'Cycles, vagues et vibrations',
            variable: 'x',
            parameters: [
                param('a', 'a', 1, -3, 3, 0.1),
                param('b', 'b', 0.5, -3, 3, 0.1),
                param('c', 'c', 0.25, -3, 3, 0.1),
                param('range', 'Plage x', 10, 1, 30, 1)
            ],
            sample(parameters, resolution) {
                return sampleCartesian(x => (
                    parameters.a * Math.sin(x)
                    + parameters.b * Math.sin(3 * x)
                    + parameters.c * Math.sin(5 * x)
                ), resolution, parameters.range);
            }
        },
        {
            id: 'beats',
            name: 'Battement d’ondes',
            category: 'Cycles, vagues et vibrations',
            variable: 'x',
            parameters: [
                param('frequency', 'Fréquence', 10, 1, 30, 1),
                param('modulation', 'Modulation', 0.5, 0.1, 3, 0.1),
                param('amplitude', 'Amplitude', 1, 0.1, 3, 0.1),
                param('range', 'Plage x', 10, 1, 30, 1)
            ],
            sample(parameters, resolution) {
                return sampleCartesian(x => (
                    parameters.amplitude * Math.sin(parameters.frequency * x) * Math.sin(parameters.modulation * x)
                ), resolution, parameters.range);
            }
        },
        {
            id: 'modulated-parametric',
            name: 'Courbe paramétrique modulée',
            category: 'Cycles, vagues et vibrations',
            variable: 't',
            parameters: [
                param('a', 'a', 0.5, 0, 3, 0.1),
                param('b', 'b', 2, 0.1, 8, 0.1),
                param('c', 'c', 1, 0.1, 8, 0.1),
                param('d', 'd', 0.5, -3, 3, 0.1),
                param('e', 'e', 3, 0.1, 8, 0.1),
                param('turns', 'Tours', 2, 1, 8, 0.5)
            ],
            sample(parameters, resolution) {
                return sampleParametric(t => ({
                    x: t + parameters.a * Math.sin(parameters.b * t),
                    y: Math.cos(parameters.c * t) + parameters.d * Math.sin(parameters.e * t)
                }), resolution, parameters.turns);
            }
        },
        {
            id: 'bezier-composite',
            name: 'Courbe de Bézier composite',
            category: 'Torsion et continuité',
            variable: 't',
            parameters: [
                param('width', 'Largeur', 2, 0.5, 5, 0.1),
                param('wave', 'Ondulation', 1, 0, 3, 0.1)
            ],
            sample(parameters, resolution) {
                const first = [
                    { x: -parameters.width, y: 0 },
                    { x: -parameters.width / 2, y: parameters.wave },
                    { x: 0, y: parameters.wave },
                    { x: 0, y: 0 }
                ];
                const second = [
                    { x: 0, y: 0 },
                    { x: 0, y: -parameters.wave },
                    { x: parameters.width / 2, y: -parameters.wave },
                    { x: parameters.width, y: 0 }
                ];
                const steps = Math.max(32, Math.floor(resolution / 2));
                const points = [];
                for (let index = 0; index <= steps; index += 1) {
                    const value = cubicBezier(...first, index / steps);
                    points.push(point(value.x, value.y));
                }
                for (let index = 1; index <= steps; index += 1) {
                    const value = cubicBezier(...second, index / steps);
                    points.push(point(value.x, value.y));
                }
                return points;
            }
        },
        {
            id: 'clothoid',
            name: 'Clothoïde',
            category: 'Torsion et continuité',
            variable: 't',
            parameters: [
                param('length', 'Longueur', 4, 0.5, 20, 0.5),
                param('scale', 'Échelle', 1, 0.1, 3, 0.1)
            ],
            sample(parameters, resolution) {
                const points = [];
                const step = parameters.length / resolution;
                let x = 0;
                let y = 0;
                points.push(point(0, 0));
                for (let index = 0; index < resolution; index += 1) {
                    const middle = (index + 0.5) * step;
                    x += Math.cos(middle * middle) * step;
                    y += Math.sin(middle * middle) * step;
                    points.push(point(x * parameters.scale, y * parameters.scale));
                }
                return points;
            }
        },
        {
            id: 'tractrix',
            name: 'Courbe de la tractrice',
            category: 'Torsion et continuité',
            variable: 'y',
            parameters: [
                param('a', 'a', 1, 0.1, 5, 0.1),
                param('start', 'y minimal / a', 0.05, 0.01, 0.5, 0.01)
            ],
            sample(parameters, resolution) {
                const points = [];
                for (let index = 0; index <= resolution; index += 1) {
                    const fraction = parameters.start + (1 - parameters.start) * index / resolution;
                    const y = parameters.a * fraction;
                    const root = Math.sqrt(Math.max(0, parameters.a ** 2 - y ** 2));
                    const x = parameters.a * Math.log((parameters.a + root) / y) - root;
                    points.push(point(x, y));
                }
                return points;
            }
        },
        {
            id: 'catenary',
            name: 'Caténaire',
            category: 'Torsion et continuité',
            variable: 'x',
            parameters: [
                param('a', 'a', 1, 0.1, 5, 0.1),
                param('range', 'Plage x', 5, 1, 20, 1)
            ],
            sample(parameters, resolution) {
                return sampleCartesian(x => parameters.a * Math.cosh(x / parameters.a), resolution, parameters.range);
            }
        },
        {
            id: 'weierstrass',
            name: 'Fonction de Weierstrass',
            category: 'Fractures et irrégularités',
            variable: 'x',
            parameters: [
                param('a', 'a', 0.8, 0.1, 0.95, 0.05),
                param('b', 'b impair', 9, 3, 15, 2, true),
                param('N', 'N', 5, 1, 12, 1, true),
                param('range', 'Plage x', 3, 1, 10, 1)
            ],
            sample(parameters, resolution) {
                return sampleCartesian(x => {
                    let value = 0;
                    let factor = 1;
                    for (let index = 0; index <= parameters.N; index += 1) {
                        value += factor * Math.cos(Math.pow(parameters.b, index) * Math.PI * x);
                        factor *= parameters.a;
                    }
                    return value;
                }, resolution, parameters.range);
            }
        },
        {
            id: 'harmonic-noise',
            name: 'Trajectoire brownienne harmonisée',
            category: 'Fractures et irrégularités',
            variable: 'x',
            parameters: [
                param('harmonics', 'Harmoniques', 8, 1, 20, 1, true),
                param('amplitude', 'Amplitude', 1, 0.1, 3, 0.1),
                param('seed', 'Seed', 42, 1, 9999, 1, true),
                param('range', 'Plage x', 10, 1, 30, 1)
            ],
            sample(parameters, resolution) {
                const random = seededRandom(parameters.seed);
                const phases = Array.from({ length: parameters.harmonics }, () => random() * TAU);
                return sampleCartesian(x => {
                    let value = 0;
                    for (let index = 0; index < parameters.harmonics; index += 1) {
                        value += parameters.amplitude / (index + 1) * Math.sin((index + 1) * x + phases[index]);
                    }
                    return value;
                }, resolution, parameters.range);
            }
        }
    ];

    const formulas = {
        'lemniscate': '(x² + y²)² = 4a²(x² − y²)',
        'cardioid': 'r = a(1 + cos θ)',
        'rose': 'r = a cos(kθ)',
        'neroid': 'r = a(1 + (1/8) tan(4θ))',
        'log-spiral': 'r = a e^(bθ)',
        'lissajous': 'x = sin(at + δ), y = sin(bt)',
        'astroid': 'x^(2/3) + y^(2/3) = a^(2/3)',
        'deltoid': 'x = 2a cos t + a cos 2t, y = 2a sin t − a sin 2t',
        'epicycloid': 'x = (R+r)cos t − r cos((R+r)t/r), y = (R+r)sin t − r sin((R+r)t/r)',
        'superellipse': '|x/a|^n + |y/b|^n = 1',
        'superformula': 'r = (|cos(mθ/4)/a|^n₂ + |sin(mθ/4)/b|^n₃)^(−1/n₁)',
        'composite-sine': 'y = a sin(x) + b sin(3x) + c sin(5x)',
        'beats': 'y = amplitude · sin(frequency · x) · sin(modulation · x)',
        'modulated-parametric': 'x = t + a sin(bt), y = cos(ct) + d sin(et)',
        'bezier-composite': 'P(t) = (1−t)³P₀ + 3(1−t)²tP₁ + 3(1−t)t²P₂ + t³P₃',
        'clothoid': 'x = ∫ cos(s²) ds, y = ∫ sin(s²) ds',
        'tractrix': 'x = a ln((a + √(a²−y²))/y) − √(a²−y²)',
        'catenary': 'y = a cosh(x/a)',
        'weierstrass': 'y = Σ aⁿ cos(bⁿπx)',
        'harmonic-noise': 'y = Σ (amplitude/n) sin(nx + φₙ)'
    };

    function getFormula(id) {
        return formulas[id] || '';
    }

    function getModel(id) {
        return models.find(model => model.id === id);
    }

    function parameterDefaults(model) {
        return Object.fromEntries(model.parameters.map(parameter => [parameter.name, parameter.value]));
    }

    function normalizeParameters(model, overrides = {}) {
        const normalized = parameterDefaults(model);
        for (const [name, value] of Object.entries(overrides)) {
            if (!model.parameters.some(parameter => parameter.name === name)) {
                throw new Error(`Paramètre inconnu pour ${model.name} : ${name}.`);
            }
            const definition = model.parameters.find(parameter => parameter.name === name);
            const numeric = Number(value);
            if (!Number.isFinite(numeric)) {
                throw new Error(`Paramètre invalide : ${name}.`);
            }
            const clamped = Math.min(definition.max, Math.max(definition.min, numeric));
            normalized[name] = definition.integer ? Math.round(clamped) : clamped;
        }
        return normalized;
    }

    function sampleModel(id, overrides = {}, resolution = 720) {
        const model = getModel(id);
        if (!model) {
            throw new Error(`Modèle inconnu : ${id}.`);
        }
        const parameters = normalizeParameters(model, overrides);
        const safeResolution = Math.max(32, Math.floor(resolution));
        return model.sample(parameters, safeResolution);
    }

    return { models, getModel, getFormula, parameterDefaults, normalizeParameters, sampleModel };
}));
